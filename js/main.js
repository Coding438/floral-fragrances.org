// ===== Floral Fragrance – Storefront =====
// Loads products from SheetDB (via config.js). Falls back to sample data.

let products = [];
let cart = JSON.parse(localStorage.getItem('floralCart')) || [];

/** Treat active flexibly: yes / true / 1 / visible / "Yes – Visible" etc. */
function parseActive(val) {
  if (val === true || val === 1) return true;
  if (val === false || val === 0) return false;
  const s = String(val ?? 'yes').toLowerCase().trim();
  if (!s) return true;
  if (s === 'no' || s === 'false' || s === '0' || s === 'hidden' || s.startsWith('no')) return false;
  // yes, true, 1, "yes – visible", "Yes – Visible", etc.
  return true;
}


// Sample fallback when SheetDB is not configured
const fallbackProducts = [
  {
    id: 1, name: "Amber Oud", range: "Executive Range", price: 2750, oldPrice: null,
    image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=500&q=80",
    badge: null, description: "A classic amber-spicy fragrance with warm oud, citrus and rose.",
    notes: ["Lemon", "Fig", "Rose", "Oud", "Amber"], testerPrice: 960, stock: 50, active: true
  },
  {
    id: 2, name: "Catch 22", range: "Executive Range", price: 1990, oldPrice: 2390,
    image: "https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=500&q=80",
    badge: "Sale", description: "Chypre fruity fragrance with bergamot, pineapple and woody base.",
    notes: ["Bergamot", "Pineapple", "Apple", "Patchouli", "Musk", "Vanilla"], testerPrice: 700, stock: 40, active: true
  },
  {
    id: 3, name: "Iqbal", range: "Poetic Range", price: 1610, oldPrice: 1790,
    image: "https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=500&q=80",
    badge: "Sale", description: "Refined oriental scent inspired by the great poet.",
    notes: ["Saffron", "Rose", "Oud", "Sandalwood", "Amber"], testerPrice: 560, stock: 30, active: true
  },
  {
    id: 4, name: "Summer Story", range: "Executive Range", price: 2500, oldPrice: null,
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=500&q=80",
    badge: "New", description: "Bright grapefruit and lavender into pineapple, cardamom and tonka.",
    notes: ["Grapefruit", "Lavender", "Pineapple", "Cardamom", "Tonka"], testerPrice: 875, stock: 25, active: true
  },
  {
    id: 5, name: "Hustle 22", range: "Executive Range", price: 2250, oldPrice: null,
    image: "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?w=500&q=80",
    badge: null, description: "Bold aromatic fougere for the modern professional.",
    notes: ["Bergamot", "Pepper", "Lavender", "Vetiver", "Cedar"], testerPrice: 790, stock: 35, active: true
  },
  {
    id: 6, name: "Merry Me", range: "Executive Range", price: 1890, oldPrice: null,
    image: "https://images.unsplash.com/photo-1619994403073-2cec844b8e63?w=500&q=80",
    badge: null, description: "Romantic floral composition, elegant and approachable.",
    notes: ["Jasmine", "Rose", "Peony", "Vanilla", "Musk"], testerPrice: 660, stock: 20, active: true
  },
  {
    id: 7, name: "Faiz", range: "Poetic Range", price: 5990, oldPrice: 6300,
    image: "https://images.unsplash.com/photo-1588405748880-12d1d2a59db9?w=500&q=80",
    badge: "Sale", description: "Luxurious oud-based masterpiece from the Poetic Range.",
    notes: ["Oud", "Rose", "Saffron", "Amber", "Musk"], testerPrice: 2100, stock: 15, active: true
  },
  {
    id: 8, name: "Hisar", range: "Poetic Range", price: 1490, oldPrice: 1650,
    image: "https://images.unsplash.com/photo-1563170351-be82bc888aa4?w=500&q=80",
    badge: "Sale", description: "Strong, grounded woody scent with oriental undertones.",
    notes: ["Cedar", "Incense", "Oud", "Leather", "Spice"], testerPrice: 520, stock: 28, active: true
  }
];

