import { describe, expect, it } from 'vitest';
import { parsePlainEnglishWorkload } from './workloadParser';

describe('workloadParser', () => {
    it('normalizes daily request volume to monthly (x30) and extracts token counts', () => {
        const result = parsePlainEnglishWorkload(
            '50k support chats/day with 1,200 input tokens and 300 output tokens'
        );

        expect(result.requestsPerMonth).toBe(1_500_000);
        expect(result.avgInputTokens).toBe(1_200);
        expect(result.avgOutputTokens).toBe(300);
        expect(result.confidenceNotes.length).toBeGreaterThan(0);
    });

    it('detects async/batch eligibility from natural-language cues', () => {
        const result = parsePlainEnglishWorkload(
            '10k overnight batch document summaries per month'
        );

        expect(result.isAsyncBatchEligible).toBe(true);
        expect(result.requestsPerMonth).toBe(10_000);
    });

    it('clamps or safely handles vague/empty input without crashing', () => {
        const result = parsePlainEnglishWorkload('hello world no numbers here');

        expect(result.requestsPerMonth).toBeUndefined();
        expect(result.avgInputTokens).toBeUndefined();
        expect(result.avgOutputTokens).toBeUndefined();
        expect(Array.isArray(result.confidenceNotes)).toBe(true);
    });

    it('returns valid confidenceNotes array for any valid prompt', () => {
        const result = parsePlainEnglishWorkload(
            '200k classification requests/month with 500 input tokens'
        );

        expect(result.requestsPerMonth).toBe(200_000);
        expect(result.avgInputTokens).toBe(500);
        expect(result.confidenceNotes.length).toBeGreaterThan(0);
    });
});