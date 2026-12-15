import { describe, expect, it } from 'vitest';
import {
    MODELS,
    calculateMonthlyCost,
    getBestRecommendation,
} from './pricingEngine';

describe('pricingEngine', () => {
    const gpt63Astra = MODELS.find((m) => m.id === 'gpt-6.3-astra')!;
    const gemini4Hydrogen = MODELS.find((m) => m.id === 'gemini-4-hydrogen')!;

    it('calculates standard uncached non-batch monthly cost accurately', () => {
        const result = calculateMonthlyCost(gpt63Astra, 100_000, 1_000, 500, 0, false);

        expect(result.monthlyInputCost).toBeCloseTo(800, 4);
        expect(result.monthlyCachedCost).toBeCloseTo(0, 4);
        expect(result.monthlyOutputCost).toBeCloseTo(2000, 4);
        expect(result.totalMonthlyCost).toBeCloseTo(2800, 4);
        expect(result.costPerRequest).toBeCloseTo(0.028, 6);
        expect(result.appliedCaching).toBe(false);
        expect(result.appliedBatchDiscount).toBe(false);
    });

    it('applies prompt caching and batch discounts properly', () => {
        const result = calculateMonthlyCost(gpt63Astra, 100_000, 1_000, 500, 0.8, true);

        expect(result.appliedCaching).toBe(true);
        expect(result.appliedBatchDiscount).toBe(true);
        expect(result.totalMonthlyCost).toBeCloseTo(1096, 4);
    });

    it('does not apply batch discount when model has 0% batch support', () => {
        const noBatchResult = calculateMonthlyCost(gemini4Hydrogen, 10_000, 1_000, 500, 0, false);
        const withBatchFlag = calculateMonthlyCost(gemini4Hydrogen, 10_000, 1_000, 500, 0, true);

        expect(withBatchFlag.appliedBatchDiscount).toBe(false);
        expect(withBatchFlag.totalMonthlyCost).toBeCloseTo(noBatchResult.totalMonthlyCost, 6);
    });

    it('respects quality guardrails and excludes 3B/8B models from code generation', () => {
        const rec = getBestRecommendation({
            taskType: 'code_generation',
            qualityRequirement: 'cheapest',
            currentModelId: 'gpt-6.3-astra',
            requestsPerMonth: 50_000,
            avgInputTokens: 2_000,
            avgOutputTokens: 500,
            cacheHitRate: 0,
            isAsyncBatchEligible: false,
        });

        expect(rec.recommendedModel.id).not.toBe('ministral-3-3b');
        expect(rec.recommendedModel.id).not.toBe('llama-3.1-8b-groq');
        expect(rec.monthlySavings).toBeGreaterThan(0);
        expect(rec.savingsPercent).toBeGreaterThan(80);
    });

    it('handles zero requests and unknown model IDs safely without NaN', () => {
        const rec = getBestRecommendation({
            taskType: 'chat',
            qualityRequirement: 'frontier',
            currentModelId: 'non-existent-model',
            requestsPerMonth: 0,
            avgInputTokens: 1_000,
            avgOutputTokens: 500,
            cacheHitRate: 0.5,
            isAsyncBatchEligible: true,
        });

        expect(rec.baselineCost.totalMonthlyCost).toBe(0);
        expect(rec.baselineCost.costPerRequest).toBe(0);
        expect(rec.optimizedCost.totalMonthlyCost).toBe(0);
        expect(Number.isNaN(rec.savingsPercent)).toBe(false);
    });
});