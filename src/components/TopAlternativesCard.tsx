'use client';

import { useMemo } from 'react';
import {
    MODELS,
    QualityRequirement,
    WorkloadInput,
    calculateMonthlyCost,
} from '@/lib/pricingEngine';

interface TopAlternativesCardProps {
    workload: WorkloadInput;
    recommendedModelId: string;
    recommendedProvider: string;
    baselineMonthlyCost: number;
}

const TIER_RANK: Record<QualityRequirement, number> = {
    cheapest: 1,
    good_enough: 2,
    frontier: 3,
};

function formatUSD(amount: number): string {
    if (amount >= 1000) {
        return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    if (amount >= 1) {
        return `$${amount.toFixed(2)}`;
    }
    return `$${amount.toFixed(4)}`;
}

export default function TopAlternativesCard({
    workload,
    recommendedModelId,
    recommendedProvider,
    baselineMonthlyCost,
}: TopAlternativesCardProps) {
    const alternatives = useMemo(() => {
        const requiredRank = TIER_RANK[workload.qualityRequirement];

        // Find all guardrail-passing models from OTHER providers
        const eligibleFromOtherProviders = MODELS.filter((model) => {
            if (model.id === recommendedModelId) return false;
            if (model.provider === recommendedProvider) return false;
            if (model.excludedTasks?.includes(workload.taskType)) return false;
            return TIER_RANK[model.tiersByTask[workload.taskType]] >= requiredRank;
        })
            .map((model) => {
                const breakdown = calculateMonthlyCost(
                    model,
                    workload.requestsPerMonth,
                    workload.avgInputTokens,
                    workload.avgOutputTokens,
                    workload.cacheHitRate,
                    workload.isAsyncBatchEligible
                );
                const savings = Math.max(0, baselineMonthlyCost - breakdown.totalMonthlyCost);
                const savingsPercent =
                    baselineMonthlyCost > 0 ? (savings / baselineMonthlyCost) * 100 : 0;

                return {
                    model,
                    monthlyCost: breakdown.totalMonthlyCost,
                    savingsPercent,
                };
            })
            .sort((a, b) => a.monthlyCost - b.monthlyCost);

        // Pick the single cheapest eligible model per provider, up to 3 providers
        const seenProviders = new Set<string>();
        const topThree = [];
        for (const item of eligibleFromOtherProviders) {
            if (!seenProviders.has(item.model.provider)) {
                seenProviders.add(item.model.provider);
                topThree.push(item);
            }
            if (topThree.length === 3) break;
        }

        return topThree;
    }, [workload, recommendedModelId, recommendedProvider, baselineMonthlyCost]);

    if (alternatives.length === 0) return null;

    return (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Top {alternatives.length} Alternative Providers
                </h3>
                <span className="text-[11px] text-slate-500">Passes quality guardrail</span>
            </div>

            <div className="mt-3 divide-y divide-slate-800/80">
                {alternatives.map((alt, index) => (
                    <div
                        key={alt.model.id}
                        className="flex items-center justify-between py-2.5 first:pt-1 last:pb-0"
                    >
                        <div className="flex items-center gap-2.5">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 font-mono text-[11px] font-semibold text-slate-400">
                                {index + 2}
                            </span>
                            <div>
                                <div className="text-xs font-semibold text-white">
                                    {alt.model.name}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                    {alt.model.provider}
                                </div>
                            </div>
                        </div>

                        <div className="text-right">
                            <div className="font-mono text-xs font-semibold text-white">
                                {formatUSD(alt.monthlyCost)}
                                <span className="font-sans font-normal text-slate-500">/mo</span>
                            </div>
                            {alt.savingsPercent > 0.5 ? (
                                <div className="font-mono text-[11px] text-emerald-400">
                                    Save {alt.savingsPercent.toFixed(0)}%
                                </div>
                            ) : (
                                <div className="font-mono text-[11px] text-slate-500">
                                    vs. baseline
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}