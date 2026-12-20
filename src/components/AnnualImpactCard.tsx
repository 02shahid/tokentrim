'use client';

import React from 'react';
import { formatCompactTokens, formatUSD } from '@/components/format';

interface AnnualImpactCardProps {
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
}

export default function AnnualImpactCard({
  requestsPerMonth,
  avgInputTokens,
  avgOutputTokens,
  currentMonthlyCost,
  optimizedMonthlyCost,
}: AnnualImpactCardProps) {
  const totalMonthlyTokens =
    requestsPerMonth * (avgInputTokens + avgOutputTokens);
  const annualCurrent = currentMonthlyCost * 12;
  const annualOptimized = optimizedMonthlyCost * 12;
  const annualSavings = Math.max(0, annualCurrent - annualOptimized);

  return (
    <section className="rounded-2xl border border-line bg-surface p-6">
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h2 className="text-base font-medium text-ink">12-month run-rate</h2>
        <span className="font-mono text-xs tabular-nums text-ink-muted">
          {formatCompactTokens(totalMonthlyTokens * 12)} tokens / yr
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-inset p-4">
          <div className="text-xs text-ink-muted">Monthly tokens</div>
          <div className="mt-2 font-mono text-2xl font-medium leading-none tracking-[-0.02em] tabular-nums text-ink">
            {formatCompactTokens(totalMonthlyTokens)}
          </div>
          <div className="mt-2 text-xs text-ink-muted">Input + output / mo</div>
        </div>

        <div className="rounded-xl border border-line bg-inset p-4">
          <div className="text-xs text-ink-muted">Optimized annual</div>
          <div className="mt-2 font-mono text-2xl font-medium leading-none tracking-[-0.02em] tabular-nums text-ink">
            {formatUSD(annualOptimized)}
          </div>
          <div className="mt-2 font-mono text-xs tabular-nums text-ink-muted">
            vs {formatUSD(annualCurrent)} current
          </div>
        </div>

        <div className="rounded-xl border border-line bg-inset p-4">
          <div className="text-xs text-ink-muted">Annualized savings</div>
          <div
            className={`mt-2 font-mono text-2xl font-medium leading-none tracking-[-0.02em] tabular-nums ${
              annualSavings > 0 ? 'text-positive' : 'text-ink'
            }`}
          >
            {formatUSD(annualSavings)}
          </div>
          <div className="mt-2 text-xs text-ink-muted">
            {annualCurrent > 0
              ? `${Math.round((annualSavings / annualCurrent) * 100)}% less vs current`
              : 'No spend delta'}
          </div>
        </div>
      </div>
    </section>
  );
}
