/**
 * Shared types for the Session Reschedule feature.
 *
 * These are imported by BOTH the frontend widget and the requestReschedule
 * function stub, so the two sides can never drift apart (no `any` crossing
 * the boundary).
 */

/** Status of a tutoring session as surfaced to parents. */
export type SessionStatus = "confirmed" | "pending" | "reschedule_requested";

export interface Session {
  id: string;
  subject: string;
  teacherName: string;
  /**
   * Session start time, STORED as an ISO-8601 UTC string (e.g.
   * "2026-08-13T15:00:00.000Z"). UTC is the single source of truth in storage;
   * conversion to the parent's local timezone happens only at display time.
   */
  datetimeUtc: string;
  status: SessionStatus;
}

/** Reasons offered in the reschedule form (per the assessment spec). */
export const RESCHEDULE_REASONS = [
  "conflict",
  "illness",
  "timezone",
  "other",
] as const;

export type RescheduleReason = (typeof RESCHEDULE_REASONS)[number];

/** Human-facing labels for the reason dropdown. */
export const RESCHEDULE_REASON_LABELS: Record<RescheduleReason, string> = {
  conflict: "Conflict",
  illness: "Illness",
  timezone: "Time zone",
  other: "Other",
};

/** Payload sent from the widget to the requestReschedule function. */
export interface RescheduleRequest {
  sessionId: string;
  /** Proposed new slot, ISO-8601 UTC. */
  newSlotUtc: string;
  reason: RescheduleReason;
}

/** Typed response returned by the requestReschedule function. */
export interface RescheduleResponse {
  success: boolean;
  error?: string;
  /** Echoed-back accepted slot (UTC) when success is true. */
  newSlotUtc?: string;
}
