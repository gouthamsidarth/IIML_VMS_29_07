# IIM Lucknow — Venue Management System (Prototype)

A simple front-end prototype for booking IIM Lucknow's shared venues (Utsav, Samanjhasya, Hall 01, Hall 02, Hall 03) on a first-come-first-served (FCFS) basis, routed through an Estate Office approval pipeline.

This is a **front-end only prototype** — all data lives in memory (React state) and resets on page refresh. There is no backend or database yet; see "Next steps" below for what's needed to make it production-ready.

## What it does

- **Requester view**: submit a venue request, see a live warning if the slot overlaps an already-approved booking, track your own requests, and browse approved bookings by venue.
- **Estate Office view**: review pending requests in the exact order they were submitted (FCFS), approve or reject with a reason, and see the venue automatically "blocked" on approval. Approving a request auto-flags any later, overlapping pending request as a conflict.

See `PRD.md` for the full product requirements this prototype is based on.

## Getting started

Requires [Node.js](https://nodejs.org/) 18+.

```bash
npm install
npm run dev
```

Then open the local URL shown in your terminal (usually `http://localhost:5173`).

To build a static production bundle:

```bash
npm run build
npm run preview
```

## Project structure

```
.
├── index.html                     # HTML entry point
├── package.json
├── vite.config.js
├── PRD.md                         # Product requirements document
└── src/
    ├── main.jsx                   # React entry point
    └── VenueManagementSystem.jsx  # Main application component
```

## Next steps (to make this production-ready)

- Add a backend (e.g. Node/Express, Django, or Firebase) with a real database instead of in-memory state.
- Add authentication and role-based access (Requester vs Estate Office vs Admin).
- Add email notifications on status changes.
- Add a proper calendar-grid view (currently a grouped list per venue).
- Add audit logging for every approval/rejection.

## License

Internal prototype for IIM Lucknow. No license specified — add one if this repo will be shared publicly.
