const teachers = [
  {
    firstName: 'Aisha',
    lastName: 'Rahman',
    topics: ['Mathematics', 'Science', 'Coding', 'Robotics']
  },
  {
    firstName: 'Daniel',
    lastName: 'Clarke',
    topics: ['English', 'French', 'Drama']
  },
  {
    firstName: 'Sofia',
    lastName: 'Bennett',
    topics: ['Art', 'Music', 'Chess']
  }
];

async function seedTeachers(database) {
  const collection = database.collection('teacher');
  const existingTeacher = await collection.findOne({}, { projection: { _id: 1 } });

  if (existingTeacher) {
    return { insertedCount: 0, skipped: true };
  }

  const lessons = await database
    .collection('lesson')
    .find({}, { projection: { _id: 1, topic: 1 } })
    .toArray();
  const lessonIdsByTopic = new Map(
    lessons
      .filter((lesson) => typeof lesson.topic === 'string')
      .map((lesson) => [lesson.topic.toLowerCase(), lesson._id])
  );
  const seededTeachers = teachers.map(({ firstName, lastName, topics }) => {
    const missingTopics = topics.filter((topic) => !lessonIdsByTopic.has(topic.toLowerCase()));
    if (missingTopics.length > 0) {
      throw new Error(`Cannot seed ${firstName} ${lastName}; lessons not found: ${missingTopics.join(', ')}.`);
    }

    return {
      firstName,
      lastName,
      lessonIDs: topics.map((topic) => lessonIdsByTopic.get(topic.toLowerCase()))
    };
  });

  const result = await collection.insertMany(seededTeachers);
  return { insertedCount: result.insertedCount, skipped: false };
}

module.exports = { seedTeachers };
