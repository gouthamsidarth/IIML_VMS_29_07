# Product Requirements Document
## IIM Lucknow — Venue Management System (VMS)

**Version:** 1.0 (Draft)
**Prepared for:** IIM Lucknow — Estate Office / Events Team
**Document Owner:** [Name]
**Date:** July 29, 2026

---

## 1. Overview

IIM Lucknow hosts a large number of events throughout the year across a limited set of shared venues. Today, venue booking likely happens informally (email/phone/walk-in), causing double-bookings, unclear approval status, and no single source of truth for venue availability.

The Venue Management System (VMS) will let any requester (student committee, faculty, admin office, department) submit a venue booking request, route it through the Estate Office for approval, and — only upon approval — block the venue for that date/time on a shared calendar, on a strict First-Come-First-Served (FCFS) basis.

---

## 2. Goals & Non-Goals

### Goals
- Provide a single system of record for venue availability across all IIML venues.
- Enforce FCFS: the first valid, non-conflicting request reaches the Estate Office first and gets priority.
- Introduce a lightweight approval pipeline (Requested → Under Review → Approved/Rejected → Blocked).
- Prevent double-booking of a venue for overlapping time slots.
- Give requesters visibility into their request status.
- Give the Estate Office a simple dashboard to review, approve, or reject requests.

