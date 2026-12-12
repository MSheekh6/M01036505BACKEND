# After-school Activities API

Express.js backend for the CST3144 coursework.

## Run locally

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Set `PORT` in `.env` to override the default port (`3000`). On Render, configure
`PORT` as a service environment variable instead of committing a `.env` file.

Set `MONGODB_URI` to your MongoDB Atlas connection string and
`MONGODB_DATABASE` to the database name. Keep the URI private and do not commit
`.env`. In Render, add both values as service environment variables.

The server connects to MongoDB before it starts listening. Check that it is
running at `http://localhost:3000/health` when using the default port.

## Seed lesson data

Run `npm run seed` to add ten starter lessons to the MongoDB `lesson`
collection. Each lesson starts with five spaces. The seed command only inserts
the starter set when the collection is empty; if it already contains a lesson,
the command leaves the collection unchanged.

## Request logging

The logger middleware writes each request's UTC timestamp, HTTP method, and URL
to the server console.
