# Cloth Rental Web Application (MERN)

Production-ready cloth rental platform with user booking flow and admin inventory control.

## Stack
- Frontend: React + Tailwind CSS + Framer Motion + React Router
- Backend: Node.js + Express + Mongoose
- Auth: JWT + bcrypt
- Uploads: Cloudinary (or direct `imageUrl` for quick demos)
- Payments: Razorpay (optional), Pay-Later fallback included

## Features

### User
- Register/Login with JWT
- Browse products in responsive card grid
- Filter by category, size, and price range
- Product details with rental dates and availability check
- Add to booking cart and confirm booking
- Booking history and profile dashboard

### Admin
- Admin dashboard with stats (users, bookings, revenue, active clothes)
- Add/Delete clothes
- View/manage bookings
- Mark returned bookings and restore stock

### Core Business Logic
- Date-overlap prevention for booking conflicts
- Quantity-aware availability checks vs size-level stock
- Auto total calculation (`pricePerDay * rentalDays * quantity`)
- Stock deduction on booking confirmation and restoration on return

## Project Structure

```
backend/
  config/
  controllers/
  middleware/
  models/
  routes/
  scripts/
frontend/
  src/
    api/
    components/
    context/
    hooks/
    pages/
    utils/
```

## Setup

### 1) Backend
```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

### 2) Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend: `http://localhost:5173`
Backend: `http://localhost:5000`

## Demo Credentials (from seed)
- Admin: `admin@clothrental.com` / `admin123456`
- User: `john@example.com` / `password123`

## Important Env Notes
- `MONGODB_LOCAL` or `MONGODB_URI` must be valid
- `JWT_SECRET` required
- Razorpay is optional for this build; pay-later checkout works without it
- Cloudinary is optional for admin create flow because API accepts direct `imageUrl`

## API Base
`/api`

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `GET /clothes`
- `GET /clothes/:id`
- `POST /cart/add`
- `GET /cart`
- `GET /cart/check-availability`
- `POST /bookings/checkout`
- `GET /bookings`
- `GET /admin/stats`
- `GET /bookings/admin/all`

## What Was Completed
- Finished full frontend implementation from starter template
- Integrated frontend with backend APIs
- Fixed backend booking overlap and stock logic
- Fixed admin booking route conflict
- Added pay-later checkout flow for local/demo readiness
- Verified frontend lint + production build
