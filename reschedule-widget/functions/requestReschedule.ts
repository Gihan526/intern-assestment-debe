import {
  RESCHEDULE_REASONS,
  type RescheduleReason,
  type RescheduleRequest,
  type RescheduleResponse,
} from "@/shared/types";
import { getMockSessions } from "@/shared/mockSessions";
import { MIN_LEAD_TIME_MS, MIN_LEAD_TIME_LABEL } from "@/shared/policy";

/**
 * Handler for the `requestReschedule` callable.
 *
 * In production this pure function would be wrapped by Firebase, e.g.:
 *
 *   export const requestReschedule = functions.https.onCall(
 *     (data: RescheduleRequest, context) => {
 *       if (!context.auth) {
 *         throw new functions.https.HttpsError("unauthenticated", "Sign in first.");
 *       }
 *       // ... plus: verify the caller is a parent of this session's student
 *       return handleRequestReschedule(data);
 *     }
 *   );
 *
 * For the assessment it stays dependency-free and is exposed through a local
 * Next.js API route instead (see app/api/requestReschedule/route.ts).
 * Keeping validation in a pure function also makes it trivially unit-testable.
 *
 * Validation rules (each maps to the spec):
 * 1. the session exists,
 * 2. the new slot is a real date,
 * 3. the new slot is not in the past — enforced as the 2-hour lead-time
 *    policy, and enforced HERE (server-side) because client-side checks are
 *    advisory only: anyone can craft a raw request,
 * 4. the new slot is not identical to the existing slot,
 * 5. the reason is one of the allowed values (never trust the client).
 */
export function handleRequestReschedule(
  data: RescheduleRequest
): RescheduleResponse {
  const session = getMockSessions().find((s) => s.id === data.sessionId);
  if (!session) {
    return { success: false, error: "We couldn't find that session." };
  }

  if (!RESCHEDULE_REASONS.includes(data.reason as RescheduleReason)) {
    return { success: false, error: "Please choose a valid reason." };
  }

  const newSlot = new Date(data.newSlotUtc);
  if (!data.newSlotUtc || Number.isNaN(newSlot.getTime())) {
    return {
      success: false,
      error: "Please provide a valid date and time for the new slot.",
    };
  }

  const now = Date.now();

  if (newSlot.getTime() <= now) {
    return { success: false, error: "The new slot can't be in the past." };
  }

  // Lead-time policy (see shared/policy.ts): the UI already disables these
  // slots, but the function must enforce the rule itself.
  if (newSlot.getTime() < now + MIN_LEAD_TIME_MS) {
    return {
      success: false,
      error: `Reschedules need at least ${MIN_LEAD_TIME_LABEL} of lead time. Please pick a later slot.`,
    };
  }

  // Compare instants, not strings — "2026-08-13T15:00:00.000Z" and
  // "2026-08-13T15:00:00Z" are the same moment.
  if (newSlot.getTime() === new Date(session.datetimeUtc).getTime()) {
    return {
      success: false,
      error: "That's the same time as the current session — pick a different slot.",
    };
  }

  return { success: true, newSlotUtc: newSlot.toISOString() };
}
