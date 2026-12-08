# SwiftParcel Courier Booking & Tracking System

**Exam:** ITUE301 Advanced Web Development Frameworks — Set A  
**Student roll number:** 24CE040  
**Repository name:** `itue301-exam-24ce040-A`

SwiftParcel is a courier booking and tracking application built with React (Vite), Express.js, MongoDB and Mongoose. Customers can register, book parcels and view/cancel eligible bookings. Delivery agents can manage hub availability and advance parcel status through the REST API.

## 1. Project structure

```text
swiftparcel/
├── frontend/
│   ├── src/components/       # NavBar, ParcelCard, ProtectedRoute
│   ├── src/context/          # AuthContext
│   ├── src/pages/            # Login, BookParcel, MyParcels, AgentPanel
│   ├── src/App.jsx
│   └── .env.example
├── backend/
│   ├── config/               # MongoDB connection
│   ├── models/               # Customer, Hub, Parcel
│   ├── middleware/           # requestLogger, authGuard, authorize, validateParcel
│   ├── routes/               # auth, hubs, parcels
│   ├── events/               # parcelEvents EventEmitter
│   ├── listeners/            # notification listener
│   ├── scripts/              # seed data
│   └── .env.example
├── report/evidence/          # Put your real exam screenshots here
└── README.md
```

## 2. Requirements

- Node.js 20 or later and npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- Git (for repository submission)

## 3. Setup and run

### Backend

Open a terminal in `backend`:

```bash
npm install
```

Copy `.env.example` to `.env` and set your MongoDB connection and a private JWT secret. Example local values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=use_a_long_random_secret_here
```

Seed three hubs and an agent account:

```bash
npm run seed
npm start
```

Backend runs at `http://localhost:5000`. Health check: `GET http://localhost:5000/api/v1/health`.

**Seeded agent login:** `agent@swiftparcel.test` / `Agent@123`. Change this password for any real deployment. Register customer accounts through the UI.

### Frontend

Open a second terminal in `frontend`:

```bash
npm install
```

