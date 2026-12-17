# Slot Booking Management System - Frontend

React frontend for the Slot Booking Management System (FSD-02). It connects to the Spring Boot backend in the `backend` folder.

## Tech stack

- React 18 and Vite
- React Router (pages and role-based routes)
- Axios (API calls with the JWT sent automatically)

## Pages

| Page | Route | Who |
|---|---|---|
| Login | `/login` | Everyone |
| Register | `/register` | New users |
| User dashboard | `/user` | USER |
| Manager dashboard | `/manager` | MANAGER |

- **USER:** view available slots, book a slot, view booking history and status, cancel own booking.
- **MANAGER:** create slots, view all slots with status (Available, Booked, Blocked, Expired), block or unblock slots, view all bookings.
- A user who is not logged in is sent to the login page. A user who opens the other role's page is sent back to their own dashboard. The backend also enforces roles on every API.

## Run locally

Prerequisites: Node.js 18 or later.

```bash
cd frontend
npm install
cp .env.example .env     # on Windows PowerShell: copy .env.example .env
npm run dev
```

Open http://localhost:3000.

`VITE_API_BASE_URL` in `.env` is the backend address. It defaults to the live backend, so no backend setup is needed. To use a local backend, set it to `http://localhost:8080`.

## Environment variable

| Name | Meaning |
|---|---|
| `VITE_API_BASE_URL` | Backend API address, without a trailing slash |

## Build

```bash
npm run build
```

The production files are created in `dist/`.

## "Deployed on Vercel (Root Directory: frontend)": (Static Site)

1. Render dashboard: **New + > Static Site**, pick this repository.
2. **Root Directory:** `frontend`
3. **Build Command:** `npm install && npm run build`
4. **Publish Directory:** `dist`
5. **Environment variable:** `VITE_API_BASE_URL` = your backend address.
6. **Redirects/Rewrites** tab: add a rewrite, source `/*`, destination `/index.html`, action **Rewrite**. Without it, refreshing a page other than `/` shows "Not Found".
7. After it is live, open the **backend** service on Render and set `FRONTEND_URL` to the frontend address (for example `https://slot-booking-frontend.onrender.com`, no trailing slash). The backend only accepts browser requests from that address.

## Notes

- Login details are kept in the browser (`localStorage`). Logging out clears them.
- The free Render backend sleeps when idle, so the first request can take up to a minute.
- Manager accounts are created by the administrator (set in the backend environment). Registration creates USER accounts.

## Live Links

- **Frontend:** https://slot-booking-management-frontend.vercel.app
- **Backend API:** https://slot-booking-management-system.onrender.com
- **Swagger UI:** https://slot-booking-management-system.onrender.com/swagger-ui/index.html

## Repositories

- **Frontend:** https://github.com/Deepak-R-K-12/Slot-Booking-Management-Frontend
- **Backend:** https://github.com/Deepak-R-K-12/Slot-Booking-Management-System