// ---------- Load products from SheetDB ----------
async function loadProducts() {
  if (typeof CONFIG !== 'undefined' && CONFIG.productsUrl) {
    try {
      const res = await fetch(CONFIG.productsUrl);
      if (!res.ok) throw new Error('SheetDB error');
      const data = await res.json();
      // Build list, skip empty rows, always assign STABLE unique ids
      // Stable key = name slug (so same product always gets same link)
      const usedIds = new Set();
      let seq = 1;
      products = (Array.isArray(data) ? data : [])
        .map((p, idx) => {
          const name = (p.name || '').trim();
          if (!name) return null; // skip empty rows

          // Stable unique id: prefer sheet id if unique, else name-based slug, else sequence
          let id = String(p.id || '').trim();
          const nameSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('p' + idx);

          if (!id || usedIds.has(id)) {
            // use name slug if not taken, otherwise sequential
            if (!usedIds.has(nameSlug)) {
              id = nameSlug;
            } else {
              while (usedIds.has(String(seq))) seq++;
              id = String(seq);
              seq++;
            }
          }
          usedIds.add(id);

          return {
            id: id,
            name: name,
            range: (p.range || '').trim(),
            price: parseFloat(p.price) || 0,
            oldPrice: p.oldPrice && p.oldPrice !== '' ? parseFloat(p.oldPrice) : null,
            image: p.image || '',
            image2: p.image2 || '',
            image3: p.image3 || '',
            badge: p.badge && p.badge !== '' ? p.badge : null,
            description: p.description || '',
            notes: p.notes ? String(p.notes).split('|').map(n => n.trim()).filter(Boolean) : [],
            testerPrice: p.testerPrice && p.testerPrice !== '' ? parseFloat(p.testerPrice) : Math.round((parseFloat(p.price) || 0) * 0.35),
            stock: parseInt(p.stock) || 0,
            active: parseActive(p.active)
          };
        })
        .filter(p => p && p.active);
      console.log('Loaded', products.length, 'products from SheetDB');
      return;
    } catch (e) {
      console.warn('SheetDB load failed, using fallback', e);
    }
  }
  products = [...fallbackProducts];
}

