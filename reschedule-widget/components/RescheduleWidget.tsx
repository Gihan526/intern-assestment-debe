"use client";

import { useEffect, useState } from "react";
import { getMockSessions } from "@/shared/mockSessions";
import type { Session } from "@/shared/types";
import { callRequestReschedule } from "@/lib/api";
import { SessionCard } from "./SessionCard";
import { RescheduleForm } from "./RescheduleForm";
import type { RescheduleFormValues } from "./RescheduleForm";

/** The widget shows only the next 3 UPCOMING sessions. */
const UPCOMING_COUNT = 3;

/**
 * Parent-facing widget: lists the student's next 3 upcoming sessions and lets
 * the parent request a reschedule for any of them.
 *
 * This is a client component. Session data currently comes from a static mock
 * (`getMockSessions`) — in the real portal it would be fetched from Firestore
 * for the signed-in parent's student.
 */
export function RescheduleWidget() {
  // `null` = still loading (renders the skeleton below).
  const [sessions, setSessions] = useState<Session[] | null>(null);
  const [openFormId, setOpenFormId] = useState<string | null>(null);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    // Stand-in for the Firestore fetch.
    setSessions(getMockSessions());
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
      setSessions(
        (previous) =>
          previous?.map((session) =>
            session.id === sessionId
              ? { ...session, status: "reschedule_requested" as const }
              : session
          ) ?? previous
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

  if (sessions === null) {
    return (
      <div className="session-list" aria-busy="true" aria-label="Loading sessions">
        {[0, 1, 2].map((index) => (
          <div key={index} className="session-card skeleton" />
        ))}
      </div>
    );
  }

  // Only future sessions, soonest first, capped at 3.
  const upcoming = sessions
    .filter((session) => new Date(session.datetimeUtc).getTime() > Date.now())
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
                setOpenFormId(session.id);
              }}
            />
            {openFormId === session.id ? (
              <RescheduleForm
                session={session}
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
