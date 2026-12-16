'use client';

import React, { useState } from 'react';
import { TaskType } from '@/lib/pricingEngine';

interface ConfigSnippetCardProps {
    recommendedModelId: string;
    recommendedModelName: string;
    taskType: TaskType;
    cacheHitRate: number;
    isAsyncBatchEligible: boolean;
}

export default function ConfigSnippetCard({
    recommendedModelId,
    recommendedModelName,
    taskType,
    cacheHitRate,
    isAsyncBatchEligible,
}: ConfigSnippetCardProps) {
    const [copied, setCopied] = useState(false);

    const snippet = `// TokenTrim Recommended Config (${recommendedModelName})
export const llmConfig = {
  model: "${recommendedModelId}",
  task: "${taskType}",
  promptCaching: ${cacheHitRate > 0},
  targetCacheHitRate: ${cacheHitRate},
  batchMode: ${isAsyncBatchEligible},
  // Track live spend & runaway-loop alerts via Meterline:
  meterlineTag: "tokentrim-${taskType}",
};`;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(snippet);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Copy-Paste Optimization Config
                </span>
                <button
                    type="button"
                    onClick={handleCopy}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-emerald-400 transition hover:border-emerald-500/60 hover:bg-slate-800"
                >
                    {copied ? 'Copied!' : 'Copy Snippet'}
                </button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-slate-900/90 p-3 text-xs leading-relaxed text-slate-200">
                <code>{snippet}</code>
            </pre>
        </div>
    );
}