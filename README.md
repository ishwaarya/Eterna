# ETERNA — Timeless by Design

**ETERNA** is a full-stack luxury women's footwear e-commerce web application. Built with a React + Vite + Tailwind CSS storefront and a Node.js + Express + SQLite3 REST API, ETERNA delivers an editorial luxury shopping experience backed by persistent product, order, newsletter, and boutique appointment storage.

---

## Objectives and Features

### Project Objectives
- Provide a refined, responsive digital storefront reflecting quiet-luxury aesthetics (Bodoni Moda display typography, Inter body text, Material Symbols icons, and scroll-reveal animations).
- Link all storefront flows end-to-end with a persistent SQLite database and validated REST API endpoints.
- Ensure resilient client-side behavior with graceful fallbacks and strict server-side validation for order totals and payloads.

### Key Features
- **Editorial Storefront & Brand Pages**:
  - **Home** (`/`): Full-bleed hero showcase, brand statement, curated silhouettes grid, and new arrivals with **Quick Add** to bag.
  - **Collections** (`/collections`): Curated seasonal edits (*The Noir Edit*, *Champagne & Ivory*, *The Nude Palette*, *Golden Hour*).
  - **Our Story** (`/about`): Brand heritage, artisan values, and studio milestones.
- **Shop & Dynamic Catalogue (`/shop`)**:
  - Fetches 24 footwear products across 6 categories (*Stiletto Heels*, *Pumps & Slingbacks*, *Block & Platform*, *Bridal & Party*, *Mules & Strappy*, *Wedges & Everyday*) from `GET /api/products` and `GET /api/products/categories`.
  - Real-time search, category filtering, EU size selection (`35`–`42`), sorting (*Featured*, *Newest*, *Price Low–High*, *Price High–Low*), color swatches, and **Quick Add**.
- **Product Detail Page (`/product/:slug`)**:
  - Dynamically loads product metadata by slug (`GET /api/products/:slug`), color selection, EU size picker, expandable detail accordions, and related products.
- **Persistent Shopping Bag & Checkout (`/cart`, `/checkout`, `/order-confirmed`)**:
  - `CartContext` persists cart items in `localStorage` (`eterna-cart`) with live quantity updates, item removal, and complimentary shipping calculation on orders over ₹15,000.
  - 3-step checkout flow (*Contact* → *Shipping* → *Payment*) with support for *Standard Delivery*, *Express Delivery* (₹500), and *Same Day Delivery* (₹1,500).
  - Server-side Zod validation (`POST /api/orders`), authoritative price lookup from SQLite, automatic `ET-ORD-XXXX` order number generation, and confirmation receipt view.
- **Customer Account (`/account`)**:
  - Displays dynamic order history (`GET /api/orders`), loyalty points, saved wishlist items, and profile preferences.
- **Store Locator & Engagements (`/stores`, Footer)**:
  - Interactive boutique finder across 6 Indian cities (*Mumbai*, *Delhi*, *Bengaluru*, *Hyderabad*, *Chennai*, *Kolkata*) with Google Maps links.
  - Private styling appointment requests (`POST /api/appointments`) and newsletter sign-ups (`POST /api/newsletter`) persisted in SQLite.

---

## Technology Stack

### Frontend
- **Framework**: React `^18.3.1`
- **Routing**: React Router DOM `^6.26.1`
- **Build Tool & Dev Server**: Vite `^5.4.2` (with `/api` proxy to `http://localhost:5000`)
- **Styling**: Tailwind CSS `^3.4.11`, PostCSS `^8.4.45`, Autoprefixer `^10.4.20`
- **Motion & Typography**: Framer Motion `^13.3.0`, Google Fonts (*Bodoni Moda*, *Inter*), Material Symbols Outlined

### Backend
- **Runtime**: Node.js (ES Modules)
- **Web Framework**: Express `^5.2.1`
- **Database**: SQLite3 `^6.0.1`
- **Validation**: Zod `^4.6.5`
- **Security & Middleware**: Helmet `^8.3.0`, CORS `^2.8.6`

---

## Project Folder Structure

