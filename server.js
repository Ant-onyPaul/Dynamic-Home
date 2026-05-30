/**
 * server.js — Dynamic Home Nest Backend
 * 
 * Tech Stack: Node.js + Express
 * Purpose: Serves static files + REST API for listings
 * Database: JSON file (db.json) — easily swappable to MongoDB/Supabase
 * 
 * SETUP:
 *   npm install
 *   node server.js
 *   → Open http://localhost:3000
 */

const express = require('express');
const fs      = require('fs');
const path    = require('path');
const cors    = require('cors');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Database path ─────────────────────────────────────────────────────────────
const DB_PATH = path.join(__dirname, 'db.json');

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── DB helpers ────────────────────────────────────────────────────────────────
function readDB() {
  if (!fs.existsSync(DB_PATH)) {
    const seed = require('./seed.json');
    fs.writeFileSync(DB_PATH, JSON.stringify({ listings: seed }, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// ── API Routes ────────────────────────────────────────────────────────────────

/**
 * GET /api/listings
 * Returns all listings. Supports query params: type, minBeds, maxPrice
 */
app.get('/api/listings', (req, res) => {
  try {
    let { listings } = readDB();
    const { type, minBeds, maxPrice } = req.query;

    if (type && type !== 'all') {
      listings = listings.filter(l => l.type === type);
    }
    if (minBeds) {
      listings = listings.filter(l => l.bedrooms >= parseInt(minBeds));
    }
    if (maxPrice) {
      listings = listings.filter(l => l.price <= parseFloat(maxPrice));
    }

    res.json({ success: true, count: listings.length, listings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/listings/:id
 * Returns a single listing by ID
 */
app.get('/api/listings/:id', (req, res) => {
  try {
    const { listings } = readDB();
    const listing = listings.find(l => l.id === parseInt(req.params.id));

    if (!listing) {
      return res.status(404).json({ success: false, error: 'Listing not found' });
    }

    res.json({ success: true, listing });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/listings
 * Create a new listing
 * Body: { title, price, type, location, lat, lng, bedrooms, area, imageUrl, description }
 */
app.post('/api/listings', (req, res) => {
  try {
    const db = readDB();
    const { title, price, type, location, lat, lng, bedrooms, area, imageUrl, description } = req.body;

    // Validation
    if (!title || !price || !location || !lat || !lng || !bedrooms || !area) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: title, price, location, lat, lng, bedrooms, area'
      });
    }

    // Auto-increment ID
    const maxId = db.listings.reduce((m, l) => Math.max(m, l.id || 0), 0);

    const newListing = {
      id: maxId + 1,
      title: title.trim(),
      price: parseFloat(price),
      type: type || 'sale',
      location: location.trim(),
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      bedrooms: parseInt(bedrooms),
      area: parseInt(area),
      imageUrl: imageUrl || '',
      description: description || '',
      createdAt: new Date().toISOString()
    };

    db.listings.push(newListing);
    writeDB(db);

    res.status(201).json({ success: true, listing: newListing });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * DELETE /api/listings/:id
 * Delete a listing by ID
 */
app.delete('/api/listings/:id', (req, res) => {
  try {
    const db = readDB();
    const idx = db.listings.findIndex(l => l.id === parseInt(req.params.id));

    if (idx === -1) {
      return res.status(404).json({ success: false, error: 'Listing not found' });
    }

    db.listings.splice(idx, 1);
    writeDB(db);

    res.json({ success: true, message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/generate-description
 * Uses Claude AI to generate a property description
 * Requires ANTHROPIC_API_KEY in environment
 */
app.post('/api/generate-description', async (req, res) => {
  try {
    const { title, bedrooms, area, location, type, price } = req.body;
    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return res.json({
        success: true,
        description: generateFallbackDescription({ title, bedrooms, area, location, type }),
        source: 'template'
      });
    }

    const prompt = `You are a professional real estate copywriter specializing in Kerala properties.
Write a compelling 2-3 sentence property description for:
- Title: ${title || 'Property'}
- Location: ${location || 'Chalakudy, Kerala'}
- Bedrooms: ${bedrooms || '?'} BHK
- Area: ${area || '?'} sq ft
- Type: For ${type === 'rent' ? 'rent' : 'sale'}
- Price: ₹${parseFloat(price || 0).toLocaleString('en-IN')}

Return only the description text, no quotes or extra formatting.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();

    if (data.content && data.content[0]) {
      res.json({ success: true, description: data.content[0].text.trim(), source: 'ai' });
    } else {
      throw new Error('Invalid API response');
    }

  } catch (err) {
    // Graceful fallback
    res.json({
      success: true,
      description: generateFallbackDescription(req.body),
      source: 'template'
    });
  }
});

// Fallback description (mirrors client-side logic)
function generateFallbackDescription({ title, bedrooms, area, location, type }) {
  const loc  = location || 'Chalakudy, Kerala';
  const beds = bedrooms ? `${bedrooms}-bedroom` : '';
  const sqft = area ? ` spanning ${parseInt(area).toLocaleString()} sq ft` : '';
  const action = type === 'rent' ? 'rent' : 'own';

  return `Discover the perfect opportunity to ${action} this charming ${beds} home in ${loc}. The property${sqft} offers generous, light-filled living spaces with quality finishes throughout. Conveniently located close to all essential amenities in the Thrissur district of Kerala.`;
}

// ── Serve index.html for all non-API routes ───────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start Server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║     Dynamic Home Nest Server         ║
  ║     Running at http://localhost:${PORT}  ║
  ╚══════════════════════════════════════╝
  `);
});

module.exports = app;
