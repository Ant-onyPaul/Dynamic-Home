/**
 * script.js — Dynamic Home Nest
 * Handles: Google Maps init, markers, filters, side panel, listing cards
 */

let map;
let markers = [];
let allListings = [];
let activeInfoWindow = null;

// ── Map Initialization (called by Google Maps API callback) ─────────────────
function initMap() {
  // Center map on Chalakudy, Kerala
  const CHALAKUDY = { lat: 10.3014, lng: 76.3317 };

  map = new google.maps.Map(document.getElementById('map'), {
    center: CHALAKUDY,
    zoom: 12,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: true,
    styles: mapStyle()
  });

  // Load listings and place markers
  allListings = getListings();
  updateListingsCount();
  renderMarkers(allListings);
  renderCards(allListings);
}

// ── Render Markers ───────────────────────────────────────────────────────────
function renderMarkers(listings) {
  // Clear old markers
  markers.forEach(m => m.setMap(null));
  markers = [];

  listings.forEach(listing => {
    const marker = new google.maps.Marker({
      position: { lat: listing.lat, lng: listing.lng },
      map: map,
      title: listing.title,
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: listing.type === 'sale' ? '#D4622A' : '#C8931A',
        fillOpacity: 1,
        strokeColor: '#fff',
        strokeWeight: 2.5
      },
      animation: google.maps.Animation.DROP
    });

    // Click: show side panel
    marker.addListener('click', () => {
      showPropertyPanel(listing);
      // Bounce animation
      marker.setAnimation(google.maps.Animation.BOUNCE);
      setTimeout(() => marker.setAnimation(null), 1400);
    });

    markers.push(marker);
  });
}

// ── Side Panel ───────────────────────────────────────────────────────────────
function showPropertyPanel(listing) {
  const panel = document.getElementById('sidePanel');
  const title = document.getElementById('panelTitle');
  const body  = document.getElementById('panelBody');

  title.textContent = listing.title;

  const badgeClass = listing.type === 'sale' ? 'badge-sale' : 'badge-rent';
  const badgeText  = listing.type === 'sale' ? 'For Sale' : 'For Rent';
  const imgSrc = listing.imageUrl || 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&q=80';

  body.innerHTML = `
    <div class="property-detail">
      <img src="${imgSrc}" alt="${listing.title}" onerror="this.src='https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&q=80'"/>
      <div class="detail-body">
        <span class="detail-badge ${badgeClass}">${badgeText}</span>
        <h2 class="detail-title">${listing.title}</h2>
        <div class="detail-price">${formatPrice(listing.price, listing.type)}</div>
        <div class="detail-location">📍 ${listing.location}</div>
        <div class="detail-meta">
          <div class="meta-chip">🛏️ ${listing.bedrooms} BHK</div>
          <div class="meta-chip">📐 ${listing.area.toLocaleString()} sq ft</div>
        </div>
        <p class="detail-desc">${listing.description || 'No description available.'}</p>
        <button class="navigate-btn" onclick="navigateTo(${listing.lat}, ${listing.lng})">
          🧭 Navigate to Property
        </button>
      </div>
    </div>
  `;

  panel.classList.add('open');

  // Pan map to marker
  map.panTo({ lat: listing.lat, lng: listing.lng });
}

function closePanel() {
  document.getElementById('sidePanel').classList.remove('open');
}

// ── Navigate Button ──────────────────────────────────────────────────────────
function navigateTo(lat, lng) {
  const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
  window.open(url, '_blank');
}

// ── Listing Cards ────────────────────────────────────────────────────────────
function renderCards(listings) {
  const grid = document.getElementById('listingsGrid');
  if (!grid) return;

  if (listings.length === 0) {
    grid.innerHTML = '<div class="no-results">No properties match your filters. Try adjusting your criteria.</div>';
    return;
  }

  grid.innerHTML = listings.map((l, i) => {
    const imgSrc = l.imageUrl || 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&q=80';
    return `
      <div class="property-card" style="animation-delay:${i * 0.08}s" onclick="focusListing(${l.id})">
        <div class="card-img-wrap">
          <img src="${imgSrc}" alt="${l.title}" loading="lazy"
               onerror="this.src='https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&q=80'"/>
          <span class="card-badge ${l.type}">${l.type === 'sale' ? 'For Sale' : 'For Rent'}</span>
        </div>
        <div class="card-body">
          <div class="card-title">${l.title}</div>
          <div class="card-location">📍 ${l.location}</div>
          <div class="card-meta">
            <span class="card-chip">🛏️ ${l.bedrooms} BHK</span>
            <span class="card-chip">📐 ${l.area.toLocaleString()} sq ft</span>
          </div>
          <div class="card-footer">
            <span class="card-price">${formatPrice(l.price, l.type)}</span>
            <button class="card-view-btn" onclick="event.stopPropagation(); focusListing(${l.id})">View →</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Focus a listing: pan map and open panel
function focusListing(id) {
  const listing = allListings.find(l => l.id === id);
  if (!listing) return;

  // Scroll to map
  document.getElementById('mapSection').scrollIntoView({ behavior: 'smooth' });

  setTimeout(() => {
    showPropertyPanel(listing);
    map.panTo({ lat: listing.lat, lng: listing.lng });
    map.setZoom(15);
  }, 400);
}

// ── Filters ──────────────────────────────────────────────────────────────────
function applyFilters() {
  const type  = document.getElementById('filterType').value;
  const beds  = document.getElementById('filterBeds').value;
  const price = parseFloat(document.getElementById('filterPrice').value) * 100000 || Infinity;

  const filtered = allListings.filter(l => {
    if (type !== 'all' && l.type !== type) return false;
    if (beds !== 'all') {
      if (beds === '4' && l.bedrooms < 4) return false;
      if (beds !== '4' && l.bedrooms !== parseInt(beds)) return false;
    }
    if (l.type === 'sale' && l.price > price) return false;
    return true;
  });

  renderMarkers(filtered);
  renderCards(filtered);
}

function resetFilters() {
  document.getElementById('filterType').value  = 'all';
  document.getElementById('filterBeds').value  = 'all';
  document.getElementById('filterPrice').value = '';
  renderMarkers(allListings);
  renderCards(allListings);
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function updateListingsCount() {
  const el = document.getElementById('totalListings');
  if (el) el.textContent = allListings.length;
}

function scrollToMap() {
  document.getElementById('mapSection').scrollIntoView({ behavior: 'smooth' });
}

// Navbar scroll shadow
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
});

// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('navToggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      document.querySelector('.nav-links').classList.toggle('open');
    });
  }
});

// ── Custom Map Style (warm earthy palette) ───────────────────────────────────
function mapStyle() {
  return [
    { elementType: 'geometry', stylers: [{ color: '#f5efe6' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#5c3d1e' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#faf7f2' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#a8c5da' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#e0d4c3' }] },
    { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#d4c4ad' }] },
    { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#c8931a' }] },
    { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#b07a10' }] },
    { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#e8ddd0' }] },
    { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#c8ddc8' }] },
    { featureType: 'transit.station', elementType: 'geometry', stylers: [{ color: '#dfd2ae' }] },
    { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#c9b08e' }] }
  ];
}
