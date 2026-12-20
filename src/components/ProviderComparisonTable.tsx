'use client';

import { useMemo, useState } from 'react';
import {
  MODELS,
  QualityRequirement,
  WorkloadInput,
  calculateMonthlyCost,
} from '@/lib/pricingEngine';
import { formatUSD } from '@/components/format';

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
  good_enough: 'Good enough',
  cheapest: 'Cheapest',
};

const PROVIDERS = [
  'All',
  'OpenAI',
  'Anthropic',
  'Google',
  'Mistral',
  'DeepSeek',
  'Groq',
] as const;

export default function ProviderComparisonTable({
  workload,
  baselineMonthlyCost,
  recommendedModelId,
}: ProviderComparisonTableProps) {
  const [selectedProvider, setSelectedProvider] =
    useState<(typeof PROVIDERS)[number]>('All');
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

  const maxRowCost = useMemo(() => {
    return Math.max(
      baselineMonthlyCost,
      ...rows.map((r) => r.breakdown.totalMonthlyCost),
      0.0001
    );
  }, [rows, baselineMonthlyCost]);

  return (
    <section className="mt-8 rounded-2xl border border-line bg-surface p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-medium text-ink">
            Provider cost comparison
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            {MODELS.length} models across {PROVIDERS.length - 1} providers, sorted by monthly cost
          </p>
        </div>

        <label className="inline-flex h-9 cursor-pointer items-center gap-2 self-start rounded-lg border border-line bg-inset px-3 text-xs text-ink-secondary transition-colors duration-150 hover:border-line-strong hover:text-ink sm:self-auto">
          <input
            type="checkbox"
            checked={onlyEligible}
            onChange={(e) => setOnlyEligible(e.target.checked)}
            className="tt-check h-4 w-4 rounded border-line-strong bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
          />
          Eligible for quality bar only
        </label>
      </div>

      {/* Provider filter bar */}
      <div
        className="mt-5 flex flex-wrap gap-2"
        role="group"
        aria-label="Filter by provider"
      >
        {PROVIDERS.map((provider) => {
          const active = selectedProvider === provider;
          return (
            <button
              key={provider}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedProvider(provider)}
              className={`h-8 rounded-lg border px-3 text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out-ui)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 ${
                active
                  ? 'border-line-strong bg-raised text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'border-line bg-inset text-ink-secondary hover:border-line-strong hover:text-ink'
              }`}
            >
              {provider}
            </button>
          );
        })}
      </div>

      {/* Ledger table */}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs text-ink-muted">
              <th className="py-3 pl-3 pr-4 font-normal">Model</th>
              <th className="py-3 pr-4 font-normal">Provider</th>
              <th className="py-3 pr-4 font-normal">Task tier</th>
              <th className="py-3 pr-4 font-normal">Optimizations</th>
              <th className="py-3 pr-4 text-right font-normal">Monthly cost</th>
              <th className="py-3 pr-3 text-right font-normal">vs current</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {rows.map((row) => {
              const barScale = Math.max(
                0.02,
                Math.min(1, row.breakdown.totalMonthlyCost / maxRowCost)
              );

              return (
                <tr
                  key={row.model.id}
                  tabIndex={0}
                  className={`transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ink/40 ${
                    row.isRecommended
                      ? 'bg-raised/80 shadow-[inset_2px_0_0_#ededed]'
                      : row.isCurrent
                        ? 'bg-inset/70 shadow-[inset_2px_0_0_#85858b]'
                        : 'hover:bg-hover'
                  }`}
                >
                  <td className="py-3 pr-4 pl-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-medium ${
                          row.isExcluded ? 'text-ink-muted' : 'text-ink'
                        }`}
                      >
                        {row.model.name}
                      </span>
                      {row.isRecommended && (
                        <span className="rounded-md border border-line-strong bg-inset px-2 py-1 font-mono text-xs text-ink">
                          Recommended
                        </span>
                      )}
                      {row.isCurrent && (
                        <span className="rounded-md border border-line bg-surface px-2 py-1 font-mono text-xs text-ink-secondary">
                          Current
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 pr-4 text-ink-secondary">
                    {row.model.provider}
                  </td>

                  <td className="py-3 pr-4">
                    {row.isExcluded ? (
                      <span className="rounded-md border border-line bg-inset px-2 py-1 text-xs text-ink-muted line-through">
                        Excluded
                      </span>
                    ) : (
                      <span
                        className={`rounded-md border px-2 py-1 text-xs ${
                          row.meetsQualityBar
                            ? 'border-line bg-inset text-ink-secondary'
                            : 'border-line bg-transparent text-ink-muted'
                        }`}
                      >
                        {TIER_LABELS[row.modelTier]}
                      </span>
                    )}
                  </td>

                  <td className="py-3 pr-4">
                    <div className="flex flex-wrap gap-2">
                      {row.breakdown.appliedCaching && (
                        <span className="rounded-md border border-line bg-inset px-2 py-1 font-mono text-xs text-ink-secondary">
                          Cache
                        </span>
                      )}
                      {row.breakdown.appliedBatchDiscount && (
                        <span className="rounded-md border border-line bg-inset px-2 py-1 font-mono text-xs text-ink-secondary">
                          Batch -{Math.round(row.model.batchDiscount * 100)}%
                        </span>
                      )}
                      {!row.breakdown.appliedCaching &&
                        !row.breakdown.appliedBatchDiscount && (
                          <span className="text-xs text-ink-muted">Standard</span>
                        )}
                    </div>
                  </td>

                  <td className="py-3 pr-4">
                    <div className="flex items-center justify-end gap-3">
                      <div className="hidden h-1 w-16 overflow-hidden rounded-sm bg-inset sm:block">
                        <div
                          className={`h-full w-full origin-left rounded-sm transition-transform duration-300 ease-[var(--ease-out-ui)] ${
                            row.isRecommended ? 'bg-ink' : 'bg-[#525258]'
                          }`}
                          style={{ transform: `scaleX(${barScale})` }}
                        />
                      </div>
                      <span className="min-w-[84px] text-right font-mono font-medium tabular-nums text-ink">
                        {formatUSD(row.breakdown.totalMonthlyCost)}
                      </span>
                    </div>
                  </td>

                  <td className="py-3 pr-3 text-right font-mono text-xs tabular-nums">
                    {row.delta > 0.005 ? (
                      <span className="text-positive">
                        -{formatUSD(row.delta)} (-{row.deltaPercent.toFixed(0)}%)
                      </span>
                    ) : row.delta < -0.005 ? (
                      <span className="text-negative">
                        +{formatUSD(Math.abs(row.delta))}
                      </span>
                    ) : (
                      <span className="text-ink-muted">Baseline</span>
                    )}
                  </td>
                </tr>
              );
            })}

            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="py-10 text-center text-sm text-ink-muted"
                >
                  No models match this filter for the selected quality bar
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