### Non-Goals (v1)
- Payment/billing for venue usage.
- Catering, housekeeping, AV/IT equipment booking (can be a future module).
- Integration with academic timetabling systems.
- Multi-level approval chains beyond Estate Office (can be added later, e.g., Director's office for large events).

---

## 3. Venues in Scope

| Venue ID | Venue Name   | Notes                        |
|----------|--------------|-------------------------------|
| V1       | Utsav        | Large event space             |
| V2       | Samanjhasya  | Auditorium/hall                |
| V3       | Hall 01      | Classroom/hall                |
| V4       | Hall 02      | Classroom/hall                |
| V5       | Hall 03      | Classroom/hall                |

(Capacity, layout, and amenities per venue can be added as metadata fields — see Section 8.)

---

## 4. User Roles

| Role              | Description                                                   | Permissions |
|-------------------|-----------------------------------------------------------------|-------------|
| **Requester**      | Any staff/student/faculty submitting a booking request         | Create request, view own requests, cancel own pending request |
| **Estate Office (Approver)** | Reviews and approves/rejects requests                | View all requests, approve/reject, see conflict warnings, view calendar |
| **Admin** (optional, v1.5) | Manages venues, users, and system settings              | Add/edit venues, override bookings, manage roles |

---

## 5. Core Workflow (Request Pipeline)

```
[1] Requester submits request
        │
        ▼
[2] System checks venue availability for requested date/time
        │
        ├── Conflict found (overlaps an already APPROVED booking) → Request auto-flagged "Not Available" (requester notified, can pick another slot)
        │
        └── No conflict → Request enters queue as "Pending Review" (FCFS order = submission timestamp)
                    │
                    ▼
        [3] Estate Office reviews request in submission order
                    │
            ┌───────┴────────┐
            ▼                ▼
       [Approved]        [Rejected]
            │                │
            ▼                ▼
[4] Venue is BLOCKED     Requester notified
    for the approved      with reason;
    date/time range        can resubmit
            │
            ▼
[5] Slot appears as "Booked" on
    the shared venue calendar
```

**FCFS Logic (key rule):** Availability is only guaranteed once a request is **Approved**. Two pending requests can technically overlap in time (since neither is blocked yet); when the Estate Office reviews requests in order of submission timestamp, approving the earlier one automatically flags/conflicts the later overlapping one(s), which are then auto-rejected or sent back to the requester to pick a new slot. This preserves true FCFS even when requests aren't reviewed in real time.

---

## 6. Request States (Status Lifecycle)

| Status              | Description |
|----------------------|-------------|
| **Draft**            | Requester has started but not submitted |
| **Submitted / Pending Review** | In Estate Office queue, timestamped |
| **Conflict Detected** | Overlaps with an already-approved booking; requester must edit or cancel |
| **Approved**         | Estate Office has approved; venue is now blocked |
| **Rejected**         | Estate Office declined; reason shown to requester |
| **Cancelled**        | Requester withdrew the request (only allowed before approval, or with special override after) |

---

## 7. Functional Requirements

### 7.1 Requester-facing
- FR1: Submit a new venue request with: event name, requester name/department, contact info, venue (single or multiple choice), date(s), start time, end time, expected attendance, purpose/description.
- FR2: View real-time venue availability calendar (read-only) before submitting, to reduce obvious conflicts.
- FR3: View status of all own submitted requests (Pending / Approved / Rejected / Cancelled).
- FR4: Receive notification (email and/or in-app) on status change.
- FR5: Cancel a pending request.
- FR6: Edit a pending (not yet approved) request — e.g., change time if conflict flagged.

### 7.2 Estate Office-facing
- FR7: View incoming requests in a queue, sorted by submission timestamp (FCFS order).
- FR8: See system-flagged conflicts against already-approved bookings.
- FR9: Approve or reject a request, with a mandatory comment/reason on rejection.
- FR10: On approval, system automatically blocks the venue/date/time — no manual calendar entry needed.
- FR11: View a master calendar across all 5 venues (day/week/month view).
- FR12: Search/filter requests by venue, date range, department, or status.

### 7.3 System-level
- FR13: Prevent two "Approved" bookings from overlapping on the same venue.
- FR14: Maintain immutable audit log: who requested, who approved/rejected, and timestamps for each state change.
- FR15: Send automated notifications (email) at each state transition.

---

## 8. Data Model (Simplified)

**Venue**
- venue_id, name, capacity (optional), location/notes

**Booking Request**
- request_id
- venue_id (FK, could be multiple)
- event_name
- requester_name, requester_email, department
- date, start_time, end_time
- expected_attendance
- purpose/description
- status (enum: Draft, Submitted, Conflict, Approved, Rejected, Cancelled)
- submitted_at (timestamp — drives FCFS ordering)
- reviewed_by, reviewed_at, reviewer_comment
- created_at, updated_at

**Audit Log**
- log_id, request_id, action, actor, timestamp, notes

---

## 9. Screens Needed for the Front-End Prototype

1. **Login / Role selection** (Requester vs Estate Office) — simple, can be mocked for prototype.
2. **New Request Form** — venue dropdown, date picker, time range, event details.
3. **Availability Calendar** (shared, read-only for requesters) — shows Approved bookings per venue.
4. **My Requests** (Requester dashboard) — list with status badges.
5. **Estate Office Queue** — table of pending requests, sorted oldest first, with Approve/Reject buttons and conflict indicators.
6. **Request Detail / Review Modal** — full details + approve/reject + comment box.
7. **Master Calendar View** (Estate Office) — all venues, all approved bookings, month/week toggle.

---

## 10. Non-Functional Requirements

- **Simplicity:** V1 should work as a lightweight web app; no heavy infra needed for prototype.
- **Auditability:** Every approval/rejection must be traceable to a person and timestamp.
- **Notifications:** Email at minimum; in-app optional.
- **Access control:** Role-based (Requester vs Estate Office) even in prototype (can be mocked).
- **Performance:** Should comfortably handle dozens of concurrent requests/year per venue — no heavy scale requirements.

---

## 11. Open Questions (to confirm with Estate Office / Stakeholders)

1. Can a single event book multiple venues simultaneously (e.g., Utsav + Hall 01 for overflow)?
2. Is there a maximum booking horizon (e.g., can't book more than 6 months in advance)?
3. Should there be a priority tier (e.g., academic/institutional events override student club events) or is it strictly FCFS regardless of requester type?
4. What is the SLA for Estate Office to review a request (e.g., 48 hours)?
5. Do bookings need a minimum notice period (e.g., can't request a venue for tomorrow)?
6. Is there a need for partial-day recurring bookings (e.g., same hall every Friday for a semester)?

---

## 12. Future Scope (Post-V1)

- Equipment/catering/housekeeping add-on requests.
- Multi-level approvals for large-scale events (e.g., Director's office sign-off).
- Integration with institute's academic calendar/timetable system.
- Waitlist feature: if a slot is rejected due to conflict, auto-suggest next available slot.
- Mobile app / WhatsApp notifications.

---

*End of Document*
