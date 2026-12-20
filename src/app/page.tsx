'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  MODELS,
  QualityRequirement,
  TaskType,
  getBestRecommendation,
} from '@/lib/pricingEngine';
import { parsePlainEnglishWorkload } from '@/lib/workloadParser';
import ProviderComparisonTable from '@/components/ProviderComparisonTable';
import ConfigSnippetCard from '@/components/ConfigSnippetCard';
import AnnualImpactCard from '@/components/AnnualImpactCard';
import TopAlternativesCard from '@/components/TopAlternativesCard';
import {
  BrandMark,
  CheckIcon,
  LinkIcon,
  TerminalPromptIcon,
} from '@/components/Icons';
import { formatCompactTokens, formatUSD, formatUnitUSD } from '@/components/format';

const TASK_LABELS: Record<TaskType, string> = {
  chat: 'Chat & customer support',
  classification: 'Classification & JSON extraction',
  summarisation: 'Document & ticket summarisation',
  code_generation: 'Code generation & refactoring',
  rag_qa: 'RAG & grounded Q&A',
  agentic: 'Agentic & multi-step tool loops',
};

const QUALITY_LABELS: Record<
  QualityRequirement,
  { label: string; short: string; desc: string }
> = {
  frontier: {
    label: 'Must stay frontier',
    short: 'Frontier',
    desc: 'Flagship models only (GPT-6.3, Opus 5.5, Gemini 4 Carbon)',
  },
  good_enough: {
    label: 'Good enough',
    short: 'Good enough',
    desc: 'Mid-tier & open-weight flagships at roughly 90–95% quality',
  },
  cheapest: {
    label: 'Cheapest that works',
    short: 'Cheapest',
    desc: 'Lowest-cost model that passes task quality guardrails',
  },
};

const PRESETS = [
  {
    name: 'Support ticket tagger',
    meta: '540K/mo · 1.4K in / 350 out',
    taskType: 'classification' as TaskType,
    qualityRequirement: 'cheapest' as QualityRequirement,
    currentModelId: 'claude-sonnet-5.5',
    requestsPerMonth: 540_000,
    avgInputTokens: 1_400,
    avgOutputTokens: 350,
    cacheHitRate: 0.65,
    isAsyncBatchEligible: false,
  },
  {
    name: 'Legal contract analyzer',
    meta: '2.5K/mo · 12K in / 800 out',
    taskType: 'summarisation' as TaskType,
    qualityRequirement: 'good_enough' as QualityRequirement,
    currentModelId: 'gpt-6.3-astra',
    requestsPerMonth: 2_500,
    avgInputTokens: 12_000,
    avgOutputTokens: 800,
    cacheHitRate: 0.2,
    isAsyncBatchEligible: true,
  },
  {
    name: 'RAG Q&A bot',
    meta: '60K/mo · 2.2K in / 250 out',
    taskType: 'rag_qa' as TaskType,
    qualityRequirement: 'cheapest' as QualityRequirement,
    currentModelId: 'gpt-6.2-sol',
    requestsPerMonth: 60_000,
    avgInputTokens: 2_200,
    avgOutputTokens: 250,
    cacheHitRate: 0.5,
    isAsyncBatchEligible: false,
  },
];

