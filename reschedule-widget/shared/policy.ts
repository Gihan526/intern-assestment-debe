/**
 * Tutoring lead-time policy: a rescheduled session may not start less than
 * 2 hours from "now" (teachers need lead time to prepare / be notified).
 *
 * Exported from ONE place so both sides of the boundary use the same value:
 * - the form disables and rejects slots inside the window (UX),
 * - the requestReschedule function re-enforces it (the client is never
 *   trusted — a hand-crafted request could bypass the disabled input).
 */
export const MIN_LEAD_TIME_MS = 2 * 60 * 60 * 1000;

export const MIN_LEAD_TIME_LABEL = "2 hours";
