const { connectToDatabase } = require('./database');
const { seedLessons } = require('./seedLessons');

async function run() {
  const { databaseName, mongoUri } = require('./config');
  const { client, database } = await connectToDatabase(mongoUri, databaseName);

  try {
    const result = await seedLessons(database);
    if (result.skipped) {
      console.log('Lesson collection already contains data; no lessons were added.');
      return;
    }

    console.log(`Inserted ${result.insertedCount} lessons.`);
  } finally {
    await client.close();
  }
}

run().catch((error) => {
  console.error(`Lesson seeding failed (${error.name}). Check the Atlas connection and try again.`);
  process.exitCode = 1;
});
