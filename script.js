// North Star Bakery - Touchstone 4 Interactivity, Validation, and Storage

const STORAGE_KEY = 'nsb_favorites';

const PRODUCTS = [
  {
    id: 'country-sourdough',
    name: 'Country Sourdough & Seeded Loaves',
    category: 'breads',
    price: '$8 - $11',
    description: 'Naturally leavened loaves with a crisp crust for toast, sandwiches, and dinner tables.'
  },
  {
    id: 'pullman-rolls',
    name: 'Sandwich Pullman & Dinner Rolls',
    category: 'breads',
    price: '$6 - $10',
    description: 'Soft everyday bread and pull-apart rolls baked for family lunches and gatherings.'
  },
  {
    id: 'croissants-buns',
    name: 'Croissants, Danishes & Morning Buns',
    category: 'pastries',
    price: '$4 - $6 each',
    description: 'Butter-laminated pastries filled with seasonal fruit, cream, or cinnamon sugar.'
  },
  {
    id: 'pastry-boxes',
    name: 'Assorted Pastry Boxes',
    category: 'pastries',
    price: '$22 - $42',
    description: 'Half-dozen and dozen boxes packed for commuters, office mornings, and weekend guests.'
  },
  {
    id: 'celebration-cakes',
    name: 'Layer & Celebration Cakes',
    category: 'cakes',
    price: '$38 - $85',
    description: 'Made-to-order cakes for birthdays and local events, scheduled through pre-order inquiry.'
  }
];

const CATEGORY_LABELS = {
  all: 'All Items',
  breads: 'Breads',
  pastries: 'Pastries',
  cakes: 'Cakes'
};

let activeCategory = 'all';

/* ---------- Browser Storage Helpers ---------- */

function loadFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveFavorites(favorites) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
}

function getFavoriteProducts() {
  const ids = loadFavorites();
  return PRODUCTS.filter((item) => ids.includes(item.id));
}

/* ---------- Interactive Feature: Products Filter & Favorites ---------- */

function toggleFavorite(productId) {
  const favorites = loadFavorites();
  const index = favorites.indexOf(productId);
  if (index === -1) {
    favorites.push(productId);
  } else {
    favorites.splice(index, 1);
  }
  saveFavorites(favorites);
  renderProducts(activeCategory);
  renderFavoritesPanel();
}

function clearFavorites() {
  saveFavorites([]);
  renderProducts(activeCategory);
  renderFavoritesPanel();
}

function renderCategoryFilters() {
  const container = document.getElementById('filter-controls');
  if (!container) return;

  container.innerHTML = '';
  Object.keys(CATEGORY_LABELS).forEach((key) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = key === activeCategory ? 'filter-btn active' : 'filter-btn';
    btn.textContent = CATEGORY_LABELS[key];
    btn.addEventListener('click', () => {
      activeCategory = key;
      renderCategoryFilters();
      renderProducts(activeCategory);
    });
    container.appendChild(btn);
  });
}

function renderProducts(category) {
  const grid = document.getElementById('product-list');
  if (!grid) return;

  const favorites = loadFavorites();
  const filtered = category === 'all'
    ? PRODUCTS
    : PRODUCTS.filter((item) => item.category === category);

  grid.innerHTML = '';
  filtered.forEach((item) => {
    const isSaved = favorites.includes(item.id);
    const card = document.createElement('article');
    card.className = isSaved ? 'product-card saved' : 'product-card';

    const title = document.createElement('h3');
    title.textContent = `${item.name} (${item.price})`;

    const meta = document.createElement('p');
    meta.className = 'product-category';
    meta.textContent = CATEGORY_LABELS[item.category];

    const desc = document.createElement('p');
    desc.textContent = item.description;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isSaved ? 'fav-btn is-saved' : 'fav-btn';
    btn.textContent = isSaved ? 'Saved in Favorites' : 'Save to Favorites';
    btn.addEventListener('click', () => toggleFavorite(item.id));

    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(desc);
    card.appendChild(btn);
    grid.appendChild(card);
  });
}

function renderFavoritesPanel() {
  const countEl = document.getElementById('fav-count');
  const listEl = document.getElementById('fav-list');
  const clearBtn = document.getElementById('clear-favs-btn');
  if (!countEl || !listEl) return;

  const savedProducts = getFavoriteProducts();
  countEl.textContent = savedProducts.length;
  listEl.innerHTML = '';

  if (savedProducts.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'fav-empty';
    empty.textContent = 'No favorites saved yet. Click "Save to Favorites" on any item below.';
    listEl.appendChild(empty);
    if (clearBtn) clearBtn.style.display = 'none';
    return;
  }

  savedProducts.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'fav-item';

    const span = document.createElement('span');
    span.textContent = `${item.name} (${item.price})`;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-fav-btn';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => toggleFavorite(item.id));

    li.appendChild(span);
    li.appendChild(removeBtn);
    listEl.appendChild(li);
  });

  if (clearBtn) clearBtn.style.display = 'inline-block';
}

