/**
 * Date/time helpers for the reschedule widget.
 *
 * THE RULE this feature follows: STORE in UTC, DISPLAY in the parent's local
 * timezone.
 *
 * - Storage: every session datetime lives as an ISO-8601 UTC string
 *   ("...Z"). UTC is unambiguous — two parents in different timezones see the
 *   same instant, and nothing breaks when a family travels.
 * - Display: a parent must read times in THEIR wall-clock time, so formatting
 *   uses `Intl.DateTimeFormat` with no explicit `timeZone`, which resolves to
 *   the viewer's system timezone.
 */

/** Format a stored UTC instant for display in the parent's local timezone. */
export function formatLocalDateTime(utcIso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short", // show the abbreviation so the timezone is explicit
  }).format(new Date(utcIso));
}

/** Format a stored UTC instant explicitly in UTC (footnote under each card). */
export function formatUtc(utcIso: string): string {
  return (
    new Intl.DateTimeFormat("en-GB", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "UTC",
    }).format(new Date(utcIso)) + " UTC"
  );
}

/**
 * Format a Date as the value of a `<input type="datetime-local">` in the
 * parent's LOCAL timezone (the input shows wall-clock time, no timezone).
 * Used to compute the earliest selectable slot ("now + 2h lead time").
 */
export function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

/**
 * Convert the value of a `<input type="datetime-local">` to a UTC ISO string.
 *
 * WHY this direction matters: `datetime-local` holds a wall-clock value with
 * NO timezone — by spec, the browser treats it as the user's local time, so
 * `new Date(value)` parses it as local time. Calling `.toISOString()` on that
 * Date then converts the instant to UTC, which is what we send to the
 * function and store. Returning null for empty/invalid input lets the caller
 * show a validation message instead of shipping garbage.
 */
export function localInputToUtc(localValue: string): string | null {
  if (!localValue) return null;
  const date = new Date(localValue); // parsed as the parent's LOCAL time
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString(); // converted to UTC for storage/transport
}
