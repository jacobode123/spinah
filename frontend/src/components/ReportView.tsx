import { useMemo } from 'react';
import type { ScanData, ScanChecks, CheckResult } from '../types/seo';
import { CHECK_CATEGORIES, CHECK_LABELS } from '../types/seo';

interface ReportViewProps {
  data: ScanData;
  onReset: () => void;
}

export default function ReportView({ data, onReset }: ReportViewProps) {
  const { score, rating, url, scannedAt, checks } = data;

  const stats = useMemo(() => {
    const vals = Object.values(checks);
    return {
      pass: vals.filter((c) => c.status === 'pass').length,
      warning: vals.filter((c) => c.status === 'warning').length,
      fail: vals.filter((c) => c.status === 'fail').length,
      total: vals.length,
    };
  }, [checks]);

  const scoreColor =
    score >= 80 ? 'text-accent-500' : score >= 60 ? 'text-warn-500' : 'text-danger-500';
  const ringColor =
    score >= 80 ? '#22c55e' : score >= 60 ? '#f59e0b' : '#ef4444';
  const ratingBg =
    score >= 80
      ? 'bg-accent-500/10 text-accent-700'
      : score >= 60
        ? 'bg-warn-500/10 text-warn-600'
        : 'bg-danger-500/10 text-danger-600';

  // SVG ring calculations
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="mt-10 animate-fade-in">
      {/* Score Card */}
      <div className="bg-white rounded-2xl shadow-lg shadow-surface-900/5 border border-surface-200/60 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-center gap-8">
          {/* Score Ring */}
          <div className="relative flex-shrink-0">
            <svg width="140" height="140" viewBox="0 0 120 120" className="-rotate-90">
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#e8e6e3"
                strokeWidth="8"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={ringColor}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="score-ring-animated"
                style={{ '--target-offset': offset } as React.CSSProperties}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-bold tabular-nums ${scoreColor}`}>
                {score}
              </span>
              <span className="text-xs text-surface-400 mt-0.5">/ 100</span>
            </div>
          </div>

          {/* Score Info */}
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center gap-2 justify-center sm:justify-start mb-2">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${ratingBg}`}>
                {rating}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl text-surface-900 mb-1">
              SEO Report
            </h2>
            <p className="text-surface-500 text-sm font-mono truncate max-w-md">{url}</p>
            <p className="text-surface-400 text-xs mt-1">
              Scanned {new Date(scannedAt).toLocaleString()}
            </p>

            {/* Mini stats */}
            <div className="flex gap-4 mt-4 justify-center sm:justify-start">
              <StatPill label="Pass" count={stats.pass} color="bg-accent-500" />
              <StatPill label="Warning" count={stats.warning} color="bg-warn-500" />
              <StatPill label="Fail" count={stats.fail} color="bg-danger-500" />
            </div>
          </div>

          {/* Reset */}
          <button
            onClick={onReset}
            className="sm:self-start text-surface-400 hover:text-surface-600 transition-colors p-2 rounded-lg hover:bg-surface-100"
            title="New scan"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
          </button>
        </div>
      </div>

      {/* Check Categories */}
      <div className="mt-8 space-y-6">
        {CHECK_CATEGORIES.map((category) => (
          <CategoryCard
            key={category.label}
            category={category}
            checks={checks}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function StatPill({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div className="flex items-center gap-1.5 text-xs text-surface-600">
      <span className={`w-2 h-2 rounded-full ${color}`} />
      <span className="tabular-nums font-medium">{count}</span>
      <span className="text-surface-400">{label}</span>
    </div>
  );
}

function CategoryCard({
  category,
  checks,
}: {
  category: (typeof CHECK_CATEGORIES)[number];
  checks: ScanChecks;
}) {
  const categoryChecks = category.keys.map((key) => ({
    key,
    label: CHECK_LABELS[key],
    result: checks[key],
  }));

  const passCount = categoryChecks.filter((c) => c.result.status === 'pass').length;
  const total = categoryChecks.length;

  return (
    <div className="bg-white rounded-2xl shadow-sm shadow-surface-900/3 border border-surface-200/60 overflow-hidden animate-slide-up">
      {/* Category Header */}
      <div className="px-5 sm:px-6 py-4 flex items-center justify-between border-b border-surface-100">
        <div className="flex items-center gap-2.5">
          <span className="text-lg">{category.icon}</span>
          <h3 className="font-semibold text-surface-800 text-sm">{category.label}</h3>
        </div>
        <span className="text-xs font-mono text-surface-400 tabular-nums">
          {passCount}/{total} passed
        </span>
      </div>

      {/* Check Items */}
      <div className="divide-y divide-surface-100/80">
        {categoryChecks.map((check, i) => (
          <CheckItem
            key={check.key}
            label={check.label}
            result={check.result}
            delay={i * 60}
          />
        ))}
      </div>
    </div>
  );
}

function CheckItem({
  label,
  result,
  delay,
}: {
  label: string;
  result: CheckResult;
  delay: number;
}) {
  const badgeStyles = {
    pass: 'bg-accent-500/10 text-accent-700 ring-accent-500/20',
    warning: 'bg-warn-500/10 text-warn-600 ring-warn-500/20',
    fail: 'bg-danger-500/10 text-danger-600 ring-danger-500/20',
  };

  const badgeIcons = {
    pass: '✓',
    warning: '!',
    fail: '✕',
  };

  return (
    <div
      className="check-item px-5 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Badge + Label */}
      <div className="flex items-center gap-3 sm:w-48 flex-shrink-0">
        <span
          className={`inline-flex items-center justify-center w-5 h-5 rounded-md text-[10px] font-bold ring-1 ${badgeStyles[result.status]}`}
        >
          {badgeIcons[result.status]}
        </span>
        <span className="text-sm font-medium text-surface-700">{label}</span>
      </div>

      {/* Message */}
      <p className="text-sm text-surface-500 flex-1 leading-relaxed">{result.message}</p>

      {/* Value */}
      {result.value && (
        <code className="text-xs font-mono bg-surface-50 text-surface-500 px-2.5 py-1 rounded-lg max-w-xs truncate border border-surface-200/60 flex-shrink-0">
          {result.value}
        </code>
      )}
    </div>
  );
}
