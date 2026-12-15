export type TaskType =
    | 'chat'
    | 'classification'
    | 'summarisation'
    | 'code_generation'
    | 'rag_qa'
    | 'agentic';

export type QualityRequirement = 'frontier' | 'good_enough' | 'cheapest';

export interface ModelSpec {
    id: string;
    name: string;
    provider: 'OpenAI' | 'Anthropic' | 'Google' | 'Mistral' | 'DeepSeek' | 'Groq';
    inputPerMillion: number;
    outputPerMillion: number;
    cachedInputPerMillion: number;
    batchDiscount: number; // e.g. 0.5 for 50% off, 0 if unsupported
    tiersByTask: Record<TaskType, QualityRequirement>;
    excludedTasks?: TaskType[];
}

export interface WorkloadInput {
    taskType: TaskType;
    qualityRequirement: QualityRequirement;
    currentModelId: string;
    requestsPerMonth: number;
    avgInputTokens: number;
    avgOutputTokens: number;
    cacheHitRate: number; // 0 to 1 (e.g., 0.5 for 50% cached input)
    isAsyncBatchEligible: boolean;
}

export interface CostBreakdown {
    model: ModelSpec;
    monthlyInputCost: number;
    monthlyCachedCost: number;
    monthlyOutputCost: number;
    totalMonthlyCost: number;
    costPerRequest: number;
    appliedBatchDiscount: boolean;
    appliedCaching: boolean;
}

export interface OptimizationRecommendation {
    recommendedModel: ModelSpec;
    baselineCost: CostBreakdown;
    optimizedCost: CostBreakdown;
    monthlySavings: number;
    savingsPercent: number;
    leversApplied: string[];
}

