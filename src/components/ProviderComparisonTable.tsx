'use client';

import { useMemo, useState } from 'react';
import {
    MODELS,
    QualityRequirement,
    WorkloadInput,
    calculateMonthlyCost,
} from '@/lib/pricingEngine';

interface ProviderComparisonTableProps {
    workload: WorkloadInput;
    baselineMonthlyCost: number;
    recommendedModelId: string;
}

const TIER_RANK: Record<QualityRequirement, number> = {
    cheapest: 1,
    good_enough: 2,
    frontier: 3,
};

const TIER_LABELS: Record<QualityRequirement, string> = {
    frontier: 'Frontier',
    good_enough: 'Good Enough',
    cheapest: 'Cheapest',
};

const PROVIDERS = ['All', 'OpenAI', 'Anthropic', 'Google', 'Mistral', 'DeepSeek', 'Groq'] as const;

function formatCurrency(value: number): string {
    if (value >= 1000) {
        return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    if (value >= 1) {
        return `$${value.toFixed(2)}`;
    }
    return `$${value.toFixed(4)}`;
}

export default function ProviderComparisonTable({
    workload,
    baselineMonthlyCost,
    recommendedModelId,
}: ProviderComparisonTableProps) {
    const [selectedProvider, setSelectedProvider] = useState<(typeof PROVIDERS)[number]>('All');
    const [onlyEligible, setOnlyEligible] = useState(false);

    const rows = useMemo(() => {
        const requiredRank = TIER_RANK[workload.qualityRequirement];

        return MODELS.map((model) => {
            const breakdown = calculateMonthlyCost(
                model,
                workload.requestsPerMonth,
                workload.avgInputTokens,
                workload.avgOutputTokens,
                workload.cacheHitRate,
                workload.isAsyncBatchEligible
            );

            const isExcluded = Boolean(model.excludedTasks?.includes(workload.taskType));
            const modelTier = model.tiersByTask[workload.taskType];
            const meetsQualityBar = !isExcluded && TIER_RANK[modelTier] >= requiredRank;

            const delta = baselineMonthlyCost - breakdown.totalMonthlyCost;
            const deltaPercent =
                baselineMonthlyCost > 0 ? (delta / baselineMonthlyCost) * 100 : 0;

            return {
                model,
                breakdown,
                modelTier,
                isExcluded,
                meetsQualityBar,
                delta,
                deltaPercent,
                isRecommended: model.id === recommendedModelId,
                isCurrent: model.id === workload.currentModelId,
            };
        })
            .filter((row) =>
                selectedProvider === 'All' ? true : row.model.provider === selectedProvider
            )
            .filter((row) => (onlyEligible ? row.meetsQualityBar : true))
            .sort((a, b) => a.breakdown.totalMonthlyCost - b.breakdown.totalMonthlyCost);
    }, [workload, baselineMonthlyCost, recommendedModelId, selectedProvider, onlyEligible]);

    return (
        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-white">
                        Multi-Provider Cost Comparison
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                        Comparing all 18 models across 6 providers for your current workload, sorted by lowest monthly cost.
                    </p>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 self-start rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs font-medium text-slate-200 sm:self-auto">
                    <input
                        type="checkbox"
                        checked={onlyEligible}
                        onChange={(e) => setOnlyEligible(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-emerald-500 focus:ring-emerald-500"
                    />
                    Eligible for quality bar only
                </label>
            </div>

            {/* Provider Filter Pills */}
            <div className="mt-4 flex flex-wrap gap-2">
                {PROVIDERS.map((provider) => {
                    const active = selectedProvider === provider;
                    return (
                        <button
                            key={provider}
                            type="button"
                            onClick={() => setSelectedProvider(provider)}
                            className={`rounded-full px-3 py-1 text-xs font-medium transition ${active
                                ? 'bg-emerald-500 text-slate-950'
                                : 'border border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-500 hover:text-white'
                                }`}
                        >
                            {provider}
                        </button>
                    );
                })}
            </div>

            {/* Responsive Table */}
            <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                    <thead>
                        <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                            <th className="py-3 pr-4">Model</th>
                            <th className="py-3 pr-4">Provider</th>
                            <th className="py-3 pr-4">Task Tier</th>
                            <th className="py-3 pr-4">Optimizations</th>
                            <th className="py-3 pr-4 text-right">Monthly Cost</th>
                            <th className="py-3 text-right">vs. Current</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                        {rows.map((row) => (
                            <tr
                                key={row.model.id}
                                className={`transition ${row.isRecommended
                                    ? 'bg-emerald-500/10'
                                    : row.isCurrent
                                        ? 'bg-sky-500/10'
                                        : 'hover:bg-slate-800/40'
                                    }`}
                            >
                                <td className="py-3 pr-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-medium text-white">
                                            {row.model.name}
                                        </span>
                                        {row.isRecommended && (
                                            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                                                Recommended
                                            </span>
                                        )}
                                        {row.isCurrent && (
                                            <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[11px] font-semibold text-sky-300">
                                                Current
                                            </span>
                                        )}
                                    </div>
                                </td>

                                <td className="py-3 pr-4 text-slate-300">{row.model.provider}</td>

                                <td className="py-3 pr-4">
                                    {row.isExcluded ? (
                                        <span className="rounded bg-rose-500/15 px-2 py-0.5 text-xs text-rose-300">
                                            Excluded
                                        </span>
                                    ) : (
                                        <span
                                            className={`rounded px-2 py-0.5 text-xs ${row.meetsQualityBar
                                                ? 'bg-slate-800 text-slate-200'
                                                : 'bg-amber-500/15 text-amber-300'
                                                }`}
                                        >
                                            {TIER_LABELS[row.modelTier]}
                                        </span>
                                    )}
                                </td>

                                <td className="py-3 pr-4">
                                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                                        {row.breakdown.appliedCaching && (
                                            <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-indigo-300">
                                                Cache
                                            </span>
                                        )}
                                        {row.breakdown.appliedBatchDiscount && (
                                            <span className="rounded bg-purple-500/20 px-2 py-0.5 text-purple-300">
                                                Batch -{Math.round(row.model.batchDiscount * 100)}%
                                            </span>
                                        )}
                                        {!row.breakdown.appliedCaching &&
                                            !row.breakdown.appliedBatchDiscount && (
                                                <span className="text-slate-500">Standard</span>
                                            )}
                                    </div>
                                </td>

                                <td className="py-3 pr-4 text-right font-mono font-semibold text-white">
                                    {formatCurrency(row.breakdown.totalMonthlyCost)}
                                </td>

                                <td className="py-3 text-right font-mono text-xs">
                                    {row.delta > 0.005 ? (
                                        <span className="text-emerald-400">
                                            Save {formatCurrency(row.delta)} ({row.deltaPercent.toFixed(0)}%)
                                        </span>
                                    ) : row.delta < -0.005 ? (
                                        <span className="text-rose-400">
                                            +{formatCurrency(Math.abs(row.delta))}
                                        </span>
                                    ) : (
                                        <span className="text-slate-400">Baseline</span>
                                    )}
                                </td>
                            </tr>
                        ))}

                        {rows.length === 0 && (
                            <tr>
                                <td colSpan={6} className="py-8 text-center text-sm text-slate-400">
                                    No models match this filter for the selected quality bar.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}