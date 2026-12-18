# TokenTrim Architecture

TokenTrim is a deterministic LLM cost calculator and optimization tool built for **Meterline**. It compares live per-token, prompt caching, and async Batch API pricing across 18 models from 6 providers while enforcing task-specific quality guardrails.

---

## 1. High-Level System Flow

```text
Plain-English Input / Form Controls / URL Query Params
                        │
                        ▼
        ┌───────────────────────────────┐
        │   src/lib/workloadParser.ts   │  (Regex-based extraction)
        └───────────────┬───────────────┘
                        │  Structured WorkloadInput
                        ▼
        ┌───────────────────────────────┐
        │   src/lib/pricingEngine.ts    │  (Pure deterministic math + guardrails)
        └───────────────┬───────────────┘
                        │  OptimizationRecommendation & CostBreakdowns
                        ▼
        ┌───────────────────────────────┐
        │   Next.js UI (src/app/page)   │
        │  • Optimized Spend & Levers   │
        │  • AnnualImpactCard           │
        │  • TopAlternativesCard        │
        │  • ConfigSnippetCard          │
        │  • ProviderComparisonTable    │
        │  • Meterline Lead Capture     │
        └───────────────────────────────┘