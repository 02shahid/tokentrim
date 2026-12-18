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
const TASK_LABELS: Record<TaskType, string> = {
  chat: 'Chat & Customer Support',
  classification: 'Classification & JSON Extraction',
  summarisation: 'Document & Ticket Summarisation',
  code_generation: 'Code Generation & Refactoring',
  rag_qa: 'RAG / Grounded Q&A',
  agentic: 'Agentic / Multi-Step Tool Loops',
};

const QUALITY_LABELS: Record<QualityRequirement, { label: string; desc: string }> = {
  frontier: {
    label: 'Must Stay Frontier',
    desc: 'Top-ranked flagship models only (GPT-6.3, Opus 5.5, Gemini 4 Carbon)',
  },
  good_enough: {
    label: 'Good Enough Is Fine',
    desc: 'Strong mid-tier & open-weight flagships (~90–95% quality at 50–85% lower cost)',
  },
  cheapest: {
    label: 'Cheapest That Works',
    desc: 'Lowest-cost reliable model with task-specific quality guardrails',
  },
};

const PRESETS = [
  {
    name: 'Support Ticket Auto-Tagger',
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
    name: 'Async Legal Contract Analyzer',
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
    name: 'Campus / SaaS RAG Q&A Bot',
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

function formatUSD(amount: number): string {
  if (amount >= 1000) {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  if (amount >= 1) {
    return `$${amount.toFixed(2)}`;
  }
  return `$${amount.toFixed(4)}`;
}

export default function HomePage() {
  const [taskType, setTaskType] = useState<TaskType>('classification');
  const [qualityRequirement, setQualityRequirement] = useState<QualityRequirement>('good_enough');
  const [currentModelId, setCurrentModelId] = useState<string>('gpt-6.3-astra');
  const [requestsPerMonth, setRequestsPerMonth] = useState<number>(100_000);
  const [avgInputTokens, setAvgInputTokens] = useState<number>(1_500);
  const [avgOutputTokens, setAvgOutputTokens] = useState<number>(400);
  const [cacheHitRate, setCacheHitRate] = useState<number>(0.5);
  const [isAsyncBatchEligible, setIsAsyncBatchEligible] = useState<boolean>(false);

  // Plain-English Workload Intake State
  const [naturalText, setNaturalText] = useState<string>('');
  const [parseNotes, setParseNotes] = useState<string[]>([]);

  // Meterline Lead-Gen Capture State
  const [alertEmail, setAlertEmail] = useState<string>('');
  const [leadSubmitted, setLeadSubmitted] = useState<boolean>(false);
  // Shareable URL State
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Hydrate calculator inputs from URL query parameters on load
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
      if (req !== null && !Number.isNaN(Number(req))) setRequestsPerMonth(Math.max(0, Number(req)));
      if (inp !== null && !Number.isNaN(Number(inp))) setAvgInputTokens(Math.max(0, Number(inp)));
      if (out !== null && !Number.isNaN(Number(out))) setAvgOutputTokens(Math.max(0, Number(out)));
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
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      window.prompt('Copy your shareable scenario link:', shareUrl);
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
    if (parsed.requestsPerMonth !== undefined) setRequestsPerMonth(parsed.requestsPerMonth);
    if (parsed.avgInputTokens !== undefined) setAvgInputTokens(parsed.avgInputTokens);
    if (parsed.avgOutputTokens !== undefined) setAvgOutputTokens(parsed.avgOutputTokens);
    if (parsed.cacheHitRate !== undefined) setCacheHitRate(parsed.cacheHitRate);
    if (parsed.isAsyncBatchEligible !== undefined) {
      setIsAsyncBatchEligible(parsed.isAsyncBatchEligible);
    }

    setParseNotes(
      parsed.confidenceNotes.length > 0
        ? parsed.confidenceNotes
        : ['No specific numbers or model names matched—try including volume (e.g., "50k chats/day") or model name.']
    );
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertEmail.trim()) return;
    setLeadSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 font-mono text-sm font-bold text-emerald-400 ring-1 ring-emerald-500/40">
              TT
            </span>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">TokenTrim</span>
              <span className="ml-2 rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                Dec 2026 Verified Rates
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/60 hover:text-emerald-300"
            >
              {copiedLink ? '✓ Link Copied!' : 'Share Scenario'}
            </button>
            <a
              href="#meterline-cta"
              className="rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Set Real-Time Spend Alerts
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero */}
        <section className="mb-8 max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Stop overpaying for LLM tokens without breaking output quality.
          </h1>
          <p className="mt-3 text-base text-slate-400">
            Compare live per-token, prompt caching, and Batch API pricing across OpenAI, Anthropic,
            Google Gemini, Mistral, DeepSeek, and Groq—with benchmark-backed task guardrails.
          </p>

          {/* Quick Scenario Presets */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Try a real workload:
            </span>
            {PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => applyPreset(preset)}
                className="rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1 text-xs font-medium text-slate-300 transition hover:border-emerald-500/50 hover:text-emerald-300"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </section>

        {/* Main 2-Column Calculator Grid */}
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Left Column */}
          <div className="space-y-6 lg:col-span-7">
            <section className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              {/* Plain-English Workload Intake */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="natural-workload"
                    className="text-xs font-semibold uppercase tracking-wider text-emerald-400"
                  >
                    Quick Paste: Describe Your Workload in Plain English
                  </label>
                  <span className="text-[11px] text-slate-500">Auto-fills fields below</span>
                </div>
                <form onSubmit={handleParseWorkload} className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="natural-workload"
                    type="text"
                    value={naturalText}
                    onChange={(e) => setNaturalText(e.target.value)}
                    placeholder='e.g. "50k support chats/day on GPT-6.3 Astra with 1,200 system tokens and 300 output tokens"'
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-slate-700"
                  >
                    Auto-Fill
                  </button>
                </form>

                {parseNotes.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {parseNotes.map((note) => (
                      <span
                        key={note}
                        className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-300 ring-1 ring-emerald-500/20"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <h2 className="text-lg font-semibold text-white">1. Fine-Tune Your LLM Workload</h2>

              {/* Current Model & Task Type */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Current Model
                  </label>
                  <select
                    value={currentModelId}
                    onChange={(e) => setCurrentModelId(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  >
                    {MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.provider} — {m.name} (${m.inputPerMillion}/${m.outputPerMillion} per 1M)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Workload Task Type
                  </label>
                  <select
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value as TaskType)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  >
                    {Object.entries(TASK_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quality Bar Selector */}
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-300">
                  Quality Requirement (Task Guardrail)
                </label>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {(Object.keys(QUALITY_LABELS) as QualityRequirement[]).map((q) => {
                    const active = qualityRequirement === q;
                    return (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setQualityRequirement(q)}
                        className={`rounded-xl border p-3 text-left transition ${active
                          ? 'border-emerald-500 bg-emerald-500/10 text-white'
                          : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-700'
                          }`}
                      >
                        <div className="text-xs font-semibold text-white">
                          {QUALITY_LABELS[q].label}
                        </div>
                        <div className="mt-1 text-[11px] leading-snug text-slate-400">
                          {QUALITY_LABELS[q].desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Volume & Token Counts */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Requests / Month
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={requestsPerMonth}
                    onChange={(e) => setRequestsPerMonth(Math.max(0, Number(e.target.value)))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Avg Input Tokens / Req
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={avgInputTokens}
                    onChange={(e) => setAvgInputTokens(Math.max(0, Number(e.target.value)))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Avg Output Tokens / Req
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={avgOutputTokens}
                    onChange={(e) => setAvgOutputTokens(Math.max(0, Number(e.target.value)))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Caching & Async Batch Controls */}
              <div className="grid gap-4 border-t border-slate-800 pt-5 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-300">
                      Repeated Prompt / Cache Hit Rate
                    </label>
                    <span className="font-mono text-xs font-semibold text-emerald-400">
                      {Math.round(cacheHitRate * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.95}
                    step={0.05}
                    value={cacheHitRate}
                    onChange={(e) => setCacheHitRate(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Share of input tokens in shared system prompts or static RAG docs.
                  </p>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <input
                    id="batch-toggle"
                    type="checkbox"
                    checked={isAsyncBatchEligible}
                    onChange={(e) => setIsAsyncBatchEligible(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-slate-600 accent-emerald-500"
                  />
                  <label htmlFor="batch-toggle" className="cursor-pointer">
                    <div className="text-xs font-semibold text-white">
                      Async / Batch Eligible (24h window)
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Applies 50% Batch API discount on supported providers (OpenAI, Anthropic,
                      Google, Mistral, Groq).
                    </p>
                  </label>
                </div>
              </div>
              <AnnualImpactCard
                requestsPerMonth={requestsPerMonth}
                avgInputTokens={avgInputTokens}
                avgOutputTokens={avgOutputTokens}
                currentMonthlyCost={recommendation.baselineCost.totalMonthlyCost}
                optimizedMonthlyCost={recommendation.optimizedCost.totalMonthlyCost}
              />

            </section>
            <ConfigSnippetCard
              recommendedModelId={recommendation.recommendedModel.id}
              recommendedModelName={recommendation.recommendedModel.name}
              taskType={taskType}
              cacheHitRate={cacheHitRate}
              isAsyncBatchEligible={isAsyncBatchEligible}
            />
          </div>

          {/* Right Results & Meterline Conversion Panel */}
          <section className="space-y-6 lg:col-span-5">
            {/* Savings Card */}
            <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-b from-emerald-950/30 to-slate-900/90 p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Optimized Monthly Spend
                </span>
                {recommendation.savingsPercent > 0 && (
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                    Save {recommendation.savingsPercent.toFixed(0)}%
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-4xl font-extrabold tracking-tight text-white">
                  {formatUSD(recommendation.optimizedCost.totalMonthlyCost)}
                </span>
                <span className="text-sm text-slate-400">/ month</span>
              </div>

              <div className="mt-1 text-xs text-slate-400">
                Current baseline ({recommendation.baselineCost.model.name}):{' '}
                <span className="font-mono text-slate-300 line-through">
                  {formatUSD(recommendation.baselineCost.totalMonthlyCost)}/mo
                </span>{' '}
                — You save{' '}
                <span className="font-semibold text-emerald-400">
                  {formatUSD(recommendation.monthlySavings)}/mo
                </span>
              </div>

              {/* Recommended Model Pill */}
              <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/90 p-4">
                <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Recommended Model
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <div>
                    <div className="text-base font-bold text-white">
                      {recommendation.recommendedModel.name}
                    </div>
                    <div className="text-xs text-slate-400">
                      Provider: {recommendation.recommendedModel.provider} •{' '}
                      {formatUSD(recommendation.optimizedCost.costPerRequest)} / request
                    </div>
                  </div>
                  <span className="rounded-md bg-slate-800 px-2 py-1 font-mono text-[11px] text-emerald-300">
                    {recommendation.recommendedModel.tiersByTask[taskType]}
                  </span>
                </div>

                {/* Actionable Optimization Levers */}
                <div className="mt-4 border-t border-slate-800/80 pt-3">
                  <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                    How to capture these savings:
                  </div>
                  <ul className="space-y-1.5">
                    {recommendation.leversApplied.map((lever) => (
                      <li key={lever} className="flex items-start gap-2 text-xs text-slate-300">
                        <span className="mt-0.5 text-emerald-400">✓</span>
                        <span>{lever}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Cost Breakdown Table */}
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-slate-950/70 p-2.5">
                  <div className="text-[10px] text-slate-500">Uncached Input</div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-slate-200">
                    {formatUSD(recommendation.optimizedCost.monthlyInputCost)}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-950/70 p-2.5">
                  <div className="text-[10px] text-slate-500">Cached Input</div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-emerald-300">
                    {formatUSD(recommendation.optimizedCost.monthlyCachedCost)}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-950/70 p-2.5">
                  <div className="text-[10px] text-slate-500">Output Tokens</div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-slate-200">
                    {formatUSD(recommendation.optimizedCost.monthlyOutputCost)}
                  </div>
                </div>
              </div>
            </div>

            {/* Meterline Lead-Gen Conversion Card */}
            <TopAlternativesCard
              workload={workload}
              recommendedModelId={recommendation.recommendedModel.id}
              recommendedProvider={recommendation.recommendedModel.provider}
              baselineMonthlyCost={recommendation.baselineCost.totalMonthlyCost}
            />

            <div
              id="meterline-cta"
              className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6"
            >
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
                Powered by Meterline
              </div>
              <h3 className="mt-2.5 text-base font-bold text-white">
                Catch runaway token spikes before your invoice hits
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Static calculators estimate your baseline—Meterline tracks real per-feature LLM
                spend in production, verifies your cache hit rate, and alerts you on Slack before an
                agent loop burns your margin.
              </p>

              {leadSubmitted ? (
                <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
                  You&apos;re on the list! We&apos;ll send your custom{' '}
                  <strong>{recommendation.recommendedModel.name}</strong> cost benchmark and
                  Meterline live alert setup to <strong>{alertEmail}</strong>.
                </div>
              ) : (
                <form onSubmit={handleLeadSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <input
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400"
                  >
                    Get Spend Alerts
                  </button>
                </form>
              )}
            </div>
          </section>
        </div>
      </div>
      <ProviderComparisonTable
        workload={workload}
        baselineMonthlyCost={recommendation.baselineCost.totalMonthlyCost}
        recommendedModelId={recommendation.recommendedModel.id}
      />
    </main>
  );
}