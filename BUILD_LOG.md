## Day 1
2026-12-15
**Hours worked:** 2
**Shipped today:** Finalized the app name (TokenTrim), initialized the Next.js + TypeScript + Tailwind repository, pushed the initial commit to GitHub, and deployed the live skeleton to Vercel (https://tokentrim-liart.vercel.app/).
**Learned:** Reviewed the full assignment rubric and confirmed that deterministic cost math must stay separate from the LLM intake parser. Also resolved Windows PowerShell execution policy and npm lowercase directory naming rules.
**Stuck on:** Briefly hit a PowerShell execution policy block, nested directory path, and Vercel 2FA prompt during setup, all resolved cleanly.
**Tomorrow:** Research and verify official per-token, caching, and batch pricing across 6+ LLM providers into PRICING_SOURCES.md, and reach out to developers/founders to schedule the 3 customer interviews.

## Day 2
2026-12-16
**Hours worked:** 2.5
**Shipped today:** Researched and documented verified per-token, prompt caching, and batch pricing across 6 LLM providers (18 models) in PRICING_SOURCES.md, mapped benchmark-backed quality tiers across 6 task types in MODEL_TIERS.md, and started developer outreach for the 3 customer interviews.
**Learned:** Comparing prompt caching (up to 95% read savings) and batch APIs (50% savings) alongside model down-tiering reveals that caching + routing often cuts spend more than switching models alone, and small 3B–8B models need explicit task guardrails for code, RAG, and agentic workloads.
**Stuck on:** Briefly committed PRICING_SOURCES.MD with an uppercase extension, caught it via git status, and renamed it cleanly to lowercase .md.
**Tomorrow:** Build the deterministic pricing & recommendation engine (src/lib/pricingEngine.ts), write unit tests covering 100% of calculation logic, and conduct customer discovery interviews.

## Day 3
2026-12-17
**Hours worked:** 4.0
**Shipped today:** Built the deterministic multi-provider cost calculation and recommendation engine (`src/lib/pricingEngine.ts`) across 18 models, wrote Vitest unit tests (`src/lib/pricingEngine.test.ts`), created the interactive TokenTrim calculator UI with one-click scenario presets and Meterline lead capture (`src/app/page.tsx`), wired up a plain-English workload intake parser (`src/lib/workloadParser.ts`), added a one-click copy-paste optimization config card (`src/components/ConfigSnippetCard.tsx`), built a 12-month run-rate and token volume summary card (`src/components/AnnualImpactCard.tsx`), fixed uneven column stretching with `items-start`, and deployed everything live on Vercel.
**Learned:** Keeping the math engine purely deterministic (`pricingEngine.ts`) while isolating natural-language extraction (`workloadParser.ts`) prevents AI hallucinations from corrupting dollar estimates, configuring `.npmrc` (`legacy-peer-deps=true`) keeps Vercel builds compatible with Vitest, and applying `items-start` on responsive CSS grids prevents shorter columns from stretching with empty whitespace.
**Stuck on:**
- Hit a peer-dependency conflict on Vercel (`Command "npm install" exited with 1`) after adding Vitest locally with `--legacy-peer-deps`, resolved by committing `.npmrc` with `legacy-peer-deps=true`.
- Accidentally created `.npmrc` in the parent folder above the Git repository root, causing `git add .npmrc` to fail until I placed `.npmrc` inside `tokentrim/` and removed the stray file.
- Ran into a Windows PowerShell 5.1 command-chaining error (`&&` is not a valid statement separator), resolved by switching to `;` for single-line Git verification commands.
- Had to refine regex unit parsing in `workloadParser.ts` so shorthand inputs like `"50k support chats/day"` accurately convert daily traffic into monthly request volume (`× 30`).
- Ran into a TypeScript prop mismatch when wiring `AnnualImpactCard.tsx` into `src/app/page.tsx`, resolved by passing `recommendation.baselineCost` and `recommendation.optimizedCost` and moving the component outside the `<label>` wrapper to sit cleanly above `</section>`.
**Tomorrow:** Build a side-by-side multi-provider cost comparison table, add shareable URL query parameters so users can bookmark or share specific cost scenarios, and complete customer discovery interviews.

## Day 4
2026-12-18
**Hours worked:** 2.5
**Shipped today:** Built the side-by-side multi-provider cost comparison table (`src/components/ProviderComparisonTable.tsx`) comparing all 18 models across 6 providers with provider filter pills and an eligible-only quality toggle, added shareable URL query parameters (`?t=...&q=...&m=...&req=...&in=...&out=...&cache=...&batch=...`) with a one-click **Share Scenario** copy button in `src/app/page.tsx`, built the Top 3 Alternative Providers mini-preview card (`src/components/TopAlternativesCard.tsx`) to highlight the next cheapest guardrail-passing models from other providers, balanced the two-column desktop layout by moving `ConfigSnippetCard.tsx` into the wider left column (`lg:col-span-7`), and deployed all updates live on Vercel.
**Learned:** Memoizing a unified `workload` object keeps derived calculations and child components cleanly in sync, hydrating URL query parameters inside `useEffect` with `URLSearchParams` preserves Next.js static prerendering without extra `<Suspense>` boundaries, and moving wider code-snippet cards into the `col-span-7` column eliminates both empty vertical whitespace and horizontal code scrolling.
**Stuck on:**
- Hit a TypeScript error when wiring `ProviderComparisonTable.tsx` because `src/app/page.tsx` used separate state hooks instead of a single `workload` object; resolved by memoizing `workload` with `useMemo` and passing it to `getBestRecommendation`, `ProviderComparisonTable`, and `TopAlternativesCard`.
- Noticed uneven vertical whitespace below the left calculator panel and a horizontal scrollbar inside `ConfigSnippetCard.tsx` on desktop; resolved by wrapping the left column in a `div` (`lg:col-span-7`) and relocating `ConfigSnippetCard.tsx` below the input panel.
**Tomorrow:** Write `ARCHITECTURE.md` and `README.md` with system design trade-offs, live demo links, setup instructions, and screenshots.

## Day 5
2026-12-19
**Hours worked:** 1.0
**Shipped today:** Authored `ARCHITECTURE.md` documenting the end-to-end system flow, deterministic pricing engine vs. plain-English parser separation, key engineering trade-offs, and future scalability path, and replaced the default Next.js boilerplate with a complete `README.md` featuring the live Vercel demo, feature overview, tech stack, local setup, and test commands.
**Learned:** Documenting architectural trade-offs after core features are locked in keeps the docs 100% aligned with the actual codebase and makes the deterministic-math vs. client-side-execution decisions easy for reviewers to evaluate.
**Stuck on:**
- None today; all documentation aligned cleanly with the shipped Day 4 codebase.
**Tomorrow:** Write `RETRO.md`, review all remaining deliverables from the project brief, and perform final end-to-end QA before submission.