"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  RESCHEDULE_REASONS,
  RESCHEDULE_REASON_LABELS,
  type RescheduleReason,
  type Session,
} from "@/shared/types";
import { localInputToUtc } from "@/lib/datetime";

export interface RescheduleFormValues {
  newSlotUtc: string;
  reason: RescheduleReason;
}

interface RescheduleFormProps {
  session: Session;
  submitting: boolean;
  error: string | null;
  onCancel: () => void;
  /**
   * The widget owns the async submit and never throws, so calling this can
   * not produce an unhandled promise rejection.
   */
  onSubmit: (values: RescheduleFormValues) => void;
}

/**
 * Reschedule request form: a date/time picker plus the fixed reason dropdown
 * (Conflict / Illness / Time zone / Other).
 */
export function RescheduleForm({
  session,
  submitting,
  error,
  onCancel,
  onSubmit,
}: RescheduleFormProps) {
  // Value of the datetime-local input, kept as a LOCAL wall-clock string —
  // that is what the picker shows the parent. Converted to UTC on submit.
  const [slotLocal, setSlotLocal] = useState("");
  const [reason, setReason] = useState<RescheduleReason>("conflict");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const newSlotUtc = localInputToUtc(slotLocal);
    if (!newSlotUtc) return; // picker empty/invalid — submit is disabled anyway

    onSubmit({ newSlotUtc, reason });
  }

  return (
    <form className="reschedule-form" onSubmit={handleSubmit}>
      <h4>Request a new time for “{session.subject}”</h4>

      <label className="field">
        <span>New date &amp; time (shown in your local time)</span>
        <input
          type="datetime-local"
          value={slotLocal}
          onChange={(event) => setSlotLocal(event.target.value)}
          disabled={submitting}
          required
        />
      </label>

      <label className="field">
        <span>Reason</span>
        <select
          value={reason}
          onChange={(event) =>
            setReason(event.target.value as RescheduleReason)
          }
          disabled={submitting}
        >
          {RESCHEDULE_REASONS.map((value) => (
            <option key={value} value={value}>
              {RESCHEDULE_REASON_LABELS[value]}
            </option>
          ))}
        </select>
      </label>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="form-actions">
        <button
          type="submit"
          className="btn-primary"
          disabled={submitting || !localInputToUtc(slotLocal)}
        >
          {submitting ? "Sending…" : "Send request"}
        </button>
        <button
          type="button"
          className="btn-ghost"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
