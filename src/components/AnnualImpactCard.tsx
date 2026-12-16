'use client';

import React from 'react';

interface AnnualImpactCardProps {
    requestsPerMonth: number;
    avgInputTokens: number;
    avgOutputTokens: number;
    currentMonthlyCost: number;
    optimizedMonthlyCost: number;
}

function formatCompactTokens(tokens: number): string {
    if (tokens >= 1_000_000_000) return `${(tokens / 1_000_000_000).toFixed(2)}B`;
    if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
    if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(1)}K`;
    return tokens.toLocaleString();
}

function formatAnnualUSD(amount: number): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
    }).format(amount);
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
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    12-Month Run-Rate & Token Volume
                </span>
                <span className="text-xs text-slate-500">Annualized projection</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-800/80 bg-slate-900/70 p-3">
                    <div className="text-xs text-slate-400">Monthly Tokens</div>
                    <div className="mt-1 text-lg font-bold text-slate-100">
                        {formatCompactTokens(totalMonthlyTokens)}
                    </div>
                    <div className="text-[11px] text-slate-500">Input + output/mo</div>
                </div>

                <div className="rounded-lg border border-slate-800/80 bg-slate-900/70 p-3">
                    <div className="text-xs text-slate-400">12-Month Optimized</div>
                    <div className="mt-1 text-lg font-bold text-sky-400">
                        {formatAnnualUSD(annualOptimized)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                        vs {formatAnnualUSD(annualCurrent)} current
                    </div>
                </div>

                <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3">
                    <div className="text-xs text-emerald-300/80">Annualized Savings</div>
                    <div className="mt-1 text-lg font-bold text-emerald-400">
                        {formatAnnualUSD(annualSavings)}
                    </div>
                    <div className="text-[11px] text-emerald-300/60">
                        Projected 1-yr impact
                    </div>
                </div>
            </div>
        </div>
    );
}