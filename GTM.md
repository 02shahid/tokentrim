# Go-To-Market Plan (`GTM.md`)

## 1. Exact Target User
**Founding Engineers, Heads of Engineering, and Technical Founders** at **Seed to Series A B2B SaaS startups** (5–40 employees) spending **$3,000 to $25,000/month** on LLM APIs (OpenAI, Anthropic, or Gemini) across production features like support chat, RAG, or document extraction.

## 2. The Trigger Moment & Search Behavior
They need TokenTrim right after a painful billing shock: their monthly OpenAI or Anthropic invoice jumps 2x–3x following a new feature launch or enterprise customer onboarding, or their CFO/co-founder asks why AI gross margins dropped below 50%. In that moment, they search Google, X, or Reddit for:
- *"reduce OpenAI API cost without losing quality"*
- *"Claude vs Gemini vs DeepSeek API pricing calculator"*
- *"how much does prompt caching actually save"*

## 3. Where They Spend Time Online
- **Communities:** Hacker News (`Show HN`), `r/LocalLLaMA`, `r/MachineLearning`, `r/SaaS`, and developer Discords (Latent Space, OpenAI Developer, Anthropic).
- **Newsletters:** *TLDR AI*, *Latent Space*, and *Ben's Bites*.
- **Social:** X (Twitter) AI Engineering lists and LinkedIn engineering-leadership feeds where founders share real cloud/API bill screenshots.

## 4. First 100 Users in 30 Days ($0 Paid Budget)
1. **Days 1–5 (Show HN + Tear-Down Posts):** Launch on *Show HN* as a zero-login, deterministic LLM cost calculator. Pair it with 3 concrete tear-down posts on X and LinkedIn (e.g., *"How a 1.5M-chat/month support bot drops from $9,000/mo to $1,800/mo using caching + model routing"*) linking directly to pre-filled TokenTrim URLs.
2. **Days 6–15 (High-Intent Community Replies):** Monitor `r/LocalLLaMA`, `r/OpenAI`, and AI Discords daily for engineers asking about API bills. Reply with a custom pre-filled TokenTrim share link (`?t=...&req=...`) built for their exact numbers.
3. **Days 16–30 (Targeted Founder Outreach):** Send 30 personalized cold DMs/emails to Seed-stage CTOs who recently launched AI features on Product Hunt or YC directories, attaching a 1-click TokenTrim estimate for their likely workload.

## 5. One Distribution Channel Only Meterline Could Use
**Automated "Spend-Alert" Deep Links inside Meterline's SDK & Billing Digests.** Because Meterline observes real production token traffic, Meterline can email free-tier or trial users a monthly "Waste Audit" containing a pre-filled TokenTrim URL (`?m=gpt-6.3-astra&req=...&in=...`) populated with their actual observed usage—turning passive monitoring into an instant optimization calculator.

## 6. What Good Week-1 Numbers Look Like
- **Unique visitors:** 200–300
- **Completed calculations (adjusted inputs or auto-fill):** 80+ (~35% activation)
- **Shareable scenario links copied:** 15–20 (internal team sharing with CTO/CFO)
- **Meterline spend-alert / audit signups:** 10–15 qualified leads (~12–18% of active calculators)