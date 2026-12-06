# After-school Activities API

Express.js backend for the coursework app. Lesson records are read from the `afterschool.lessons` MongoDB collection, and lesson images are served from `/images`.

## Run locally

1. Copy `.env.example` to `.env` and replace the placeholders in `MONGODB_URI` with your MongoDB Atlas connection string. Keep `.env` private; it is ignored by Git.
2. Install dependencies with `npm install`.
3. Run `npm run seed` once to add the 12 example lessons. The script refuses to insert anything if the collection already contains lessons.
4. Start the server with `npm run dev`.
5. Open `http://localhost:8080/lessons` to confirm that the API returns lesson data.

## Deploy on Render

Create a Web Service from this repository, use `npm install` as the build command and `npm start` as the start command, and set `MONGODB_URI` in the service's environment settings. Do not commit the real connection string. Render supplies the `PORT` environment variable automatically.
