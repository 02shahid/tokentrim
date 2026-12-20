'use client';

import React, { useState } from 'react';
import { TaskType } from '@/lib/pricingEngine';
import { CheckIcon, CopyIcon } from '@/components/Icons';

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

  const snippet = `// TokenTrim recommended config (${recommendedModelName})
export const llmConfig = {
  model: "${recommendedModelId}",
  task: "${taskType}",
  promptCaching: ${cacheHitRate > 0},
  targetCacheHitRate: ${cacheHitRate},
  batchMode: ${isAsyncBatchEligible},
  // Live spend & loop alerts via Meterline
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
    <section className="rounded-2xl border border-line bg-surface p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-3">
          <h2 className="text-base font-medium text-ink">Optimization config</h2>
          <span className="font-mono text-xs text-ink-muted">llm-config.ts</span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-8 items-center gap-2 rounded-lg border border-line bg-inset px-3 text-xs font-medium text-ink-secondary transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out-ui)] hover:border-line-strong hover:bg-raised hover:text-ink active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
        >
          {copied ? (
            <>
              <CheckIcon className="h-4 w-4 text-positive" />
              <span className="text-ink">Copied</span>
            </>
          ) : (
            <>
              <CopyIcon className="h-4 w-4" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <pre className="overflow-x-auto rounded-xl border border-line bg-inset p-4 font-mono text-xs leading-6 text-ink-secondary">
        <code>{snippet}</code>
      </pre>
    </section>
  );
}
