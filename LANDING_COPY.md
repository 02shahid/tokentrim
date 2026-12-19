# Landing Page Copy (`LANDING_COPY.md`)

## Hero Section
- **Headline (8 words):** Cut Your LLM API Bill Without Breaking Quality.
- **Subheadline (22 words):** Compare 18 models across 6 providers using deterministic token, caching, and batch pricing. Find your cheapest guardrail-passing stack in 30 seconds.

## Primary CTA Copy
- **Hero Button:** `Calculate My Savings`
- **Lead-Capture CTA (below results):** `Get My Free Meterline Spend Audit`

## Social Proof Block *(Mocked — for demo/positioning)*
> **Trusted by engineering teams watching their AI margins** *(Mocked)*
> - *"We cut our support-bot spend from $8,400/mo to $2,100/mo in one afternoon just by turning on prompt caching and moving classification off our flagship model."* — **Aarav M., Founding Engineer at Seed-Stage SaaS** *(Mocked)*
> - *"Finally a calculator that doesn't recommend a tiny 3B model for code generation. The quality guardrails saved us hours of spreadsheet math."* — **Sarah K., Head of Engineering** *(Mocked)*
> - **Metrics strip *(Mocked)*:** `18 Models Compared` · `6 Providers` · `$0 Login Required` · `100% Deterministic Math`

## Frequently Asked Questions (FAQ)

### 1. Is my data stored?
No. All cost calculations and plain-English parsing run 100% client-side in your browser. Your workload numbers never hit a backend server unless you explicitly submit your email for a Meterline spend audit.

### 2. How accurate is this?
All calculations use deterministic TypeScript math based on published per-million-token, prompt-caching, and Batch API rates across 6 providers (documented in `PRICING_SOURCES.md`). Your actual invoice may vary slightly if your real-world cache hit rate or average token length fluctuates month to month.

### 3. Why doesn't TokenTrim just recommend the cheapest model for everything?
Because cheap models break production features. TokenTrim enforces task-specific quality guardrails (`frontier`, `good_enough`, and `cheapest`) so lightweight models are excluded from demanding tasks like code generation or multi-step agents.

### 4. Can I share my exact scenario with my CTO or finance team?
Yes. Click **Share Scenario** to copy a URL containing your exact workload parameters. Anyone who opens the link sees the same inputs, savings breakdown, and provider comparison table without needing an account.

### 5. What does Meterline do after I run this estimate?
TokenTrim gives you a static snapshot based on your estimates. Meterline plugs into your production LLM traffic to track real token waste, alert you before billing spikes happen, and automatically enforce cost-saving model routing.