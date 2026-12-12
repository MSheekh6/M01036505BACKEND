const { connectToDatabase } = require('./database');
const app = require('./app');

async function startServer() {
  const { databaseName, mongoUri, port } = require('./config');
  const { client, database } = await connectToDatabase(mongoUri, databaseName);
  app.locals.database = database;

  const server = app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });

  const shutdown = (signal) => {
    console.log(`Received ${signal}; closing server.`);
    server.close(async (error) => {
      try {
        await client.close();
        if (error) {
          console.error('HTTP server shutdown failed:', error.message);
          process.exitCode = 1;
        }
      } catch (closeError) {
        console.error('Failed to close MongoDB connection:', closeError.message);
        process.exitCode = 1;
      }
    });
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((error) => {
  console.error(`Server startup failed: ${error.message}`);
  process.exitCode = 1;
});