export default function HomePage() {
  const [taskType, setTaskType] = useState<TaskType>('classification');
  const [qualityRequirement, setQualityRequirement] =
    useState<QualityRequirement>('good_enough');
  const [currentModelId, setCurrentModelId] = useState<string>('gpt-6.3-astra');
  const [requestsPerMonth, setRequestsPerMonth] = useState<number>(100_000);
  const [avgInputTokens, setAvgInputTokens] = useState<number>(1_500);
  const [avgOutputTokens, setAvgOutputTokens] = useState<number>(400);
  const [cacheHitRate, setCacheHitRate] = useState<number>(0.5);
  const [isAsyncBatchEligible, setIsAsyncBatchEligible] = useState<boolean>(false);

  const [naturalText, setNaturalText] = useState<string>('');
  const [parseNotes, setParseNotes] = useState<string[]>([]);
  const [alertEmail, setAlertEmail] = useState<string>('');
  const [leadSubmitted, setLeadSubmitted] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get('t') as TaskType | null;
    const q = params.get('q') as QualityRequirement | null;
    const m = params.get('m');
    const req = params.get('req');
    const inp = params.get('in');
    const out = params.get('out');
    const cache = params.get('cache');
    const batch = params.get('batch');
    queueMicrotask(() => {
      if (t && t in TASK_LABELS) setTaskType(t);
      if (q && q in QUALITY_LABELS) setQualityRequirement(q);
      if (m && MODELS.some((model) => model.id === m)) setCurrentModelId(m);
      if (req !== null && !Number.isNaN(Number(req))) {
        setRequestsPerMonth(Math.max(0, Number(req)));
      }
      if (inp !== null && !Number.isNaN(Number(inp))) {
        setAvgInputTokens(Math.max(0, Number(inp)));
      }
      if (out !== null && !Number.isNaN(Number(out))) {
        setAvgOutputTokens(Math.max(0, Number(out)));
      }
      if (cache !== null && !Number.isNaN(Number(cache))) {
        setCacheHitRate(Math.min(0.95, Math.max(0, Number(cache))));
      }
      if (batch === '1' || batch === '0') setIsAsyncBatchEligible(batch === '1');
    });
  }, []);

  const handleCopyShareLink = async () => {
    const params = new URLSearchParams({
      t: taskType,
      q: qualityRequirement,
      m: currentModelId,
      req: String(requestsPerMonth),
      in: String(avgInputTokens),
      out: String(avgOutputTokens),
      cache: String(cacheHitRate),
      batch: isAsyncBatchEligible ? '1' : '0',
    });

    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', `?${params.toString()}`);

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      window.prompt('Copy your shareable scenario link', shareUrl);
    }
  };

  const workload = useMemo(
    () => ({
      taskType,
      qualityRequirement,
      currentModelId,
      requestsPerMonth,
      avgInputTokens,
      avgOutputTokens,
      cacheHitRate,
      isAsyncBatchEligible,
    }),
    [
      taskType,
      qualityRequirement,
      currentModelId,
      requestsPerMonth,
      avgInputTokens,
      avgOutputTokens,
      cacheHitRate,
      isAsyncBatchEligible,
    ]
  );

  const recommendation = useMemo(() => getBestRecommendation(workload), [workload]);

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    setTaskType(preset.taskType);
    setQualityRequirement(preset.qualityRequirement);
    setCurrentModelId(preset.currentModelId);
    setRequestsPerMonth(preset.requestsPerMonth);
    setAvgInputTokens(preset.avgInputTokens);
    setAvgOutputTokens(preset.avgOutputTokens);
    setCacheHitRate(preset.cacheHitRate);
    setIsAsyncBatchEligible(preset.isAsyncBatchEligible);
    setParseNotes([]);
  };

  const handleParseWorkload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!naturalText.trim()) return;

    const parsed = parsePlainEnglishWorkload(naturalText);
    if (parsed.currentModelId) setCurrentModelId(parsed.currentModelId);
    if (parsed.taskType) setTaskType(parsed.taskType);
    if (parsed.qualityRequirement) setQualityRequirement(parsed.qualityRequirement);
    if (parsed.requestsPerMonth !== undefined) {
      setRequestsPerMonth(parsed.requestsPerMonth);
    }
    if (parsed.avgInputTokens !== undefined) setAvgInputTokens(parsed.avgInputTokens);
    if (parsed.avgOutputTokens !== undefined) {
      setAvgOutputTokens(parsed.avgOutputTokens);
    }
    if (parsed.cacheHitRate !== undefined) setCacheHitRate(parsed.cacheHitRate);
    if (parsed.isAsyncBatchEligible !== undefined) {
      setIsAsyncBatchEligible(parsed.isAsyncBatchEligible);
    }

    setParseNotes(
      parsed.confidenceNotes.length > 0
        ? parsed.confidenceNotes
        : [
            'No volume or model matched — try "50k chats/day on GPT-6.3 Astra"',
          ]
    );
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertEmail.trim()) return;
    setLeadSubmitted(true);
  };

  // Proportional bar calculations for Baseline vs Optimized spend moment
  const baselineTotal = recommendation.baselineCost.totalMonthlyCost;
  const optimizedTotal = recommendation.optimizedCost.totalMonthlyCost;
  const maxBar = Math.max(baselineTotal, optimizedTotal, 0.0001);
  const baselineWidthPct = (baselineTotal / maxBar) * 100;
  const uncachedPct = (recommendation.optimizedCost.monthlyInputCost / maxBar) * 100;
  const cachedPct = (recommendation.optimizedCost.monthlyCachedCost / maxBar) * 100;
  const outputPct = (recommendation.optimizedCost.monthlyOutputCost / maxBar) * 100;
  const savingsPctWidth =
    baselineTotal > optimizedTotal
      ? ((baselineTotal - optimizedTotal) / maxBar) * 100
      : 0;

  return (
    <div className="min-h-screen bg-background text-ink">
      {/* Quiet top bar */}
      <header className="sticky top-0 z-20 border-b border-line bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line-strong bg-surface text-ink">
              <BrandMark className="h-4 w-4" />
            </span>
            <div className="flex items-baseline gap-3">
              <span className="text-base font-medium tracking-[-0.01em] text-ink">
                TokenTrim
              </span>
              <span className="hidden font-mono text-xs text-ink-muted sm:inline">
                Dec 2026 rates
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink-secondary transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out-ui)] hover:border-line-strong hover:bg-raised hover:text-ink active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
            >
              {copiedLink ? (
                <>
                  <CheckIcon className="h-4 w-4 text-positive" />
                  <span className="text-ink">Link copied</span>
                </>
              ) : (
                <>
                  <LinkIcon className="h-4 w-4" />
                  <span>Share scenario</span>
                </>
              )}
            </button>

            <a
              href="#meterline-cta"
              className="inline-flex h-9 items-center rounded-lg bg-ink px-4 text-xs font-medium text-background transition-[background-color,transform] duration-150 ease-[var(--ease-out-ui)] hover:bg-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Spend alerts
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {/* Hero */}
        <section className="tt-enter mb-12 max-w-3xl">
          <h1 className="text-3xl font-medium leading-[1.08] tracking-[-0.025em] text-ink sm:text-[44px]">
            Stop overpaying for LLM tokens without lowering output quality
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-6 text-ink-secondary">
            Compare per-token, prompt caching, and Batch API pricing across OpenAI, Anthropic,
            Google Gemini, Mistral, DeepSeek, and Groq using task-specific quality guardrails.
          </p>

          {/* Presets */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs text-ink-muted">Presets</span>
            {PRESETS.map((preset) => {
              const isActive =
                taskType === preset.taskType &&
                currentModelId === preset.currentModelId &&
                requestsPerMonth === preset.requestsPerMonth &&
                avgInputTokens === preset.avgInputTokens;
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`inline-flex h-8 items-center gap-2 rounded-lg border px-3 text-xs transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out-ui)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 ${
                    isActive
                      ? 'border-line-strong bg-raised text-ink'
                      : 'border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink'
                  }`}
                >
                  <span>{preset.name}</span>
                  <span className="hidden font-mono text-xs text-ink-muted md:inline">
                    {preset.meta}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main 2-column workspace */}
        <div className="tt-enter-delayed grid items-start gap-6 lg:grid-cols-12">
          {/* Left column: Workload inputs, annual run-rate, config */}
          <div className="space-y-6 lg:col-span-7">
            <section className="rounded-2xl border border-line bg-surface p-6">
              {/* Plain-English intake bar */}
              <div className="mb-6 rounded-xl border border-line bg-inset p-4">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="natural-workload"
                    className="inline-flex items-center gap-2 text-xs font-medium text-ink"
                  >
                    <TerminalPromptIcon className="h-4 w-4 text-ink-muted" />
                    Describe your workload
                  </label>
                  <span className="text-xs text-ink-muted">Auto-fills fields below</span>
                </div>

                <form
                  onSubmit={handleParseWorkload}
                  className="mt-3 flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    id="natural-workload"
                    type="text"
                    value={naturalText}
                    onChange={(e) => setNaturalText(e.target.value)}
                    placeholder="50k support chats/day on GPT-6.3 Astra, 1,200 in, 300 out"
                    className="h-9 flex-1 rounded-lg border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 focus:border-line-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                  />
                  <button
                    type="submit"
                    className="h-9 rounded-lg border border-line-strong bg-raised px-4 text-xs font-medium text-ink transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-out-ui)] hover:bg-[#2c2c2f] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
                  >
                    Parse
                  </button>
                </form>

                {parseNotes.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {parseNotes.map((note) => (
                      <span
                        key={note}
                        className="rounded-md border border-line bg-surface px-2 py-1 font-mono text-xs text-ink-secondary"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mb-5 flex items-baseline justify-between gap-2">
                <h2 className="text-base font-medium text-ink">Workload</h2>
                <span className="font-mono text-xs tabular-nums text-ink-muted">
                  {formatCompactTokens(avgInputTokens)} in / {formatCompactTokens(avgOutputTokens)} out
                </span>
              </div>

              {/* Current model & task type */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="current-model"
                    className="mb-2 block text-xs text-ink-secondary"
                  >
                    Current model
                  </label>
                  <select
                    id="current-model"
                    value={currentModelId}
                    onChange={(e) => setCurrentModelId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-line bg-inset px-3 text-sm text-ink transition-colors duration-150 hover:border-line-strong focus:border-line-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                  >
                    {MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.provider} — {m.name} (${m.inputPerMillion}/${m.outputPerMillion} per 1M)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="task-type"
                    className="mb-2 block text-xs text-ink-secondary"
                  >
                    Task type
                  </label>
                  <select
                    id="task-type"
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value as TaskType)}
                    className="h-10 w-full rounded-lg border border-line bg-inset px-3 text-sm text-ink transition-colors duration-150 hover:border-line-strong focus:border-line-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                  >
                    {Object.entries(TASK_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quality guardrail selector */}
              <div className="mt-6">
                <div className="mb-2 text-xs text-ink-secondary">
                  Quality guardrail
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {(Object.keys(QUALITY_LABELS) as QualityRequirement[]).map((q) => {
                    const active = qualityRequirement === q;
                    return (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setQualityRequirement(q)}
                        aria-pressed={active}
                        className={`rounded-xl border p-4 text-left transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out-ui)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 ${
                          active
                            ? 'border-line-strong bg-raised text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                            : 'border-line bg-inset text-ink-secondary hover:border-line-strong hover:text-ink'
                        }`}
                      >
                        <div className="text-sm font-medium text-ink">
                          {QUALITY_LABELS[q].label}
                        </div>
                        <p className="mt-1 text-xs leading-4 text-ink-muted">
                          {QUALITY_LABELS[q].desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Volume & token counts */}
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="req-per-month"
                    className="mb-2 block text-xs text-ink-secondary"
                  >
                    Requests / month
                  </label>
                  <input
                    id="req-per-month"
                    type="number"
                    min={0}
                    step={1000}
                    value={requestsPerMonth}
                    onChange={(e) =>
                      setRequestsPerMonth(Math.max(0, Number(e.target.value)))
                    }
                    className="h-10 w-full rounded-lg border border-line bg-inset px-3 font-mono text-sm tabular-nums text-ink transition-colors duration-150 hover:border-line-strong focus:border-line-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                  />
                </div>

                <div>
                  <label
                    htmlFor="avg-input"
                    className="mb-2 block text-xs text-ink-secondary"
                  >
                    Avg input tokens
                  </label>
                  <input
                    id="avg-input"
                    type="number"
                    min={0}
                    step={100}
                    value={avgInputTokens}
                    onChange={(e) =>
                      setAvgInputTokens(Math.max(0, Number(e.target.value)))
                    }
                    className="h-10 w-full rounded-lg border border-line bg-inset px-3 font-mono text-sm tabular-nums text-ink transition-colors duration-150 hover:border-line-strong focus:border-line-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                  />
                </div>

                <div>
                  <label
                    htmlFor="avg-output"
                    className="mb-2 block text-xs text-ink-secondary"
                  >
                    Avg output tokens
                  </label>
                  <input
                    id="avg-output"
                    type="number"
                    min={0}
                    step={50}
                    value={avgOutputTokens}
                    onChange={(e) =>
                      setAvgOutputTokens(Math.max(0, Number(e.target.value)))
                    }
                    className="h-10 w-full rounded-lg border border-line bg-inset px-3 font-mono text-sm tabular-nums text-ink transition-colors duration-150 hover:border-line-strong focus:border-line-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                  />
                </div>
              </div>

              {/* Prompt caching & async batch */}
              <div className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
                <div className="flex flex-col justify-center">
                  <div className="mb-3 flex items-center justify-between">
                    <label
                      htmlFor="cache-rate"
                      className="text-xs text-ink-secondary"
                    >
                      Prompt cache hit rate
                    </label>
                    <span className="font-mono text-xs font-medium tabular-nums text-ink">
                      {Math.round(cacheHitRate * 100)}%
                    </span>
                  </div>
                  <input
                    id="cache-rate"
                    type="range"
                    min={0}
                    max={0.95}
                    step={0.05}
                    value={cacheHitRate}
                    onChange={(e) => setCacheHitRate(Number(e.target.value))}
                    className="tt-slider w-full"
                  />
                  <p className="mt-2 text-xs text-ink-muted">
                    Share of input tokens in shared system prompts or static docs
                  </p>
                </div>

                <label
                  htmlFor="batch-toggle"
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-inset p-4 transition-colors duration-150 hover:border-line-strong"
                >
                  <input
                    id="batch-toggle"
                    type="checkbox"
                    checked={isAsyncBatchEligible}
                    onChange={(e) => setIsAsyncBatchEligible(e.target.checked)}
                    className="tt-check mt-1 h-4 w-4 rounded border-line-strong bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
                  />
                  <div>
                    <div className="text-sm font-medium text-ink">
                      Async Batch API (24h window)
                    </div>
                    <p className="mt-1 text-xs leading-4 text-ink-muted">
                      Applies 50% discount on OpenAI, Anthropic, Google, Mistral, and Groq
                    </p>
                  </div>
                </label>
              </div>
            </section>

            <AnnualImpactCard
              requestsPerMonth={requestsPerMonth}
              avgInputTokens={avgInputTokens}
              avgOutputTokens={avgOutputTokens}
              currentMonthlyCost={recommendation.baselineCost.totalMonthlyCost}
              optimizedMonthlyCost={recommendation.optimizedCost.totalMonthlyCost}
            />

            <ConfigSnippetCard
              recommendedModelId={recommendation.recommendedModel.id}
              recommendedModelName={recommendation.recommendedModel.name}
              taskType={taskType}
              cacheHitRate={cacheHitRate}
              isAsyncBatchEligible={isAsyncBatchEligible}
            />
          </div>

          {/* Right column: Savings readout, alternatives, Meterline */}
          <section className="space-y-6 lg:col-span-5">
            {/* Optimized monthly spend moment */}
            <div className="rounded-2xl border border-line bg-surface p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-ink-secondary">
                  Optimized monthly spend
                </span>
                {recommendation.savingsPercent > 0 && (
                  <span className="font-mono text-xs font-medium tabular-nums text-positive">
                    -{recommendation.savingsPercent.toFixed(0)}% vs current
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-medium leading-none tracking-[-0.02em] tabular-nums text-ink">
                  {formatUSD(recommendation.optimizedCost.totalMonthlyCost)}
                </span>
                <span className="text-sm text-ink-muted">/ mo</span>
              </div>

              <p className="mt-2 text-xs tabular-nums text-ink-secondary">
                Current ({recommendation.baselineCost.model.name}):{' '}
                <span className="font-mono text-ink-muted line-through">
                  {formatUSD(recommendation.baselineCost.totalMonthlyCost)}
                </span>
                {recommendation.monthlySavings > 0 && (
                  <>
                    {' '}
                    ·{' '}
                    <span className="font-mono font-medium text-positive">
                      Save {formatUSD(recommendation.monthlySavings)}/mo
                    </span>
                  </>
                )}
              </p>

              {/* Proportional Baseline vs Optimized comparison bar */}
              <div className="mt-6 space-y-3 border-t border-line pt-5">
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-ink-muted">Current baseline</span>
                    <span className="font-mono tabular-nums text-ink-secondary">
                      {formatUSD(baselineTotal)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-sm bg-inset">
                    <div
                      className="h-full w-full origin-left rounded-sm bg-[#3f3f44] transition-transform duration-300 ease-[var(--ease-out-ui)]"
                      style={{
                        transform: `scaleX(${Math.max(baselineTotal > 0 ? 0.02 : 0, baselineWidthPct / 100)})`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-ink-secondary">Optimized mix</span>
                    <span className="font-mono tabular-nums text-ink">
                      {formatUSD(optimizedTotal)}
                    </span>
                  </div>
                  <div className="flex h-2 w-full overflow-hidden rounded-sm bg-inset">
                    <div
                      className="h-full bg-[#ededed]"
                      style={{ width: `${uncachedPct}%` }}
                      title={`Uncached input: ${formatUSD(recommendation.optimizedCost.monthlyInputCost)}`}
                    />
                    <div
                      className="h-full bg-[#85858b]"
                      style={{ width: `${cachedPct}%` }}
                      title={`Cached input: ${formatUSD(recommendation.optimizedCost.monthlyCachedCost)}`}
                    />
                    <div
                      className="h-full bg-[#525258]"
                      style={{ width: `${outputPct}%` }}
                      title={`Output tokens: ${formatUSD(recommendation.optimizedCost.monthlyOutputCost)}`}
                    />
                    {savingsPctWidth > 0 && (
                      <div
                        className="h-full bg-positive/15"
                        style={{ width: `${savingsPctWidth}%` }}
                        title={`Trimmed: ${formatUSD(recommendation.monthlySavings)}`}
                      />
                    )}
                  </div>
                </div>

                {/* Inline breakdown legend */}
                <div className="grid grid-cols-3 gap-3 pt-1">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-ink-muted">
                      <span className="h-2 w-2 rounded-[2px] bg-[#ededed]" />
                      Uncached
                    </div>
                    <div className="mt-1 font-mono text-xs tabular-nums text-ink">
                      {formatUSD(recommendation.optimizedCost.monthlyInputCost)}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-xs text-ink-muted">
                      <span className="h-2 w-2 rounded-[2px] bg-[#85858b]" />
                      Cached
                    </div>
                    <div className="mt-1 font-mono text-xs tabular-nums text-ink">
                      {formatUSD(recommendation.optimizedCost.monthlyCachedCost)}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-xs text-ink-muted">
                      <span className="h-2 w-2 rounded-[2px] bg-[#525258]" />
                      Output
                    </div>
                    <div className="mt-1 font-mono text-xs tabular-nums text-ink">
                      {formatUSD(recommendation.optimizedCost.monthlyOutputCost)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recommended model */}
              <div className="mt-6 rounded-xl border border-line bg-inset p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-ink-muted">Recommended model</div>
                    <div className="mt-1 text-base font-medium text-ink">
                      {recommendation.recommendedModel.name}
                    </div>
                    <div className="mt-1 font-mono text-xs tabular-nums text-ink-secondary">
                      {recommendation.recommendedModel.provider} ·{' '}
                      {formatUnitUSD(recommendation.optimizedCost.costPerRequest)} / req
                    </div>
                  </div>
                  <span className="rounded-md border border-line bg-raised px-2 py-1 font-mono text-xs text-ink-secondary">
                    {QUALITY_LABELS[recommendation.recommendedModel.tiersByTask[taskType]].short}
                  </span>
                </div>

                <div className="mt-4 border-t border-line pt-4">
                  <div className="mb-2 text-xs text-ink-muted">
                    Optimization levers applied
                  </div>
                  <ul className="space-y-2">
                    {recommendation.leversApplied.map((lever) => (
                      <li
                        key={lever}
                        className="flex items-start gap-2 text-xs leading-5 text-ink-secondary"
                      >
                        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                        <span>{lever}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <TopAlternativesCard
              workload={workload}
              recommendedModelId={recommendation.recommendedModel.id}
              recommendedProvider={recommendation.recommendedModel.provider}
              baselineMonthlyCost={recommendation.baselineCost.totalMonthlyCost}
            />

            {/* Meterline lead-gen CTA */}
            <div
              id="meterline-cta"
              className="rounded-2xl border border-line bg-surface p-6"
            >
              <div className="text-xs font-medium text-ink-muted">Meterline</div>
              <h3 className="mt-2 text-base font-medium text-ink">
                Catch runaway token spikes before the invoice hits
              </h3>
              <p className="mt-2 text-xs leading-5 text-ink-secondary">
                Static calculators model your baseline. Meterline tracks live per-feature LLM
                spend, verifies prompt cache hit rates, and alerts on Slack before an agent loop
                burns margin.
              </p>

              {leadSubmitted ? (
                <div className="mt-4 rounded-xl border border-line-strong bg-inset p-4 text-xs leading-5 text-ink-secondary">
                  Confirmed. We will send your{' '}
                  <span className="font-medium text-ink">
                    {recommendation.recommendedModel.name}
                  </span>{' '}
                  benchmark and alert setup to{' '}
                  <span className="font-mono text-ink">{alertEmail}</span>
                </div>
              ) : (
                <form
                  onSubmit={handleLeadSubmit}
                  className="mt-4 flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    className="h-10 flex-1 rounded-lg border border-line bg-inset px-3 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 focus:border-line-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                  />
                  <button
                    type="submit"
                    className="h-10 rounded-lg bg-ink px-4 text-xs font-medium text-background transition-[background-color,transform] duration-150 ease-[var(--ease-out-ui)] hover:bg-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    Get spend alerts
                  </button>
                </form>
              )}
            </div>
          </section>
        </div>

        {/* Comparison table inside the same max-w-6xl container */}
        <ProviderComparisonTable
          workload={workload}
          baselineMonthlyCost={recommendation.baselineCost.totalMonthlyCost}
          recommendedModelId={recommendation.recommendedModel.id}
        />
      </main>
    </div>
  );
}
