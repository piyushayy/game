import React from 'react';
import { formatINR } from '../game/format';
import type { HistoryPoint, InvestorEntry, RivalCompany } from '../game/types';

export const TrendChart: React.FC<{
  data: HistoryPoint[];
  metric: 'valuation' | 'cash' | 'revenue';
  color: string;
  label: string;
}> = ({ data, metric, color, label }) => {
  const safeData = data.length >= 2 ? data : [...data, data[0] || { week: 1, cash: 10000, revenue: 0, expenses: 0, valuation: 25000, users: 0 }];
  const vals = safeData.map((d) => (metric === 'revenue' ? d.revenue : metric === 'cash' ? d.cash : d.valuation));
  const minVal = Math.min(0, ...vals);
  const maxVal = Math.max(minVal + 1, ...vals);
  const width = 460;
  const height = 132;
  const padX = 8;
  const padY = 14;

  const points = vals.map((v, i) => {
    const x = padX + (i / Math.max(1, vals.length - 1)) * (width - padX * 2);
    const y = height - padY - ((v - minVal) / (maxVal - minVal)) * (height - padY * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const areaPoints = [
    `${padX},${height - padY}`,
    ...points,
    `${width - padX},${height - padY}`,
  ].join(' ');

  const latest = vals[vals.length - 1];
  const gradId = `grad_${metric}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</span>
        <span className="text-base font-extrabold tabular-nums" style={{ color }}>
          {formatINR(latest)}
        </span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-32 block">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="#E2E8F0" strokeWidth="1" />
        <polygon points={areaPoints} fill={`url(#${gradId})`} />
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2.6"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={points.join(' ')}
        />
      </svg>
      <div className="flex justify-between text-[10px] text-slate-400 tabular-nums mt-1">
        <span>W{safeData[0].week}</span>
        <span>Peak: {formatINR(maxVal)}</span>
        <span>W{safeData[safeData.length - 1].week}</span>
      </div>
    </div>
  );
};

export const MarketShareBar: React.FC<{
  playerName: string;
  playerShare: number;
  rivals: RivalCompany[];
}> = ({ playerName, playerShare, rivals }) => {
  const activeRivals = rivals.filter((r) => r.active && !r.acquired && !r.imploded);
  const sum = playerShare + activeRivals.reduce((s, r) => s + r.marketShare, 0);
  const untapped = Math.max(0, Number((100 - sum).toFixed(1)));
  const norm = sum > 100 ? 100 / sum : 1;

  const segments = [
    { name: playerName, pct: playerShare, width: playerShare * norm, color: '#059669' },
    ...activeRivals.map((r) => ({ name: r.name, pct: r.marketShare, width: r.marketShare * norm, color: r.color })),
    ...(untapped > 0 ? [{ name: 'Untapped', pct: untapped, width: untapped, color: '#CBD5E1' }] : []),
  ];

  return (
    <div>
      <div className="h-4 w-full rounded-full overflow-hidden flex bg-slate-200">
        {segments.map((seg) => (
          <div
            key={seg.name}
            style={{ width: `${seg.width}%`, backgroundColor: seg.color }}
            title={`${seg.name}: ${seg.pct.toFixed(1)}%`}
            className="h-full transition-all duration-300"
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2.5 text-xs">
        {segments.map((seg) => (
          <span key={seg.name} className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
            <span>{seg.name}</span>
            <span className="text-slate-500 tabular-nums">{seg.pct.toFixed(1)}%</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export const CapTableDonut: React.FC<{
  founderEquity: number;
  investors: InvestorEntry[];
}> = ({ founderEquity, investors }) => {
  const palette = ['#4F46E5', '#D97706', '#0284C7', '#DB2777', '#7C3AED'];
  const slices = [
    { label: 'Founder (You)', pct: founderEquity, color: '#059669' },
    ...investors.map((inv, idx) => ({
      label: `${inv.name} (${inv.round})`,
      pct: inv.equityPct,
      color: palette[idx % palette.length],
    })),
  ];

  const r = 46;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative w-32 h-32 shrink-0">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#E2E8F0" strokeWidth="18" />
          {slices.map((s) => {
            const dash = (s.pct / 100) * c;
            const curOffset = offset;
            offset += dash;
            return (
              <circle
                key={s.label}
                cx="60"
                cy="60"
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth="18"
                strokeDasharray={`${dash} ${c}`}
                strokeDashoffset={-curOffset}
                className="transition-all duration-300"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-extrabold text-slate-900 tabular-nums">{founderEquity.toFixed(0)}%</span>
          <span className="text-[10px] font-semibold text-slate-500">FOUNDER</span>
        </div>
      </div>

      <div className="space-y-1.5 flex-1 w-full">
        {slices.map((s) => (
          <div key={s.label} className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-2 text-slate-700 font-medium truncate">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
            <span className="font-bold text-slate-900 tabular-nums">{s.pct.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};
