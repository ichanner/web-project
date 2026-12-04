import path from 'path';
import {fileURLToPath} from 'url';
import dotenv from 'dotenv';

dotenv.config({quiet: true});

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const required = (name, fallback) => {
  const value = process.env[name];
  if (value && value.trim() !== '') return value.trim();
  if (fallback !== undefined) return fallback;
  throw new Error(`Startup error: ${name} is missing. Add it to server/.env`);
};

export const config = {
  port: Number(required('PORT', '4000')),
  mongoUri: required('MONGO_URI', 'mongodb://127.0.0.1:27017'),
  databaseName: required('DB_NAME', 'tabletap'),
  redisUrl: required('REDIS_URL', 'redis://127.0.0.1:6379'),
  sessionSecret: required('SESSION_SECRET', 'tabletap-dev-session-secret'),
  tableTokenSecret: required('TABLE_TOKEN_SECRET', 'tabletap-dev-table-secret'),
  webOrigin: required('WEB_ORIGIN', 'http://localhost:3000'),
  publicWebUrl: required('PUBLIC_WEB_URL', 'http://localhost:3000'),
  uploadDir: required('UPLOAD_DIR', 'public/uploads'),
  serverRoot
};
