# QuickStock API (Backend)

Node.js + Express + TypeScript + MongoDB backend for **QuickStock** — a B2B
quick-commerce platform where small shop owners order stock from suppliers
and pick a **1-hour, 2-hour, or 5-hour delivery slot** instead of phoning in
orders and checking stock manually.

## Stack

- Node.js, Express, TypeScript
- MongoDB with Mongoose
- JWT auth via httpOnly cookie (+ Bearer token support)
- bcryptjs for password hashing

## Project structure

```
src/
  config/        env loader, MongoDB connection
  types/         shared enums & interfaces (DeliverySlot, OrderStatus, ...)
  models/        Mongoose schemas (User, Shop, Category, Supplier, Product, Order)
  middleware/    auth guard, role guard, error handler, 404 handler
  utils/         ApiError, ApiResponse, asyncHandler, JWT helpers, delivery pricing
  controllers/   route handlers, one file per resource
  routes/        Express routers, one file per resource + an index that mounts them
  seed/          seed.ts — populates demo categories/products
  app.ts         Express app (middleware + route mounting)
  server.ts      entrypoint — connects to DB, starts the HTTP server
```

## Setup

```bash
cp .env.example .env     # then edit MONGO_URI / JWT_SECRET as needed
npm install
npm run seed              # optional: populates demo categories + products
npm run dev                # starts on http://localhost:5000 with hot reload
```

Requires a running MongoDB instance (local `mongod`, Docker, or Atlas — point
`MONGO_URI` at whichever you use).

Production:

```bash
npm run build   # compiles to dist/
npm start
```

## API overview

All responses are wrapped as `{ success, message, data }`. Authenticated
routes read the JWT from either an httpOnly cookie (set automatically on
login) or an `Authorization: Bearer <token>` header.

| Method | Route                       | Auth        | Description                              |
|--------|------------------------------|-------------|-------------------------------------------|
| POST   | /api/auth/register            | -           | Create shop owner account + shop          |
| POST   | /api/auth/login               | -           | Log in                                    |
| POST   | /api/auth/logout               | -           | Clear session cookie                      |
| GET    | /api/auth/me                   | required    | Current logged-in user                    |
| GET    | /api/categories                 | -           | List catalog categories                   |
| GET    | /api/products                   | -           | List products (search, category, paging)  |
| GET    | /api/products/:id                | -          | Single product detail                     |
| PATCH  | /api/products/:id/stock           | admin      | Update live stock count                   |
| GET    | /api/orders/delivery-slots          | -        | Slot options + pricing (1hr/2hr/5hr)      |
| POST   | /api/orders                          | required | Place an order with chosen delivery slot  |
| GET    | /api/orders                           | required | This shop's order history                |
| GET    | /api/orders/:id                        | required | Single order detail (for tracking)       |
| PATCH  | /api/orders/:id/status                  | admin    | Move order through its status lifecycle  |
| GET    | /api/shops/me                            | required | This shop's profile                      |
| PATCH  | /api/shops/me                             | required | Update shop profile                     |

## Notes on key design decisions

- **Stock is decremented inside a MongoDB transaction** when an order is
  placed (`order.controller.ts`), so two shop owners can never both "win" the
  last unit of stock — this is the part of the brief that actually matters
  most ("they don't need to call to check stock").
- **Delivery pricing lives in one place** (`utils/deliverySlot.util.ts` +
  `types/index.ts`), so the 1/2/5-hour fee can never drift between what the
  frontend shows at checkout and what the order is actually charged.
- The cart itself is **not** persisted server-side — it's just a list the
  frontend keeps until checkout, where every item's price and stock are
  re-validated against the database. This keeps the data model simple
  without sacrificing correctness at the only point that matters (checkout).

## What's intentionally left as a next step

This is a complete, working shop-owner-facing API. To go from MVP to a real
product you'd still want: a supplier/admin dashboard for managing stock and
order status (the API endpoints for it already exist — `PATCH
/products/:id/stock` and `PATCH /orders/:id/status` — they just need a UI),
a real payment gateway integration (Razorpay/Stripe) instead of the
COD/UPI/CARD placeholder, SMS/WhatsApp notifications on status change, and a
delivery partner/logistics layer to actually fulfill the time-slot promise.
