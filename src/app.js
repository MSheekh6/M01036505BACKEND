const express = require('express');
const requestLogger = require('./middleware/logger');

const app = express();

app.use(requestLogger);
app.use(express.json());

app.get('/health', (request, response) => {
  response.json({ status: 'ok' });
});

module.exports = app;
