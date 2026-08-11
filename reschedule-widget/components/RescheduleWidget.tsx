"use client";

import { useEffect, useState } from "react";
import type { Session } from "@/shared/types";
import { callRequestReschedule, fetchSessions } from "@/lib/api";
import { SessionCard } from "./SessionCard";
import { RescheduleForm } from "./RescheduleForm";
import type { RescheduleFormValues } from "./RescheduleForm";

/** The widget shows only the next 3 UPCOMING sessions. */
const UPCOMING_COUNT = 3;

/** Sessions plus the instant they were fetched — see the note below. */
interface SessionData {
  sessions: Session[];
  fetchedAt: number;
}

/**
 * Parent-facing widget: lists the student's next 3 upcoming sessions and lets
 * the parent request a reschedule for any of them.
 *
 * This is a client component. Session data currently comes from a mocked
 * fetch (`fetchSessions`) — in the real portal it would read Firestore for
 * the signed-in parent's student.
 */
export function RescheduleWidget() {
  // `null` = still loading (renders the skeleton below).
  const [data, setData] = useState<SessionData | null>(null);
  const [openFormId, setOpenFormId] = useState<string | null>(null);
  // Captured in the click handler (not during render): "now" at the moment
  // the form was opened. The form uses it to pin the earliest selectable
  // slot; submission re-validates against the real current time.
  const [formOpenedAt, setFormOpenedAt] = useState<number>(0);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchSessions().then((sessions) => {
      if (!cancelled) {
        setData({ sessions, fetchedAt: Date.now() });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(sessionId: string, values: RescheduleFormValues) {
    setSubmittingId(sessionId);
    setFormError(null);
    setNotice(null);
    try {
      const response = await callRequestReschedule({ sessionId, ...values });
      if (!response.success) {
        setFormError(response.error ?? "Something went wrong. Please try again.");
        return;
      }
      // Reflect the pending reschedule in the list.
      setData(
        (previous) =>
          previous
            ? {
                ...previous,
                sessions: previous.sessions.map((session) =>
                  session.id === sessionId
                    ? { ...session, status: "reschedule_requested" as const }
                    : session
                ),
              }
            : previous
      );
      setOpenFormId(null);
      setNotice("Reschedule request sent — we'll confirm the new time soon.");
    } catch {
      // Network/transport failure — keep the form open with a message.
      setFormError("Could not reach the reschedule service. Please try again.");
    } finally {
      setSubmittingId(null);
    }
  }

  if (data === null) {
    return (
      <div className="session-list" aria-busy="true" aria-label="Loading sessions">
        {[0, 1, 2].map((index) => (
          <div key={index} className="session-card skeleton" />
        ))}
      </div>
    );
  }

  // Only future sessions, soonest first, capped at 3. "Future" is judged
  // against the fetch instant (stable during render) — good enough for a
  // session list; the reschedule function does the authoritative time checks.
  const upcoming = data.sessions
    .filter((session) => new Date(session.datetimeUtc).getTime() > data.fetchedAt)
    .sort((a, b) => a.datetimeUtc.localeCompare(b.datetimeUtc))
    .slice(0, UPCOMING_COUNT);

  return (
    <div>
      {notice ? (
        <p className="form-notice" role="status">
          {notice}
        </p>
      ) : null}

      <ul className="session-list">
        {upcoming.map((session) => (
          <div key={session.id} className="session-item">
            <SessionCard
              session={session}
              isFormOpen={openFormId === session.id}
              onRequestReschedule={() => {
                setFormError(null);
                setNotice(null);
                setFormOpenedAt(Date.now());
                setOpenFormId(session.id);
              }}
            />
            {openFormId === session.id ? (
              <RescheduleForm
                session={session}
                openedAt={formOpenedAt}
                submitting={submittingId === session.id}
                error={formError}
                onCancel={() => setOpenFormId(null)}
                onSubmit={(values) => void handleSubmit(session.id, values)}
              />
            ) : null}
          </div>
        ))}
      </ul>
    </div>
  );
}
