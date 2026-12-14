const express = require('express');
const { ObjectId } = require('mongodb');
const path = require('node:path');
const requestLogger = require('./middleware/logger');

const app = express();

app.use(requestLogger);
app.use((request, response, next) => {
  response.set('Access-Control-Allow-Origin', '*');
  response.set('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  response.set('Access-Control-Allow-Headers', 'Content-Type');

  if (request.method === 'OPTIONS') {
    return response.sendStatus(204);
  }

  return next();
});
app.use(express.json());
app.use('/images', express.static(path.join(__dirname, '../public/images')));
app.use('/images', (request, response) => {
  response.status(404).json({ error: 'Lesson image not found.' });
});

app.get('/health', (request, response) => {
  response.json({ status: 'ok' });
});

app.get('/teachers', async (request, response) => {
  try {
    const teachers = await request.app.locals.database
      .collection('teacher')
      .find({}, { projection: { firstName: 1, lastName: 1 } })
      .sort({ lastName: 1, firstName: 1 })
      .toArray();

    return response.json(teachers);
  } catch (error) {
    console.error('Failed to retrieve teachers:', error);
    return response.status(500).json({ error: 'Failed to retrieve teachers.' });
  }
});

app.get('/lessons', async (request, response) => {
  const rawSearch = request.query.search;
  const teacherId = request.query.teacherId;

  if (rawSearch !== undefined && typeof rawSearch !== 'string') {
    return response.status(400).json({ error: 'search must be a single string.' });
  }

  if (teacherId !== undefined
    && (typeof teacherId !== 'string' || !/^[a-f\d]{24}$/i.test(teacherId))) {
    return response.status(400).json({ error: 'teacherId must be a 24-character hexadecimal ObjectId.' });
  }

  const search = rawSearch?.trim();
  const filters = [];

  if (search) {
    // Keep matching in MongoDB so the frontend receives only server-filtered lessons.
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filters.push({
      $or: [
        { topic: { $regex: escapedSearch, $options: 'i' } },
        { location: { $regex: escapedSearch, $options: 'i' } },
        {
          $expr: {
            $regexMatch: {
              input: { $convert: { input: '$price', to: 'string', onError: '', onNull: '' } },
              regex: escapedSearch,
              options: 'i'
            }
          }
        },
        {
          $expr: {
            $regexMatch: {
              input: { $convert: { input: '$space', to: 'string', onError: '', onNull: '' } },
              regex: escapedSearch,
              options: 'i'
            }
          }
        }
      ]
    });
  }

  try {
    const database = request.app.locals.database;

    if (teacherId) {
      const teacher = await database
        .collection('teacher')
        .findOne({ _id: new ObjectId(teacherId) }, { projection: { lessonIDs: 1 } });

      if (!teacher) {
        return response.status(404).json({ error: 'Teacher not found.' });
      }

      if (!Array.isArray(teacher.lessonIDs)) {
        return response.status(500).json({ error: 'Teacher lesson references are invalid.' });
      }

      filters.push({ _id: { $in: teacher.lessonIDs } });
    }

    const filter = filters.length > 1 ? { $and: filters } : filters[0] || {};
    const lessons = await database.collection('lesson').find(filter).toArray();

    response.json(lessons);
  } catch (error) {
    console.error('Failed to retrieve lessons:', error);
    response.status(500).json({ error: 'Failed to retrieve lessons.' });
  }
});

app.get('/enrolment/:lessonid', async (request, response) => {
  const { lessonid } = request.params;

  if (!/^[a-f\d]{24}$/i.test(lessonid)) {
    return response.status(400).json({ error: 'Lesson ID must be a 24-character hexadecimal ObjectId.' });
  }

  try {
    const database = request.app.locals.database;
    const lessonObjectId = new ObjectId(lessonid);
    const lesson = await database
      .collection('lesson')
      .findOne({ _id: lessonObjectId }, { projection: { _id: 1 } });

    if (!lesson) {
      return response.status(404).json({ error: 'Lesson not found.' });
    }

    const totals = await database
      .collection('order')
      .aggregate([
        // Unwind each order's lesson entries to sum only spaces for this lesson.
        { $unwind: '$lessonIDs' },
        { $match: { 'lessonIDs.lessonId': lessonObjectId } },
        { $group: { _id: null, enrolment: { $sum: '$lessonIDs.spaces' } } }
      ])
      .toArray();
    const enrolment = totals.length > 0 ? totals[0].enrolment : 0;

    return response.json({ enrolment });
  } catch (error) {
    console.error('Failed to retrieve enrolment:', error);
    return response.status(500).json({ error: 'Failed to retrieve enrolment.' });
  }
});

app.put('/lessons/:id', async (request, response) => {
  const { id } = request.params;
  const updates = request.body;

  if (!/^[a-f\d]{24}$/i.test(id)) {
    return response.status(400).json({ error: 'Lesson ID must be a 24-character hexadecimal ObjectId.' });
  }

  if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
    return response.status(400).json({ error: 'Request body must be an object of lesson fields to update.' });
  }

  const updateEntries = Object.entries(updates);
  if (updateEntries.length === 0
    || updateEntries.some(([key]) => !/^[A-Za-z][A-Za-z0-9_]*$/.test(key))) {
    return response.status(400).json({ error: 'Provide fields to update using valid field names.' });
  }

  if (Object.hasOwn(updates, 'space')
    && (!Number.isSafeInteger(updates.space) || updates.space < 0)) {
    return response.status(400).json({ error: 'space must be a non-negative integer.' });
  }

  if (Object.hasOwn(updates, 'price')
    && (typeof updates.price !== 'number' || !Number.isFinite(updates.price) || updates.price < 0)) {
    return response.status(400).json({ error: 'price must be a non-negative number.' });
  }

  if (['topic', 'location'].some((field) => Object.hasOwn(updates, field)
    && (typeof updates[field] !== 'string' || updates[field].trim() === ''))) {
    return response.status(400).json({ error: 'topic and location must be non-empty strings.' });
  }

  try {
    const database = request.app.locals.database;
    const result = await database
      .collection('lesson')
      .updateOne({ _id: new ObjectId(id) }, { $set: updates });

    if (result.matchedCount === 0) {
      return response.status(404).json({ error: 'Lesson not found.' });
    }

    const lesson = await database
      .collection('lesson')
      .findOne({ _id: new ObjectId(id) });

    return response.json({ message: 'Lesson updated.', lesson });
  } catch (error) {
    console.error('Failed to update lesson:', error);
    return response.status(500).json({ error: 'Failed to update lesson.' });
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

app.use((request, response) => {
  response.status(404).json({ error: 'Route not found.' });
});

app.use((error, request, response, next) => {
  if (response.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'Request body must contain valid JSON.' });
  }

  console.error('Unhandled API error:', error);
  return response.status(500).json({ error: 'Internal server error.' });
});

module.exports = app;
