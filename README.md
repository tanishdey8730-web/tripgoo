# TripGo — Authentication System (Full Stack)

This repo originally contained a **static TripGo UI** (`index.html`, `app.js`, `admin.html`, `style.css`).  
It now also includes a **production-style authentication backend** (Node/Express/Mongo/JWT/bcrypt) and a **React frontend** for auth + profile management.

## Folder structure

- `server/`: Express API + MongoDB
- `client/`: React app (auth UI + protected routes)
- `/index.html`, `/app.js`, `/admin.html`, `/style.css`: original static TripGo UI (kept intact)

## Backend (Node + Express + MongoDB)

### Setup

1. Copy env file:
   - `server/.env.example` → `server/.env`
2. Start MongoDB locally (or update `MONGODB_URI` to your cluster).
3. Install deps and run:

```bash
cd server
npm run dev
```

### Auth routes

- `POST /api/auth/register`
- `POST /api/auth/verify-email`
- `POST /api/auth/login`
- `POST /api/auth/refresh` (uses `tripgo_refresh` httpOnly cookie)
- `POST /api/auth/logout`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`

### User routes (protected)

- `GET /api/users/me`
- `PUT /api/users/me`
- `PUT /api/users/me/password`
- `POST /api/users/me/avatar` (multipart form-data)

### Security features included

- JWT access token (Bearer) + refresh token (httpOnly cookie)
- bcrypt password hashing
- email verification required before login
- password reset tokens (hashed in DB)
- rate limiting on auth endpoints
- input validation using Zod
- basic secure headers via Helmet

## Frontend (React)

### Setup

1. Copy env file:
   - `client/.env.example` → `client/.env`
2. Run:

```bash
cd client
npm run dev
```

### Pages included

- `/register`
- `/verify-email`
- `/login` (with Remember Me)
- `/forgot-password`
- `/reset-password`
- `/profile` (protected)
- `/admin` (protected + role-based)

## Run both (workspace)

From repo root:

```bash
npm run dev
```

