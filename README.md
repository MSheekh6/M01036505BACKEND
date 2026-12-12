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

## Create an order

`POST /orders` saves a new order to the MongoDB `order` collection. Send a
JSON body with a letters-and-spaces name, a digits-only phone number, and one
or more lesson IDs with the quantity of spaces requested:

```json
{
  "name": "Alex Student",
  "phone": "07123456789",
  "lessonIDs": [
    { "lessonId": "0123456789abcdef01234567", "spaces": 1 }
  ]
}
```

Each `lessonId` must be a MongoDB ObjectId represented as a 24-character
hexadecimal string. A successful request returns HTTP `201` and the new order
ID.

## Request logging

The logger middleware writes each request's UTC timestamp, HTTP method, and URL
to the server console.
