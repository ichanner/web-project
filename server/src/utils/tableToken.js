import crypto from 'crypto';
import {config} from '../config/settings.js';
import {BadInputError, UnauthorizedError, checkId, checkString} from './validation.js';

const signPayload = (encodedPayload) =>
  crypto
    .createHmac('sha256', config.tableTokenSecret)
    .update(encodedPayload)
    .digest('base64url');

/**
 * Create an HMAC-signed token encoding a restaurant and table identity.
 * Prevents diners from tampering with URLs to place orders for other tables.
 */
export const signTableToken = ({restaurantId, tableId, tableNumber}) => {
  const rId = checkId(String(restaurantId), 'restaurantId').toString();
  const tId = checkId(String(tableId), 'tableId').toString();
  const label = checkString(String(tableNumber), 'tableNumber', {min: 1, max: 30});

  const payload = JSON.stringify({
    restaurantId: rId,
    tableId: tId,
    tableNumber: label
  });
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
};

/**
 * Verify a signed table token and return its decoded {restaurantId, tableId, tableNumber}.
 */
export const verifyTableToken = (token) => {
  if (typeof token !== 'string' || !token.trim()) {
    throw new BadInputError('Table token is required');
  }
  const parts = token.trim().split('.');
  if (parts.length !== 2) {
    throw new UnauthorizedError('Invalid table token');
  }

  const [encoded, providedSig] = parts;
  const expectedSig = signPayload(encoded);

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    throw new UnauthorizedError('Invalid table token signature');
  }

  let parsed;
  try {
    parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    throw new UnauthorizedError('Malformed table token payload');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new UnauthorizedError('Malformed table token payload');
  }

  return {
    restaurantId: checkId(parsed.restaurantId, 'restaurantId').toString(),
    tableId: checkId(parsed.tableId, 'tableId').toString(),
    tableNumber: checkString(parsed.tableNumber, 'tableNumber', {min: 1, max: 30})
  };
};
