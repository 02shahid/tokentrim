# Pricing Sources

All prices are in USD per 1 million (1M) tokens and verified as of `2026-12-16`.

## OpenAI
checked 2026-12-16
- **GPT-6.3 Astra (Flagship):** input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing
  - Prompt caching: read $0.40 per 1M tokens (95% discount on cached input) — https://developers.openai.com/api/docs/pricing checked 2026-12-16
  - Batch API: input $4.00 / output $20.00 per 1M tokens (50% discount) — https://developers.openai.com/api/docs/pricing checked 2026-12-16
- **GPT-6.2 Sol (Mid-tier):** input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing
  - Prompt caching: read $0.10 per 1M tokens — https://developers.openai.com/api/docs/pricing checked 2026-12-16
  - Batch API: input $1.00 / output $5.00 per 1M tokens (50% discount) — https://developers.openai.com/api/docs/pricing checked 2026-12-16
- **GPT-6 Luna (Smallest):** input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing
  - Prompt caching: read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing checked 2026-12-16
  - Batch API: input $0.05 / output $0.25 per 1M tokens (50% discount) — https://developers.openai.com/api/docs/pricing checked 2026-12-16

## Anthropic
checked 2026-12-16
- **Claude Opus 5.5 (Flagship):** input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing
  - Prompt caching: 5m write $5.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-16
  - Batch API: input $2.00 / output $10.00 per 1M tokens (50% discount) — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-16
- **Claude Sonnet 5.5 (Mid-tier):** input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing
  - Prompt caching: 5m write $2.50 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-16
  - Batch API: input $1.00 / output $5.00 per 1M tokens (50% discount) — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-16
- **Claude Haiku 5.5 (Smallest):** input $0.10 / output $0.50 per 1M tokens (prompts <= 100K) — https://platform.claude.com/docs/en/about-claude/pricing
  - Prompt caching: 5m write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-16
  - Batch API: input $0.05 / output $0.25 per 1M tokens (50% discount) — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-16

## Google (Gemini)
checked 2026-12-16
- **Gemini 4 Carbon (Flagship):** input $4.00 / output $20.00 per 1M tokens — https://cloud.google.com/model-garden/pricing
  - Prompt caching: read $0.20 per 1M tokens — https://cloud.google.com/model-garden/pricing checked 2026-12-16
  - Batch / Deferred tier: input $2.00 / output $10.00 per 1M tokens (50% discount) — https://cloud.google.com/model-garden/pricing checked 2026-12-16
- **Gemini 4 Hydrogen (Mid-tier):** input $1.50 / output $7.50 per 1M tokens — https://cloud.google.com/model-garden/pricing
  - Prompt caching: write $1.875 / read $0.075 per 1M tokens — https://cloud.google.com/model-garden/pricing checked 2026-12-16
  - Batch tier: Not supported on Gemini 4 Hydrogen (0% batch discount assumed in engine) — https://cloud.google.com/model-garden/pricing checked 2026-12-16
- **Gemini 3.5 Flash-Lite (Smallest):** input $0.30 / output $2.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing
  - Prompt caching: read $0.03 per 1M tokens (90% cache read discount) — https://ai.google.dev/gemini-api/docs/pricing checked 2026-12-16
  - Batch tier: input $0.15 / output $1.25 per 1M tokens (50% discount) — https://ai.google.dev/gemini-api/docs/pricing checked 2026-12-16

## Mistral
checked 2026-12-16
- **Mistral Large 4 (Flagship):** input $0.70 / output $2.10 per 1M tokens — https://mistral.ai/pricing/
  - Prompt caching: read $0.07 per 1M tokens — https://mistral.ai/pricing/ checked 2026-12-16
  - Batch API: 50% discount on async batch jobs — https://mistral.ai/pricing/ checked 2026-12-16
- **Mistral Small 4 (Mid-tier):** input $0.15 / output $0.60 per 1M tokens — https://mistral.ai/pricing/
  - Prompt caching: read $0.015 per 1M tokens — https://mistral.ai/pricing/ checked 2026-12-16
  - Batch API: 50% discount on async batch jobs — https://mistral.ai/pricing/ checked 2026-12-16
- **Ministral 3 3B (Smallest):** input $0.10 / output $0.10 per 1M tokens — https://mistral.ai/pricing/
  - Prompt caching: read $0.01 per 1M tokens — https://mistral.ai/pricing/ checked 2026-12-16
  - Batch API: 50% discount on async batch jobs — https://mistral.ai/pricing/ checked 2026-12-16

## DeepSeek
checked 2026-12-16
- **DeepSeek V4 Pro (`deepseek-v4-pro`, Flagship):** peak input $1.32 / output $3.96 per 1M tokens (off-peak: $0.66 / $1.98) — https://api-docs.deepseek.com/quick_start/pricing/
  - Prompt caching: peak cache hit $0.044 per 1M tokens (automatic prefix caching, no write fee) — https://api-docs.deepseek.com/quick_start/pricing/ checked 2026-12-16
  - Batch API: Not offered natively (0% batch discount assumed; peak rates used as conservative baseline) — https://api-docs.deepseek.com/quick_start/pricing/ checked 2026-12-16
- **DeepSeek V4.1 Flash (`deepseek-flash`, Mid-tier):** peak input $0.30 / output $1.20 per 1M tokens (off-peak: $0.15 / $0.60) — https://api-docs.deepseek.com/quick_start/pricing/
  - Prompt caching: peak cache hit $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ checked 2026-12-16
  - Batch API: Not offered natively (0% batch discount assumed) — https://api-docs.deepseek.com/quick_start/pricing/ checked 2026-12-16
- **DeepSeek V4.1 Flash Off-Peak (`deepseek-flash-offpeak`, Budget/Async tier):** input $0.15 / output $0.60 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/
  - Prompt caching: cache hit $0.003 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ checked 2026-12-16

## Groq (Hosted Open-Weight Models)
checked 2026-12-16
- **Llama 3.3 70B Versatile (Flagship Open-Weight):** input $0.59 / output $0.79 per 1M tokens — https://groq.com/pricing
  - Prompt caching: read $0.295 per 1M tokens (50% discount on cached input) — https://groq.com/pricing checked 2026-12-16
  - Batch API: input $0.295 / output $0.395 per 1M tokens (50% discount, 24h–7d window) — https://groq.com/pricing checked 2026-12-16
- **GPT-OSS 120B on Groq (Mid-tier Open-Weight):** input $0.15 / output $0.60 per 1M tokens — https://groq.com/pricing
  - Prompt caching: read $0.075 per 1M tokens (50% discount) — https://groq.com/pricing checked 2026-12-16
  - Batch API: input $0.075 / output $0.30 per 1M tokens (50% discount) — https://groq.com/pricing checked 2026-12-16
- **Llama 3.1 8B Instant (Smallest Open-Weight):** input $0.05 / output $0.08 per 1M tokens — https://groq.com/pricing
  - Prompt caching: read $0.025 per 1M tokens (50% discount) — https://groq.com/pricing checked 2026-12-16
  - Batch API: input $0.025 / output $0.04 per 1M tokens (50% discount) — https://groq.com/pricing checked 2026-12-16