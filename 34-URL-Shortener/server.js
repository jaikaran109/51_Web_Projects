/* URL Shortener Server - Node.js/Express backend */
const express = require('express');
const validator = require('validator');
const shortid = require('shortid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'links.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let links = [];
try {
  const raw = fs.readFileSync(DATA_FILE);
  links = JSON.parse(raw);
  if (!Array.isArray(links)) {
    throw new Error('Link data must be a JSON array.');
  }
} catch (error) {
  if (error.code !== 'ENOENT') {
    throw error;
  }
}

app.get('/api/links', (req, res) => {
  res.json(links);
});

app.post('/api/shorten', (req, res) => {
  const { url } = req.body || {};
  if (typeof url !== 'string' || !url.trim()) {
    return res.status(400).json({ error: 'URL is required.' });
  }
  const normalizedUrl = url.trim();
  if (!validator.isURL(normalizedUrl, { protocols: ['http', 'https'], require_tld: true })) {
    return res.status(400).json({ error: 'Please enter a valid URL (http/https).' });
  }
  const existing = links.find(link => link.original === normalizedUrl);
  if (existing) {
    return res.json(existing);
  }
  const code = shortid.generate();
  const shortLink = req.protocol + '://' + req.get('host') + '/' + code;
  const entry = { code, original: normalizedUrl, short: shortLink, clicks: 0 };
  links.push(entry);
  saveLinks();
  res.json(entry);
});

app.delete('/api/links', (req, res) => {
  links = [];
  saveLinks();
  res.json({ message: 'All links removed.' });
});

app.delete('/api/links/:code', (req, res) => {
  const index = links.findIndex(link => link.code === req.params.code);
  if (index === -1) {
    return res.status(404).json({ error: 'Link not found.' });
  }
  const [removed] = links.splice(index, 1);
  saveLinks();
  res.json({ message: 'Link removed.', link: removed });
});

app.get('/:code', (req, res) => {
  const code = req.params.code;
  const entry = links.find(link => link.code === code);
  if (!entry) {
    return res.status(404).send('Unknown short code. No link found.');
  }
  entry.clicks++;
  saveLinks();
  res.redirect(entry.original);
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

function saveLinks() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(links, null, 2));
}

app.listen(PORT, () => {
  console.log('URL Shortener server running at http://localhost:' + PORT);
  console.log('Open http://localhost:' + PORT + ' in your browser.');
});