// ---------- Cart ----------
function saveCart() {
  localStorage.setItem('floralCart', JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  const countEls = document.querySelectorAll('.cart-count');
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  countEls.forEach(el => el.textContent = totalItems);

  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  if (!container) return;

  if (!cart.length) {
    container.innerHTML = '<div class="empty-cart"><p>Your cart is empty</p></div>';
    if (totalEl) totalEl.textContent = 'Rs. 0';
    return;
  }

  container.innerHTML = cart.map((item, idx) => {
    const p = products.find(pr => String(pr.id) === String(item.id));
    if (!p) return '';
    const unit = item.isTester ? (p.testerPrice || Math.round(p.price * 0.35)) : p.price;
    const label = item.isTester ? `${p.name} (Tester)` : p.name;
    return `
      <div class="cart-item">
        <img src="${p.image}" alt="${p.name}">
        <div class="cart-item-info">
          <h4>${label}</h4>
          <div class="price">Rs. ${unit.toLocaleString()}</div>
          <div class="qty-controls">
            <button onclick="changeQtyByIndex(${idx}, -1)">−</button>
            <span>${item.qty}</span>
            <button onclick="changeQtyByIndex(${idx}, 1)">+</button>
            <button onclick="removeFromCartByIndex(${idx})" style="margin-left:10px;border:none;color:#b91c1c;background:none;cursor:pointer;">Remove</button>
          </div>
        </div>
      </div>`;
  }).join('');

  const total = cart.reduce((sum, item) => {
    const p = products.find(pr => String(pr.id) === String(item.id));
    if (!p) return sum;
    const unit = item.isTester ? (p.testerPrice || Math.round(p.price * 0.35)) : p.price;
    return sum + unit * item.qty;
  }, 0);
  if (totalEl) totalEl.textContent = `Rs. ${total.toLocaleString()}`;
}

function addToCart(id, qty = 1, isTester = false) {
  const existing = cart.find(i => String(i.id) === String(id) && !!i.isTester === isTester);
  if (existing) existing.qty += qty;
  else cart.push({ id, qty, isTester });
  saveCart();
  showToast(isTester ? 'Tester added to cart' : 'Added to cart');
}

function changeQtyByIndex(idx, delta) {
  if (!cart[idx]) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  saveCart();
}

function removeFromCartByIndex(idx) {
  cart.splice(idx, 1);
  saveCart();
}

function openCart() {
  document.getElementById('cart-overlay')?.classList.add('open');
}

function closeCart() {
  document.getElementById('cart-overlay')?.classList.remove('open');
}

function showToast(msg) {
  let t = document.querySelector('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// ---------- Product render ----------
function renderProducts(containerId, list = products) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!list.length) {
    el.innerHTML = '<p style="color:#6b6b6b;padding:20px 0;">No products in this section yet.</p>';
    return;
  }
  el.innerHTML = list.map(p => {
    const pid = encodeURIComponent(String(p.id));
    const pname = encodeURIComponent(String(p.name));
    const href = `product.html?id=${pid}&name=${pname}`;
    const safeId = String(p.id).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    const waMsg = encodeURIComponent(`Hi! I'm interested in ${p.name} (Rs. ${p.price.toLocaleString()}). Can you help me?`);
    const waUrl = `https://wa.me/923001234567?text=${waMsg}`;
    return `
    <div class="product-card">
      <div class="product-img">
        ${p.badge ? `<span class="badge ${p.badge === 'New' ? 'new' : ''}">${p.badge}</span>` : ''}
        <a href="${href}"><img src="${p.image}" alt="${escHtml(p.name)}" loading="lazy"></a>
        <button class="quick-view-btn" onclick="openProductPopup('${safeId}')">Quick View</button>
      </div>
      <div class="product-info">
        <div class="product-range">${escHtml(p.range)}</div>
        <a href="${href}"><h3 class="product-title">${escHtml(p.name)}</h3></a>
        <div class="product-price">
          ${p.oldPrice ? `<span class="old">Rs. ${p.oldPrice.toLocaleString()}</span>` : ''}
          <span class="${p.oldPrice ? 'sale' : ''}">Rs. ${p.price.toLocaleString()}</span>
        </div>
        <div class="card-actions">
          <button class="add-to-cart" onclick="openProductPopup('${safeId}')">Add to Cart</button>
          <a class="card-wa-btn" href="${waUrl}" target="_blank" title="Order via WhatsApp"><i class="fab fa-whatsapp"></i></a>
        </div>
      </div>
    </div>`;
  }).join('');
}

// ---------- Product Popup (quick view on same page) ----------
function ensureProductPopup() {
  if (document.getElementById('product-popup-overlay')) return;
  const overlay = document.createElement('div');
  overlay.id = 'product-popup-overlay';
  overlay.className = 'product-popup-overlay';
  overlay.onclick = function(e) { if (e.target === this) closeProductPopup(); };
  overlay.innerHTML = `
    <div class="product-popup" role="dialog" aria-modal="true">
      <button class="product-popup-close" onclick="closeProductPopup()" aria-label="Close">&times;</button>
      <div class="product-popup-body" id="product-popup-body"></div>
    </div>`;
  document.body.appendChild(overlay);
}

function openProductPopup(productId) {
  const product = products.find(p => String(p.id) === String(productId));
  if (!product) {
    showToast('Product not found');
    return;
  }
  ensureProductPopup();
  const testerPrice = product.testerPrice || Math.round(product.price * 0.35);
  const safeId = String(product.id).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

  const thumbs = [];
  if (product.image) thumbs.push(product.image);
  if (product.image2) thumbs.push(product.image2);
  if (product.image3) thumbs.push(product.image3);

  document.getElementById('product-popup-body').innerHTML = `
    <div class="product-popup-gallery">
      <img src="${product.image}" alt="${escHtml(product.name)}" id="popup-main-img">
      ${thumbs.length > 1 ? `
      <div class="product-popup-thumbs">
        ${thumbs.map((src, i) => `
          <img src="${src}" alt="" class="${i === 0 ? 'active' : ''}"
            onclick="document.getElementById('popup-main-img').src=this.src; this.parentElement.querySelectorAll('img').forEach(x=>x.classList.remove('active')); this.classList.add('active');">
        `).join('')}
      </div>` : ''}
    </div>
    <div class="product-popup-info">
      <div class="product-popup-range">${escHtml(product.range)}</div>
      <h2>${escHtml(product.name)}</h2>
      <div class="product-popup-price" id="popup-price">
        ${product.oldPrice ? `<span class="old">Rs. ${product.oldPrice.toLocaleString()}</span>` : ''}
        Rs. <span id="popup-price-value">${product.price.toLocaleString()}</span>
      </div>
      ${product.description ? `<p class="product-popup-desc">${escHtml(product.description)}</p>` : ''}
      ${product.notes && product.notes.length ? `
      <div class="product-popup-notes">
        <h4>Fragrance Notes</h4>
        ${product.notes.map(n => `<span>${escHtml(n)}</span>`).join('')}
      </div>` : ''}
      <div class="product-popup-size">
        <h4>Select Size</h4>
        <div class="size-btns">
          <label class="size-option">
            <input type="radio" name="popup-size" value="full" data-price="${product.price}" checked
              onchange="document.getElementById('popup-price-value').textContent=Number(this.dataset.price).toLocaleString()">
            <span class="size-label">Full Size</span>
          </label>
          <label class="size-option">
            <input type="radio" name="popup-size" value="tester" data-price="${testerPrice}"
              onchange="document.getElementById('popup-price-value').textContent=Number(this.dataset.price).toLocaleString()">
            <span class="size-label">Tester — Rs. ${testerPrice.toLocaleString()}</span>
          </label>
        </div>
      </div>
      <div class="product-popup-actions">
        <input type="number" id="popup-qty" value="1" min="1" style="width:70px;padding:12px;text-align:center;border:1px solid #ddd;border-radius:4px;">
        <button class="btn btn-gold" onclick="popupAddToCart('${safeId}')">Add to Cart</button>
        <button class="btn btn-buy-now" onclick="popupBuyNow('${safeId}')">Buy Now</button>
      </div>
      <p class="product-popup-perks">✓ Free shipping above Rs. 3,000 &nbsp;·&nbsp; ✓ 15 Days Returns</p>
    </div>`;

  const overlay = document.getElementById('product-popup-overlay');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeProductPopup() {
  const overlay = document.getElementById('product-popup-overlay');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

function getPopupSize() {
  return document.querySelector('input[name="popup-size"]:checked')?.value || 'full';
}

function popupAddToCart(productId) {
  const qty = parseInt(document.getElementById('popup-qty')?.value) || 1;
  addToCart(productId, qty, getPopupSize() === 'tester');
}

function popupBuyNow(productId) {
  const qty = parseInt(document.getElementById('popup-qty')?.value) || 1;
  const isTester = getPopupSize() === 'tester';
  closeProductPopup();
  buyNow(productId, qty, isTester);
}

// Close popup on Escape
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    closeProductPopup();
    closeBuyNow?.();
  }
});

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toggleMenu() {
  document.querySelector('.nav')?.classList.toggle('open');
}

