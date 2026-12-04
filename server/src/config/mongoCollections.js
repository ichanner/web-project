import {dbConnection} from './mongoConnection.js';

/* One reference per collection per app, same helper the course uses */
const getCollectionFn = (collection) => {
  let _col = undefined;

  return async () => {
    if (!_col) {
      const db = await dbConnection();
      _col = await db.collection(collection);
    }
    return _col;
  };
};

export const restaurants = getCollectionFn('restaurants');
export const users = getCollectionFn('users');
export const categories = getCollectionFn('categories');
export const menuItems = getCollectionFn('menuItems');
export const tables = getCollectionFn('tables');
export const orders = getCollectionFn('orders');
export const serviceRequests = getCollectionFn('serviceRequests');
