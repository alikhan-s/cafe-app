# ☕ Coffee Cafe App

A full-stack MERN cafe ordering and table reservation platform with role-based admin management, server-validated checkout, and Cloudinary image uploads.

🔗 **Live Demo:** [https://cafe-app-woad-seven.vercel.app/](https://cafe-app-woad-seven.vercel.app/) *(Note: hosted on a free tier, so the first request may experience a 10–15 s cold start.)*

[![React](https://img.shields.io/badge/React-19-%2361DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-%23646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Express](https://img.shields.io/badge/Express-5-%23000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-%2347A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-%2306B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![CI](https://github.com/alikhan-s/cafe-app/actions/workflows/ci.yml/badge.svg)](https://github.com/alikhan-s/cafe-app/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## Screenshots

| Home & Menu (Desktop) | Shopping Cart & Order Summary |
| :---: | :---: |
| ![Home Menu](docs/screenshots/home-menu.png) | ![Shopping Cart](docs/screenshots/cart.png) |

| Table Reservation | Admin Orders Dashboard |
| :---: | :---: |
| ![Table Reservation](docs/screenshots/reservation.png) | ![Admin Orders](docs/screenshots/admin-orders.png) |

| Mobile Menu View | Placing an Order (Demo) |
| :---: | :---: |
| <img src="docs/screenshots/mobile-menu.png" alt="Mobile Menu" width="260" /> | ![Order Flow Demo](docs/demo.gif) |

---

## Features

### Customers
- **Menu Browsing & Search:** Browse paginated coffee, tea, pastry, and dessert items with live keyword search.
- **Cart & Checkout:** Add/remove items, adjust quantities, review automatic shipping and tax breakdowns, and place orders with server-computed totals.
- **Table Reservations:** Book a table by choosing date, time, guest count (1–10), and optional table number.
- **Account & History:** Register/sign in via JWT, inspect past orders and reservation statuses, and update profile name or password.

### Admins
- **Menu CRUD & Image Upload:** Create, edit, and remove menu items with admin-only Cloudinary image uploads (JPEG, PNG, WebP up to 2 MB).
- **Order Fulfillment:** Review all customer orders and mark pending orders as delivered.
- **Reservation Management:** Confirm or cancel customer table reservations.

---

## Tech Stack

- **Frontend:** React 19, Vite 7, Tailwind CSS 3, React Router v7, Context API, Axios, React Toastify, React Icons
- **Backend:** Node.js, Express 5, Mongoose 9, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `express-validator`, `express-rate-limit`, `helmet`, `cors`, `morgan`, Multer + Cloudinary
- **Testing & Quality:** Jest, Supertest, `mongodb-memory-server`, ESLint 9/10 flat config, GitHub Actions CI

---

## Architecture

```mermaid
flowchart LR
    Client["React 19 SPA (Vite + Tailwind)"] -->|HTTPS / REST + JWT| API["Express 5 API"]
    API -->|Mongoose ODM| DB[("MongoDB")]
    API -->|Admin Image Upload| Cloud["Cloudinary"]
```

---

## Getting Started

### Prerequisites
- Node.js 22+ and npm
- A running MongoDB instance (local or MongoDB Atlas)
- A Cloudinary account (required only if testing `/api/upload` image uploads)

### Environment Variables

Copy the example templates and fill in your credentials:
- `backend/.env.example` → `backend/.env`
- `frontend/.env.example` → `frontend/.env`

| Scope | Variable | Description | Example |
| :--- | :--- | :--- | :--- |
| Backend | `PORT` | Express server port | `5000` |
| Backend | `NODE_ENV` | Runtime mode (`development` allows `localhost:5173` CORS) | `development` |
| Backend | `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/cafe-app` |
| Backend | `JWT_SECRET` | Secret used to sign and verify JWT tokens | `replace_with_a_strong_random_secret` |
| Backend | `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your_cloudinary_cloud_name` |
| Backend | `CLOUDINARY_API_KEY` | Cloudinary API key | `your_cloudinary_api_key` |
| Backend | `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your_cloudinary_api_secret` |
| Backend | `CLIENT_URL` | Comma-separated allowed frontend origin(s) for CORS | `http://localhost:5173` |
| Frontend | `VITE_API_URL` | Base URL of the backend API | `http://localhost:5000/api` |

### Installation & Local Development

1. **Install dependencies** in root, backend, and frontend:
   ```bash
   npm install
   npm install --prefix backend
   npm install --prefix frontend
   ```

2. **Seed demo menu items** (idempotent; pass `-- --reset` to wipe and re-seed):
   ```bash
   npm run seed --prefix backend
   ```

3. **Run both servers concurrently**:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

4. **Promote an existing user to admin** (register the account first via `/register` or `POST /api/auth/register`):
   ```bash
   npm run create-admin --prefix backend -- user@example.com
   ```

5. **Run tests & lint**:
   ```bash
   npm test
   npm run lint
   ```

---

## API Reference

Ready-to-run HTTP examples for every route are available in [`requests.http`](requests.http).

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (`role` is always `"user"`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/api/users/profile` | Private | Fetch logged-in user profile |
| `PUT` | `/api/users/profile` | Private | Update logged-in user profile or password |
| `GET` | `/api/menu` | Public | List paginated menu items (`?keyword=&page=&pageSize=`) |
| `POST` | `/api/menu` | Admin | Create a menu item |
| `PUT` | `/api/menu/:id` | Admin | Update a menu item |
| `DELETE` | `/api/menu/:id` | Admin | Delete a menu item |
| `POST` | `/api/orders` | Private | Create order (prices & totals computed on the server) |
| `GET` | `/api/orders/my` | Private | Fetch logged-in user's orders |
| `GET` | `/api/orders` | Admin | List all orders with pagination |
| `PUT` | `/api/orders/:id/deliver` | Admin | Mark an order as delivered |
| `POST` | `/api/reservations` | Private | Create a table reservation |
| `GET` | `/api/reservations/my` | Private | Fetch logged-in user's reservations |
| `GET` | `/api/reservations` | Admin | List all reservations |
| `PUT` | `/api/reservations/:id` | Admin | Update reservation status (`pending`, `confirmed`, `cancelled`) |
| `POST` | `/api/upload` | Admin | Upload image to Cloudinary (`image`, max 2 MB, JPG/PNG/WebP) |

---

## Security

Key hardening measures implemented across the backend:

- **Privilege Escalation Prevention:** `registerUser` ignores any `role` field in `req.body` and hardcodes `role: 'user'`. Admin promotion is restricted to the backend CLI script (`backend/scripts/createAdmin.js`).
- **Protected & Bounded File Uploads:** `POST /api/upload` requires `protect` + `admin` middleware, limits uploads to 1 file up to 2 MB, validates JPEG/PNG/WebP extensions and MIME types, and returns clear `400` JSON errors on invalid uploads.
- **Server-Authoritative Order Pricing:** `addOrderItems` discards client-supplied `totalPrice` and item prices, validates integer quantities (`1..50`) and availability against `MenuItem` records in MongoDB, and calculates subtotal, shipping (`$10` or free above `$100`), 15% tax, and total on the server via `backend/config/pricing.js`.
- **Restricted CORS & Static Cleanup:** CORS is restricted to origins configured in `CLIENT_URL` (plus `http://localhost:5173` when `NODE_ENV=development`), and the unused static `/uploads` mount was removed.
- **Auth Rate Limiting:** `/api/auth` endpoints are rate-limited to 20 requests per 15-minute window per IP via `express-rate-limit`.

---

## Project Structure

```text
cafe-app/
├── .github/workflows/ci.yml       # Node 22 CI (backend lint+test, frontend lint+build)
├── backend/
│   ├── config/
│   │   ├── db.js                  # MongoDB connection helper
│   │   └── pricing.js             # Shared server-side tax, shipping, and qty rules
│   ├── controllers/               # Auth, menu, order, reservation, user handlers
│   ├── middlewares/               # JWT protect, admin guard, error & validation middlewares
│   ├── models/                    # Mongoose schemas (User, MenuItem, Order, Reservation)
│   ├── routes/                    # Express routers
│   ├── scripts/
│   │   ├── createAdmin.js         # CLI script to promote an existing user to admin
│   │   └── seed.js                # Idempotent demo menu seeder
│   ├── tests/                     # Jest + Supertest + mongodb-memory-server test suite
│   ├── .env.example
│   ├── eslint.config.js
│   ├── jest.config.js
│   └── server.js                  # Express app setup and server entrypoint
├── docs/
│   ├── demo.gif                   # Order placement walkthrough GIF
│   └── screenshots/               # Desktop and mobile application screenshots
├── frontend/
│   ├── public/favicon.svg         # Coffee cup SVG favicon
│   ├── src/
│   │   ├── api/axios.js           # Axios client with JWT interceptor
│   │   ├── components/            # Header, Footer, ProductCard, AdminRoute, UI states
│   │   ├── context/               # Auth and Cart providers & hooks
│   │   └── pages/                 # Customer and Admin screens
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   └── vite.config.js
├── LICENSE
├── package.json                   # Root scripts (dev, server, client, lint, test)
├── README.md
└── requests.http                  # HTTP client examples for all API routes
```

---

## License

This project is licensed under the **MIT License** — Copyright (c) 2026 Alikhan Serik. See [`LICENSE`](LICENSE) for details.