/* ---------- Contact Page: Storage Pre-Fill & Form Validation ---------- */

function prefillFavoritesOnContact() {
  const banner = document.getElementById('saved-favorites-banner');
  const itemDetails = document.getElementById('item-details');
  const requestType = document.getElementById('request-type');
  if (!banner || !itemDetails) return;

  const savedProducts = getFavoriteProducts();
  if (savedProducts.length === 0) {
    banner.hidden = true;
    return;
  }

  const names = savedProducts.map((item) => `${item.name} (${item.price})`);
  banner.hidden = false;
  banner.textContent = `Restored ${savedProducts.length} saved favorite(s) from your last visit: ${names.join(', ')}.`;

  if (itemDetails.value.trim() === '') {
    itemDetails.value = `Pre-order request for: ${names.join(', ')}`;
  }
  if (requestType && requestType.value === '') {
    requestType.value = 'pre-order';
  }
}

function showFieldError(inputId, message) {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(`${inputId}-error`);
  if (input) {
    input.classList.add('input-error');
    input.setAttribute('aria-invalid', 'true');
  }
  if (errorEl) {
    errorEl.textContent = message;
  }
}

function clearFieldError(inputId) {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(`${inputId}-error`);
  if (input) {
    input.classList.remove('input-error');
    input.removeAttribute('aria-invalid');
  }
  if (errorEl) {
    errorEl.textContent = '';
  }
}

function validateContactForm(event) {
  event.preventDefault();

  const nameInput = document.getElementById('customer-name');
  const emailInput = document.getElementById('customer-email');
  const dateInput = document.getElementById('pickup-date');
  const typeInput = document.getElementById('request-type');
  const detailsInput = document.getElementById('item-details');
  const statusEl = document.getElementById('form-status');

  const fields = ['customer-name', 'customer-email', 'pickup-date', 'request-type', 'item-details'];
  fields.forEach(clearFieldError);
  if (statusEl) {
    statusEl.textContent = '';
    statusEl.className = 'form-status';
  }

  let isValid = true;

  // Name validation (required + min length)
  const nameVal = nameInput.value.trim();
  if (nameVal === '') {
    showFieldError('customer-name', 'Please enter your name.');
    isValid = false;
  } else if (nameVal.length < 2) {
    showFieldError('customer-name', 'Name must be at least 2 characters.');
    isValid = false;
  }

  // Email validation (required + format)
  const emailVal = emailInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailVal === '') {
    showFieldError('customer-email', 'Please enter your email address.');
    isValid = false;
  } else if (!emailPattern.test(emailVal)) {
    showFieldError('customer-email', 'Please enter a valid email address (for example, name@example.com).');
    isValid = false;
  }

  // Pickup date validation (required + not in past + not Monday)
  const dateVal = dateInput.value;
  if (!dateVal) {
    showFieldError('pickup-date', 'Please choose a pickup date.');
    isValid = false;
  } else {
    const chosen = new Date(`${dateVal}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (chosen < today) {
      showFieldError('pickup-date', 'Pickup date cannot be in the past.');
      isValid = false;
    } else if (chosen.getDay() === 1) {
      showFieldError('pickup-date', 'North Star Bakery is closed on Mondays. Please select Tuesday–Sunday.');
      isValid = false;
    }
  }

  // Request type validation (required)
  if (!typeInput.value) {
    showFieldError('request-type', 'Please select a request type.');
    isValid = false;
  }

  // Item details validation (required + min length)
  const detailsVal = detailsInput.value.trim();
  if (detailsVal === '') {
    showFieldError('item-details', 'Please describe the items or your question.');
    isValid = false;
  } else if (detailsVal.length < 5) {
    showFieldError('item-details', 'Please enter at least 5 characters for item details.');
    isValid = false;
  }

  if (!isValid) {
    if (statusEl) {
      statusEl.textContent = 'Please correct the highlighted fields above before submitting.';
      statusEl.className = 'form-status error';
    }
    return;
  }

  if (statusEl) {
    statusEl.textContent = `Thank you, ${nameVal}! Your ${typeInput.value} request for ${dateVal} is ready to send.`;
    statusEl.className = 'form-status success';
  }
}

/* ---------- Initialize ---------- */

document.addEventListener('DOMContentLoaded', () => {
  // Products page setup
  if (document.getElementById('product-list')) {
    renderCategoryFilters();
    renderProducts(activeCategory);
    renderFavoritesPanel();
    const clearBtn = document.getElementById('clear-favs-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', clearFavorites);
    }
  }

  // Contact page setup
  const form = document.getElementById('contact-form');
  if (form) {
    prefillFavoritesOnContact();
    form.addEventListener('submit', validateContactForm);
    ['customer-name', 'customer-email', 'pickup-date', 'request-type', 'item-details'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => clearFieldError(id));
        el.addEventListener('change', () => clearFieldError(id));
      }
    });
  }
});
