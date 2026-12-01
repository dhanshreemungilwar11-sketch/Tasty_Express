# Tasty Express 2.0 — Restaurant Ordering App

A React restaurant ordering app for a Nagpur fast-food brand, with a small Node.js + MySQL backend. Customers browse the menu, order and follow their order's progress. The restaurant manages orders and the menu from an admin dashboard.

**Frontend:** React 19 · React Router · Context API · custom hooks · Vite
**Backend:** Node.js · Express · MySQL · JWT login

| Menu | Admin: order board |
| --- | --- |
| ![Menu](docs/screenshots/02-menu.png) | ![Order board](docs/screenshots/08-admin-kitchen.png) |

## Features

**Customer side (React)**
- 11 routed pages sharing one layout, with protected routes for logged-in users and admins
- Menu loaded from the API, with loading skeletons, an error state with retry, search, category filters and favourites
- Cart in global state (Context API), saved in localStorage, with a free-delivery nudge above ₹299
- Sign up / log in, with the session restored on page reload
- Checkout with address, phone, payment method and notes
- Order tracking page that refreshes itself every 10 seconds until the order is delivered
- Order history with one-click **reorder**
- Fully responsive, from phone to desktop

**Admin dashboard (React)**
- Order board in 4 columns (New → Accepted → Preparing → Out for delivery) that checks for new orders every 15 seconds and shows a toast when one arrives
- Menu manager: add dishes, edit prices inline, mark items popular or sold out
- Insights: today's orders and revenue, a 7-day revenue bar chart and best sellers

**Backend (small Express API)**
- REST endpoints for menu, login, orders and admin
- Passwords hashed with bcrypt; JWT tokens with a customer/admin role check
- Prices are always taken from the database, never from the browser
- An order and its items are saved in one transaction

## Project structure

```
client/                      React app
  src/pages/                 Home, Menu, Checkout, Orders, OrderTracking, Account, admin/…
  src/components/            Navbar, CartDrawer, MenuCard, ProtectedRoute, …
  src/context/               AuthContext, CartContext, ToastContext
  src/hooks/                 useMenu, useLocalStorage, useReveal
  src/lib/api.js             fetch wrapper that adds the login token

server/                      Express API
  server.js                  app setup
  routes/                    auth.js, menu.js, orders.js, admin.js
  middleware/auth.js         login and admin checks
  schema.sql                 4 tables: users, menu_items, orders, order_items
  setup.js                   creates the database and adds the menu + demo accounts
```

## API

| Method | Endpoint | Who | What it does |
| --- | --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | anyone | Create an account / log in |
| GET | `/api/menu` | anyone | Dishes available right now |
| POST | `/api/orders` | customer | Place an order |
| GET | `/api/orders`, `/api/orders/:id` | customer | Your orders / one order |
| PATCH | `/api/orders/:id/cancel` | customer | Cancel before the restaurant accepts |
| GET, PATCH | `/api/admin/orders` | admin | Active orders / change status |
| GET, POST, PATCH | `/api/admin/menu` | admin | Manage dishes |
| GET | `/api/admin/stats` | admin | Numbers for the Insights tab |

## Run it locally

You need **Node.js 20+** and **MySQL 8**.

```bash
# 1. Backend
cd server
cp .env.example .env        # then put your MySQL password in .env
npm install
npm run db:setup            # creates the database, tables, menu and demo accounts
npm run dev                 # API on http://localhost:4000

# 2. Frontend (second terminal)
cd client
npm install
npm run dev                 # app on http://localhost:5173
```

Demo accounts (also one-click buttons on the login page):

| Role | Email | Password |
| --- | --- | --- |
| Customer | demo@tastyexpress.com | demo1234 |
| Admin | admin@tastyexpress.com | admin1234 |

## Possible next steps

- Real-time updates with WebSockets instead of refreshing every few seconds
- Online payments (Razorpay)
- Automated tests for the API

## Notes

- Started as a static HTML site ([v1](https://dhanshree-11.github.io/TastyExpress_1/)), rebuilt in React, then given a small backend.
- The food photos come from the original site. Swap them for licensed photos before sharing widely.
