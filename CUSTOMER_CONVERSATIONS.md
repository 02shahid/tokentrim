# Customer Conversations & Discovery Notes

## Summary of Outreach (Dec 20, 2026)
To validate TokenTrim (`https://tokentrim-liart.vercel.app/`) before launch, I reached out to student developers, interns, freelancers, and indie builders across WhatsApp, LinkedIn, and Reddit. I asked three focused questions:
1. Which LLM APIs do you use and roughly how much do you spend monthly?
2. Does the TokenTrim savings breakdown feel realistic and clear?
3. What is one thing missing—or one thing that would make you trust it enough to act on it?

---

## 1. Direct Conversations

### Conversation 1 — S., Final-Year CSE Student (WhatsApp, Dec 20, 2026)
- **Current Stack & Spend:** Uses **GroqAPI (free tier)** for side projects and prototyping.
- **Reaction to TokenTrim:** Confirmed the cost breakdown and calculator flow felt clear and realistic (`"yes"`).
- **Key Feature Request:** Asked for **local currency** support (`"local currency"`) instead of USD-only estimates.
- **Product Takeaway:** Developers outside the US—especially students and indie builders—mentally budget in their local currency (e.g., INR). Adding a lightweight client-side currency switcher (USD / INR / EUR) would make monthly and annual savings immediately more tangible, and noting free-tier rate limits alongside paid pricing would help builders plan their transition to paid APIs.

### Conversation 2 — Tech Intern, Anonymized (LinkedIn, Dec 20, 2026)
- **Current Stack & Spend:** Uses **Claude Haiku 5.5**, spending roughly **300–600 INR/month** on a small personal AI project.
- **Reaction to TokenTrim:** Felt the savings breakdown was realistic (`"To some extent yes"`), noting it felt like `"a realistic project"`.
- **Key Objection / Missing Piece:** Pointed out a trust gap: `"Credibility missing, it is new so I am not trusting its data blindly, but a realistic project."`
- **Product Takeaway:**
  1. **Trust & Verifiability:** Because TokenTrim is a new tool, developers won't blindly trust pricing numbers unless the sources are visible right in the UI. Surfacing clickable links to each provider's official pricing page (already tracked in `PRICING_SOURCES.md`) and a clear *"Rates verified"* badge directly inside the comparison table will close this credibility gap.
  2. **INR Budgeting:** This is the second builder in a row thinking in INR (`300–600 INR/mo`), reinforcing the value of a local currency toggle.

### Conversation 3 — Freelancer, Anonymized (WhatsApp, Dec 20, 2026)
- **Current Stack & Spend:** Uses **Claude Sonnet** and **OpenAI** APIs, spending roughly **500–3,000 INR/month** on freelance client and personal work.
- **Reaction to TokenTrim:** Confirmed the numbers felt realistic after independently spot-checking them: `"Felt realistic cause I have searched some prices according to your data and they were correct."`
- **Key Objection / Missing Piece:** Wants visible data backing and ongoing maintenance: `"Data would make me trust it and looking for future adjustments."`
- **Product Takeaway:**
  1. **Verifiable Data & Freshness:** Independently verifying rates built immediate trust, reinforcing Conversation 2—surfacing official source links and a visible *"Last updated"* changelog/feed so users know rates stay current when providers change pricing will directly convert skeptical visitors.
  2. **INR Budgeting (3 for 3):** All three interviewees think in INR (free tier → 300–600 INR → 500–3,000 INR), making a client-side currency switcher the #1 quick-win feature for post-launch.

### Screened / Disqualified Lead — Reddit User (`u/HorrorWing91`, Dec 20, 2026)
- **Context:** Replied within minutes agreeing to test the live app (`"Yeah, I'll give it a try and share my honest feedback."`), but clarified they only use free web chat versions rather than paid LLM APIs.
- **Product Takeaway:** Logged as non-ICP to keep discovery focused on developers paying for API tokens. Distribution should target communities where developers actively manage API keys and billing rather than general AI chat audiences.

---

## 2. Recurring Developer Pain Points (Secondary Research)
Alongside direct outreach, reviewing recurring discussions across developer forums (`r/OpenAI`, `r/LocalLLaMA`, `r/webdev`) highlights two consistent patterns that shaped TokenTrim's design:

- **Prompt Caching & Batch API Friction:** Developers frequently stick to default per-token pricing because calculating the exact break-even point for cached system prompts or 24-hour Batch API discounts across multiple providers requires manual spreadsheet math.
- **Fear of Silent Quality Regression:** Engineering leads hesitate to switch from flagship models to cheaper tiers unless they know which specific tasks—like classification, extraction, or basic Q&A—can safely downgrade without breaking production accuracy.

---

## 3. Actionable Next Steps for TokenTrim
1. **Surface Pricing Sources & Update History in the UI:** Add direct links to official provider pricing docs and a visible *"Last verified / changelog"* indicator so users can audit rates in one click and trust future price adjustments (directly addressing Conversations 2 and 3).
2. **Add a Local Currency Toggle (USD / INR / EUR):** Directly addresses feedback across all three conversations for international, freelance, and student developers budgeting in INR.
3. **Surface Free-Tier vs. Paid Thresholds:** Help early-stage builders on Groq or Gemini free tiers estimate what their bill will look like once they scale past rate limits.