export const MODELS: ModelSpec[] = [
    // OpenAI
    {
        id: 'gpt-6.3-astra',
        name: 'GPT-6.3 Astra',
        provider: 'OpenAI',
        inputPerMillion: 8.0,
        outputPerMillion: 40.0,
        cachedInputPerMillion: 0.4,
        batchDiscount: 0.5,
        tiersByTask: {
            chat: 'frontier',
            classification: 'frontier',
            summarisation: 'frontier',
            code_generation: 'frontier',
            rag_qa: 'frontier',
            agentic: 'frontier',
        },
    },
    {
        id: 'gpt-6.2-sol',
        name: 'GPT-6.2 Sol',
        provider: 'OpenAI',
        inputPerMillion: 2.0,
        outputPerMillion: 10.0,
        cachedInputPerMillion: 0.1,
        batchDiscount: 0.5,
        tiersByTask: {
            chat: 'good_enough',
            classification: 'good_enough',
            summarisation: 'good_enough',
            code_generation: 'good_enough',
            rag_qa: 'good_enough',
            agentic: 'good_enough',
        },
    },
    {
        id: 'gpt-6-luna',
        name: 'GPT-6 Luna',
        provider: 'OpenAI',
        inputPerMillion: 0.1,
        outputPerMillion: 0.5,
        cachedInputPerMillion: 0.01,
        batchDiscount: 0.5,
        tiersByTask: {
            chat: 'cheapest',
            classification: 'cheapest',
            summarisation: 'cheapest',
            code_generation: 'cheapest',
            rag_qa: 'cheapest',
            agentic: 'cheapest',
        },
    },

    // Anthropic
    {
        id: 'claude-opus-5.5',
        name: 'Claude Opus 5.5',
        provider: 'Anthropic',
        inputPerMillion: 4.0,
        outputPerMillion: 20.0,
        cachedInputPerMillion: 0.2,
        batchDiscount: 0.5,
        tiersByTask: {
            chat: 'frontier',
            classification: 'frontier',
            summarisation: 'frontier',
            code_generation: 'frontier',
            rag_qa: 'frontier',
            agentic: 'frontier',
        },
    },
    {
        id: 'claude-sonnet-5.5',
        name: 'Claude Sonnet 5.5',
        provider: 'Anthropic',
        inputPerMillion: 2.0,
        outputPerMillion: 10.0,
        cachedInputPerMillion: 0.1,
        batchDiscount: 0.5,
        tiersByTask: {
            chat: 'good_enough',
            classification: 'good_enough',
            summarisation: 'good_enough',
            code_generation: 'good_enough',
            rag_qa: 'good_enough',
            agentic: 'good_enough',
        },
    },
    {
        id: 'claude-haiku-5.5',
        name: 'Claude Haiku 5.5',
        provider: 'Anthropic',
        inputPerMillion: 0.1,
        outputPerMillion: 0.5,
        cachedInputPerMillion: 0.01,
        batchDiscount: 0.5,
        tiersByTask: {
            chat: 'cheapest',
            classification: 'cheapest',
            summarisation: 'cheapest',
            code_generation: 'cheapest',
            rag_qa: 'cheapest',
            agentic: 'cheapest',
        },
    },

    // Google Gemini
    {
        id: 'gemini-4-carbon',
        name: 'Gemini 4 Carbon',
        provider: 'Google',
        inputPerMillion: 4.0,
        outputPerMillion: 20.0,
        cachedInputPerMillion: 0.2,
        batchDiscount: 0.5,
        tiersByTask: {
            chat: 'frontier',
            classification: 'frontier',
            summarisation: 'frontier',
            code_generation: 'frontier',
            rag_qa: 'frontier',
            agentic: 'frontier',
        },
    },
    {
        id: 'gemini-4-hydrogen',
        name: 'Gemini 4 Hydrogen',
        provider: 'Google',
        inputPerMillion: 1.5,
        outputPerMillion: 7.5,
        cachedInputPerMillion: 0.075,
        batchDiscount: 0.0,
        tiersByTask: {
            chat: 'good_enough',
            classification: 'good_enough',
            summarisation: 'good_enough',
            code_generation: 'good_enough',
            rag_qa: 'good_enough',
            agentic: 'good_enough',
        },
    },
    {
        id: 'gemini-3.5-flash-lite',
        name: 'Gemini 3.5 Flash-Lite',
        provider: 'Google',
        inputPerMillion: 0.3,
        outputPerMillion: 2.5,
        cachedInputPerMillion: 0.03,
        batchDiscount: 0.5,
        tiersByTask: {
            chat: 'cheapest',
            classification: 'cheapest',
            summarisation: 'cheapest',
            code_generation: 'cheapest',
            rag_qa: 'cheapest',
            agentic: 'cheapest',
        },
    },

    // Mistral
    {
        id: 'mistral-large-4',
        name: 'Mistral Large 4',
        provider: 'Mistral',
        inputPerMillion: 0.7,
        outputPerMillion: 2.1,
        cachedInputPerMillion: 0.07,
        batchDiscount: 0.5,
        tiersByTask: {
            chat: 'good_enough',
            classification: 'good_enough',
            summarisation: 'good_enough',
            code_generation: 'good_enough',
            rag_qa: 'good_enough',
            agentic: 'good_enough',
        },
    },
    {
        id: 'mistral-small-4',
        name: 'Mistral Small 4',
        provider: 'Mistral',
        inputPerMillion: 0.15,
        outputPerMillion: 0.6,
        cachedInputPerMillion: 0.015,
        batchDiscount: 0.5,
        tiersByTask: {
            chat: 'cheapest',
            classification: 'cheapest',
            summarisation: 'cheapest',
            code_generation: 'cheapest',
            rag_qa: 'cheapest',
            agentic: 'good_enough',
        },
    },
    {
        id: 'ministral-3-3b',
        name: 'Ministral 3 3B',
        provider: 'Mistral',
        inputPerMillion: 0.1,
        outputPerMillion: 0.1,
        cachedInputPerMillion: 0.01,
        batchDiscount: 0.5,
        excludedTasks: ['code_generation', 'rag_qa', 'agentic'],
        tiersByTask: {
            chat: 'cheapest',
            classification: 'cheapest',
            summarisation: 'cheapest',
            code_generation: 'cheapest',
            rag_qa: 'cheapest',
            agentic: 'cheapest',
        },
    },

    // DeepSeek
    {
        id: 'deepseek-v4-pro',
        name: 'DeepSeek V4 Pro',
        provider: 'DeepSeek',
        inputPerMillion: 1.32,
        outputPerMillion: 3.96,
        cachedInputPerMillion: 0.044,
        batchDiscount: 0.0,
        tiersByTask: {
            chat: 'good_enough',
            classification: 'good_enough',
            summarisation: 'good_enough',
            code_generation: 'good_enough',
            rag_qa: 'good_enough',
            agentic: 'good_enough',
        },
    },
    {
        id: 'deepseek-v4.1-flash',
        name: 'DeepSeek V4.1 Flash',
        provider: 'DeepSeek',
        inputPerMillion: 0.3,
        outputPerMillion: 1.2,
        cachedInputPerMillion: 0.006,
        batchDiscount: 0.0,
        tiersByTask: {
            chat: 'cheapest',
            classification: 'cheapest',
            summarisation: 'good_enough',
            code_generation: 'cheapest',
            rag_qa: 'cheapest',
            agentic: 'cheapest',
        },
    },
    {
        id: 'deepseek-v4.1-flash-offpeak',
        name: 'DeepSeek V4.1 Flash (Off-Peak)',
        provider: 'DeepSeek',
        inputPerMillion: 0.15,
        outputPerMillion: 0.6,
        cachedInputPerMillion: 0.003,
        batchDiscount: 0.0,
        excludedTasks: ['agentic'],
        tiersByTask: {
            chat: 'cheapest',
            classification: 'cheapest',
            summarisation: 'cheapest',
            code_generation: 'cheapest',
            rag_qa: 'cheapest',
            agentic: 'cheapest',
        },
    },

    // Groq (Hosted Open-Weight)
    {
        id: 'llama-3.3-70b-groq',
        name: 'Llama 3.3 70B Versatile',
        provider: 'Groq',
        inputPerMillion: 0.59,
        outputPerMillion: 0.79,
        cachedInputPerMillion: 0.295,
        batchDiscount: 0.5,
        excludedTasks: ['agentic'],
        tiersByTask: {
            chat: 'good_enough',
            classification: 'good_enough',
            summarisation: 'good_enough',
            code_generation: 'cheapest',
            rag_qa: 'good_enough',
            agentic: 'cheapest',
        },
    },
    {
        id: 'gpt-oss-120b-groq',
        name: 'GPT-OSS 120B (Groq)',
        provider: 'Groq',
        inputPerMillion: 0.15,
        outputPerMillion: 0.6,
        cachedInputPerMillion: 0.075,
        batchDiscount: 0.5,
        excludedTasks: ['agentic'],
        tiersByTask: {
            chat: 'cheapest',
            classification: 'cheapest',
            summarisation: 'good_enough',
            code_generation: 'good_enough',
            rag_qa: 'good_enough',
            agentic: 'cheapest',
        },
    },
    {
        id: 'llama-3.1-8b-groq',
        name: 'Llama 3.1 8B Instant',
        provider: 'Groq',
        inputPerMillion: 0.05,
        outputPerMillion: 0.08,
        cachedInputPerMillion: 0.025,
        batchDiscount: 0.5,
        excludedTasks: ['code_generation', 'rag_qa', 'agentic'],
        tiersByTask: {
            chat: 'cheapest',
            classification: 'cheapest',
            summarisation: 'cheapest',
            code_generation: 'cheapest',
            rag_qa: 'cheapest',
            agentic: 'cheapest',
        },
    },
];

