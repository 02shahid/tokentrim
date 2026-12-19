# Product & Growth Metrics (`METRICS.md`)

## 1. North Star Metric
**Qualified Meterline Audit Leads per Month** (work email submissions from users whose calculated monthly LLM spend is **≥ $1,000/month**).

**Why this metric:** TokenTrim is a high-intent, episodic lead-generation tool—engineering leads use it a few times a year during billing shocks or quarterly architecture reviews. Optimizing for Daily Active Users (DAU) or 30-day retention would be the wrong goal; success is measured by how reliably TokenTrim converts high-spend visitors into qualified Meterline pipeline.

## 2. Three Input Metrics That Drive It
1. **Scenario Completion Rate:** Percentage of unique visitors who either use the plain-English **Auto-Fill** parser or modify at least two calculator inputs. Measures whether the tool delivers immediate clarity.
2. **Shareable Link Copy Rate:** Percentage of completed calculations where the user clicks **Share Scenario**. Because API budget decisions involve CTOs, founders, and finance, internal link sharing is a strong leading indicator of buying intent.
3. **High-Spend Lead Conversion Rate:** Percentage of completed scenarios with `baselineCost ≥ $1,000/month` that submit the Meterline spend-alert form.

## 3. What We Would Instrument First
Install lightweight, privacy-friendly event analytics (e.g., PostHog or Plausible) firing four client-side events without storing sensitive prompt text:
- `scenario_calculated` (tagged with `taskType`, `qualityRequirement`, and spend tier bucket)
- `share_link_copied`
- `config_snippet_copied`
- `lead_submitted` (tagged with `estimatedMonthlySavings` bucket)

## 4. What Number Would Make Us Change Direction
- **Scenario Completion Rate < 20%** after 500 targeted visitors: signals too much input friction; we would simplify the landing experience to 3 one-click preset templates above the fold.
- **High-Spend Lead Conversion Rate < 2%** after 300+ qualified reports: signals that the calculator is useful on its own, but the Meterline CTA isn't compelling enough; we would gate a downloadable PDF/CSV CFO summary or live SDK audit behind the email form.