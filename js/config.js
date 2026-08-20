// ============================================================
// Floral Fragrance – SheetDB Configuration
// ============================================================
// Create TWO SheetDB APIs (one for Products, one for Orders)
// https://sheetdb.io  → Connect your Google Sheets → copy API URL
//
// PRODUCTS SHEET headers (Row 1 – exact names):
// id | name | range | price | oldPrice | image | image2 | image3 | badge | description | notes | stock | active | testerPrice
//
// ORDERS SHEET headers (Row 1 – exact names):
// id | orderId | customerName | phone | email | address | city | items | total | status | createdAt | notes
//
// ============================================================

const CONFIG = {
  // Paste your SheetDB API IDs below (ONLY the part after /api/v1/)
  // Example: if full URL is https://sheetdb.io/api/v1/abc123xyz
  // then PRODUCTS_API_ID = 'abc123xyz'

  PRODUCTS_API_ID: '7klz1im14ms1i',   // SheetDB API ID for PRODUCTS sheet
  ORDERS_API_ID: '8xgx2svx3f687',     // SheetDB API ID for ORDERS sheet

  // Optional: admin password (simple client-side lock – change this!)
  ADMIN_PASSWORD: 'admin123',

  // ---------- Site images (change these URLs anytime) ----------
  // Hero banner on homepage
  HERO_IMAGE: 'https://i.postimg.cc/65yt05Ck/a574fd89-a284-4920-a29b-c001249f4098.png',

  // About page / teaser image on homepage
  ABOUT_IMAGE: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=700&q=80',

  // Optional extra site images (can be used later)
  // CONTACT_IMAGE: '',
  // FOOTER_IMAGE: '',

  // Base URLs (do not edit)
  get productsUrl() {
    return this.PRODUCTS_API_ID
      ? `https://sheetdb.io/api/v1/${this.PRODUCTS_API_ID}`
      : null;
  },
  get ordersUrl() {
    return this.ORDERS_API_ID
      ? `https://sheetdb.io/api/v1/${this.ORDERS_API_ID}`
      : null;
  }
};
