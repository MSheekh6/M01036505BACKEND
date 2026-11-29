require('dotenv').config();

const defaultPort = 3000;
const configuredPort = process.env.PORT;
const port = configuredPort === undefined || configuredPort === ''
  ? defaultPort
  : Number(configuredPort);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

module.exports = { port };
