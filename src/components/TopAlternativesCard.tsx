'use client';

import { useMemo } from 'react';
import {
  MODELS,
  QualityRequirement,
  WorkloadInput,
  calculateMonthlyCost,
} from '@/lib/pricingEngine';
import { formatUSD } from '@/components/format';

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

export default function TopAlternativesCard({
  workload,
  recommendedModelId,
  recommendedProvider,
  baselineMonthlyCost,
}: TopAlternativesCardProps) {
  const alternatives = useMemo(() => {
    const requiredRank = TIER_RANK[workload.qualityRequirement];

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

  const maxCost = Math.max(
    baselineMonthlyCost,
    ...alternatives.map((a) => a.monthlyCost),
    0.0001
  );

  return (
    <section className="rounded-2xl border border-line bg-surface p-6">
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h3 className="text-base font-medium text-ink">
          Next {alternatives.length} providers
        </h3>
        <span className="text-xs text-ink-muted">Passes quality bar</span>
      </div>

      <div className="divide-y divide-line">
        {alternatives.map((alt, index) => {
          const barScale = Math.max(0.03, Math.min(1, alt.monthlyCost / maxCost));
          return (
            <div key={alt.model.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-6 shrink-0 font-mono text-xs tabular-nums text-ink-muted">
                    #{index + 2}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-ink">
                      {alt.model.name}
                    </div>
                    <div className="text-xs text-ink-muted">{alt.model.provider}</div>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <div className="font-mono text-sm font-medium tabular-nums text-ink">
                    {formatUSD(alt.monthlyCost)}
                  </div>
                  {alt.savingsPercent > 0.5 ? (
                    <div className="font-mono text-xs tabular-nums text-positive">
                      -{alt.savingsPercent.toFixed(0)}% vs current
                    </div>
                  ) : (
                    <div className="font-mono text-xs tabular-nums text-ink-muted">
                      vs current
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-2 ml-9 h-1 overflow-hidden rounded-sm bg-inset">
                <div
                  className="h-full w-full origin-left rounded-sm bg-[#525258] transition-transform duration-300 ease-[var(--ease-out-ui)]"
                  style={{ transform: `scaleX(${barScale})` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
