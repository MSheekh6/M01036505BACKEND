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

Check that the server is running at `http://localhost:3000/health` when using
the default port.

## Request logging

The logger middleware writes each request's UTC timestamp, HTTP method, and URL
to the server console.
