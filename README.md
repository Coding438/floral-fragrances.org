# Floral Fragrance – Full Website + Admin Panel

Inspired by Scents N Stories. Products & orders managed via **SheetDB** (Google Sheets).

---

## Download

Unzip and open `index.html`, or serve the folder:

```bash
python -m http.server 8000
```

- **Storefront:** `index.html`
- **Admin panel:** `admin.html` (password: `admin123` – change in config)

---

## Google Sheets Headers (exact)

### Sheet 1 – PRODUCTS

```
id | name | range | price | oldPrice | image | image2 | image3 | badge | description | notes | stock | active | testerPrice
```

Field notes:
- id – unique number (1, 2, 3…)
- name – product name
- range – e.g. Executive Range, Poetic Range
- price – current price in Rs
- oldPrice – crossed-out price (leave empty if none)
- image – main image URL (required)
- image2, image3 – extra image URLs (optional)
- badge – Sale or New or empty
- description – full text
- notes – fragrance notes separated by |  e.g. Bergamot|Rose|Oud
- stock – quantity
- active – yes or no (only yes shows on website)
- testerPrice – price for tester size (optional; defaults to ~35% of price)

### Sheet 2 – ORDERS

```
id | orderId | customerName | phone | email | address | city | items | total | status | createdAt | notes
```

Field notes:
- id / orderId – unique order code (auto-generated)
- customerName, phone, email, address, city
- items – JSON string of cart items
- total – order total
- status – pending | confirmed | shipped | delivered | cancelled
- createdAt – ISO date
- notes – customer notes

---

## SheetDB Setup (2 API keys)

1. Create TWO Google Sheets with the headers above (Row 1).
2. Go to https://sheetdb.io → Sign up (free tier works).
3. Create API #1 → connect your Products sheet → copy the API ID
   (from URL: https://sheetdb.io/api/v1/XXXX → XXXX is the ID)
4. Create API #2 → connect your Orders sheet → copy that API ID.
5. Open js/config.js and paste:

```js
PRODUCTS_API_ID: '7klz1im14ms1i',
ORDERS_API_ID: '8xgx2svx3f687',
ADMIN_PASSWORD: 'admin123',  // change this!

// Site images (change URLs anytime)
HERO_IMAGE: 'https://i.postimg.cc/65yt05Ck/a574fd89-a284-4920-a29b-c001249f4098.png',
ABOUT_IMAGE: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=700&q=80',
```

6. Make both Google Sheets shared as Anyone with the link → Viewer.

---

## How it works

| Action | What happens |
|--------|----------------|
| Add product in Admin | Saved to Products Google Sheet → appears on website |
| Edit / delete product | Updates sheet → website loads from SheetDB |
| Customer places order | Written to Orders Google Sheet |
| Admin views orders | Reads Orders sheet, can update status |

---

## Admin Panel Features

- Login protected (change password in config.js)
- Dashboard – product count, orders, pending, revenue
- Products – add / edit / delete with multiple image URLs, tester price, stock, active toggle
- Orders – list, filter by status, view details, update status
- Settings – setup guide + current API status
- Fully mobile-friendly

---

## File Structure

```
scents-inspired/
├── index.html          Store home
├── shop.html
├── product.html
├── about.html
├── contact.html
├── admin.html          Admin panel
├── css/
│   ├── styles.css
│   └── admin.css
├── js/
│   ├── config.js       API keys here
│   ├── main.js         Storefront
│   └── admin.js        Admin logic
└── README.md
```


---

## Bulk product upload (Admin)

1. Open **Admin → Products**
2. Click **Template** to download `floral-fragrance-products-template.xlsx`
3. Fill the **Products** sheet (keep header names exact)
4. Leave `id` empty for new products (auto-assigned)
5. Click **Bulk Upload** and select your file (.xlsx / .xls / .csv)

Required columns: `name`, `price`, `image`  
Optional: range, oldPrice, image2, image3, badge, description, notes, stock, active, testerPrice

If a row has an `id` that already exists, that product is **updated**; otherwise a new product is created.
