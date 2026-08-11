import type { Session, SessionStatus } from "@/shared/types";
import { formatLocalDateTime, formatUtc } from "@/lib/datetime";

const STATUS_LABELS: Record<SessionStatus, string> = {
  confirmed: "Confirmed",
  pending: "Pending",
  reschedule_requested: "Reschedule requested",
};

interface SessionCardProps {
  session: Session;
  isFormOpen: boolean;
  onRequestReschedule: () => void;
}

/** One upcoming session. Times are displayed in the parent's local timezone. */
export function SessionCard({
  session,
  isFormOpen,
  onRequestReschedule,
}: SessionCardProps) {
  const alreadyRequested = session.status === "reschedule_requested";

  return (
    <li className="session-card">
      <div className="session-card-main">
        <h3>{session.subject}</h3>
        <p className="session-teacher">with {session.teacherName}</p>
        {/* `dateTime` takes the stored UTC instant; the visible text is the
            same instant rendered in the parent's local timezone. */}
        <time className="session-time" dateTime={session.datetimeUtc}>
          {formatLocalDateTime(session.datetimeUtc)}
        </time>
        <span className="session-utc-note">
          Stored as {formatUtc(session.datetimeUtc)}
        </span>
      </div>

      <div className="session-card-side">
        <span className={`status-badge status-${session.status}`}>
          {STATUS_LABELS[session.status]}
        </span>
        <button
          type="button"
          className="btn-secondary"
          onClick={onRequestReschedule}
          disabled={isFormOpen || alreadyRequested}
        >
          {alreadyRequested ? "Request sent" : "Request Reschedule"}
        </button>
      </div>
    </li>
  );
}