// ---------- Product detail helpers ----------
function updatePrice(price) {
  const el = document.getElementById('price-value');
  if (el) el.textContent = Number(price).toLocaleString();
}

function getSelectedSize() {
  return document.querySelector('input[name="size"]:checked')?.value || 'full';
}

function addToCartWithSize(productId) {
  const qty = parseInt(document.getElementById('qty')?.value) || 1;
  addToCart(productId, qty, getSelectedSize() === 'tester');
}

let buyNowProductId = null;

function buyNow(productId, qtyOverride, isTesterOverride) {
  buyNowProductId = productId;
  const qty = qtyOverride != null ? qtyOverride : (parseInt(document.getElementById('qty')?.value) || 1);
  const isTester = isTesterOverride != null ? isTesterOverride : (getSelectedSize() === 'tester');
  const p = products.find(pr => String(pr.id) === String(productId));
  if (!p) {
    showToast('Product not found');
    return;
  }
  const unit = isTester ? (p.testerPrice || Math.round(p.price * 0.35)) : p.price;
  const total = unit * qty;
  const label = isTester ? p.name + ' (Tester)' : p.name;

  // Ensure buy-now modal exists (centered in the middle of the page)
  let overlay = document.getElementById('buynow-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'buynow-overlay';
    overlay.id = 'buynow-overlay';
    overlay.onclick = function(e) { if (e.target === this) closeBuyNow(); };
    overlay.innerHTML = `
      <div class="buynow-modal" role="dialog" aria-modal="true" aria-label="Buy Now">
        <div class="buynow-header">
          <h3>Buy Now</h3>
          <button type="button" class="buynow-close" onclick="closeBuyNow()" aria-label="Close">&times;</button>
        </div>
        <div id="buynow-summary" class="buynow-summary"></div>
        <form id="buynow-form" class="buynow-form">
          <div class="buynow-field">
            <label for="bn-name">Full Name *</label>
            <input type="text" id="bn-name" required autocomplete="name">
          </div>
          <div class="buynow-field">
            <label for="bn-phone">Phone *</label>
            <input type="tel" id="bn-phone" required placeholder="03XX XXXXXXX" autocomplete="tel">
          </div>
          <div class="buynow-field">
            <label for="bn-address">Address *</label>
            <textarea id="bn-address" required rows="2" autocomplete="street-address"></textarea>
          </div>
          <div class="buynow-field">
            <label for="bn-city">City *</label>
            <input type="text" id="bn-city" required autocomplete="address-level2">
          </div>
          <button type="submit" id="bn-submit" class="checkout-btn">Place Order</button>
        </form>
      </div>`;
    document.body.appendChild(overlay);
    document.getElementById('buynow-form').addEventListener('submit', placeBuyNowOrder);
  }

  document.getElementById('buynow-summary').innerHTML = `
    <strong>${escHtml(label)}</strong><br>
    Qty: ${qty} &nbsp;·&nbsp; <span style="color:var(--gold);font-weight:600;">Rs. ${total.toLocaleString()}</span>
  `;
  overlay.dataset.qty = qty;
  overlay.dataset.isTester = isTester ? '1' : '0';
  overlay.dataset.total = total;
  overlay.dataset.unit = unit;
  overlay.dataset.name = p.name;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeBuyNow() {
  document.getElementById('buynow-overlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

async function placeBuyNowOrder(e) {
  e.preventDefault();
  const name = document.getElementById('bn-name')?.value.trim();
  const phone = document.getElementById('bn-phone')?.value.trim();
  const address = document.getElementById('bn-address')?.value.trim();
  const city = document.getElementById('bn-city')?.value.trim();
  if (!name || !phone || !address || !city) {
    showToast('Please fill all required fields');
    return;
  }

  const overlay = document.getElementById('buynow-overlay');
  const qty = parseInt(overlay.dataset.qty) || 1;
  const isTester = overlay.dataset.isTester === '1';
  const unit = parseFloat(overlay.dataset.unit) || 0;
  const total = parseFloat(overlay.dataset.total) || 0;
  const productName = overlay.dataset.name || 'Product';

  const items = [{
    id: buyNowProductId,
    name: productName,
    qty,
    price: unit,
    isTester
  }];

  const orderId = 'FF' + Date.now().toString().slice(-8);
  const order = {
    id: orderId,
    orderId,
    customerName: name,
    phone,
    email: '',
    address,
    city,
    items: JSON.stringify(items),
    total: String(total),
    status: 'pending',
    createdAt: new Date().toISOString(),
    notes: 'Buy Now order'
  };

  const btn = document.getElementById('bn-submit');
  if (btn) { btn.disabled = true; btn.textContent = 'Placing…'; }

  try {
    if (typeof CONFIG !== 'undefined' && CONFIG.ordersUrl) {
      await fetch(CONFIG.ordersUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
    } else {
      const localOrders = JSON.parse(localStorage.getItem('floralOrders') || '[]');
      localOrders.push(order);
      localStorage.setItem('floralOrders', JSON.stringify(localOrders));
    }
    closeBuyNow();
    showToast('Order placed! #' + orderId);
    document.getElementById('buynow-form')?.reset();
  } catch (err) {
    console.error(err);
    showToast('Order failed – try again');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Place Order'; }
  }
}

// ---------- Checkout / Place Order ----------
function openCheckout() {
  if (!cart.length) {
    showToast('Cart is empty');
    return;
  }
  document.getElementById('checkout-overlay')?.classList.add('open');
}

function closeCheckout() {
  document.getElementById('checkout-overlay')?.classList.remove('open');
}

async function placeOrder(e) {
  e.preventDefault();
  const name = document.getElementById('co-name')?.value.trim();
  const phone = document.getElementById('co-phone')?.value.trim();
  const email = document.getElementById('co-email')?.value.trim() || '';
  const address = document.getElementById('co-address')?.value.trim();
  const city = document.getElementById('co-city')?.value.trim();
  const notes = document.getElementById('co-notes')?.value.trim() || '';

  if (!name || !phone || !address || !city) {
    showToast('Please fill required fields');
    return;
  }

  const items = cart.map(item => {
    const p = products.find(pr => String(pr.id) === String(item.id));
    const unit = item.isTester ? (p?.testerPrice || Math.round((p?.price || 0) * 0.35)) : (p?.price || 0);
    return {
      id: item.id,
      name: p?.name || 'Product',
      qty: item.qty,
      price: unit,
      isTester: !!item.isTester
    };
  });

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const orderId = 'FF' + Date.now().toString().slice(-8);

  const order = {
    id: orderId,
    orderId,
    customerName: name,
    phone,
    email,
    address,
    city,
    items: JSON.stringify(items),
    total: String(total),
    status: 'pending',
    createdAt: new Date().toISOString(),
    notes
  };

  const btn = document.getElementById('place-order-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Placing…'; }

  try {
    if (typeof CONFIG !== 'undefined' && CONFIG.ordersUrl) {
      await fetch(CONFIG.ordersUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
    } else {
      // Store locally if no SheetDB
      const localOrders = JSON.parse(localStorage.getItem('floralOrders') || '[]');
      localOrders.push(order);
      localStorage.setItem('floralOrders', JSON.stringify(localOrders));
      console.log('Order saved locally (no ORDERS_API_ID):', order);
    }

    cart = [];
    saveCart();
    closeCheckout();
    closeCart();
    showToast('Order placed! #' + orderId);
    if (document.getElementById('co-form')) document.getElementById('co-form').reset();
  } catch (err) {
    console.error(err);
    showToast('Order failed – try again');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Place Order'; }
  }
}

// ---------- Search ----------
function searchProducts(query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  return products.filter(p => {
    const hay = [
      p.name,
      p.range,
      p.description,
      p.badge,
      ...(Array.isArray(p.notes) ? p.notes : String(p.notes || '').split('|'))
    ].join(' ').toLowerCase();
    return terms.every(t => hay.includes(t));
  });
}

function ensureSearchDropdown() {
  let dd = document.getElementById('search-dropdown');
  if (dd) return dd;
  dd = document.createElement('div');
  dd.id = 'search-dropdown';
  dd.className = 'search-dropdown';
  dd.setAttribute('role', 'listbox');
  document.body.appendChild(dd);
  return dd;
}

function positionSearchDropdown(input) {
  const dd = ensureSearchDropdown();
  const rect = input.getBoundingClientRect();
  const isMobile = window.innerWidth <= 640;
  if (isMobile) {
    dd.style.left = '12px';
    dd.style.right = '12px';
    dd.style.width = 'auto';
    dd.style.top = (rect.bottom + 6 + window.scrollY) + 'px';
  } else {
    dd.style.left = rect.left + 'px';
    dd.style.right = 'auto';
    dd.style.width = Math.max(rect.width, 280) + 'px';
    dd.style.top = (rect.bottom + 6 + window.scrollY) + 'px';
  }
}

function hideSearchDropdown() {
  const dd = document.getElementById('search-dropdown');
  if (dd) {
    dd.classList.remove('open');
    dd.innerHTML = '';
  }
}

function showSearchResults(query, inputEl) {
  const dd = ensureSearchDropdown();
  const results = searchProducts(query);
  positionSearchDropdown(inputEl);

  if (!query.trim()) {
    hideSearchDropdown();
    return;
  }

  if (!results.length) {
    dd.innerHTML = `<div class="search-empty">No products found for “${escHtml(query.trim())}”</div>`;
    dd.classList.add('open');
    return;
  }

  const limit = 8;
  const shown = results.slice(0, limit);
  dd.innerHTML = shown.map(p => {
    const pid = encodeURIComponent(String(p.id));
    const pname = encodeURIComponent(String(p.name));
    const href = `product.html?id=${pid}&name=${pname}`;
    return `
      <a class="search-result" href="${href}" role="option">
        <img src="${p.image || ''}" alt="" onerror="this.style.display='none'">
        <div class="search-result-info">
          <div class="search-result-name">${escHtml(p.name)}</div>
          <div class="search-result-meta">${escHtml(p.range || '')} · Rs. ${Number(p.price).toLocaleString()}</div>
        </div>
      </a>`;
  }).join('') + (results.length > limit
    ? `<a class="search-view-all" href="shop.html?q=${encodeURIComponent(query.trim())}">View all ${results.length} results →</a>`
    : `<a class="search-view-all" href="shop.html?q=${encodeURIComponent(query.trim())}">View in Shop →</a>`);
  dd.classList.add('open');
}

function goToShopSearch(query) {
  const q = (query || '').trim();
  if (!q) {
    window.location.href = 'shop.html';
    return;
  }
  window.location.href = `shop.html?q=${encodeURIComponent(q)}`;
}

function initSearch() {
  const boxes = document.querySelectorAll('.search-box');
  boxes.forEach(box => {
    const input = box.querySelector('input');
    const btn = box.querySelector('button');
    if (!input) return;

    input.setAttribute('autocomplete', 'off');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');

    let debounceTimer;
    input.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => showSearchResults(input.value, input), 150);
    });

    input.addEventListener('focus', () => {
      if (input.value.trim()) showSearchResults(input.value, input);
    });

    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        hideSearchDropdown();
        goToShopSearch(input.value);
      } else if (e.key === 'Escape') {
        hideSearchDropdown();
        input.blur();
      }
    });

    if (btn) {
      btn.addEventListener('click', e => {
        e.preventDefault();
        hideSearchDropdown();
        goToShopSearch(input.value);
      });
    }
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.search-box') && !e.target.closest('.search-dropdown')) {
      hideSearchDropdown();
    }
  });

  window.addEventListener('resize', () => {
    const open = document.querySelector('.search-dropdown.open');
    const active = document.activeElement;
    if (open && active && active.closest('.search-box')) {
      positionSearchDropdown(active);
    }
  });
}

