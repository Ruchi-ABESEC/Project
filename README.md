# EventHub — College Event Management & RSVP Platform

A complete, production-ready **MERN stack** web application for discovering campus events, managing seat capacities atomically, issuing unique digital RSVP passes (`EH-XXXXXX`), and empowering student organizers with a live dashboard and attendee lists.

---

## Features

- **Authentication & Role-Based Access Control**
  - Register, Login, Logout, and session revalidation using **JWT** and **bcryptjs** password hashing.
  - Supports two roles: `student` (browse events, RSVP, manage tickets) and `organizer` (create/edit/delete events, view attendee lists & KPIs).
- **Event Management (Organizer)**
  - Create, edit, and delete college events across 5 categories: `Tech`, `Cultural`, `Sports`, `Workshop`, `Seminar`.
  - Organizer Dashboard displaying **Total Events**, **Total RSVPs**, **Fill Rate**, **Seats Remaining**, and expandable per-event **Attendee Tables** with student names, emails, and ticket codes.
  - Guards against reducing seat capacity below the number of confirmed RSVPs and cascades RSVP cleanup on event deletion.
- **Event Discovery & Filtering (Student)**
  - Live debounced title search, category filter pills, and upcoming-only filter.
  - Responsive event detail view showing banner (with category gradient fallback), venue, schedule, organizer details, and real-time remaining seats.
- **Atomic RSVP & Digital Ticket System**
  - Uses an **atomic MongoDB `findOneAndUpdate`** (`rsvpCount < seatCapacity`) to prevent overbooking even under concurrent RSVPs.
  - Unique compound index (`{ event, student }`) prevents duplicate RSVPs, with compensating rollback if an insert fails.
  - Generates unique pass codes (`EH-XXXXXX`) displayed on the **My Tickets** page with one-click copy and RSVP cancellation that restores seat availability.
- **Production & Deployment Ready**
  - Configurable `CORS` using `process.env.CLIENT_URL` and dynamic `process.env.PORT`.
  - Includes `client/vercel.json` SPA rewrite rules so React Router deep links work after deployment.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose, bcryptjs, jsonwebtoken, cors, dotenv |
| **Frontend** | React 18 (Vite), React Router DOM v6, Axios, Modern Responsive CSS |
| **Deployment** | Render / Railway (API) + Vercel (SPA) + MongoDB Atlas |

---

## Project Structure

```text
2500320100950__FSD__Project__sem-03/
├── .gitignore
├── README.md
├── server/
│   ├── config/
│   │   ├── constants.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   └── rsvpController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── validateMiddleware.js
│   ├── models/
│   │   ├── Event.js
│   │   ├── Rsvp.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   └── rsvpRoutes.js
│   ├── utils/
│   │   ├── generateTicketCode.js
│   │   └── generateToken.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── client/
    ├── public/
    │   └── favicon.svg
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   ├── services/
    │   ├── styles/
    │   ├── utils/
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vercel.json
    └── vite.config.js
```

---

## Environment Setup

1. **Backend (`server/.env`)** — copy `server/.env.example` to `server/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/eventhub
   JWT_SECRET=replace_with_a_strong_secret_key
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   ```

2. **Frontend (`client/.env`)** — copy `client/.env.example` to `client/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

---

## Running Locally

### 1. Start the Backend API

```bash
cd server
npm install
npm run dev
```

The API runs at `http://localhost:5000` (health check: `GET /api/health`).

### 2. Start the Frontend App

```bash
cd client
npm install
npm run dev
```

The Vite dev server runs at `http://localhost:5173`.

---

## API Overview

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new student or organizer account |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `POST` | `/api/auth/logout` | Private | Log out current user |
| `GET` | `/api/auth/me` | Private | Revalidate session and fetch current user |
| `GET` | `/api/events` | Public | List events with `?search=`, `?category=`, `?upcoming=` |
| `GET` | `/api/events/:id` | Public / Optional Auth | Get single event details (+ student RSVP if signed in) |
| `GET` | `/api/events/organizer/my-events` | Organizer | List organizer's events with KPI summary |
| `POST` | `/api/events` | Organizer | Create a new college event |
| `PUT` | `/api/events/:id` | Organizer (owner) | Update event details and capacity |
| `DELETE` | `/api/events/:id` | Organizer (owner) | Delete event and cascade-remove RSVPs |
| `POST` | `/api/rsvps` | Student | Atomically reserve seat and issue `EH-XXXXXX` ticket |
| `GET` | `/api/rsvps/my-tickets` | Student | List all RSVP tickets for the logged-in student |
| `DELETE` | `/api/rsvps/:id` | Student (owner) | Cancel RSVP and restore available seat count |
| `GET` | `/api/rsvps/event/:eventId/attendees` | Organizer (owner) | Fetch registered attendees for an event |

---

## Deployment Notes

- **Backend (Render / Railway)**: Set root directory to `server`, build command `npm install`, start command `npm start`, and configure `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and `PORT`.
- **Frontend (Vercel)**: Set root directory to `client`, build command `npm run build`, output directory `dist`, and set `VITE_API_URL` to your deployed API base URL (ending in `/api`). `client/vercel.json` handles SPA route rewrites automatically.
