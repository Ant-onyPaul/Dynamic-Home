/**
 * data.js — House listings data store
 * Acts as a lightweight in-browser database using localStorage.
 * The initial seed data is pre-loaded if no data exists yet.
 */

const STORAGE_KEY = 'dynhomenest_listings';

// ── Seed data: houses around Chalakudy, Kerala ──────────────────────────────
const SEED_LISTINGS = [
  {
    id: 1,
    title: "Riverside 3BHK Villa",
    price: 8500000,
    type: "sale",
    location: "Chalakudy Town, Thrissur, Kerala",
    lat: 10.3014,
    lng: 76.3317,
    bedrooms: 3,
    area: 1950,
    imageUrl: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80",
    description: "A stunning riverside villa nestled in the heart of Chalakudy. Features a spacious garden, modular kitchen, and premium finishes throughout. Walking distance from the famous Chalakudy River, offering serene waterfront views."
  },
  {
    id: 2,
    title: "Modern 2BHK Apartment",
    price: 4200000,
    type: "sale",
    location: "Irinjalakuda, Thrissur, Kerala",
    lat: 10.3427,
    lng: 76.2123,
    bedrooms: 2,
    area: 1100,
    imageUrl: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    description: "A sleek modern apartment in Irinjalakuda with open floor plan, premium tiles, and a private balcony. Located minutes from Irinjalakuda railway station and main market. Ideal for young families or working professionals."
  },
  {
    id: 3,
    title: "Spacious 4BHK Bungalow",
    price: 12000000,
    type: "sale",
    location: "Kodakara, Thrissur, Kerala",
    lat: 10.3620,
    lng: 76.3880,
    bedrooms: 4,
    area: 2800,
    imageUrl: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
    description: "Grand 4-bedroom bungalow in the scenic outskirts of Kodakara. Featuring a private terrace, attached garage, and lush landscaped garden. Built with premium materials, this property is ideal for a large family seeking space and luxury."
  },
  {
    id: 4,
    title: "Cozy 1BHK Studio Flat",
    price: 9500,
    type: "rent",
    location: "Chalakudy Bus Stand Area, Kerala",
    lat: 10.2990,
    lng: 76.3400,
    bedrooms: 1,
    area: 650,
    imageUrl: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
    description: "A beautifully maintained studio apartment right in the heart of Chalakudy. Fully furnished with a compact kitchen, attached bathroom, and fast WiFi. Perfect for working individuals or students. Utilities included in rent."
  },
  {
    id: 5,
    title: "Heritage 3BHK House",
    price: 7800000,
    type: "sale",
    location: "Mala, Thrissur, Kerala",
    lat: 10.2773,
    lng: 76.4556,
    bedrooms: 3,
    area: 1750,
    imageUrl: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80",
    description: "A charming traditional Kerala-style home in the quiet town of Mala. Features original tile flooring, wooden ceilings, an inner courtyard, and a large backyard. An extraordinary opportunity to own a piece of heritage architecture."
  },
  {
    id: 6,
    title: "Gated 2BHK Flat for Rent",
    price: 14000,
    type: "rent",
    location: "Chalakudy NH Bypass, Kerala",
    lat: 10.3100,
    lng: 76.3200,
    bedrooms: 2,
    area: 1050,
    imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80",
    description: "A bright, airy 2BHK flat in a secure gated community along the NH Bypass. Comes with 24-hour security, covered parking, power backup, and a children's play area. Ideal for families relocating to the Chalakudy area."
  }
];

/**
 * Get all listings from localStorage (or seed if first run)
 */
function getListings() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    // First time: seed with default data
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_LISTINGS));
    return [...SEED_LISTINGS];
  }
  return JSON.parse(raw);
}

/**
 * Save a new listing and return the updated array
 */
function saveListing(listing) {
  const all = getListings();
  // Auto-increment ID
  const maxId = all.reduce((m, l) => Math.max(m, l.id || 0), 0);
  listing.id = maxId + 1;
  all.push(listing);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  return listing;
}

/**
 * Format price for display
 */
function formatPrice(price, type) {
  if (type === 'rent') {
    return `₹${price.toLocaleString('en-IN')}/mo`;
  }
  if (price >= 10000000) {
    return `₹${(price / 10000000).toFixed(2)} Cr`;
  } else if (price >= 100000) {
    return `₹${(price / 100000).toFixed(1)} L`;
  }
  return `₹${price.toLocaleString('en-IN')}`;
}