/** Filter shop grid by ?q= search query */
function applyShopSearchFilter() {
  const params = new URLSearchParams(location.search);
  const q = params.get('q');
  const grid = document.getElementById('all-products');
  if (!grid) return;

  // Pre-fill search inputs
  if (q) {
    document.querySelectorAll('.search-box input').forEach(inp => { inp.value = q; });
  }

  if (!q || !q.trim()) {
    renderProducts('all-products', products);
    updateShopCount(products.length);
    return;
  }

  const filtered = searchProducts(q);
  renderProducts('all-products', filtered);
  updateShopCount(filtered.length, q.trim());
}

function updateShopCount(count, query) {
  // Update "Showing X products" text if present
  const shopMain = document.querySelector('.shop-layout > div');
  if (!shopMain) return;
  let countEl = shopMain.querySelector('.shop-count');
  if (!countEl) {
    const p = shopMain.querySelector('p');
    if (p && /showing/i.test(p.textContent || '')) {
      p.className = 'shop-count';
      countEl = p;
    }
  }
  if (countEl) {
    if (query) {
      countEl.innerHTML = `Showing <strong>${count}</strong> result${count === 1 ? '' : 's'} for “${escHtml(query)}”` +
        (count === 0 ? '' : '') +
        ` · <a href="shop.html" style="color:var(--gold);">Clear</a>`;
    } else {
      countEl.textContent = `Showing ${count} products`;
    }
  }
}

