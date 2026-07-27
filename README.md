# Snip — A URL Shortener

A full-stack URL shortener built with Node.js and Express. Paste a long URL,
get a short one back, and track how many times it's been clicked.

![tech](https://img.shields.io/badge/node-Express-green) ![tech](https://img.shields.io/badge/storage-JSON-blue)

## Features

- Shorten any valid URL into a random 6-character code
- Optional **custom short codes** (e.g. `/my-link` instead of `/aZ3kq1`)
- Click tracking — see how many times each link has been visited
- Dashboard listing all created links, sorted by newest first
- Copy-to-clipboard for the generated short link
- Clean REST API you can call from anywhere (Postman, curl, another app)

## Tech stack

| Layer     | Choice                          |
|-----------|----------------------------------|
| Backend   | Node.js + Express                |
| Storage   | A JSON file (`db.json`) — no database setup required |
| Frontend  | Vanilla HTML / CSS / JS           |
| ID generation | [nanoid](https://github.com/ai/nanoid) |

> Why a JSON file instead of a real database? It keeps the project runnable
> anywhere with zero configuration. Swapping it for SQLite/Postgres/MongoDB
> later is a great "v2" upgrade to mention in an interview.

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Start the server
node server.js

# 3. Open your browser
http://localhost:3000
```

## API reference

### `POST /api/shorten`
Create a short link.

```json
// Request body
{ "url": "https://example.com/some/very/long/path", "customCode": "optional" }

// Response
{ "shortCode": "aZ3kq1", "shortUrl": "http://localhost:3000/aZ3kq1", "originalUrl": "https://example.com/..." }
```

### `GET /:code`
Redirects to the original URL and increments the click counter.

### `GET /api/links`
Returns all stored links as JSON, newest first.

## Project structure

```
url-shortener/
├── server.js          # Express server + all API routes
├── db.json             # Flat-file storage for links
├── public/
│   ├── index.html       # Frontend markup
│   ├── style.css        # Styling
│   └── script.js        # Frontend logic (fetch calls, DOM updates)
├── package.json
└── README.md
```

## Ideas for extending this (great for a "v2" talking point)

- Swap the JSON file for a real database (SQLite is a light next step)
- Add user accounts so people only see their own links
- Add link expiration dates
- Add a QR code generator for each short link
- Rate-limit the `/api/shorten` endpoint to prevent abuse
- Deploy it (Render, Railway, or Fly.io all have free tiers) and put the live link on your resume

## Deploying

The easiest free option is [Render](https://render.com):
1. Push this project to a GitHub repo
2. On Render, create a new **Web Service** from that repo
3. Build command: `npm install` — Start command: `node server.js`
4. Done — you'll get a live URL to put on your resume/LinkedIn

## License

MIT — free to use for your own portfolio.
