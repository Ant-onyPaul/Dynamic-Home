# 🏡 Dynamic Home Nest

> **Find your next home directly on the map** — a smart real estate platform for the Chalakudy region, Kerala.

---

## ✨ Features

- **Interactive Google Map** — properties displayed as colored markers (🔴 sale / 🟡 rent) centered on Chalakudy, Kerala
- **Property Detail Panel** — click any marker to see full details in a side panel
- **Navigate Button** — opens Google Maps turn-by-turn directions to any property
- **AI Descriptions** — uses Claude AI to auto-generate compelling property descriptions
- **Add Listing Form** — sellers can add properties that appear on the map instantly
- **Filters** — filter by type (sale/rent), bedrooms, and max price
- **Listings Grid** — card-based property browser below the map
- **Responsive Design** — works on desktop, tablet, and mobile

---

## 📁 Project Structure

```
dynamic-home-nest/
│
├── public/                     # Frontend (served by Express)
│   ├── index.html              # Homepage with map
│   ├── add-listing.html        # Add new property form
│   ├── about.html              # About page
│   │
│   ├── css/
│   │   └── style.css           # All styles (warm editorial aesthetic)
│   │
│   └── js/
│       ├── data.js             # Data layer (localStorage CRUD + seed data)
│       ├── script.js           # Map init, markers, filters, side panel
│       └── add-listing.js      # Form handling + AI description
│
├── server.js                   # Node.js + Express backend
├── seed.json                   # Initial listing data (6 Kerala properties)
├── db.json                     # Auto-created on first run (JSON database)
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ installed
- A Google Maps JavaScript API key
- (Optional) Anthropic API key for server-side AI descriptions

### Step 1 — Clone / Download the project
```bash
cd dynamic-home-nest
```

### Step 2 — Install dependencies
```bash
npm install
```

### Step 3 — Add your Google Maps API key

Open `public/index.html` and replace `YOUR_GOOGLE_MAPS_API_KEY`:

```html
<script async defer
  src="https://maps.googleapis.com/maps/api/js?key=YOUR_GOOGLE_MAPS_API_KEY&callback=initMap">
</script>
```

**Get a Google Maps API key:**
1. Go to https://console.cloud.google.com
2. Create a project → Enable **Maps JavaScript API**
3. Create credentials → API Key
4. Restrict key to your domain (recommended)

### Step 4 — (Optional) Add Anthropic API key for server-side AI
```bash
# Create a .env file or set environment variable
export ANTHROPIC_API_KEY=your_key_here
```

> **Note:** The AI description feature also works directly in the browser without a server-side key — it uses the Anthropic API from the client. For production, route through the backend `/api/generate-description` endpoint instead.

### Step 5 — Start the server
```bash
npm start
# or for development with auto-reload:
npm run dev
```

### Step 6 — Open in browser
```
http://localhost:3000
```

---

## 🗺️ How It Works

### Frontend (No Framework)
- Pure HTML, CSS, JavaScript
- **localStorage** used as the primary data store (no backend required for basic use)
- Google Maps JavaScript API for interactive map
- Custom warm earthy map style

### Backend (Optional Enhancement)
- Express REST API at `/api/listings`
- JSON file (`db.json`) as database — easily swap to MongoDB or Supabase
- `/api/generate-description` endpoint wraps Claude AI

### Data Flow
1. Page loads → `data.js` reads from `localStorage`
2. Listings are seeded on first visit (6 sample properties)
3. Markers placed on Google Map via `script.js`
4. New listings from the form are saved to `localStorage` and appear on map immediately
5. (With backend) listings sync to `db.json` via API

---

## 🔌 API Endpoints (Backend)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/listings` | All listings (supports `?type=sale&minBeds=2&maxPrice=10000000`) |
| GET | `/api/listings/:id` | Single listing |
| POST | `/api/listings` | Create new listing |
| DELETE | `/api/listings/:id` | Delete listing |
| POST | `/api/generate-description` | AI description generation |

---

## 🗄️ Database Schema

```json
{
  "id": 1,
  "title": "Riverside 3BHK Villa",
  "price": 8500000,
  "type": "sale",
  "location": "Chalakudy Town, Thrissur, Kerala",
  "lat": 10.3014,
  "lng": 76.3317,
  "bedrooms": 3,
  "area": 1950,
  "imageUrl": "https://...",
  "description": "A stunning...",
  "createdAt": "2025-01-01T00:00:00.000Z"
}
```

---

## 🔄 Upgrading to MongoDB

Replace `db.json` logic in `server.js` with:

```js
const { MongoClient } = require('mongodb');
const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db('dynhomenest');
const listings = db.collection('listings');

// Replace readDB() with: await listings.find({}).toArray()
// Replace writeDB() with: await listings.insertOne(newListing)
```

---

## 🔄 Upgrading to Supabase

```js
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Get all: const { data } = await supabase.from('listings').select('*')
// Insert:  const { data } = await supabase.from('listings').insert([newListing])
```

---

## 🎨 Design System

| Token | Value | Use |
|-------|-------|-----|
| `--cream` | `#FAF7F2` | Page background |
| `--dark` | `#1A1208` | Headings, navbar |
| `--terracotta` | `#D4622A` | Accent, sale markers |
| `--gold` | `#C8931A` | Rent markers, highlights |
| `--ff-display` | Playfair Display | Headlines |
| `--ff-body` | DM Sans | Body text |

---

## 📝 License
MIT — free to use, modify, and distribute.