// ---------- Init ----------
document.addEventListener('DOMContentLoaded', async () => {
  // Apply configurable site images from CONFIG
  if (typeof CONFIG !== 'undefined') {
    const hero = document.getElementById('hero-section');
    if (hero && CONFIG.HERO_IMAGE) {
      hero.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.45)), url('${CONFIG.HERO_IMAGE}')`;
      hero.style.backgroundSize = 'cover';
      hero.style.backgroundPosition = 'center';
    }
    const aboutImg = document.getElementById('about-teaser-img');
    if (aboutImg && CONFIG.ABOUT_IMAGE) {
      aboutImg.src = CONFIG.ABOUT_IMAGE;
    }
  }

  await loadProducts();
  updateCartUI();
  initSearch();

  // Match range flexibly (case-insensitive, partial match)
  function matchRange(p, keywords) {
    const r = (p.range || '').toLowerCase();
    return keywords.some(k => r.includes(k.toLowerCase()));
  }

  if (document.getElementById('featured-products')) {
    renderProducts('featured-products', products.slice(0, 4));
  }

  // Gifting: only products whose range contains "gift"
  if (document.getElementById('gifting-products')) {
    const gifting = products.filter(p => matchRange(p, ['gift']));
    renderProducts('gifting-products', gifting);
  }

  // Executive: only Executive Range (not gifting)
  if (document.getElementById('executive-products')) {
    const executive = products.filter(p => matchRange(p, ['executive']) && !matchRange(p, ['gift']));
    renderProducts('executive-products', executive);
  }

  // Poetic: only Poetic Range
  if (document.getElementById('poetic-products')) {
    const poetic = products.filter(p => matchRange(p, ['poetic']));
    renderProducts('poetic-products', poetic);
  }

  // Shop page: filter by ?q= or show all
  if (document.getElementById('all-products')) {
    applyShopSearchFilter();
  }

  // Product detail
  const params = new URLSearchParams(location.search);
  const productId = params.get('id');
  const productName = params.get('name');
  if ((productId || productName) && document.getElementById('product-detail')) {
    let product = productId
      ? products.find(p => String(p.id) === String(productId))
      : null;
    // Fallback: match by name (handles duplicate sheet ids)
    if (!product && productName) {
      const want = productName.toLowerCase().trim();
      product = products.find(p => (p.name || '').toLowerCase().trim() === want);
    }
    if (product) {
      const testerPrice = product.testerPrice || Math.round(product.price * 0.35);
      document.getElementById('product-detail').innerHTML = `
        <div class="product-gallery">
          <img src="${product.image}" alt="${product.name}" id="main-product-img">
          ${(product.image2 || product.image3) ? `
          <div style="display:flex;gap:8px;margin-top:10px;">
            <img src="${product.image}" style="width:60px;height:60px;object-fit:cover;border-radius:6px;cursor:pointer;border:2px solid var(--gold);" onclick="document.getElementById('main-product-img').src=this.src">
            ${product.image2 ? `<img src="${product.image2}" style="width:60px;height:60px;object-fit:cover;border-radius:6px;cursor:pointer;border:2px solid transparent;" onclick="document.getElementById('main-product-img').src=this.src">` : ''}
            ${product.image3 ? `<img src="${product.image3}" style="width:60px;height:60px;object-fit:cover;border-radius:6px;cursor:pointer;border:2px solid transparent;" onclick="document.getElementById('main-product-img').src=this.src">` : ''}
          </div>` : ''}
        </div>
        <div class="product-details">
          <div class="range">${product.range}</div>
          <h1>${product.name}</h1>
          <div class="price" id="display-price">
            ${product.oldPrice ? `<span style="text-decoration:line-through;color:#6b6b6b;font-size:1.1rem;margin-right:10px;">Rs. ${product.oldPrice.toLocaleString()}</span>` : ''}
            Rs. <span id="price-value">${product.price.toLocaleString()}</span>
          </div>
          <p class="description">${product.description}</p>
          <div class="notes">
            <h4>Fragrance Notes</h4>
            ${product.notes.map(n => `<span>${n}</span>`).join('')}
          </div>
          <div class="size-options" style="margin-bottom:22px;">
            <h4 style="font-size:14px;text-transform:uppercase;letter-spacing:1px;margin-bottom:12px;">Select Size</h4>
            <div class="size-btns" style="display:flex;gap:10px;flex-wrap:wrap;">
              <label class="size-option">
                <input type="radio" name="size" value="full" data-price="${product.price}" checked onchange="updatePrice(${product.price})">
                <span class="size-label">Full Size (50–100ml)</span>
              </label>
              <label class="size-option">
                <input type="radio" name="size" value="tester" data-price="${testerPrice}" onchange="updatePrice(${testerPrice})">
                <span class="size-label">Tester (5–8ml) — Rs. ${testerPrice.toLocaleString()}</span>
              </label>
            </div>
          </div>
          <div class="qty-add" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:18px;">
            <input type="number" id="qty" value="1" min="1" style="width:70px;padding:12px;text-align:center;border:1px solid #ddd;border-radius:4px;">
            <button class="btn btn-gold" onclick="addToCartWithSize('${String(product.id).replace(/'/g, "\'")}')">Add to Cart</button>
            <button class="btn btn-buy-now" onclick="buyNow('${String(product.id).replace(/'/g, "\'")}')">Buy Now</button>
          </div>
          <p style="font-size:13px;color:#6b6b6b;">✓ Free shipping on orders above Rs. 3,000<br>✓ 15 Days Hassle-Free Returns<br>✓ Tester option available</p>
        </div>`;
      document.title = `${product.name} | Floral Fragrance`;
    } else {
      document.getElementById('product-detail').innerHTML = '<p style="padding:60px;text-align:center;">Product not found.</p>';
    }
  }

  document.getElementById('newsletter-form')?.addEventListener('submit', e => {
    e.preventDefault();
    showToast('Thank you for subscribing!');
    e.target.reset();
  });

  document.getElementById('contact-form')?.addEventListener('submit', e => {
    e.preventDefault();
    showToast('Message sent!');
    e.target.reset();
  });

  document.getElementById('co-form')?.addEventListener('submit', placeOrder);
});

window.openProductPopup = openProductPopup;
window.closeProductPopup = closeProductPopup;
window.popupAddToCart = popupAddToCart;
window.popupBuyNow = popupBuyNow;
