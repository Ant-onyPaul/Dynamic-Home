/**
 * add-listing.js — handles the add listing form
 * Features: form validation, AI description via Claude API, localStorage save
 */

// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('navToggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      document.querySelector('.nav-links').classList.toggle('open');
    });
  }

  // Navbar scroll
  window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
  });
});

// ── AI Description Generation ────────────────────────────────────────────────
async function generateAIDescription() {
  const title    = document.getElementById('title').value.trim();
  const bedrooms = document.getElementById('bedrooms').value;
  const area     = document.getElementById('area').value;
  const location = document.getElementById('location').value.trim();
  const price    = document.getElementById('price').value;
  const type     = document.getElementById('type').value;

  if (!title && !location && !bedrooms) {
    showMessage('Please fill in at least the title, location, and bedrooms before generating a description.', 'error');
    return;
  }

  const btn = document.getElementById('aiBtn');
  const btnText = document.getElementById('aiBtnText');
  btn.disabled = true;
  btnText.textContent = '✨ Generating…';

  try {
    const prompt = `You are a professional real estate copywriter specializing in Kerala properties.
Write a compelling 2-3 sentence property description for the following listing:
- Title: ${title || 'Property'}
- Location: ${location || 'Chalakudy, Kerala'}
- Bedrooms: ${bedrooms || '?'} BHK
- Area: ${area || '?'} sq ft
- Listing type: For ${type === 'rent' ? 'rent' : 'sale'}
- Price: ₹${parseFloat(price || 0).toLocaleString('en-IN')}

Write warmly, highlighting the location's appeal and the property's best features. Keep it concise and enticing. Do not use generic phrases. Return only the description text, no quotes.`;

    // Call the Anthropic API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();

    if (data.content && data.content[0] && data.content[0].text) {
      document.getElementById('description').value = data.content[0].text.trim();
      showMessage('✨ AI description generated successfully!', 'success');
    } else {
      // Fallback: client-side template
      document.getElementById('description').value = generateFallbackDescription({ title, bedrooms, area, location, type });
      showMessage('Description generated using template (API unavailable).', 'success');
    }
  } catch (err) {
    console.warn('AI API error:', err);
    // Graceful fallback
    document.getElementById('description').value = generateFallbackDescription({
      title: document.getElementById('title').value,
      bedrooms: document.getElementById('bedrooms').value,
      area: document.getElementById('area').value,
      location: document.getElementById('location').value,
      type: document.getElementById('type').value
    });
    showMessage('Description generated using template.', 'success');
  } finally {
    btn.disabled = false;
    btnText.textContent = '✨ Generate AI Description';
  }
}

// Template fallback description
function generateFallbackDescription({ title, bedrooms, area, location, type }) {
  const loc = location || 'Chalakudy, Kerala';
  const beds = bedrooms ? `${bedrooms}-bedroom` : '';
  const sqft = area ? ` spanning ${parseInt(area).toLocaleString()} sq ft` : '';
  const action = type === 'rent' ? 'rent' : 'own';

  const openers = [
    `Discover the perfect opportunity to ${action} this charming ${beds} home in the heart of ${loc}.`,
    `Welcome to this delightful ${beds} property nestled in ${loc}, offering the ideal blend of comfort and convenience.`,
    `A rare chance to ${action} this thoughtfully designed ${beds} residence in ${loc}.`
  ];

  const middles = [
    `The property${sqft} boasts generous living spaces filled with natural light throughout.`,
    `Featuring${sqft} of well-planned living space, this home is ideal for families seeking quality and comfort.`,
    `This beautifully maintained home${sqft} offers a wonderful lifestyle in one of Kerala's most vibrant communities.`
  ];

  const closers = [
    `Perfectly positioned for easy access to local markets, schools, and transport links.`,
    `Located close to all essential amenities, with the natural beauty of Thrissur district right on your doorstep.`,
    `An exceptional property that combines modern living with the warm charm of Kerala's culture and landscape.`
  ];

  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  return `${pick(openers)} ${pick(middles)} ${pick(closers)}`;
}

// ── Form Submission ──────────────────────────────────────────────────────────
function submitListing(event) {
  event.preventDefault();

  const submitBtn = document.getElementById('submitBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving…';

  // Collect form data
  const listing = {
    title:       document.getElementById('title').value.trim(),
    price:       parseFloat(document.getElementById('price').value),
    type:        document.getElementById('type').value,
    location:    document.getElementById('location').value.trim(),
    lat:         parseFloat(document.getElementById('lat').value),
    lng:         parseFloat(document.getElementById('lng').value),
    bedrooms:    parseInt(document.getElementById('bedrooms').value),
    area:        parseInt(document.getElementById('area').value),
    imageUrl:    document.getElementById('imageUrl').value.trim() ||
                 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80',
    description: document.getElementById('description').value.trim() ||
                 generateFallbackDescription({
                   title: document.getElementById('title').value,
                   bedrooms: document.getElementById('bedrooms').value,
                   area: document.getElementById('area').value,
                   location: document.getElementById('location').value,
                   type: document.getElementById('type').value
                 })
  };

  // Validate coordinates
  if (isNaN(listing.lat) || isNaN(listing.lng)) {
    showMessage('Please enter valid latitude and longitude coordinates.', 'error');
    submitBtn.disabled = false;
    submitBtn.textContent = 'List Property on Map →';
    return;
  }

  try {
    saveListing(listing);

    showMessage(`✅ "${listing.title}" has been listed successfully! It will appear on the map.`, 'success');

    // Reset form
    document.getElementById('listingForm').reset();

    // Redirect to homepage after a short delay
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 2000);

  } catch (err) {
    showMessage('Something went wrong saving the listing. Please try again.', 'error');
    console.error(err);
    submitBtn.disabled = false;
    submitBtn.textContent = 'List Property on Map →';
  }
}

// ── Utility ──────────────────────────────────────────────────────────────────
function showMessage(text, type) {
  const el = document.getElementById('formMessage');
  el.textContent = text;
  el.className = `form-message ${type}`;
  el.style.display = 'block';
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  if (type !== 'success') {
    setTimeout(() => { el.style.display = 'none'; }, 5000);
  }
}
