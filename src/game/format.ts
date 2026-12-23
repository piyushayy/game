/**
 * Indian numbering currency formatter:
 * e.g. ₹10,000 | ₹1.25L | ₹12.40Cr
 */
export function formatINR(amount: number, compact = true): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '-' : '';

  if (compact) {
    if (abs >= 1e7) {
      const cr = abs / 1e7;
      return `${sign}₹${cr >= 100 ? cr.toFixed(0) : cr >= 10 ? cr.toFixed(1) : cr.toFixed(2)}Cr`;
    }
    if (abs >= 1e5) {
      const l = abs / 1e5;
      return `${sign}₹${l >= 10 ? l.toFixed(1) : l.toFixed(2)}L`;
    }
  }

  return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`;
}

export function formatINRFull(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < 0 ? '-' : '';
  return `${sign}₹${Math.round(Math.abs(safe)).toLocaleString('en-IN')}`;
}

export function formatNumber(n: number): string {
  const safe = Number.isFinite(n) ? n : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '-' : '';
  if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e4) return `${sign}${(abs / 1e3).toFixed(1)}K`;
  return `${sign}${Math.round(abs).toLocaleString('en-IN')}`;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function formatRunway(cash: number, netWeekly: number): string {
  if (netWeekly >= 0) return 'Profitable';
  const weeks = Math.max(0, Math.floor(cash / Math.abs(netWeekly)));
  if (weeks > 200) return '200+ wks';
  return `${weeks} wks`;
}

export function weekToCalendarLabel(week: number): string {
  const year = 1 + Math.floor((week - 1) / 52);
  const w = ((week - 1) % 52) + 1;
  return `Y${year} · W${w}`;
}
