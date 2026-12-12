const { MongoClient } = require('mongodb');

async function connectToDatabase(uri, databaseName) {
  const client = new MongoClient(uri);
  await client.connect();

  console.log(`Connected to MongoDB database "${databaseName}".`);
  return {
    client,
    database: client.db(databaseName)
  };
}

module.exports = { connectToDatabase };
