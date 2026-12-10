import {ObjectId} from 'mongodb';
import {tables} from '../config/mongoCollections.js';
import {hashSet} from '../config/redisConnection.js';
import {signTableToken} from '../utils/tableToken.js';
import {
  BadInputError,
  NotFoundError,
  checkEnum,
  checkId,
  checkPositiveNumber,
  checkString
} from '../utils/validation.js';

export const TABLE_STATUSES = ['available', 'occupied', 'bill_requested'];
const tableStatusHashKey = (restaurantId) => `tables:${restaurantId}`;

const serializeTable = (doc) => ({
  _id: doc._id.toString(),
  restaurantId: doc.restaurantId.toString(),
  tableNumber: doc.tableNumber,
  capacity: doc.capacity,
  status: doc.status,
  token: doc.token
});

export const createTable = async ({restaurantId, tableNumber, capacity = 4}) => {
  const restObjId = checkId(String(restaurantId), 'restaurantId');
  const cleanNumber = checkString(String(tableNumber), 'tableNumber', {min: 1, max: 30});
  const cleanCapacity = checkPositiveNumber(capacity, 'capacity', {allowZero: false});

  const col = await tables();
  const duplicate = await col.findOne({restaurantId: restObjId, tableNumber: cleanNumber});
  if (duplicate) {
    throw new BadInputError(`Table "${cleanNumber}" already exists`);
  }

  const tableId = new ObjectId();
  const token = signTableToken({
    restaurantId: restObjId.toString(),
    tableId: tableId.toString(),
    tableNumber: cleanNumber
  });

  const newTable = {
    _id: tableId,
    restaurantId: restObjId,
    tableNumber: cleanNumber,
    capacity: cleanCapacity,
    status: 'available',
    token
  };

  const result = await col.insertOne(newTable);
  if (!result.acknowledged) {
    throw new Error('Could not create table');
  }

  await hashSet(tableStatusHashKey(restObjId.toString()), tableId.toString(), 'available');
  return serializeTable(newTable);
};

export const getTablesByRestaurant = async (restaurantId) => {
  const restObjId = checkId(String(restaurantId), 'restaurantId');
  const col = await tables();
  const docs = await col.find({restaurantId: restObjId}).sort({tableNumber: 1}).toArray();
  return docs.map(serializeTable);
};

export const getTableById = async (tableId) => {
  const objId = checkId(String(tableId), 'tableId');
  const col = await tables();
  const doc = await col.findOne({_id: objId});
  if (!doc) {
    throw new NotFoundError('Table not found');
  }
  return serializeTable(doc);
};

export const updateTableStatus = async (tableId, status) => {
  const objId = checkId(String(tableId), 'tableId');
  const cleanStatus = checkEnum(status, TABLE_STATUSES, 'status');

  const col = await tables();
  const updated = await col.findOneAndUpdate(
    {_id: objId},
    {$set: {status: cleanStatus}},
    {returnDocument: 'after'}
  );
  if (!updated) {
    throw new NotFoundError('Table not found');
  }

  await hashSet(tableStatusHashKey(updated.restaurantId.toString()), updated._id.toString(), cleanStatus);
  return serializeTable(updated);
};

export const deleteTable = async (tableId) => {
  const objId = checkId(String(tableId), 'tableId');
  const col = await tables();
  const deleted = await col.findOneAndDelete({_id: objId});
  if (!deleted) {
    throw new NotFoundError('Table not found');
  }
  return {deleted: true, _id: deleted._id.toString()};
};
