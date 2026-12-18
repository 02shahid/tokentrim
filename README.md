# TokenTrim

Deterministic LLM API cost calculator and optimization tool across 18 models from 6 providers, built for **Meterline**.

**Live Demo:** [https://tokentrim-liart.vercel.app/](https://tokentrim-liart.vercel.app/)

---

## Features

- **Deterministic Cost Engine:** Calculates monthly spend across **18 models** from **OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq** using per-token, prompt caching, and async Batch API pricing—with zero LLM hallucination risk in the math.
- **Plain-English Workload Intake:** Paste a natural-language description (e.g., `"50k support chats/day on GPT-6.3 Astra with 1,200 system tokens"`) to auto-fill volume, token counts, and model settings.
- **Task-Specific Quality Guardrails:** Enforces `frontier`, `good_enough`, and `cheapest` quality tiers per task type (`chat`, `classification`, `summarisation`, `code_generation`, `rag_qa`, `agentic`) and excludes unsuitable models automatically.
- **12-Month Run-Rate Projection:** Displays monthly token volume, annualized baseline vs. optimized spend, and projected 1-year savings.
- **Top 3 Alternative Providers:** Highlights the next cheapest guardrail-passing models from competing providers right inside the calculator.
- **Multi-Provider Comparison Table:** Side-by-side comparison of all 18 models with provider filter pills and an **Eligible for quality bar only** toggle.
- **Copy-Paste Optimization Config:** Generates a ready-to-use TypeScript config object tagged for Meterline tracking.
- **Shareable Scenario URLs:** One-click **Share Scenario** button encodes your exact workload into URL query parameters (`?t=...&q=...&m=...&req=...`) so anyone can open the same calculation.

---

## Tech Stack

- **Framework:** Next.js (App Router) & React
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Testing:** Vitest (`src/lib/pricingEngine.test.ts`)
- **Deployment:** Vercel

---

## Local Setup

```bash
# 1. Clone the repository
git clone [https://github.com/02shahid/tokentrim.git](https://github.com/02shahid/tokentrim.git)
cd tokentrim

# 2. Install dependencies (.npmrc handles legacy-peer-deps automatically)
npm install

# 3. Start the development server
npm run dev