import type {
  RescheduleRequest,
  RescheduleResponse,
  Session,
} from "@/shared/types";
import { getMockSessions } from "@/shared/mockSessions";

/**
 * Stand-in for fetching the student's sessions from Firestore. The small
 * delay simulates network latency (and makes the skeleton loading state
 * visible); `getMockSessions` is evaluated inside the timer callback, i.e.
 * outside React render.
 */
export function fetchSessions(): Promise<Session[]> {
  return new Promise((resolve) =>
    setTimeout(() => resolve(getMockSessions()), 400)
  );
}

/**
 * Client wrapper around the `requestReschedule` callable.
 *
 * In production this would be Firebase's typed callable:
 *
 *   const callable = httpsCallable<RescheduleRequest, RescheduleResponse>(
 *     functions,
 *     "requestReschedule"
 *   );
 *   const { data } = await callable(request);
 *
 * For the assessment it POSTs to the local API route that wraps the same
 * typed handler. Either way the contract is identical: typed request in,
 * typed `{ success, error? }` envelope out.
 */
export async function callRequestReschedule(
  request: RescheduleRequest
): Promise<RescheduleResponse> {
  const response = await fetch("/api/requestReschedule", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  // The handler always answers with the typed envelope — even for validation
  // failures (HTTP 400) — so we parse it instead of throwing on status codes.
  const payload = (await response.json().catch(() => null)) as
    | RescheduleResponse
    | null;

  if (!payload) {
    // Only truly malformed/unreachable responses throw; the widget catches
    // this and shows an error state, so nothing rejects unhandled.
    throw new Error("The reschedule service returned an unexpected response.");
  }

  return payload;
}
