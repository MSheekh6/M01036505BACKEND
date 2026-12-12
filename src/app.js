const express = require('express');
const requestLogger = require('./middleware/logger');

const app = express();

app.use(requestLogger);
app.use(express.json());

app.get('/health', (request, response) => {
  response.json({ status: 'ok' });
});

app.get('/lessons', async (request, response) => {
  try {
    const lessons = await request.app.locals.database
      .collection('lesson')
      .find({})
      .toArray();

    response.json(lessons);
  } catch (error) {
    console.error('Failed to retrieve lessons:', error);
    response.status(500).json({ error: 'Failed to retrieve lessons.' });
  }
});

module.exports = app;