const TIER_RANK: Record<QualityRequirement, number> = {
    cheapest: 1,
    good_enough: 2,
    frontier: 3,
};

export function calculateMonthlyCost(
    model: ModelSpec,
    requestsPerMonth: number,
    avgInputTokens: number,
    avgOutputTokens: number,
    cacheHitRate: number,
    useBatch: boolean
): CostBreakdown {
    const safeRequests = Math.max(0, requestsPerMonth);
    const safeInput = Math.max(0, avgInputTokens);
    const safeOutput = Math.max(0, avgOutputTokens);
    const clampedCache = Math.min(1, Math.max(0, cacheHitRate));

    const totalInputTokens = safeRequests * safeInput;
    const cachedTokens = totalInputTokens * clampedCache;
    const uncachedInputTokens = totalInputTokens - cachedTokens;
    const totalOutputTokens = safeRequests * safeOutput;

    const batchMultiplier = useBatch && model.batchDiscount > 0 ? 1 - model.batchDiscount : 1;

    const monthlyInputCost = (uncachedInputTokens / 1_000_000) * model.inputPerMillion * batchMultiplier;
    const monthlyCachedCost = (cachedTokens / 1_000_000) * model.cachedInputPerMillion * batchMultiplier;
    const monthlyOutputCost = (totalOutputTokens / 1_000_000) * model.outputPerMillion * batchMultiplier;

    const totalMonthlyCost = monthlyInputCost + monthlyCachedCost + monthlyOutputCost;
    const costPerRequest = safeRequests > 0 ? totalMonthlyCost / safeRequests : 0;

    return {
        model,
        monthlyInputCost,
        monthlyCachedCost,
        monthlyOutputCost,
        totalMonthlyCost,
        costPerRequest,
        appliedBatchDiscount: useBatch && model.batchDiscount > 0,
        appliedCaching: clampedCache > 0,
    };
}

