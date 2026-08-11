import type { Session } from "./types";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

/**
 * Mock data standing in for what the portal would fetch from Firestore.
 * Keeping it in `shared/` means the UI and the function stub both look at the
 * same sessions — the stub needs the current slot to reject "identical slot"
 * requests, exactly like the deployed function would read Firestore.
 *
 * All datetimes are UTC ISO strings — the storage format. Offsets are
 * relative to "now" so the demo always shows genuinely upcoming sessions.
 */
export function getMockSessions(now: number = Date.now()): Session[] {
  return [
    {
      id: "sess-algebra-01",
      subject: "Algebra II",
      teacherName: "Ms. Amina Yusuf",
      datetimeUtc: new Date(now + DAY_MS + 2 * HOUR_MS).toISOString(),
      status: "confirmed",
    },
    {
      id: "sess-physics-01",
      subject: "Physics — Mechanics",
      teacherName: "Mr. Daniel Osei",
      datetimeUtc: new Date(now + 2 * DAY_MS + 5 * HOUR_MS).toISOString(),
      status: "confirmed",
    },
    {
      id: "sess-english-01",
      subject: "English Essay Coaching",
      teacherName: "Mrs. Priya Nair",
      datetimeUtc: new Date(now + 4 * DAY_MS + 30 * 60 * 1000).toISOString(),
      status: "pending",
    },
    {
      id: "sess-history-01",
      subject: "World History",
      teacherName: "Mr. Kwame Boateng",
      // Deliberately in the past: the widget must filter it out and only show
      // the next 3 UPCOMING sessions.
      datetimeUtc: new Date(now - 3 * DAY_MS).toISOString(),
      status: "confirmed",
    },
  ];
}
