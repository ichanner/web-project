import {restaurants} from '../config/mongoCollections.js';
import {NotFoundError, checkId, checkString} from '../utils/validation.js';

const serializeRestaurant = (doc) => ({
  _id: doc._id.toString(),
  name: doc.name,
  slug: doc.slug,
  address: doc.address,
  currency: doc.currency,
  createdAt: doc.createdAt
});

export const createRestaurant = async ({name, slug, address = '', currency = 'USD'}) => {
  const cleanName = checkString(name, 'name', {min: 1, max: 120});
  const cleanSlug = checkString(slug, 'slug', {min: 1, max: 80}).toLowerCase();
  const cleanAddress = checkString(address, 'address', {max: 250, allowEmpty: true});
  const cleanCurrency = checkString(currency, 'currency', {min: 3, max: 5}).toUpperCase();

  const col = await restaurants();
  const newRestaurant = {
    name: cleanName,
    slug: cleanSlug,
    address: cleanAddress,
    currency: cleanCurrency,
    createdAt: new Date()
  };

  const result = await col.insertOne(newRestaurant);
  if (!result.acknowledged) {
    throw new Error('Could not create restaurant');
  }
  return serializeRestaurant({_id: result.insertedId, ...newRestaurant});
};

export const getRestaurantById = async (restaurantId) => {
  const objId = checkId(String(restaurantId), 'restaurantId');
  const col = await restaurants();
  const doc = await col.findOne({_id: objId});
  if (!doc) {
    throw new NotFoundError('Restaurant not found');
  }
  return serializeRestaurant(doc);
};

export const getFirstRestaurant = async () => {
  const col = await restaurants();
  const doc = await col.findOne({});
  if (!doc) {
    throw new NotFoundError('No restaurant found');
  }
  return serializeRestaurant(doc);
};
