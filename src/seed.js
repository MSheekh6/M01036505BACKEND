const { connectToDatabase } = require('./database');
const { seedLessons } = require('./seedLessons');
const { seedTeachers } = require('./seedTeachers');

async function run() {
  const { databaseName, mongoUri } = require('./config');
  const { client, database } = await connectToDatabase(mongoUri, databaseName);

  try {
    const lessonResult = await seedLessons(database);
    if (lessonResult.skipped) {
      console.log('Lesson collection already contains data; no lessons were added.');
    } else {
      console.log(`Inserted ${lessonResult.insertedCount} lessons.`);
    }

    const teacherResult = await seedTeachers(database);
    if (teacherResult.skipped) {
      console.log('Teacher collection already contains data; no teachers were added.');
    } else {
      console.log(`Inserted ${teacherResult.insertedCount} teachers.`);
    }
  } finally {
    await client.close();
  }
}

run().catch((error) => {
  console.error(`Data seeding failed (${error.name}). Check lesson topics and the Atlas connection.`);
  process.exitCode = 1;
});
