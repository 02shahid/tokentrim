# Automated Test Suite (`TESTS.md`)

TokenTrim uses **Vitest** to verify both the deterministic cost engine (`src/lib/pricingEngine.ts`) and the plain-English workload intake parser (`src/lib/workloadParser.ts`). All **9 automated tests** run locally and automatically on every push to `main` via `.github/workflows/ci.yml`.

---

## How to Run Tests

```bash
# Run all unit tests once
npx vitest run

# Run full CI verification locally (lint, type-check, and tests)
npm run lint
npx tsc --noEmit
npx vitest run