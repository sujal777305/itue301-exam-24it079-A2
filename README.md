# MediSlot

Full-stack clinic appointment booking application built with **React + Vite** (`frontend/`) and **Express + Mongoose** (`backend/`).

---

## Project Structure

```text
AWDF/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   ├── seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/config.js
    │   ├── components/
    │   ├── constants/
    │   ├── context/AuthContext.jsx
    │   ├── pages/
    │   ├── utils/
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    └── package.json
```

---

## Prerequisites

- **Node.js** (v18+ / v24 tested) and **npm**
- **MongoDB** running locally (default `mongodb://127.0.0.1:27017/medislot`) or a MongoDB connection URI

---

## Environment Configuration

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your-secret-key
CORS_ORIGIN=http://localhost:5173
```

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

Leave `VITE_API_URL=` empty if calling same-origin paths.

---

## Setup & Running

### 1. Backend

```powershell
cd backend
npm install
npm run seed
npm run dev
```

- `npm run seed` inserts 4 sample doctors (3 available, 1 unavailable) and preserves any existing database records.
- `npm run dev` starts the API server on `http://localhost:5000` (with `--watch`).
- `npm start` runs `node src/server.js`.

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev
```

- Starts the Vite dev server on `http://localhost:5173`.
- `npm run lint` runs `oxlint`.
- `npm run build` creates the production build in `frontend/dist/`.

---

## Authentication & Roles

- **Registration (`POST /api/v1/auth/register`):** Always creates `patient` accounts (any client-provided `role` is ignored). Passwords are hashed with `bcrypt`. Optional `phone` must be 10 digits.
- **Login (`POST /api/v1/auth/login`):** Verifies password with `bcrypt` and returns a 1-hour JWT containing `{ id, role }` plus the sanitized user object (never exposing `password`).
- **Role values:** `patient`, `doctor`, `admin`. Doctor/admin accounts are created directly in the database rather than through public registration.

---

## API Endpoints

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new patient account |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/v1/doctors` | Public | List doctors |
| `PATCH` | `/api/v1/doctors/:id` | `doctor` | Update doctor details / availability |
| `POST` | `/api/v1/appointments` | `patient` | Book an appointment (`validateAppointment`) |
| `GET` | `/api/v1/appointments/my` | `patient` | List logged-in patient's appointments |
| `PATCH` | `/api/v1/appointments/:id/cancel` | `patient` (owner) | Cancel a `booked` appointment |
| `PATCH` | `/api/v1/appointments/:id/status` | `doctor` | Advance appointment status |

---

## Backend Middleware & Business Rules

### Middleware (`backend/src/middleware/`)
- `requestLogger.js`: Global logger using `res.on('finish')` to log HTTP method, path, status code, and response time.
- `authGuard.js`: Verifies `Authorization: Bearer <token>` JWTs (`401` on missing/invalid/expired tokens).
- `authorize.js`: Role-based access control (`401` if unauthenticated, `403` if role is unauthorized).
- `validateAppointment.js`: Validates `doctorId`, `date`, `timeSlot`, and `visitType` (`in-person` or `video`, defaulting to `in-person`).

### Mongoose Models (`backend/src/models/`)
- **User:** Required `name`, `email` (unique, lowercase), `password` (`select: false`), 10-digit `phone` validation, `role` enum (`patient`, `doctor`, `admin`, default `patient`), `timestamps: true`.
- **Doctor:** Required `name` and `specialization`, `consultationFee` (`100`–`5000`), `isAvailable` (default `true`), `timestamps: true`.
- **Appointment:** Unique `appointmentNo`, `patientId` (`User` ref), `doctorId` (`Doctor` ref), `date`, `timeSlot` (8 slots: `09:00`, `10:00`, `11:00`, `12:00`, `14:00`, `15:00`, `16:00`, `17:00`), `visitType` (`in-person` | `video`, default `in-person`), `fee` (`min: 0`), `status` (`booked`, `checked-in`, `in-consultation`, `completed`, `cancelled`, default `booked`), `timestamps: true`.
- **Compound Indexes:**
  - `{ doctorId: 1, date: 1, timeSlot: 1 }` with `unique: true` and `partialFilterExpression: { status: { $ne: 'cancelled' } }`
  - `{ patientId: 1, date: -1 }`

### Booking, Cancellation & Status Rules
- **Booking:** Validates doctor existence and `isAvailable`, normalizes `date` to midnight UTC, rejects non-cancelled slot conflicts with `409`, computes `fee` server-side (`consultationFee` for `in-person`, `Math.round(consultationFee * 0.8)` for `video`, ignoring client-sent `fee`), generates unique `appointmentNo`, and returns `201`.
- **Patient Retrieval:** Filters by logged-in `patientId`, sorts newest `date` first, and populates doctor `name` and `specialization`.
- **Cancellation:** Enforces appointment ownership (`403` for non-owners) and allows cancelling only `booked` appointments (`400` otherwise). Cancelled slots can be re-booked.
- **Status Transitions:** Allows sequential forward transitions only: `booked → checked-in → in-consultation → completed`. Backward or skipped transitions return `400`.
- **Error Handling:** Maps Mongoose `ValidationError` → `400`, duplicate key (`11000`) → `409`, and `CastError` → `400`. Includes a `404` handler and a final global error handler that never exposes stack traces or password hashes.

---

## Frontend Notes

- **Routes (`frontend/src/App.jsx`):** `/` (`LoginPage`), `/book` (`BookAppointmentPage`), `/my-appointments` (`MyAppointmentsPage`), and `/doctor` (`DoctorPanel`, lazy-loaded with `React.lazy` and `Suspense`; non-doctors are redirected to `/my-appointments`).
- **My Appointments:** Fetches `GET /api/v1/appointments/my` with Bearer auth, logs out on `401`, supports combined in-memory status and visit-type filters without extra API calls, and updates cancelled appointments in local state from the `PATCH` response.
- **Latest Production Build (`npm run build`):**
  - Main JS bundle: `dist/assets/index-B55EmP2Z.js` (`273.93 kB`, gzip `86.51 kB`)
  - Lazy chunk: `dist/assets/DoctorPanel-BTwZyHCs.js` (`0.91 kB`, gzip `0.47 kB`)
  - CSS bundle: `dist/assets/index-CMQ_R-Qr.css` (`2.36 kB`, gzip `0.95 kB`)
