# Assessment Submission

**Name:** `TODO: your full name`
**Email:** `TODO: your email`
**Date:** `TODO: submission date`

---

## Part 1 — GitHub Portfolio Walkthrough

### 1. GitHub profile

`TODO: paste your GitHub profile link, e.g. https://github.com/your-username`

### 2. Repository A

- **Repo link:** `TODO`
- **What problem it solves (in my own words):**
  `TODO: 2–4 sentences. Explain the problem, not the tech.`
- **What I specifically built:**
  `TODO: be precise — which parts were yours, especially if it was a team project.`
- **One design decision I'd make differently today, and why:**
  `TODO: name a concrete decision and the trade-off you now see.`

### 3. Repository B

- **Repo link:** `TODO`
- **What problem it solves (in my own words):**
  `TODO`
- **What I specifically built:**
  `TODO`
- **One design decision I'd make differently today, and why:**
  `TODO`

> Note on commit history: the two repos above have genuine, unsquashed history.
> In *this* assessment repo, the Part 3 widget was also committed incrementally
> (scaffold → UI → validation → polish) — see `git log` in this repo.

---

## Part 2 — Debugging Round

Files: `part2-debug/original.ts` (verbatim buggy code) and `part2-debug/fixed.ts`
(fixes, each with a comment above it explaining the production impact).

Summary of the four bugs found:

1. **Async/await** — `.get()` was never awaited inside a non-async handler, so
   `existing` was a Promise and `existing.docs` was always `undefined` (the
   duplicate-slot check never worked and could throw); `.add()` was also not
   awaited, so the function returned `success: true` before the write completed.
2. **Logic** — conflicts were queried in `teachers/{teacherId}/bookings` but
   bookings were written to the top-level `bookings` collection, so the check
   could never see previously written bookings; the check-then-write was also not
   atomic, so two concurrent requests could both pass the check.
3. **Typing/validation** — the `BookingRequest` annotation is erased at runtime;
   `onCall` accepts anything the client sends, so missing/empty/malformed fields
   would flow straight into Firestore. Runtime validation was added.
4. **Security** — `context.auth` was never checked: any anonymous caller on the
   internet could create bookings, and any signed-in user could book under someone
   else's `studentId`. Authentication and ownership checks were added.

---

## Part 3 — Session Reschedule Widget

Located in `reschedule-widget/`. Run with `npm install && npm run dev`.

### Key implementation notes

- **Shared types, no `any`** — `shared/types.ts` defines `Session`,
  `RescheduleRequest`, `RescheduleResponse`, and a `RescheduleReason` union
  imported by both the UI and the function.
- **Function stub** — `functions/requestReschedule.ts` is the pure, typed handler;
  `app/api/requestReschedule/route.ts` exposes it locally the way the deployed
  callable would. It validates: slot exists, slot is valid, slot respects the
  2-hour lead time (i.e. not in the past), and slot isn't identical to the
  current one. It returns the typed `{ success: boolean; error?: string }` shape.
- **2-hour lead-time policy** — enforced in two places: the form disables and
  rejects slots earlier than `now + 2h` (reasoning in comments in
  `components/RescheduleForm.tsx`), and the function re-validates server-side
  because client-side checks can be bypassed.
- **Local display, UTC storage** — all session datetimes are stored as UTC ISO
  strings. They are rendered in the parent's local timezone via
  `Intl.DateTimeFormat`. The `<input type="datetime-local">` captures local
  wall-clock time; on submit it is parsed as local time and converted to UTC via
  `Date.toISOString()` before being sent. Reasoning is documented in
  `lib/datetime.ts`.
- **Loading/error states** — the widget shows skeleton loading on mount, a
  spinner + disabled submit while the request is in flight, inline validation
  errors, server error messages, and a success confirmation. All async paths are
  wrapped in try/catch; no unhandled promise rejections.
