# MediSlot Clinic Appointment Booking System

ITUE301 Advanced Web Development Frameworks (AWDF) — Practical Examination (Set B, CSPIT, CHARUSAT).

MediSlot replaces manual phone-and-register clinic scheduling with a full-stack web platform featuring role-based authentication, clash-free slot booking, dynamic consultation fee calculation, in-memory doctor list caching, asynchronous SMS reminder events, and a lazy-loaded Doctor Panel.

---

## Folder Structure

```text
itue301-exam-24dce015-A/
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── config/db.js
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/cache.js
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        ├── context/AuthContext.jsx
        ├── pages/
        │   ├── BookAppointmentPage.jsx
        │   ├── DoctorPanel.jsx
        │   ├── LoginPage.jsx
        │   └── MyAppointmentsPage.jsx
        ├── App.jsx
        ├── index.css
        └── main.jsx
```

---

## MongoDB & Environment Setup

1. Create a free MongoDB Atlas cluster (or start a local MongoDB instance) and obtain your connection string.
2. Create `backend/.env` using `.env.example` as a reference:
   ```env
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   PORT=5000
   ```
3. Create `frontend/.env` using `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```

---

## Run Instructions

### 1. Backend (`/backend`)
```bash
cd backend
npm install
npm run seed
npm start
```
*(Or start directly with `node server.js`. The API runs at `http://localhost:5000/api/v1`.)*

Seeded demo accounts:
- **Patient:** `patient@medislot.com` / `patient123`
- **Doctor:** `doctor@medislot.com` / `doctor123`

### 2. Frontend (`/frontend`)
```bash
cd frontend
npm install
npm run dev
```
*(Runs at `http://localhost:5173`. Production build: `npm run build`.)*

---

## Richardson Maturity Model (Task 3)

This API reaches **Level 2** of the Richardson Maturity Model because it exposes distinct resource URIs (`/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`) and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) together with meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return JSON payloads without HATEOAS hypermedia control links (`_links`).

---

## Lazy Loading Bundle Size Comparison (Task 2)

Measured using `npm run build` (`vite build`) before and after switching `DoctorPanel` to `React.lazy()` + `Suspense`:

| Build Mode | Main JS Bundle (`index-*.js`) | Gzipped Size | Separate Lazy Chunk |
| --- | --- | --- | --- |
| Before `React.lazy` (static import) | `282.09 kB` | `88.62 kB` | None |
| After `React.lazy` + `Suspense` | `281.78 kB` | `88.73 kB` | `DoctorPanel-BAzdgJzG.js` (`1.77 kB`, gzip `0.85 kB`) |

---

## In-Memory Caching Response Time Comparison (Task 5b)

Measured against `GET /api/v1/doctors` (`node-cache`, 60-second TTL, invalidated on `PATCH /api/v1/doctors/:id`):

| Request # | Cache MISS (`X-Cache: MISS`) | Cache HIT (`X-Cache: HIT`) |
| --- | --- | --- |
| Run 1 | `120.75 ms` | `2.45 ms` |
| Run 2 | `88.12 ms` | `11.56 ms` |
| Run 3 | `91.19 ms` | `5.24 ms` |
| **Average** | **`100.02 ms`** | **`6.42 ms`** |

Serving `GET /api/v1/doctors` from in-memory `node-cache` avoids the remote MongoDB Atlas query and network round-trip, reducing average response time by ~94% (`100.02 ms` down to `6.42 ms`).

---

## Scaling Analysis (Task 5d)

When running 3 backend instances behind a load balancer, in-memory `node-cache` diverges across instances because `PATCH /api/v1/doctors/:id` only invalidates the cache on the single instance that receives it, leaving the other 2 serving stale data—replace it with a shared **Redis** cache. Similarly, an in-process `EventEmitter` only triggers listeners on the originating instance and loses the 2-second reminder job if that process restarts—replace it with a persistent message queue such as **BullMQ (Redis)** or **RabbitMQ**. Finally, an application-level `findOne` + `create` clash check has a race condition across instances if two patients book the same slot concurrently—enforce a MongoDB **unique partial compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` using `partialFilterExpression: { status: { $in: ['booked', 'checked-in', 'in-consultation', 'completed'] } }` (since MongoDB partial indexes do not support `$ne`) as the atomic source of truth. Externalizing cache, job state, and concurrency locks keeps every backend instance truly **stateless**, allowing horizontal scaling behind any load balancer.
