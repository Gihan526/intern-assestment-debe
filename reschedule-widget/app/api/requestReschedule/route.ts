import { handleRequestReschedule } from "@/functions/requestReschedule";
import type { RescheduleRequest, RescheduleResponse } from "@/shared/types";

/**
 * Local stand-in for the deployed `requestReschedule` callable. It exposes
 * the exact same typed handler over HTTP so the widget's client wrapper can
 * be swapped for `httpsCallable` without changing the UI code.
 */
export async function POST(request: Request): Promise<Response> {
  let body: RescheduleRequest;
  try {
    body = (await request.json()) as RescheduleRequest;
  } catch {
    const errorResponse: RescheduleResponse = {
      success: false,
      error: "Invalid request body.",
    };
    return Response.json(errorResponse, { status: 400 });
  }

  // Simulate callable round-trip latency so the widget's loading state is
  // actually visible in the demo.
  await new Promise((resolve) => setTimeout(resolve, 500));

  const result = handleRequestReschedule(body);
  return Response.json(result, { status: result.success ? 200 : 400 });
}