Copy `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## 4. API endpoint summary

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register customer; bcrypt password hash; role forced to customer |
| POST | `/api/v1/auth/login` | Public | Verify credentials and issue one-hour JWT |
| GET | `/api/v1/hubs` | Public | List hubs; node-cache 60-second TTL |
| PATCH | `/api/v1/hubs/:id` | Agent | Toggle hub operation; invalidate cache |
| POST | `/api/v1/parcels` | Customer | Validate and book parcel; server-calculated charge |
| GET | `/api/v1/parcels/my` | Customer | List own parcels, newest first, populate origin hub |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner | Cancel only own parcel while booked |
| PATCH | `/api/v1/parcels/:id/status` | Agent | Move exactly one step forward in delivery flow |

All protected endpoints use `authGuard`; role-specific endpoints also use `authorize`. `requestLogger` is global and logs the final status and response time. Unknown routes and errors return structured JSON without a stack trace. Password hashes are never returned.

## 5. Business rules and database

- Collections/model names: `Customer`, `Hub`, `Parcel`.
- Customer email is unique and lowercase; password is `select: false`; role is customer/agent/admin.
- Hub pincode must contain exactly six digits.
- Parcel weight must be from 0.1 kg to 30 kg.
- Charge is calculated on the server: `round((50 + 20 × weightKg) × (express ? 1.5 : 1))`. Any client-supplied charge is ignored.
- Origin hub must exist and be operational.
- A parcel can be cancelled only while booked.
- Forward status flow: `booked → in-transit → out-for-delivery → delivered`; skipped/backward moves are rejected.
- Parcel compound index: `{ customerId: 1, createdAt: -1 }`.
- Mongoose validation errors map to 400, duplicate-key errors to 409, and invalid ObjectId errors to 400.

## 6. Richardson Maturity Model

The API reaches **Level 2**: it exposes resource-oriented URLs and uses HTTP methods (GET, POST, PATCH) with meaningful status codes. It does not implement HATEOAS links/actions in responses, so it does not reach Level 3.

## 7. Task 2 — lazy loading and bundle evidence

`AgentPanel` is imported with `React.lazy()` and rendered inside `Suspense`. Vite production build emits a separate AgentPanel chunk.

To collect the required before/after comparison, use the same production build environment for both measurements:

1. Temporarily change the lazy import in `frontend/src/App.jsx` to a normal static import, run `npm run build`, and record the main JS asset size as the **before** value.
2. Restore the `React.lazy()` import, run `npm run build`, and record the main JS asset size as the **after** value. Also record the separate AgentPanel chunk filename and size from `dist/assets`.
3. Add the actual values below. Do not use estimated values.

| Build | Main JS bundle size |
|---|---:|
| Before lazy loading | Fill with measured value |
| After lazy loading | Fill with measured value |

For the network evidence, run the production preview, open DevTools → Network, select Slow 3G, reload a non-agent page, and confirm the AgentPanel chunk is not requested. Then open `/agent` as the seeded agent and capture the chunk request. Save screenshots in `report/evidence/`.

## 8. Task 5 — cache response-time measurements

`GET /api/v1/hubs` uses the `hubs:all` cache key with a 60-second TTL and returns `X-Cache: MISS` on a database read and `X-Cache: HIT` on a cache read. The agent hub toggle deletes this key.

Measure three MISS and three HIT calls in Postman/Thunder Client. Ensure the cache expires or is cleared before each MISS measurement. Enter the actual response times below.

| Request | Run 1 (ms) | Run 2 (ms) | Run 3 (ms) | Average (ms) |
|---|---:|---:|---:|---:|
| MISS | — | — | — | — |
| HIT | — | — | — | — |

**Interpretation:** Compare the two measured averages. A cache HIT should generally be faster because it avoids a MongoDB read; actual timings depend on the local machine and database.

## 9. Event-driven notification evidence

After saving a parcel, the API emits `parcel-booked`. A listener simulates a two-second SMS notification. The HTTP response is sent without awaiting the notification. In the backend terminal, capture the `[POST] [/api/v1/parcels] [201] [...]` log appearing before `[NOTIFY] done ...`.

## 10. Scaling analysis (3 instances)

With three backend instances, each process has a separate node-cache, so one instance can retain stale hub data after another instance changes a hub. Replace the process-local cache with shared Redis so all instances use the same cache and invalidation. Each EventEmitter also exists only inside one process and cannot deliver work across instances; publish notification jobs to a shared queue such as BullMQ/Redis and process them with workers. Keeping API instances stateless allows any instance to handle any request, while shared infrastructure owns cache and background-job state.

## 11. Evidence checklist for the PDF report

Capture genuine screenshots from your running application and save them in `report/evidence/`:

1. MyParcels page showing ParcelCards, status badges and filter.
2. Postman/Thunder Client `POST /api/v1/parcels` returning 201.
3. A real 400 or 409 error response from validation/database rules.
4. Vite build output showing separate AgentPanel chunk, plus DevTools Network under Slow 3G.
5. Response headers showing `X-Cache: MISS` and `X-Cache: HIT`.
6. Backend console showing the POST response log before `[NOTIFY] done`.
7. MongoDB Compass showing a saved Parcel document.

Do not submit blank or fabricated evidence. Add the final measured bundle sizes and cache timings to this README before exporting the report PDF.

## 12. GitHub submission

Create a **public** repository named exactly `itue301-exam-24ce040-A`. From the project root:

```bash
git init
git add .
git commit -m "Complete SwiftParcel Set A practical"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/itue301-exam-24ce040-A.git
git push -u origin main
git rev-parse HEAD
```

Copy the public repository URL and final commit SHA for the faculty Google Form. Never commit `.env`, `node_modules`, or real credentials.
