# SappoDéchet API (Node + Express + MongoDB)

## Setup

1. Create `.env` with:
```
PORT=4000
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>/<db>?retryWrites=true&w=majority
MONGODB_DB=sappodechet
JWT_SECRET=supersecret_jwt_here
NODE_ENV=development
```
2. Install deps and run:
```
npm install
npm run dev
```

## Base routes
- GET `/health`
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/me`
- Users: `GET /api/users`, `GET /api/users/:id`, `POST /api/users`, `PUT /api/users/:id`, `PATCH /api/users/:id/toggle`
- Reports: `POST /api/reports`, `GET /api/reports/me`, `PUT /api/reports/me/:id`, `DELETE /api/reports/me/:id`, `GET /api/reports`, `PATCH /api/reports/:id/status`
- Schedules: `GET /api/schedules`, `POST /api/schedules`, `PUT /api/schedules/:id`, `DELETE /api/schedules/:id`
- Stats: `GET /api/stats`

Use Bearer token from login/register for protected routes.
