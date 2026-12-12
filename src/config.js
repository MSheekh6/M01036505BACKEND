require('dotenv').config();

const defaultPort = 3000;
const configuredPort = process.env.PORT;
const port = configuredPort === undefined || configuredPort === ''
  ? defaultPort
  : Number(configuredPort);
const mongoUri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DATABASE;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

if (!mongoUri) {
  throw new Error('MONGODB_URI must be set in the environment.');
}

if (!databaseName) {
  throw new Error('MONGODB_DATABASE must be set in the environment.');
}

module.exports = { port, mongoUri, databaseName };