export function getBestRecommendation(workload: WorkloadInput): OptimizationRecommendation {
    const baselineModel = MODELS.find((m) => m.id === workload.currentModelId) ?? MODELS[0];

    // Baseline assumes standard uncached, non-batch execution on current model
    const baselineCost = calculateMonthlyCost(
        baselineModel,
        workload.requestsPerMonth,
        workload.avgInputTokens,
        workload.avgOutputTokens,
        0,
        false
    );

    const requiredRank = TIER_RANK[workload.qualityRequirement];

    const eligibleModels = MODELS.filter((model) => {
        if (model.excludedTasks?.includes(workload.taskType)) {
            return false;
        }
        const modelRank = TIER_RANK[model.tiersByTask[workload.taskType]];
        return modelRank >= requiredRank;
    });

    const candidates = eligibleModels.length > 0 ? eligibleModels : [baselineModel];

    let bestBreakdown = calculateMonthlyCost(
        candidates[0],
        workload.requestsPerMonth,
        workload.avgInputTokens,
        workload.avgOutputTokens,
        workload.cacheHitRate,
        workload.isAsyncBatchEligible
    );

    for (const candidate of candidates.slice(1)) {
        const breakdown = calculateMonthlyCost(
            candidate,
            workload.requestsPerMonth,
            workload.avgInputTokens,
            workload.avgOutputTokens,
            workload.cacheHitRate,
            workload.isAsyncBatchEligible
        );
        if (breakdown.totalMonthlyCost < bestBreakdown.totalMonthlyCost) {
            bestBreakdown = breakdown;
        }
    }

    const leversApplied: string[] = [];
    if (bestBreakdown.model.id !== baselineModel.id) {
        leversApplied.push(`Switch model from ${baselineModel.name} to ${bestBreakdown.model.name}`);
    }
    if (bestBreakdown.appliedCaching) {
        leversApplied.push(`Enable prompt caching (${Math.round(workload.cacheHitRate * 100)}% cache hit rate)`);
    }
    if (bestBreakdown.appliedBatchDiscount) {
        leversApplied.push(`Use async Batch API (${Math.round(bestBreakdown.model.batchDiscount * 100)}% discount)`);
    }
    if (leversApplied.length === 0) {
        leversApplied.push('Already on optimal configuration for your quality bar');
    }

    const monthlySavings = Math.max(0, baselineCost.totalMonthlyCost - bestBreakdown.totalMonthlyCost);
    const savingsPercent =
        baselineCost.totalMonthlyCost > 0 ? (monthlySavings / baselineCost.totalMonthlyCost) * 100 : 0;

    return {
        recommendedModel: bestBreakdown.model,
        baselineCost,
        optimizedCost: bestBreakdown,
        monthlySavings,
        savingsPercent,
        leversApplied,
    };
}
