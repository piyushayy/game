import type { GameState } from './types';

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  icon: string;
  check: (s: GameState) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_launch',
    title: 'Hello, World!',
    desc: 'Ship your very first product live.',
    icon: '🚀',
    check: (s) => s.products.some((p) => p.launched),
  },
  {
    id: 'first_hire',
    title: 'Not Solo Anymore',
    desc: 'Hire your first teammate.',
    icon: '🤝',
    check: (s) => s.employees.length >= 1,
  },
  {
    id: 'ramen_profitable',
    title: 'Ramen Profitable',
    desc: 'Generate positive weekly net profit.',
    icon: '🍜',
    check: (s) => s.lastWeekRevenue > 0 && s.lastWeekNet > 0,
  },
  {
    id: 'first_lakh',
    title: 'The First Lakh',
    desc: 'Cross ₹1,00,000 in cash balance.',
    icon: '💵',
    check: (s) => s.cash >= 1_00_000,
  },
  {
    id: 'left_pg',
    title: 'Goodbye, Room 304',
    desc: 'Upgrade beyond the PG Room.',
    icon: '🏢',
    check: (s) => s.officeTier >= 1,
  },
  {
    id: 'thousand_users',
    title: 'First 1,000 True Fans',
    desc: 'Reach 1,000 active users.',
    icon: '🔥',
    check: (s) => s.products.reduce((a, p) => a + p.users, 0) >= 1_000,
  },
  {
    id: 'multi_product',
    title: 'Platform Builder',
    desc: 'Develop or ship 2+ distinct products.',
    icon: '🧩',
    check: (s) => s.products.length >= 2,
  },
  {
    id: 'crore_club',
    title: 'Crorepati Valuation',
    desc: 'Cross ₹1 Crore in company valuation.',
    icon: '📈',
    check: (s) => s.valuation >= 1_00_00_000,
  },
  {
    id: 'copycat_slayer',
    title: 'Outlived the Clone',
    desc: 'See CopyCat Labs exit or get acquired.',
    icon: '🦊',
    check: (s) => Boolean(s.rivals.find((r) => r.id === 'copycat' && (r.imploded || r.acquired))),
  },
  {
    id: 'trusted_brand',
    title: 'Gold-Standard Trust',
    desc: 'Reach 80+ Brand Trust score.',
    icon: '🛡️',
    check: (s) => s.brandTrust >= 80,
  },
  {
    id: 'bootstrap_hero',
    title: 'Equity Defender',
    desc: 'Reach ₹1 Cr valuation with 100% equity.',
    icon: '👑',
    check: (s) => s.valuation >= 1_00_00_000 && s.founderEquity >= 100,
  },
  {
    id: 'unicorn',
    title: 'Certified Unicorn',
    desc: 'Cross ₹100 Crore valuation from ₹10,000!',
    icon: '🦄',
    check: (s) => s.valuation >= 100_00_00_000,
  },
];

export function findNewAchievements(state: GameState): AchievementDef[] {
  const unlocked = state.unlockedAchievementIds || [];
  return ACHIEVEMENTS.filter((a) => !unlocked.includes(a.id) && a.check(state));
}
