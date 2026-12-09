import session from 'express-session';
import MongoStore from 'connect-mongo';
import {config} from './settings.js';

/**
 * Shared Express & Socket.io session middleware backed by MongoDB.
 */
export const sessionMiddleware = session({
  name: 'tabletap.sid',
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: config.mongoUri,
    dbName: config.databaseName,
    collectionName: 'sessions',
    ttl: 60 * 60 * 12 // 12 hours
  }),
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 12
  }
});
