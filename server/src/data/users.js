import bcrypt from 'bcrypt';
import {users} from '../config/mongoCollections.js';
import {
  BadInputError,
  NotFoundError,
  UnauthorizedError,
  checkEmail,
  checkEnum,
  checkId,
  checkString
} from '../utils/validation.js';

export const STAFF_ROLES = ['manager', 'kitchen', 'server'];
const SALT_ROUNDS = 10;

export const sanitizeUser = (doc) => {
  if (!doc) return null;
  return {
    _id: doc._id.toString(),
    restaurantId: doc.restaurantId.toString(),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    createdAt: doc.createdAt
  };
};

export const createUser = async ({restaurantId, name, email, password, role}) => {
  const restObjId = checkId(String(restaurantId), 'restaurantId');
  const cleanName = checkString(name, 'name', {min: 1, max: 100});
  const cleanEmail = checkEmail(email, 'email');
  const cleanPassword = checkString(password, 'password', {min: 6, max: 128});
  const cleanRole = checkEnum(role, STAFF_ROLES, 'role');

  const col = await users();
  const existing = await col.findOne({email: cleanEmail});
  if (existing) {
    throw new BadInputError('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(cleanPassword, SALT_ROUNDS);
  const newUser = {
    restaurantId: restObjId,
    name: cleanName,
    email: cleanEmail,
    passwordHash,
    role: cleanRole,
    createdAt: new Date()
  };

  const result = await col.insertOne(newUser);
  if (!result.acknowledged) {
    throw new Error('Could not create user');
  }

  return sanitizeUser({_id: result.insertedId, ...newUser});
};

export const getUserById = async (userId) => {
  const objId = checkId(String(userId), 'userId');
  const col = await users();
  const doc = await col.findOne({_id: objId});
  if (!doc) {
    throw new NotFoundError('User not found');
  }
  return sanitizeUser(doc);
};

export const getUsersByRestaurant = async (restaurantId) => {
  const restObjId = checkId(String(restaurantId), 'restaurantId');
  const col = await users();
  const docs = await col.find({restaurantId: restObjId}).sort({createdAt: 1}).toArray();
  return docs.map(sanitizeUser);
};

export const verifyUserCredentials = async (email, password) => {
  const cleanEmail = checkEmail(email, 'email');
  const cleanPassword = checkString(password, 'password', {min: 1, max: 128});

  const col = await users();
  const doc = await col.findOne({email: cleanEmail});
  if (!doc) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const match = await bcrypt.compare(cleanPassword, doc.passwordHash);
  if (!match) {
    throw new UnauthorizedError('Invalid email or password');
  }

  return sanitizeUser(doc);
};
