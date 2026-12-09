import {sessionMiddleware} from '../config/session.js';
import {ForbiddenError, UnauthorizedError} from '../utils/validation.js';

export const createSessionMiddleware = () => sessionMiddleware;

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
