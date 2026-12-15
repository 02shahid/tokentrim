# Model Quality Tiers by Task Type

TokenTrim classifies every model into one of three quality tiers (`frontier`, `good_enough`, `cheapest_that_works`) per task type so the deterministic cost engine only recommends downgrades that meet the user's stated quality bar.

## Public Benchmark & Documentation Sources
- **LMArena Text & Code Arena (Human Preference Elo):** https://arena.ai/leaderboard/chat/text
- **Artificial Analysis Intelligence Index & Speed/Cost Benchmarks:** https://artificialanalysis.ai/
- **LiveBench 2.0 (Contamination-free Agentic & Coding Evaluations):** https://livebench.ai/
- **Berkeley Function-Calling Leaderboard (Tool/Agentic Calling):** https://gorilla.cs.berkeley.edu/leaderboard.html
- **Provider Model Cards & Docs:** OpenAI (`https://developers.openai.com/api/docs/models`), Anthropic (`https://platform.claude.com/docs/en/about-claude/models`), Google (`https://ai.google.dev/gemini-api/docs/models`), Mistral (`https://docs.mistral.ai/getting-started/models/`), DeepSeek (`https://api-docs.deepseek.com/`), Groq (`https://console.groq.com/docs/models`).

---

## Tier Definitions & Task Matrix

### 1. Chat (General Conversational & Support)
- **Frontier (`must stay frontier`):** GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon — Top-ranked on LMArena Text Arena (>1,500 Elo) for multi-turn instruction following and tone nuance.
- **Good Enough (`good enough is fine`):** GPT-6.2 Sol, Claude Sonnet 5.5, Gemini 4 Hydrogen, Mistral Large 4, DeepSeek V4 Pro, Llama 3.3 70B Versatile (Groq) — Within ~50 Elo of frontier on LMArena while cutting per-token cost by 50–85%.
- **Cheapest That Works (`cheapest that works`):** GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, Mistral Small 4, Ministral 3 3B, DeepSeek V4.1 Flash, DeepSeek V4.1 Flash Off-Peak, GPT-OSS 120B (Groq), Llama 3.1 8B Instant (Groq) — High throughput (>300 tok/s on Artificial Analysis) suitable for standard FAQ and customer support chat.

### 2. Classification & Extraction (Structured JSON, Tagging, Routing)
- **Frontier:** GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon.
- **Good Enough:** GPT-6.2 Sol, Claude Sonnet 5.5, Gemini 4 Hydrogen, Mistral Large 4, DeepSeek V4 Pro, Llama 3.3 70B Versatile (Groq).
- **Cheapest That Works:** GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, Mistral Small 4, Ministral 3 3B, DeepSeek V4.1 Flash, DeepSeek V4.1 Flash Off-Peak, GPT-OSS 120B (Groq), Llama 3.1 8B Instant (Groq) — Small and mid-tier models saturate schema-constrained extraction (IFEval / JSON-schema validity benchmarks), making flagship models unnecessary unless the user explicitly requires frontier.

### 3. Summarisation (Documents, Tickets, Meeting Transcripts)
- **Frontier:** GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon.
- **Good Enough:** GPT-6.2 Sol, Claude Sonnet 5.5, Gemini 4 Hydrogen, Mistral Large 4, DeepSeek V4 Pro, Llama 3.3 70B Versatile (Groq), GPT-OSS 120B (Groq), DeepSeek V4.1 Flash.
- **Cheapest That Works:** GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, Mistral Small 4, Ministral 3 3B, DeepSeek V4.1 Flash Off-Peak, Llama 3.1 8B Instant (Groq) — Effective for short-to-medium context abstractive summaries where strict multi-hop synthesis is not required.

### 4. Code Generation (Repos, Refactors, Unit Tests, SQL)
- **Frontier:** GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon — Lead Terminal-Bench 4.0 and LMArena WebDev/Coding boards (>1,770 WebDev Elo).
- **Good Enough:** GPT-6.2 Sol, Claude Sonnet 5.5, Gemini 4 Hydrogen, Mistral Large 4, DeepSeek V4 Pro, GPT-OSS 120B (Groq) — Strong SWE-bench / LiveCodeBench solvers at a fraction of Opus/Astra pricing.
- **Cheapest That Works:** GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, Mistral Small 4, DeepSeek V4.1 Flash, DeepSeek V4.1 Flash Off-Peak, Llama 3.3 70B Versatile (Groq) — Viable for boilerplate, regex, and single-function completions. *(Note: `Ministral 3 3B` and `Llama 3.1 8B Instant` are excluded from Code Generation recommendations due to higher syntax/logic failure rates on multi-file code).*

### 5. RAG / Q&A (Grounded Retrieval & Citation)
- **Frontier:** GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon — Lowest hallucination rates on AA-Omniscience and long-context retrieval.
- **Good Enough:** GPT-6.2 Sol, Claude Sonnet 5.5, Gemini 4 Hydrogen, Mistral Large 4, DeepSeek V4 Pro, Llama 3.3 70B Versatile (Groq), GPT-OSS 120B (Groq).
- **Cheapest That Works:** GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, Mistral Small 4, DeepSeek V4.1 Flash, DeepSeek V4.1 Flash Off-Peak — Reliable when grounded strictly in retrieved chunks. *(Note: 3B–8B models are excluded from RAG/Q&A due to higher context-ignoring hallucination rates).*

### 6. Agentic / Multi-Step (Tool Calling, Planning, Autonomous Loops)
- **Frontier:** GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon — Top scores on LiveBench 2.0 Agentic and AutomationBench 1.0.6.
- **Good Enough:** GPT-6.2 Sol, Claude Sonnet 5.5, Gemini 4 Hydrogen, Mistral Large 4, DeepSeek V4 Pro — High tool-call schema reliability on Berkeley Function-Calling Leaderboard.
- **Cheapest That Works:** GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, DeepSeek V4.1 Flash — Minimum viable tier for deterministic 2–3 step tool pipelines. *(Note: Smallest 3B–8B open-weight models and off-peak batch-only tiers are excluded from Agentic loops due to tool-call loop failures and latency constraints).*

---

## Judgment Calls & Assumptions
1. **Cross-Provider Tier Parity:** Closed flagship models (GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon) are grouped together as `frontier`. Open-weight flagships (Llama 3.3 70B, DeepSeek V4 Pro) are placed in `good_enough` for complex tasks because they deliver ~90–95% of closed frontier quality at 5–10x lower cost, matching real-world engineering trade-offs.
2. **Task-Specific Floor Guardrails:** Even when a user selects `"cheapest that works"`, TokenTrim blocks ultra-small 3B/8B models from `code generation`, `RAG/Q&A`, and `agentic/multi-step` workloads so the tool never recommends an option that breaks production reliability.
3. **DeepSeek Off-Peak Entry:** `DeepSeek V4.1 Flash Off-Peak` is modeled as a separate selectable tier/option because DeepSeek discounts off-peak UTC traffic by 50%, acting as an async cost-saving lever when native Batch APIs are unavailable.