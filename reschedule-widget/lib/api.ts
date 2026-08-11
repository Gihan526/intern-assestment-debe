import type { RescheduleRequest, RescheduleResponse } from "@/shared/types";

/**
 * TEMPORARY STUB — UI step only.
 *
 * Stands in for Firebase's `httpsCallable(functions, "requestReschedule")`
 * so the widget can be built and exercised before the callable exists. It
 * simulates network latency and always succeeds; the next commit replaces it
 * with a real call to the local API route that wraps the typed function
 * handler (which performs the actual validation).
 */
export async function callRequestReschedule(
  request: RescheduleRequest
): Promise<RescheduleResponse> {
  await new Promise((resolve) => setTimeout(resolve, 600)); // fake latency
  return { success: true, newSlotUtc: request.newSlotUtc };
}
