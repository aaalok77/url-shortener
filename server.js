const express = require('express');
const { nanoid } = require('nanoid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');

// --- Simple JSON file "database" ---
// In a real production app you'd swap this for Postgres/MongoDB/etc,
// but a JSON file keeps this project dependency-free and easy to run anywhere.

function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({}));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- API: create a short URL ---
app.post('/api/shorten', (req, res) => {
  const { url, customCode } = req.body;

  if (!url || !isValidUrl(url)) {
    return res.status(400).json({ error: 'Please provide a valid URL (include http:// or https://)' });
  }

  const db = readDB();

  // Allow custom short codes, but check they aren't taken
  let code = customCode && customCode.trim() ? customCode.trim() : nanoid(6);
  if (db[code]) {
    return res.status(409).json({ error: 'That custom code is already taken' });
  }

  db[code] = {
    originalUrl: url,
    createdAt: new Date().toISOString(),
    clicks: 0
  };
  writeDB(db);

  res.json({
    shortCode: code,
    shortUrl: `${req.protocol}://${req.get('host')}/${code}`,
    originalUrl: url
  });
});

// --- API: list all links (for the dashboard) ---
app.get('/api/links', (req, res) => {
  const db = readDB();
  const links = Object.entries(db)
    .map(([code, data]) => ({ code, ...data }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(links);
});

// --- Redirect route: the actual "shortening" magic ---
app.get('/:code', (req, res) => {
  const db = readDB();
  const entry = db[req.params.code];

  if (!entry) {
    return res.status(404).send('Short link not found');
  }

  entry.clicks += 1;
  writeDB(db);

  res.redirect(entry.originalUrl);
});

function isValidUrl(str) {
  try {
    new URL(str);
    return true;
  } catch {
    return false;
  }
}

app.listen(PORT, () => {
  console.log(`URL shortener running at http://localhost:${PORT}`);
});