```text
ETERNA/
├── package.json                       # Root workspace scripts
├── .gitignore                         # Git ignore rules for secrets, deps, builds & logs
├── README.md                          # Project documentation
├── backend/
│   ├── .env.example                   # Backend environment variables template
│   ├── package.json                   # Backend dependencies & scripts
│   ├── server.js                      # Express app, CORS, health, newsletter & appointment routes
│   ├── test_api.js                    # Automated end-to-end backend API & CORS test script
│   ├── db/
│   │   ├── database.js                # SQLite connection, schema migrations & seeding
│   │   ├── seedData.js                # 24-product catalogue seed dataset
│   │   └── eterna.db                  # Local SQLite database file (created/seeded on startup)
│   └── routes/
│       ├── products.js                # Product listing, filtering, categories & slug/id endpoints
│       └── orders.js                  # Order creation (Zod-validated) & order retrieval endpoints
└── frontend/
    ├── .env.example                   # Frontend environment variables template
    ├── vercel.json                    # Vercel SPA rewrite rules for client-side routing
    ├── package.json                   # Frontend dependencies & Vite scripts
    ├── index.html                     # HTML entry point & Google Fonts links
    ├── vite.config.js                 # Vite config with /api proxy to localhost:5000
    ├── tailwind.config.js             # Custom luxury palette, typography & spacing tokens
    ├── postcss.config.js              # PostCSS configuration
    └── src/
        ├── main.jsx                   # React root mount
        ├── App.jsx                    # Route definitions & CartProvider wrapper
        ├── index.css                  # Global styles & Tailwind layers
        ├── context/
        │   └── CartContext.jsx        # Cart state management & localStorage sync
        ├── data/
        │   └── products.js            # Local fallback catalogue & brand logo URL
        ├── services/
        │   └── api.js                 # Unified fetch client for backend API endpoints
        ├── components/
        │   ├── Navbar.jsx             # Sticky responsive navigation bar & cart badge
        │   └── Footer.jsx             # Footer links & newsletter subscription form
        └── pages/
            ├── HomePage.jsx
            ├── ShopPage.jsx
            ├── CollectionsPage.jsx
            ├── ProductDetailPage.jsx
            ├── CartPage.jsx
            ├── CheckoutPage.jsx
            ├── OrderConfirmedPage.jsx
            ├── AccountPage.jsx
            ├── AboutPage.jsx
            └── StoreLocatorPage.jsx
```

---

## Prerequisites

- **Node.js**: v20.17.0 or higher (v22/v24 supported; required by `sqlite3@6.0.1`, uses ES Modules and native `fetch`)
- **npm**: v9.0.0 or higher (bundled with Node.js)
- **Git**: For version control

Verify your environment:

```bash
node -v
npm -v
```

---

## Installation Instructions

1. **Clone the repository**:
   ```bash
   git clone https://github.com/ishwaarya/Eterna.git
   cd Eterna
   ```

