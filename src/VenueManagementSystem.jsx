import React, { useState, useMemo } from "react";
import { Check, X, Clock, CalendarDays, ClipboardList, Send, AlertTriangle, BookOpen } from "lucide-react";

const VENUES = ["Utsav", "Samanjhasya", "Hall 01", "Hall 02", "Hall 03"];

const STATUS = {
  pending: { label: "pending review", ink: "#2E4C6D" },
  approved: { label: "approved", ink: "#8A6A21" },
  rejected: { label: "rejected", ink: "#8B2E2E" },
  conflict: { label: "conflict", ink: "#5F5E5A" },
};

let refCounter = 7;
const nextRef = () => `VMS-2026-${String(refCounter++).padStart(4, "0")}`;

const seedRequests = [
  {
    id: "VMS-2026-0001",
    eventName: "Confluence Cultural Fest",
    requesterName: "Ananya Sharma",
    department: "Student Cultural Committee",
    email: "ananya.sharma@iiml.ac.in",
    venue: "Utsav",
    date: "2026-08-14",
    startTime: "17:00",
    endTime: "22:00",
    attendance: 600,
    purpose: "Annual cultural festival opening ceremony",
    status: "approved",
    submittedAt: Date.parse("2026-07-01T09:12:00"),
    reviewerComment: "Approved. Coordinate with security for evening crowd.",
  },
  {
    id: "VMS-2026-0002",
    eventName: "IIML Alumni Homecoming",
    requesterName: "Rohit Verma",
    department: "Alumni Relations Office",
    email: "rohit.verma@iiml.ac.in",
    venue: "Samanjhasya",
    date: "2026-08-20",
    startTime: "10:00",
    endTime: "13:00",
    attendance: 250,
    purpose: "Alumni homecoming panel discussion",
    status: "approved",
    submittedAt: Date.parse("2026-07-03T11:30:00"),
    reviewerComment: "Approved as first request received for this slot.",
  },
  {
    id: "VMS-2026-0003",
    eventName: "Case Study Symposium",
    requesterName: "Prof. Kavita Rao",
    department: "Strategic Management Area",
    email: "kavita.rao@iiml.ac.in",
    venue: "Hall 01",
    date: "2026-08-05",
    startTime: "09:00",
    endTime: "12:00",
    attendance: 80,
    purpose: "Inter-institute case study competition",
    status: "pending",
    submittedAt: Date.parse("2026-07-20T08:45:00"),
    reviewerComment: "",
  },
  {
    id: "VMS-2026-0004",
    eventName: "Founders' Day Address",
    requesterName: "Dean's Office",
    department: "Office of the Director",
    email: "deansoffice@iiml.ac.in",
    venue: "Samanjhasya",
    date: "2026-08-20",
    startTime: "11:00",
    endTime: "13:00",
    attendance: 300,
    purpose: "Founders' day commemorative address",
    status: "rejected",
    submittedAt: Date.parse("2026-07-10T14:05:00"),
    reviewerComment: "Slot already approved for Alumni Homecoming on this date. Please choose another date.",
  },
  {
    id: "VMS-2026-0005",
    eventName: "Entrepreneurship Demo Day",
    requesterName: "Simran Kaur",
    department: "E-Cell",
    email: "simran.kaur@iiml.ac.in",
    venue: "Hall 02",
    date: "2026-08-11",
    startTime: "14:00",
    endTime: "18:00",
    attendance: 120,
    purpose: "Startup pitch demo day",
    status: "pending",
    submittedAt: Date.parse("2026-07-22T16:20:00"),
    reviewerComment: "",
  },
  {
    id: "VMS-2026-0006",
    eventName: "Placement Prep Bootcamp",
    requesterName: "Placement Committee",
    department: "Placement Committee",
    email: "placecom@iiml.ac.in",
    venue: "Hall 03",
    date: "2026-08-08",
    startTime: "09:00",
    endTime: "17:00",
    attendance: 150,
    purpose: "Mock interview and group discussion bootcamp",
    status: "approved",
    submittedAt: Date.parse("2026-07-05T10:00:00"),
    reviewerComment: "Approved.",
  },
];

function toMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function overlaps(a, b) {
  if (a.venue !== b.venue || a.date !== b.date) return false;
  return toMinutes(a.startTime) < toMinutes(b.endTime) && toMinutes(b.startTime) < toMinutes(a.endTime);
}

