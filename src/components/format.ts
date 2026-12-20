export function formatUSD(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (Math.abs(safe) >= 1) {
    return `$${safe.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  if (safe === 0) return '$0.00';
  return `$${safe.toFixed(4)}`;
}

export function formatUnitUSD(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 1) {
    return `$${safe.toFixed(2)}`;
  }
  if (safe === 0) return '$0.0000';
  return `$${safe.toFixed(4)}`;
}

export function formatCompactTokens(tokens: number): string {
  if (tokens >= 1_000_000_000) return `${(tokens / 1_000_000_000).toFixed(2)}B`;
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
  if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(1)}K`;
  return tokens.toLocaleString('en-US');
}
