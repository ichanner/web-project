import {ObjectId} from 'mongodb';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export class BadInputError extends HttpError {
  constructor(message) {
    super(400, message);
  }
}

export class UnauthorizedError extends HttpError {
  constructor(message = 'Authentication required') {
    super(401, message);
  }
}

export class ForbiddenError extends HttpError {
  constructor(message = 'Insufficient permissions') {
    super(403, message);
  }
}

export class NotFoundError extends HttpError {
  constructor(message = 'Resource not found') {
    super(404, message);
  }
}

/**
 * Validate and convert a string into a MongoDB ObjectId.
 * Rejects non-strings (including objects) to prevent NoSQL operator injection.
 */
export const checkId = (id, varName = 'id') => {
  if (typeof id !== 'string') {
    throw new BadInputError(`${varName} must be a string`);
  }
  const trimmed = id.trim();
  if (!trimmed || !ObjectId.isValid(trimmed)) {
    throw new BadInputError(`Invalid ${varName}`);
  }
  return new ObjectId(trimmed);
};

export const checkString = (val, varName = 'value', {min = 1, max = 500, allowEmpty = false} = {}) => {
  if (typeof val !== 'string') {
    throw new BadInputError(`${varName} must be a string`);
  }
  const trimmed = val.trim();
  if (!allowEmpty && trimmed.length === 0) {
    throw new BadInputError(`${varName} cannot be empty`);
  }
  if (trimmed.length > 0 && trimmed.length < min) {
    throw new BadInputError(`${varName} must be at least ${min} characters`);
  }
  if (trimmed.length > max) {
    throw new BadInputError(`${varName} must be at most ${max} characters`);
  }
  return trimmed;
};

export const checkEmail = (val, varName = 'email') => {
  const email = checkString(val, varName, {min: 3, max: 254}).toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new BadInputError(`Invalid ${varName} format`);
  }
  return email;
};

export const checkPositiveNumber = (val, varName = 'number', {allowZero = false} = {}) => {
  if (typeof val !== 'number' || Number.isNaN(val) || !Number.isFinite(val)) {
    throw new BadInputError(`${varName} must be a valid number`);
  }
  if (allowZero ? val < 0 : val <= 0) {
    throw new BadInputError(`${varName} must be ${allowZero ? 'non-negative' : 'greater than 0'}`);
  }
  return val;
};

export const checkIntegerCents = (val, varName = 'price') => {
  if (typeof val !== 'number' || !Number.isInteger(val) || val <= 0) {
    throw new BadInputError(`${varName} must be a positive integer in cents`);
  }
  return val;
};

export const checkBoolean = (val, varName = 'flag') => {
  if (typeof val !== 'boolean') {
    throw new BadInputError(`${varName} must be a boolean`);
  }
  return val;
};

export const checkStringArray = (arr, varName = 'list', {allowEmpty = true, maxItems = 50} = {}) => {
  if (!Array.isArray(arr)) {
    throw new BadInputError(`${varName} must be an array`);
  }
  if (!allowEmpty && arr.length === 0) {
    throw new BadInputError(`${varName} cannot be empty`);
  }
  if (arr.length > maxItems) {
    throw new BadInputError(`${varName} cannot have more than ${maxItems} items`);
  }
  return arr.map((item, idx) => checkString(item, `${varName}[${idx}]`, {min: 1, max: 100}));
};

export const checkEnum = (val, allowed, varName = 'value') => {
  const str = checkString(val, varName, {min: 1, max: 50});
  if (!allowed.includes(str)) {
    throw new BadInputError(`${varName} must be one of: ${allowed.join(', ')}`);
  }
  return str;
};