function formatDate(d) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function formatTime(t) {
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

function Stamp({ status }) {
  const s = STATUS[status];
  return (
    <span
      style={{
        display: "inline-block",
        fontFamily: "Georgia, 'Times New Roman', serif",
        fontWeight: 700,
        fontSize: 11,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        color: s.ink,
        border: `2px solid ${s.ink}`,
        borderRadius: 3,
        padding: "3px 9px",
        transform: "rotate(-3deg)",
        whiteSpace: "nowrap",
        background: "rgba(255,255,255,0.35)",
      }}
    >
      {s.label}
    </span>
  );
}

function LedgerCard({ children, style }) {
  return (
    <div
      style={{
        background: "#F1E6C8",
        border: "1px solid #C9B682",
        borderRadius: 4,
        boxShadow: "0 1px 0 rgba(0,0,0,0.15)",
        padding: "18px 20px",
        color: "#2B2118",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Label({ children }) {
  return (
    <div
      style={{
        fontSize: 11,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        color: "#6E5B37",
        fontWeight: 700,
        marginBottom: 4,
      }}
    >
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "9px 10px",
  fontSize: 14,
  border: "1px solid #C9B682",
  borderRadius: 3,
  background: "#FBF6E9",
  color: "#2B2118",
  fontFamily: "inherit",
  boxSizing: "border-box",
};

export default function VenueManagementSystem() {
  const [role, setRole] = useState("requester");
  const [tab, setTab] = useState("submit");
  const [requests, setRequests] = useState(seedRequests);
  const [nameFilter, setNameFilter] = useState("");
  const [banner, setBanner] = useState(null);

  const [form, setForm] = useState({
    eventName: "",
    requesterName: "",
    department: "",
    email: "",
    venue: VENUES[0],
    date: "",
    startTime: "",
    endTime: "",
    attendance: "",
    purpose: "",
  });

  const approvedBookings = useMemo(() => requests.filter((r) => r.status === "approved"), [requests]);
  const pendingQueue = useMemo(
    () =>
      requests
        .filter((r) => r.status === "pending" || r.status === "conflict")
        .sort((a, b) => a.submittedAt - b.submittedAt),
    [requests]
  );

  const liveConflict = useMemo(() => {
    if (!form.venue || !form.date || !form.startTime || !form.endTime) return null;
    const draft = { venue: form.venue, date: form.date, startTime: form.startTime, endTime: form.endTime };
    return approvedBookings.find((b) => overlaps(draft, b)) || null;
  }, [form, approvedBookings]);

  function handleChange(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function submitRequest(e) {
    e.preventDefault();
    if (!form.eventName || !form.requesterName || !form.date || !form.startTime || !form.endTime) {
      setBanner({ type: "error", text: "Fill in the event name, requester name, date, and time before submitting." });
      return;
    }
    if (toMinutes(form.startTime) >= toMinutes(form.endTime)) {
      setBanner({ type: "error", text: "End time must be after start time." });
      return;
    }
    const newReq = {
      id: nextRef(),
      ...form,
      attendance: form.attendance ? Number(form.attendance) : null,
      status: liveConflict ? "conflict" : "pending",
      submittedAt: Date.now(),
      reviewerComment: liveConflict
        ? `Flagged on submission: overlaps an approved booking for "${liveConflict.eventName}".`
        : "",
    };
    setRequests((r) => [...r, newReq]);
    setBanner({
      type: liveConflict ? "warn" : "success",
      text: liveConflict
        ? `Entry ${newReq.id} logged, but it overlaps an approved booking. The Estate Office will follow up.`
        : `Entry ${newReq.id} logged and placed in the Estate Office queue in the order received.`,
    });
    setForm({
      eventName: "",
      requesterName: form.requesterName,
      department: form.department,
      email: form.email,
      venue: VENUES[0],
      date: "",
      startTime: "",
      endTime: "",
      attendance: "",
      purpose: "",
    });
  }

  function cancelRequest(id) {
    setRequests((rs) => rs.map((r) => (r.id === id ? { ...r, status: "rejected", reviewerComment: "Withdrawn by requester." } : r)));
  }

  function approve(id) {
    const target = requests.find((r) => r.id === id);
    const conflictWithApproved = approvedBookings.find((b) => b.id !== id && overlaps(target, b));
    if (conflictWithApproved) {
      setBanner({
        type: "error",
        text: `Cannot approve ${id}: it now overlaps the approved booking "${conflictWithApproved.eventName}". Reject or ask requester to amend.`,
      });
      return;
    }
    setRequests((rs) =>
      rs.map((r) => {
        if (r.id === id) {
          return { ...r, status: "approved", reviewerComment: r.reviewerComment || "Approved by Estate Office." };
        }
        if (r.status === "pending" && overlaps(r, target) && r.submittedAt > target.submittedAt) {
          return {
            ...r,
            status: "conflict",
            reviewerComment: `Auto-flagged: overlaps the approved booking for "${target.eventName}".`,
          };
        }
        return r;
      })
    );
    setBanner({ type: "success", text: `${id} approved. ${target.venue} is now blocked for the requested time.` });
  }

  function reject(id) {
    const comment = window.prompt("Reason for rejection (shown to requester):", "");
    if (comment === null) return;
    setRequests((rs) => rs.map((r) => (r.id === id ? { ...r, status: "rejected", reviewerComment: comment || "Rejected by Estate Office." } : r)));
    setBanner({ type: "success", text: `${id} rejected.` });
  }

  const myRequests = requests
    .filter((r) => !nameFilter || r.requesterName.toLowerCase().includes(nameFilter.toLowerCase()))
    .sort((a, b) => b.submittedAt - a.submittedAt);

  const requesterTabs = [
    { id: "submit", label: "New request", icon: Send },
    { id: "mine", label: "My requests", icon: ClipboardList },
    { id: "avail", label: "Availability", icon: CalendarDays },
  ];
  const estateTabs = [
    { id: "queue", label: "Review queue", icon: BookOpen },
    { id: "avail", label: "Master calendar", icon: CalendarDays },
  ];
  const tabs = role === "requester" ? requesterTabs : estateTabs;

  return (
    <div
      style={{
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        background: "#2B1E17",
        minHeight: "100%",
        padding: "28px 20px 48px",
      }}
    >
      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, marginBottom: 22 }}>
          <div>
            <div style={{ color: "#B4903F", fontSize: 12, letterSpacing: "0.16em", textTransform: "uppercase", fontWeight: 700 }}>
              IIM Lucknow
            </div>
            <h1
              style={{
                fontFamily: "Georgia, 'Iowan Old Style', serif",
                color: "#EDE0C0",
                fontSize: 30,
                margin: "2px 0 0",
                fontWeight: 400,
              }}
            >
              Estate Office Register
            </h1>
            <div style={{ color: "#B4A17C", fontSize: 13, marginTop: 2 }}>Venue allocation, on a first-come, first-served basis</div>
          </div>
          <div style={{ display: "flex", background: "#3A2A1F", borderRadius: 6, padding: 4, gap: 4 }}>
            {["requester", "estate"].map((r) => (
              <button
                key={r}
                onClick={() => {
                  setRole(r);
                  setTab(r === "requester" ? "submit" : "queue");
                  setBanner(null);
                }}
                style={{
                  border: "none",
                  cursor: "pointer",
                  padding: "8px 14px",
                  borderRadius: 4,
                  fontSize: 13,
                  fontWeight: 600,
                  background: role === r ? "#B4903F" : "transparent",
                  color: role === r ? "#2B1E17" : "#D9C79E",
                }}
              >
                {r === "requester" ? "Requester view" : "Estate Office view"}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 18, flexWrap: "wrap" }}>
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id);
                  setBanner(null);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  padding: "9px 14px",
                  borderRadius: 5,
                  border: active ? "1px solid #B4903F" : "1px solid #4A3A2C",
                  background: active ? "#F1E6C8" : "transparent",
                  color: active ? "#2B2118" : "#D9C79E",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <Icon size={14} />
                {t.label}
              </button>
            );
          })}
        </div>

        {banner && (
          <div
            style={{
              marginBottom: 16,
              padding: "10px 14px",
              borderRadius: 4,
              fontSize: 13.5,
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: banner.type === "error" ? "#F1D9D9" : banner.type === "warn" ? "#F1E4C4" : "#DCE9DA",
              color: banner.type === "error" ? "#7A2323" : banner.type === "warn" ? "#6E5313" : "#2E5C31",
              border: `1px solid ${banner.type === "error" ? "#C98B8B" : banner.type === "warn" ? "#C9A94F" : "#8FBA8F"}`,
            }}
          >
            {banner.type === "error" ? <AlertTriangle size={15} /> : banner.type === "warn" ? <AlertTriangle size={15} /> : <Check size={15} />}
            {banner.text}
          </div>
        )}

        {/* SUBMIT REQUEST */}
        {tab === "submit" && (
          <LedgerCard>
            <form onSubmit={submitRequest}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div style={{ gridColumn: "1 / -1" }}>
                  <Label>Event name</Label>
                  <input style={inputStyle} value={form.eventName} onChange={(e) => handleChange("eventName", e.target.value)} placeholder="e.g. Annual Marketing Conclave" />
                </div>
                <div>
                  <Label>Requester name</Label>
                  <input style={inputStyle} value={form.requesterName} onChange={(e) => handleChange("requesterName", e.target.value)} placeholder="Your full name" />
                </div>
                <div>
                  <Label>Department / committee</Label>
                  <input style={inputStyle} value={form.department} onChange={(e) => handleChange("department", e.target.value)} placeholder="e.g. Marketing Club" />
                </div>
                <div>
                  <Label>Email</Label>
                  <input style={inputStyle} type="email" value={form.email} onChange={(e) => handleChange("email", e.target.value)} placeholder="name@iiml.ac.in" />
                </div>
                <div>
                  <Label>Venue</Label>
                  <select style={inputStyle} value={form.venue} onChange={(e) => handleChange("venue", e.target.value)}>
                    {VENUES.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>Date</Label>
                  <input style={inputStyle} type="date" value={form.date} onChange={(e) => handleChange("date", e.target.value)} />
                </div>
                <div>
                  <Label>Start time</Label>
                  <input style={inputStyle} type="time" value={form.startTime} onChange={(e) => handleChange("startTime", e.target.value)} />
                </div>
                <div>
                  <Label>End time</Label>
                  <input style={inputStyle} type="time" value={form.endTime} onChange={(e) => handleChange("endTime", e.target.value)} />
                </div>
                <div>
                  <Label>Expected attendance</Label>
                  <input style={inputStyle} type="number" min="1" value={form.attendance} onChange={(e) => handleChange("attendance", e.target.value)} placeholder="e.g. 120" />
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <Label>Purpose</Label>
                  <textarea style={{ ...inputStyle, minHeight: 64, resize: "vertical" }} value={form.purpose} onChange={(e) => handleChange("purpose", e.target.value)} placeholder="Briefly describe the event" />
                </div>
              </div>

              {liveConflict && (
                <div
                  style={{
                    marginTop: 14,
                    padding: "9px 12px",
                    borderRadius: 4,
                    background: "#F1E4C4",
                    border: "1px solid #C9A94F",
                    color: "#6E5313",
                    fontSize: 13,
                    display: "flex",
                    gap: 8,
                    alignItems: "center",
                  }}
                >
                  <AlertTriangle size={15} />
                  {form.venue} is already approved for "{liveConflict.eventName}" on {formatDate(liveConflict.date)} at that time. You may still submit; the Estate Office will follow up on an alternative slot.
                </div>
              )}

              <button
                type="submit"
                style={{
                  marginTop: 16,
                  padding: "10px 20px",
                  background: "#A8432E",
                  color: "#F6E9D8",
                  border: "none",
                  borderRadius: 4,
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                Submit to Estate Office
              </button>
            </form>
          </LedgerCard>
        )}

        {/* MY REQUESTS */}
        {tab === "mine" && (
          <LedgerCard>
            <Label>Filter by your name</Label>
            <input style={{ ...inputStyle, marginBottom: 16, maxWidth: 320 }} value={nameFilter} onChange={(e) => setNameFilter(e.target.value)} placeholder="Type your name" />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {myRequests.length === 0 && <div style={{ color: "#6E5B37", fontSize: 13 }}>No entries match that name yet.</div>}
              {myRequests.map((r) => (
                <div key={r.id} style={{ borderTop: "1px solid #C9B682", paddingTop: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ fontFamily: "Georgia, serif", fontSize: 16 }}>{r.eventName}</div>
                      <div style={{ fontSize: 12.5, color: "#6E5B37", marginTop: 2 }}>
                        {r.id} · {r.venue} · {formatDate(r.date)} · {formatTime(r.startTime)}–{formatTime(r.endTime)}
                      </div>
                      {r.reviewerComment && <div style={{ fontSize: 12.5, color: "#5A4A2E", marginTop: 4, fontStyle: "italic" }}>"{r.reviewerComment}"</div>}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                      <Stamp status={r.status} />
                      {r.status === "pending" && (
                        <button
                          onClick={() => cancelRequest(r.id)}
                          style={{ fontSize: 12, background: "none", border: "1px solid #A8432E", color: "#A8432E", borderRadius: 3, padding: "3px 8px", cursor: "pointer" }}
                        >
                          Withdraw
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </LedgerCard>
        )}

        {/* REVIEW QUEUE (Estate Office) */}
        {tab === "queue" && (
          <LedgerCard>
            <Label>Pending, in order received (FCFS)</Label>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 10 }}>
              {pendingQueue.length === 0 && <div style={{ color: "#6E5B37", fontSize: 13 }}>Queue is empty. All caught up.</div>}
              {pendingQueue.map((r, idx) => {
                const conflictWithApproved = approvedBookings.find((b) => overlaps(r, b));
                return (
                  <div key={r.id} style={{ borderTop: "1px solid #C9B682", paddingTop: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                      <div>
                        <div style={{ fontSize: 11, color: "#8A6A21", fontWeight: 700 }}>#{idx + 1} in queue</div>
                        <div style={{ fontFamily: "Georgia, serif", fontSize: 16 }}>{r.eventName}</div>
                        <div style={{ fontSize: 12.5, color: "#6E5B37", marginTop: 2 }}>
                          {r.id} · {r.venue} · {formatDate(r.date)} · {formatTime(r.startTime)}–{formatTime(r.endTime)}
                        </div>
                        <div style={{ fontSize: 12.5, color: "#6E5B37" }}>
                          {r.requesterName} · {r.department} · {r.attendance ? `${r.attendance} attendees` : "attendance not specified"}
                        </div>
                        {r.purpose && <div style={{ fontSize: 12.5, color: "#5A4A2E", marginTop: 4 }}>{r.purpose}</div>}
                        {conflictWithApproved && (
                          <div style={{ marginTop: 6, fontSize: 12.5, color: "#8B2E2E", display: "flex", gap: 6, alignItems: "center" }}>
                            <AlertTriangle size={13} /> Overlaps approved booking "{conflictWithApproved.eventName}"
                          </div>
                        )}
                        {r.status === "conflict" && r.reviewerComment && (
                          <div style={{ marginTop: 6, fontSize: 12.5, color: "#5F5E5A", fontStyle: "italic" }}>{r.reviewerComment}</div>
                        )}
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                        <Stamp status={r.status} />
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            onClick={() => approve(r.id)}
                            style={{ display: "flex", alignItems: "center", gap: 4, background: "#3F5443", color: "#EDE0C0", border: "none", borderRadius: 3, padding: "6px 10px", fontSize: 12.5, cursor: "pointer", fontWeight: 600 }}
                          >
                            <Check size={13} /> Approve
                          </button>
                          <button
                            onClick={() => reject(r.id)}
                            style={{ display: "flex", alignItems: "center", gap: 4, background: "none", color: "#8B2E2E", border: "1px solid #8B2E2E", borderRadius: 3, padding: "6px 10px", fontSize: 12.5, cursor: "pointer", fontWeight: 600 }}
                          >
                            <X size={13} /> Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </LedgerCard>
        )}

        {/* AVAILABILITY / MASTER CALENDAR */}
        {tab === "avail" && (
          <LedgerCard>
            <Label>Approved bookings, by venue</Label>
            <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 18 }}>
              {VENUES.map((v) => {
                const bookings = approvedBookings.filter((b) => b.venue === v).sort((a, b) => a.date.localeCompare(b.date));
                return (
                  <div key={v}>
                    <div style={{ fontFamily: "Georgia, serif", fontSize: 15, color: "#4A3A2C", marginBottom: 6, borderBottom: "1px solid #C9B682", paddingBottom: 4 }}>
                      {v}
                    </div>
                    {bookings.length === 0 ? (
                      <div style={{ fontSize: 12.5, color: "#8A7B57", fontStyle: "italic" }}>No approved bookings yet.</div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {bookings.map((b) => (
                          <div key={b.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, gap: 10, flexWrap: "wrap" }}>
                            <span>
                              <Clock size={12} style={{ marginRight: 5, verticalAlign: -1 }} />
                              {formatDate(b.date)}, {formatTime(b.startTime)}–{formatTime(b.endTime)} — {b.eventName}
                            </span>
                            <span style={{ color: "#6E5B37" }}>{b.department}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </LedgerCard>
        )}
      </div>
    </div>
  );
}
