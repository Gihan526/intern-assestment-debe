# Assessment Submission

**Name:** Gihan Ariyasena `[EDIT: confirm your full legal name]`
**Email:** gihanariyasena526@gmail.com
**Date:** 2026-08-12

---

## Part 1 — GitHub Portfolio Walkthrough

### 1. GitHub profile

https://github.com/Gihan526

### 2. Repository A — UMAP from scratch (Python)

- **Repo link:** https://github.com/Gihan526/umap-algorithm-from-scratch
- **What problem it solves (in my own words):**
  UMAP is one of the standard tools for visualising high-dimensional data — model
  embeddings, feature vectors, single-cell data — but most people (myself
  included, at first) use it as a black box: `fit_transform` in, scatter plot
  out. I built this implementation from scratch because I wanted to actually
  understand what the algorithm is doing: building the k-nearest-neighbour
  graph, converting it into a fuzzy simplicial set of membership strengths, and
  then optimising a low-dimensional layout by minimising the cross-entropy
  between the high- and low-dimensional graph weights. The goal was
  understanding and experimentation, not replacing `umap-learn`.
- **What I specifically built:**
  Solo project — the whole notebook is mine. On the Wholesale Customers dataset
  (440 samples, 6 spend categories) I implemented the UMAP pipeline step by
  step: standardisation, the k-NN graph (k=15) from a pairwise Euclidean
  distance matrix, per-point ρ estimates and the binary search for each σ so
  the membership strengths sum to log₂(k), the fuzzy simplicial set via
  additive-complement symmetrisation, a PCA-based initialisation (~72%
  variance retained), and the low-dimensional optimisation with a generalised
  Cauchy kernel and a full-pair cross-entropy loss, training for 200 epochs
  and exporting the final 2D projection.
- **One design decision I'd make differently today, and why:**
  I computed the *full* pairwise distance matrix and used *all* negative pairs
  in the loss instead of negative sampling. That keeps the whole thing simple
  enough to reason about — which was the point of the project — but it's
  O(n²) in memory and time, so the implementation only works on small datasets
  like this one. Today I'd add negative sampling (as real UMAP does) so the
  same code could actually scale, because the current version can't survive a
  dataset much bigger than a few thousand points.

### 3. Repository B — Terminal chat app (Bun + OpenTUI + TanStack Router + Socket.IO)

- **Repo link:** https://github.com/Gihan526/shell-chat
- **What problem it solves (in my own words):**
  A real-time chat application that runs entirely in the terminal — messaging
  without leaving the CLI. It was also an experiment in how far browser-era
  architecture can be pushed outside the browser: OpenTUI provides
  component-based rendering in the terminal, TanStack Router handles
  navigation between views, and Socket.IO carries the real-time messaging. I
  wanted to see how those abstractions hold up when the "DOM" is a terminal
  grid.
- **What I specifically built:**
  Solo project — I built the whole thing, structured as a Bun workspace
  monorepo with separate `client` and `server` packages: the server with
  Socket.IO for real-time message delivery, the OpenTUI terminal interface
  (landing/dashboard view and direct-message view), the TanStack Router setup
  for navigating between them, and the runner scripts that start one or both
  sides. `[EDIT: add any concrete features I forgot — e.g. presence,
  reconnection handling — if you built them]`
- **One design decision I'd make differently today, and why:**
  `[EDIT: pick the one that's actually true for your code:]`
  - I coupled the Socket.IO handling directly to the UI state updates; I'd put
    a transport/service layer in between, because reconnects and missed events
    are awkward to reason about when the socket logic lives inside the views.
  - Message history lives only in memory; I'd fetch history from the server on
    join (or persist locally), because losing all scrollback on every restart
    makes it hard to use as a real tool.

> Note on commit history: both repos above are personal projects with genuine,
> unsquashed history, and I can walk through every commit in the interview.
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

---

## Part 4 — Explain-It-Yourself Video

Video link: `TODO: paste Loom/drive link to your 4–7 min unedited recording`

The video walks through the Part 3 code live, explains the local-time/UTC
decision and the 2-hour lock-out logic, and intentionally breaks the timezone
conversion on camera to show what fails and why.
