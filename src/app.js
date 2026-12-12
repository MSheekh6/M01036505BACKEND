const express = require('express');
const { ObjectId } = require('mongodb');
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

app.post('/orders', async (request, response) => {
  const { name, phone, lessonIDs } = request.body || {};
  const validLessons = Array.isArray(lessonIDs)
    && lessonIDs.length > 0
    && lessonIDs.every((item) => item
      && typeof item.lessonId === 'string'
      && /^[a-f\d]{24}$/i.test(item.lessonId)
      && Number.isSafeInteger(item.spaces)
      && item.spaces > 0);

  if (typeof name !== 'string' || !/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(name.trim())) {
    return response.status(400).json({ error: 'Name must contain letters and spaces only.' });
  }

  if (typeof phone !== 'string' || !/^\d+$/.test(phone)) {
    return response.status(400).json({ error: 'Phone must contain digits only.' });
  }

  if (!validLessons) {
    return response.status(400).json({
      error: 'lessonIDs must be a non-empty array of lessonId values and positive integer spaces.'
    });
  }

  try {
    const order = {
      name: name.trim(),
      phone,
      lessonIDs: lessonIDs.map((item) => ({
        lessonId: new ObjectId(item.lessonId),
        spaces: item.spaces
      })),
      createdAt: new Date()
    };
    const result = await request.app.locals.database
      .collection('order')
      .insertOne(order);

    return response.status(201).json({
      message: 'Order submitted.',
      orderId: result.insertedId
    });
  } catch (error) {
    console.error('Failed to save order:', error);
    return response.status(500).json({ error: 'Failed to save order.' });
  }
});

module.exports = app;
