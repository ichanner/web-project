import session from 'express-session';
import MongoStore from 'connect-mongo';
import {config} from '../config/settings.js';
import {ForbiddenError, UnauthorizedError} from '../utils/validation.js';

export const createSessionMiddleware = () =>
  session({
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

export const requireAuth = (req, res, next) => {
  if (!req.session?.user) {
    return next(new UnauthorizedError('Please sign in to continue'));
  }
  return next();
};

export const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.session?.user) {
    return next(new UnauthorizedError('Please sign in to continue'));
  }
  if (!allowedRoles.includes(req.session.user.role)) {
    return next(new ForbiddenError('You do not have permission to access this resource'));
  }
  return next();
};
