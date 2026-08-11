# Debe Learning — Tech Intern Assessment

Submission for the Tech Intern (Web/Portal Engineering) assessment.

## Contents

| Path | Part |
| --- | --- |
| `SUBMISSION.md` | Written answers (Part 1 portfolio walkthrough + notes) |
| `part2-debug/original.ts` | Part 2 — the buggy Cloud Function, copied verbatim |
| `part2-debug/fixed.ts` | Part 2 — fixed version, each fix annotated above the change |
| `reschedule-widget/` | Part 3 — "Session Reschedule Widget" (Next.js App Router + TypeScript) |

## Running the Part 3 widget

```bash
cd reschedule-widget
npm install
npm run dev
# open http://localhost:3000
```

The Firebase callable is stubbed locally as a Next.js API route
(`reschedule-widget/app/api/requestReschedule/route.ts`) that wraps the same pure,
fully-typed handler (`reschedule-widget/functions/requestReschedule.ts`) that would be
deployed as the real `requestReschedule` Cloud Function — no Firebase project needed.

## Commit history

The widget was built incrementally as requested — see `git log`:

1. Repo setup + Part 2 debug exercise
2. Scaffold Next.js app
3. UI: session list + reschedule form
4. Validation logic: function stub, shared types, lead-time/timezone handling
5. Styling and polish
