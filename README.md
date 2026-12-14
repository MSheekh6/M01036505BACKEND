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

Set `MONGODB_URI` to your MongoDB Atlas connection string. The database name
defaults to `after_school`; set `MONGODB_DATABASE` only if you want to use a
different database. Keep the URI private and do not commit `.env`. In Render,
add `MONGODB_URI` as a service environment variable; you can also set
`MONGODB_DATABASE` there to override the default.

The server connects to MongoDB before it starts listening. Check that it is
running at `http://localhost:3000/health` when using the default port.

## Search lessons

`GET /lessons` returns all lessons when called without query parameters. Add
`search` to search case-insensitively for a substring in `topic`, `location`,
`price`, or `space`. Numeric values are searched as text:

```http
GET /lessons?search=a
```

The search is performed by MongoDB and returns the same lesson-array response
as the unfiltered endpoint. The optional `teacherId` parameter accepts a
24-character MongoDB ObjectId and returns lessons referenced by that teacher's
`lessonIDs` array. An invalid ID returns HTTP `400`, and an ID that does not
identify a teacher returns HTTP `404`.

## Teachers

`GET /teachers` returns teachers sorted by last name, then first name. Each
teacher has a MongoDB ObjectId, `firstName`, and `lastName`; lesson associations
are stored as ObjectIds in `lessonIDs`. Use a teacher's `_id` to retrieve their
lessons:

```http
GET /lessons?teacherId=0123456789abcdef01234567
```

The response is the same lesson array returned by `GET /lessons`. The endpoint
can be combined with search, for example
`GET /lessons?teacherId=0123456789abcdef01234567&search=math`.

## Seed data

Run `npm run seed` to add ten starter lessons to the MongoDB `lesson`
collection and three sample teachers to the `teacher` collection. Each lesson
starts with five spaces. Each collection is seeded only when it is empty, so
existing records are left unchanged. Teacher records reference the starter
lessons by their MongoDB ObjectIds.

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

## Update a lesson

`PUT /lessons/:id` updates the supplied lesson fields for the lesson with the
given MongoDB ObjectId. For example, to set its available spaces to a specific
number:

```http
PUT /lessons/0123456789abcdef01234567
Content-Type: application/json
```

```json
{ "space": 4 }
```

The route also accepts other lesson fields such as `topic`, `location`, and
`price`. A successful request returns the updated lesson; invalid input returns
HTTP `400`, and an unknown lesson ID returns HTTP `404`.

## Check lesson enrolment

`GET /enrolment/:lessonid` returns the total number of spaces purchased for an
existing lesson. It sums the matching `lessonIDs[].spaces` values in the
existing `order` collection and returns `0` when no spaces have been purchased:

```http
GET /enrolment/0123456789abcdef01234567
```

```json
{ "enrolment": 3 }
```

An invalid lesson ID returns HTTP `400`; a valid ID for a lesson that does not
exist returns HTTP `404`.

## Lesson images

Image files in `public/images` are served from `/images`. For example,
`public/images/maths.png` is available at `/images/maths.png`. Current files
are `art.png`, `computer science.png`, `drama.png`, `english.png`, `french.png`,
`maths.png`, `music.png`, `robotics.png`, and `science.png`. The coding lesson
uses `computer science.png`; there is not a chess image yet, so
`/images/chess.png` returns a JSON `404` error.

## Postman requests

Import `postman/CST3144-After-School-API.postman_collection.json` into Postman.
Run `GET all lessons` first; it saves the first lesson's ID to the collection
variable used by the order and update requests. Run `GET all teachers` to save a
teacher ID, then `GET lessons by teacher` to test the association. `GET search
lessons` demonstrates backend search. Run `GET lesson enrolment` to retrieve
the total for the saved lesson ID; create an order first if you want to test a
non-zero total. The collection's `baseUrl` defaults to `http://localhost:3000`;
change it to your deployed API URL when needed. The POST request creates an
order, and the PUT request sets that lesson's spaces to `4`.

## Request logging

The logger middleware writes each request's UTC timestamp, HTTP method, and URL
to the server console.

API validation errors return HTTP `400`, requests for missing lessons return
HTTP `404`, and unknown routes return a JSON `404` response. Unexpected server
errors are logged and return a generic JSON `500` response.
