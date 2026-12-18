# Prompts & Intake Schema (`PROMPTS.md`)

## 1. Architectural Choice: Deterministic Intake vs. LLM-in-the-Loop

TokenTrim intentionally separates **plain-English workload intake** (`src/lib/workloadParser.ts`) from **cost math** (`src/lib/pricingEngine.ts`) and keeps both 100% deterministic:

- **Why no LLM in the math loop:** Asking an LLM to calculate per-token, prompt-caching, and batch-discounted pricing introduces latency, API cost, and arithmetic hallucination risk. All pricing math runs in pure TypeScript with automated Vitest verification.
- **Why deterministic regex extraction for intake:** Users paste short, semi-structured workload descriptions (e.g., `"50k support chats/day on GPT-6.3 Astra with 1,200 system tokens and 300 output tokens"`). Deterministic pattern matching parses these in `<1ms` at `$0` cost and never fails due to rate limits or API outages.

---

## 2. Structured Output Schema

Whether parsed from plain English or entered manually, the intake layer outputs a typed `ParsedWorkload` object that hydrates the calculator's `WorkloadInput` state:

```ts
export interface ParsedWorkload {
  currentModelId?: string;          // Matched against 18 catalog IDs in MODELS
  taskType?: TaskType;              // 'chat' | 'classification' | 'summarisation' | 'code_generation' | 'rag_qa' | 'agentic'
  qualityRequirement?: QualityRequirement; // 'frontier' | 'good_enough' | 'cheapest'
  requestsPerMonth?: number;        // Normalized to monthly volume (daily × 30)
  avgInputTokens?: number;          // Extracted from input/system/prompt token mentions
  avgOutputTokens?: number;         // Extracted from output/completion/response token mentions
  cacheHitRate?: number;            // Clamped between 0 and 0.95
  isAsyncBatchEligible?: boolean;   // Triggered by async/batch/offline/overnight cues
  confidenceNotes: string[];        // Transparent feedback chips shown in the UI
}