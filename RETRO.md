# Project Retrospective (`RETRO.md`)

## 1. What Went Better Than Expected?
Building the deterministic pricing engine (`src/lib/pricingEngine.ts`) and keeping all calculations 100% client-side paid off immediately. Because there is no backend server or LLM-in-the-loop for cost math, every slider change updates 18 models across 6 providers instantaneously at $0 marginal cost. Adding Vitest unit tests also delivered immediate real-world value: the new `workloadParser.test.ts` suite caught a genuine regex bug where adjective-prefixed phrases like `"50k support chats/day"` failed to parse, allowing a clean fix before final submission.

## 2. What Took Longer or Was Harder Than Expected?
Getting the GitHub Actions CI pipeline completely green took more iteration than anticipated. First, having `legacy-peer-deps=true` in `.npmrc` caused `vite` to be skipped, which broke `npx vitest run` at startup until `vite` was explicitly added as a devDependency. Second, ESLint flagged synchronous `setState` inside the URL-hydration `useEffect` and unescaped apostrophes in JSX. Finally, `tsc --noEmit` failed on a fresh runner because Next.js App Router generates `LayoutProps` inside `.next/types`, requiring `npx next typegen` to run before TypeScript checking.

## 3. What Would You Cut or Change If You Started Over?
If starting from scratch, I would set up `.github/workflows/ci.yml` and the Vitest test suite on Day 1 instead of Day 5. Catching ESLint, typegen, and regex edge cases incrementally on every commit is much faster than debugging three stacked CI failures at once. I would also simplify the landing layout earlier so the plain-English intake, interactive sliders, and savings breakdown stay tightly balanced above the fold without needing a later layout pass.

## 4. What Would You Build Next With Two More Weeks?
1. **Live Lead Persistence:** Connect `src/app/api/leads/route.ts` to Postgres or Firestore with Resend email notifications so Meterline spend-audit leads are captured in production.
2. **Automated Pricing Feed:** Move the static `MODELS` array in `pricingEngine.ts` to a versioned JSON feed or KV store so provider price drops update without a code redeploy.
3. **One-Click CFO Export:** Add a downloadable PDF/CSV summary of the savings breakdown and provider comparison table to increase high-spend lead conversion.

## 5. What Did You Learn About Building & Positioning an AI Product?
Accuracy and trust matter far more than flashy AI wrappers. Developers and engineering leads immediately distrust a cost calculator that hallucinates math or recommends a tiny 3B model for production code generation. Enforcing strict task-based quality guardrails (`tiersByTask` and `excludedTasks`), showing transparent `confidenceNotes` on parsed text, and pairing the tool with a clear GTM and unit-economics funnel turned a simple calculator into a realistic lead-generation wedge for Meterline.

---

## Self-Ratings (1–10)
- **Engineering & Architecture:** 9/10 — Clean, deterministic TypeScript engine, 9 passing unit tests, and green GitHub Actions CI.
- **Product & UX Polish:** 8/10 — Fast client-side interactivity, shareable URLs, and balanced layout; could add PDF export next.
- **Entrepreneurial & GTM Thinking:** 8/10 — Grounded unit economics, clear ICP, and a Meterline-specific SDK distribution channel.
- **Execution & Discipline:** 9/10 — Shipped consistently across 5+ distinct calendar days with transparent daily build logs.