2. **Install backend dependencies**:
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**:
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment variables**:
   - Reference templates are provided in `backend/.env.example` and `frontend/.env.example`.
   - For local development, the app works out of the box without a `.env` file (`PORT` defaults to `5000`, and `VITE_API_BASE_URL` defaults to `""`, using Vite's `/api` proxy to `http://localhost:5000`).
   - Never commit real `.env` files or credentials to Git; `.gitignore` excludes `.env` and `.env.*` automatically.

---

## Database Configuration

ETERNA uses **SQLite3** with automatic schema setup and seeding—no external database server is required.

- **Database Location**: Configurable via `DATABASE_PATH` (defaults to `backend/db/eterna.db`).
- **Initialization Script**: `backend/db/database.js` (creates parent directories if missing and runs schema setup/seeding via `dbReady` before handling API requests).
- **Render Persistent Storage**: On Render, attach a **Persistent Disk** (for example mounted at `/var/data`) and set `DATABASE_PATH=/var/data/eterna.db` so orders, subscribers, and appointments persist across deploys and restarts. Without a persistent disk, Render's ephemeral filesystem re-creates and re-seeds the 24 products and 3 sample orders on startup.
- **Tables Created**:
  - `products`: Stores product `id`, `sku`, `name`, `category`, `material`, `price`, `heel`, `slug`, `image`, and `colors` (JSON-serialized array).
  - `orders`: Stores `id`, `orderNumber`, customer contact & shipping fields, `shippingMethod`, `subtotal`, `shippingCost`, `total`, `status`, and `createdAt`.
  - `order_items`: Line items linked via foreign keys to `orders(id)` and `products(id)`.
  - `newsletter_subscribers`: Unique subscriber `email` and `subscribedAt`.
  - `appointments`: Boutique appointment requests (`email`, `city`, `preferredDate`, `notes`, `status`, `createdAt`).
- **Automatic Seeding**:
  - Synchronizes all 24 products from `backend/db/seedData.js` if fewer than 24 products exist.
  - Seeds 3 sample historical orders if the `orders` table is empty.
- **Resetting the Database**: Stop the backend server, delete `backend/db/eterna.db`, and restart the backend to regenerate and re-seed a fresh database.

---

## Running the Application

Run the backend and frontend in two separate terminals.

### 1. Start the Backend Server (Port `5000`)

From the project root:
```bash
npm run start:backend
```
Or from `backend/`:
```bash
cd backend
npm start
```
The API server runs at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 2. Start the Frontend Dev Server (Port `5173`)

From the project root:
```bash
npm run dev:frontend
```
Or from `frontend/`:
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser. Requests to `/api/*` are automatically proxied to `http://localhost:5000` via `frontend/vite.config.js`.

### 3. Production Frontend Build

```bash
npm run build:frontend
```
Or from `frontend/`:
```bash
cd frontend
npm run build
npm run preview
```

---

## API Endpoints Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Backend health check |
| `GET` | `/api/products` | List products (supports `?category=`, `?search=`, `?sort=`) |
| `GET` | `/api/products/categories` | List distinct product categories |
| `GET` | `/api/products/:slug` | Fetch single product by slug |
| `GET` | `/api/products/id/:id` | Fetch single product by numeric ID |
| `GET` | `/api/orders` | List all orders with line items (supports `?email=`) |
| `GET` | `/api/orders/:idOrNumber` | Fetch a single order by ID or `ET-ORD-XXXX` |
| `POST` | `/api/orders` | Validate and create a new order |
| `POST` | `/api/newsletter` | Subscribe an email to *The Atelier* newsletter |
| `POST` | `/api/appointments` | Submit a boutique private appointment request |

---

## Testing the Application

### Automated Backend API Test Suite
From the project root:
```bash
npm run test:backend
```
Or from `backend/`:
```bash
cd backend
npm test
```

The script (`backend/test_api.js`) creates an isolated temporary SQLite database, starts an Express test instance on port `5055` (`SKIP_SERVER_LISTEN=true`), and verifies:
1. `GET /api/health` and `GET /health` return HTTP `200` with `database: "connected"` and `productCount: 24`
2. CORS allows the configured Vercel origin and `*.vercel.app` preview origins while blocking unknown origins (`403`)
3. `GET /api/products` returns all 24 products with parsed `colors` arrays
4. `GET /api/products/categories` returns all 6 categories
5. `GET /api/products/aurelia-stiletto` single-product lookup
6. `POST /api/orders` rejects invalid payloads (`400`) with Zod validation details
7. `POST /api/orders` computes totals server-side and persists the order + items
8. `GET /api/orders` confirms the created order and its line items persist in SQLite
9. `POST /api/newsletter` email subscription persistence
10. `POST /api/appointments` appointment booking persistence

### Frontend Verification
1. Verify the production bundle builds without errors:
   ```bash
   npm run build:frontend
   ```
2. Start both backend and frontend servers, open `http://localhost:5173`, and verify:
   - Filtering, searching, and sorting products on `/shop`
   - Adding a product to the bag from `/shop` or `/product/:slug`
   - Completing the 3-step checkout on `/checkout` and confirming an `ET-ORD-XXXX` receipt appears on `/order-confirmed` and `/account`
   - Submitting the newsletter form in the footer and booking an appointment on `/stores`

---

## Production Deployment (Render + Vercel)

Deploy the **backend on Render** first so you have its public HTTPS URL for the frontend's environment variable, then deploy the **frontend on Vercel** and add the Vercel URL back to Render's CORS settings.

### 1. Deploy Backend on Render

1. Create a new **Web Service** on [Render](https://render.com) connected to your GitHub repository.
2. Configure the service settings:
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm ci` *(or `npm install`; installs native Linux N-API bindings for `sqlite3`)*
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
   - *(Note: If upgrading from an older deploy where `node_modules` was previously cached, choose **Manual Deploy → Clear build cache & deploy** in Render.)*
3. *(Recommended for persistent SQLite data)* Attach a **Persistent Disk** in Render:
   - **Mount Path**: `/var/data`
   - **Size**: `1 GB`
4. Set **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `FRONTEND_URL` = `https://<your-vercel-app>.vercel.app`
   - `CORS_ORIGIN` = `https://<your-vercel-app>.vercel.app` *(comma-separated if using custom domains)*
   - `ALLOW_VERCEL_PREVIEWS` = `true` *(optional; allows `https://*.vercel.app` preview deployments)*
   - `DATABASE_PATH` = `/var/data/eterna.db` *(when using a Render Persistent Disk; omit to use `./db/eterna.db`)*
   - *(Do not hardcode `PORT`—Render injects `process.env.PORT` automatically, and `backend/server.js` reads it.)*
5. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns `"status": "ok"` and `"database": "connected"`.

### 2. Deploy Frontend on Vercel

1. Import your GitHub repository in [Vercel](https://vercel.com).
2. Configure the project settings:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm ci && npm run build`
   - **Output Directory**: `dist`
3. Set **Environment Variables** in Vercel:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com` *(no trailing slash)*
4. Deploy. `frontend/vercel.json` is included so React Router sub-routes (`/shop`, `/product/:slug`, `/checkout`, `/account`, `/stores`) rewrite cleanly to `/index.html`.
5. Once Vercel assigns your production URL, update `FRONTEND_URL` / `CORS_ORIGIN` in Render to match it exactly and redeploy/restart the Render service.

