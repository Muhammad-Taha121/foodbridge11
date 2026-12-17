# FoodBridge — MERN project

A small course-level MERN app: React + Vite front end, Node + Express + Mongoose back end, MongoDB Atlas database. All data and the login session live on the server; the browser keeps nothing.

## Setup

### 1. MongoDB Atlas

1. Create a free Atlas cluster, create a database user, and allow your IP under **Network Access**.
2. Copy the cluster connection string (it looks like `mongodb+srv://user:password@cluster.mongodb.net/...`).

### 2. Backend (port 5000)

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
```

Open `backend/.env` and fill in:

```
MONGO_URI=mongodb+srv://<your-user>:<your-password>@<your-cluster>/foodbridge
JWT_SECRET=a-long-random-string-of-your-choice
FRONTEND_ORIGIN=http://localhost:5173
PORT=5000
NODE_ENV=development
```

Then seed the demo data and start the API:

```bash
npm run seed
npm run dev
```

`npm run seed` deletes the four collections and recreates the demo users, donations, claims and notifications. Passwords are stored as bcrypt hashes. **Never commit `backend/.env`.**

### 3. Frontend (port 5173)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. Vite proxies `/api` to `http://localhost:5000`, so the browser only talks to its own origin.

### Demo logins

| Role | Email | Password |
|---|---|---|
| Donor | `donor@foodbridge.pk` | `donor123` |
| Receiver (NGO) | `ngo@foodbridge.pk` | `ngo12345` |
| Admin | `admin@foodbridge.pk` | `admin123` |

Two extra unverified accounts exist for the admin approval demo: `alkhidmat@example.pk` and `zaiqa@example.pk` (password `x` is hashed in the seed, but they are not needed for login).

## API endpoints

Public (no cookie needed):

| Method | Path | What it does |
|---|---|---|
| POST | `/api/auth/register` | Sign up a donor or receiver (starts unverified) |
| POST | `/api/auth/login` | Log in; sets an httpOnly JWT cookie (rate limited) |
| POST | `/api/auth/logout` | Clears the cookie |
| GET | `/api/public/stats` | Three counters for the landing page |

Logged in (cookie sent automatically):

| Method | Path | Who | What it does |
|---|---|---|---|
| GET | `/api/auth/me` | any | Current session user |
| PATCH | `/api/users/me` | any | Edit name / phone / address / registrationNo only |
| GET | `/api/users` | any | Safe user list (admin also sees email) |
| GET | `/api/donations` | any | Admin: all; donor: own; receiver: open + own claims |
| POST | `/api/donations` | donor | Post food (server sets donor, status, flags) |
| POST | `/api/donations/:id/claim` | receiver | Atomic claim (fails with 409 if already taken) |
| DELETE | `/api/donations/:id` | admin, or donor while posted | Remove donation and its claims |
| GET | `/api/claims` | any | Receiver: own; donor: on own donations; admin: all |
| POST | `/api/claims/:id/cancel` | owning receiver | Cancel a claim while it is `claimed` |
| PATCH | `/api/claims/:id/status` | owning receiver | `claimed → picked_up → delivered` |
| PATCH | `/api/admin/users/:id/verify` | admin | Approve a user |
| DELETE | `/api/admin/users/:id/verify` | admin | Reject (delete) a user |
| PATCH | `/api/admin/donations/:id/flag` | admin | Flag / unflag a donation |
| GET | `/api/notifications` | any | Own notifications only |
| PATCH | `/api/notifications/read-all` | any | Mark own notifications as read |

Unexpected client errors return JSON such as `{ "ok": false, "error": "..." }` with status 400 (bad input), 401 (not logged in), 403 (wrong role/owner), 404 (not found) or 409 (conflict).

## How to demo CRUD

Keep both servers running and watch your Atlas collections while you click through the UI.

1. **Create** — log in as `donor@foodbridge.pk`, choose **Post Food**, finish the four steps and submit. A new document appears in `donations` with `status: "posted"` and your donor's id.
2. **Read** — log in as `ngo@foodbridge.pk`: **Browse Donations** only shows posted, unflagged food. The donor dashboard only shows the donor's own donations. Admin sees all of them.
3. **Update (claim + status)** — as the receiver, open a donation, confirm the claim, then **My Pickups → Mark Picked Up → Mark Delivered**. The claim and donation documents change status and the timestamps are filled in.
4. **Update (profile)** — any role: **Profile → Save changes**. Only the allowlisted contact fields change; `role` and `isVerified` cannot be edited from the browser.
5. **Update (admin)** — log in as `admin@foodbridge.pk`: **User Verification → Approve** one of the pending accounts, and **Donations → Flag** a donation (receivers can no longer claim it).
6. **Delete** — donor: **My donations → Withdraw donation** (only while posted). Receiver: cancel a claim while it is still `claimed`. Admin: **Donations → Remove** any donation.
7. **Forbidden demos** — a donor calling the claim endpoint gets `403`; a receiver calling an admin endpoint gets `403`; two receivers claiming the same donation gives the second one `409`.

## Tests and checks

```bash
cd frontend
npm test        # 14 unit tests for the shared rules
npm run build   # production bundle
```

## Folder map

```
backend/
  config/db.js        Atlas connection
  models/             User, Donation, Claim, Notification
  utils/rules.js      copy of the front-end rules (shared business logic)
  middleware/         protect, restrictTo, login limiter, error handler
  controllers/        one file per resource, short comments on each action
  routes/             Express routers
  server.js           app setup and listen
  seed.js             npm run seed
frontend/src/
  api.js              fetch helper with credentials: 'include'
  store.jsx           async store with the same names/return shapes
  rules.js            plain-JS rules (also used by the tests)
```
