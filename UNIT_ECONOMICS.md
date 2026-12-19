# Unit Economics (`UNIT_ECONOMICS.md`)

## 1. Customer Lifetime Value (LTV) Assumptions
Meterline sells LLM cost-observability and routing software to engineering teams spending $3k–$25k/month on APIs.
- **Average Contract Value (ACV):** $1,000/month ($12,000 ARR) for a mid-tier startup plan.
- **Gross Margin:** 80% (standard B2B SaaS infrastructure/telemetry costs).
- **Average Customer Lifespan:** 24 months (50% annual retention / ~4.2% monthly churn).
- **Gross-Margin LTV:** `$12,000 × 0.80 × 2 years = $19,200` per converted customer.

## 2. Customer Acquisition Cost (CAC) by GTM Channel
TokenTrim runs as a static client-side Next.js app on Vercel ($0 marginal hosting/API cost per report). CAC is primarily founder/sales time:
- **Organic Community & Content (Show HN, X, Reddit):** ~20 hours/month at $100/hr = $2,000/month. If this drives 3–4 customers/month, **CAC ≈ $500–$670**.
- **Targeted Founder Cold Outreach:** ~15 hours/month ($1,500) driving 1–2 customers/month → **CAC ≈ $750–$1,500**.
- **Meterline Product-Led / SDK Deep Links:** Near-zero incremental acquisition cost → **CAC < $150**.
- **Blended Target CAC:** **~$600–$800** (LTV:CAC ratio > 24:1, payback period < 1 month).

## 3. Funnel Conversion Rates Needed for Profitability
With a $19,200 LTV and ~$700 blended CAC, the funnel is profitable even at conservative B2B conversion rates:
- **Report Generated → Lead / Call Booked:** **5%**
- **Call Booked → Paying Customer:** **20%**
- **Overall Report → Paying Customer:** **1.0%** (`0.05 × 0.20`)

*Example math per 1,000 completed reports:*
- `1,000 reports × 5%` = **50 calls booked**
- `50 calls × 20%` = **10 paying customers**
- **New ARR:** `10 × $12,000 = $120,000 ARR` (yielding **$192,000** in gross-margin LTV against ~$7,000 in blended acquisition effort).

## 4. What Must Be True to Drive $1M ARR in 18 Months
- **Customers needed:** `$1,000,000 ÷ $12,000 ACV` = **84 paying customers** over 18 months (**~4.7 new customers/month**).
- **Calls needed:** At a 20% close rate, `84 ÷ 0.20` = **420 qualified sales calls** (**~23–24 calls/month**).
- **Qualified reports needed:** At a 5% report-to-call conversion rate, `420 ÷ 0.05` = **8,400 completed reports** over 18 months (**~467 reports/month**, or ~16/day).

**Key assumptions that must hold:**
1. TokenTrim ranks organically for high-intent LLM pricing keywords and maintains steady referral traffic from shared scenario URLs.
2. At least 35% of visitors who run a calculation have meaningful spend (>$3k/mo) where Meterline's $1k/mo plan delivers clear ROI.
3. The Meterline CTA captures work emails reliably and routes high-spend scenarios straight to a 15-minute audit call.
