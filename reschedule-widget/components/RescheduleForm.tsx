"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  RESCHEDULE_REASONS,
  RESCHEDULE_REASON_LABELS,
  type RescheduleReason,
  type Session,
} from "@/shared/types";
import { MIN_LEAD_TIME_MS, MIN_LEAD_TIME_LABEL } from "@/shared/policy";
import { localInputToUtc, toLocalInputValue } from "@/lib/datetime";

export interface RescheduleFormValues {
  newSlotUtc: string;
  reason: RescheduleReason;
}

interface RescheduleFormProps {
  session: Session;
  /**
   * The instant the form was opened (captured in the parent's click
   * handler). Render-time computations must stay pure, so "now" comes in
   * as a prop; submission re-checks against the real current time anyway.
   */
  openedAt: number;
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
 *
 * LEAD-TIME POLICY (see shared/policy.ts): slots less than 2 hours from now
 * are not bookable. We reflect that in the UI two ways:
 *  1. the picker's `min` attribute greys out anything before now + 2h, so
 *     parents can't even select a disallowed slot;
 *  2. we re-check at submit time anyway — `min` is evaluated when the form
 *     renders, but "now" keeps moving while the parent thinks, so a slot
 *     that was valid when picked can slip inside the 2h window before they
 *     press submit. The function ALSO enforces this server-side; the UI
 *     check exists to fail fast with a friendly message, not as the source
 *     of truth.
 *
 * TIMEZONE HANDLING: the picker shows and captures the parent's LOCAL
 * wall-clock time (that's what `datetime-local` means — no timezone in the
 * value). We convert to UTC via `localInputToUtc` before sending, because
 * UTC is the storage format. So: local in the UI, UTC over the wire.
 */
export function RescheduleForm({
  session,
  openedAt,
  submitting,
  error,
  onCancel,
  onSubmit,
}: RescheduleFormProps) {
  // Value of the datetime-local input, kept as a LOCAL wall-clock string —
  // that is what the picker shows the parent. Converted to UTC on submit.
  const [slotLocal, setSlotLocal] = useState("");
  const [reason, setReason] = useState<RescheduleReason>("conflict");
  const [validationError, setValidationError] = useState<string | null>(null);

  // Earliest selectable slot: openedAt + 2h lead time, rendered in local
  // time for the picker's `min` attribute.
  const minSelectable = toLocalInputValue(new Date(openedAt + MIN_LEAD_TIME_MS));

  // Is the currently picked value selectable? (used to disable Submit)
  const slotInstant = localInputToUtc(slotLocal);
  const slotAllowed =
    slotInstant !== null &&
    new Date(slotInstant).getTime() >= openedAt + MIN_LEAD_TIME_MS;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const newSlotUtc = localInputToUtc(slotLocal);
    if (!newSlotUtc) {
      setValidationError("Please pick a date and time.");
      return;
    }

    // Re-check lead time against the CURRENT time — the slot may have been
    // legal when chosen but slipped inside the 2h window since then.
    if (new Date(newSlotUtc).getTime() < Date.now() + MIN_LEAD_TIME_MS) {
      setValidationError(
        `That slot is less than ${MIN_LEAD_TIME_LABEL} away. Reschedules need at least ${MIN_LEAD_TIME_LABEL} of lead time.`
      );
      return;
    }

    setValidationError(null);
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
          min={minSelectable}
          onChange={(event) => {
            setSlotLocal(event.target.value);
            setValidationError(null);
          }}
          disabled={submitting}
          required
        />
        {/* Policy surfaced in the UI, not just enforced silently. */}
        <span className="field-hint">
          Slots start from {MIN_LEAD_TIME_LABEL} from now (tutoring lead-time
          policy).
        </span>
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

      {validationError ? (
        <p className="form-error" role="alert">
          {validationError}
        </p>
      ) : null}
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="form-actions">
        <button
          type="submit"
          className="btn-primary"
          disabled={submitting || !slotAllowed}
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
