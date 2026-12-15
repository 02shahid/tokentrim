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