export type SectorId = 'saas' | 'd2c' | 'fintech' | 'edtech' | 'ai';

export type EmployeeRole = 'engineer' | 'designer' | 'marketer' | 'sales' | 'ops';

export type ProductFocus = 'features' | 'bugs' | 'ux';

export type GameTab = 'overview' | 'team' | 'products' | 'market' | 'funding' | 'story' | 'missions';

export type EndingType = 'ipo' | 'acquisition' | 'bootstrap' | 'early_exit' | 'bankrupt';

export interface SectorConfig {
  id: SectorId;
  name: string;
  tagline: string;
  icon: string;
  accent: string;
  starterProduct: string;
  starterDesc: string;
  valuationMultiple: number;
  baseArpu: number;
  churnBase: number;
  cloudCostPerUser: number;
  hypeSensitivity: number;
  trustSensitivity: number;
  productIdeas: Array<{
    tier: number;
    name: string;
    desc: string;
    baseDevWork: number;
    baseArpu: number;
    devCost: number;
    unlockVal: number;
  }>;
}

export interface OfficeConfig {
  id: string;
  tier: number;
  name: string;
  location: string;
  rentPerWeek: number;
  maxSeats: number;
  upgradeCost: number;
  moraleBonus: number;
  description: string;
}

export interface EmployeeTrait {
  id: string;
  name: string;
  desc: string;
  effect: 'speed' | 'quality' | 'growth' | 'frugal' | 'morale' | 'sales' | 'energy';
  value: number;
}

export type WorkKind = 'build' | 'qa' | 'outreach' | 'care' | 'recovery';
export interface WorkAssignment { kind: WorkKind; productId?: string; progress: number; assignedWeek: number; lastWorkedWeek?: number; }
export interface WorkLogEntry { id: string; employeeName: string; kind: WorkKind; week: number; summary: string; }

export interface Employee {
  id: string;
  name: string;
  role: EmployeeRole;
  skill: number; // 1 - 100
  salaryPerWeek: number;
  morale: number; // 0 - 100
  energy: number; // 0 - 100
  loyalty: number; // 0 - 100
  trait: EmployeeTrait;
  hiredWeek: number;
  isStoryCharacter?: boolean;
  avatarHue: string;
  assignment?: WorkAssignment;
  lastCheckInWeek?: number;
}

export interface Product {
  id: string;
  tier: number;
  name: string;
  desc: string;
  progress: number; // 0 - 100
  launched: boolean;
  quality: number; // 0 - 100
  ux: number; // 0 - 100
  stability: number; // 0 - 100 (inverse of bugs)
  bugs: number; // 0 - 100
  users: number;
  baseArpu: number;
  priceMultiplier: number; // 0.5 - 2.0
  focus: ProductFocus;
  marketFit: number; // 0 - 100
  weeklyRevenue: number;
  weeklyChurn: number;
  launchWeek?: number;
}

export interface ResearchUpgrade {
  id: string;
  name: string;
  desc: string;
  cost: number;
  minAct: number;
  category: 'tech' | 'growth' | 'ops' | 'trust';
  effectLabel: string;
}

export interface MarketingCampaign {
  id: string;
  name: string;
  desc: string;
  cost: number;
  energyCost: number;
  durationWeeks: number;
  usersPerWeek: number;
  hypeGain: number;
  minAct: number;
}

export interface ActiveCampaign {
  id: string;
  campaignId: string;
  name: string;
  weeksLeft: number;
  totalWeeks: number;
  usersPerWeek: number;
}

export interface FreelanceGig {
  id: string;
  title: string;
  client: string;
  payout: number;
  energyCost: number;
  progressPenalty: number;
  desc: string;
}

export interface RivalCompany {
  id: 'copycat' | 'blitzscale' | 'legacysoft';
  name: string;
  ceo: string;
  archetype: string;
  color: string;
  tagline: string;
  marketShare: number; // 0 - 100
  quality: number; // 0 - 100
  priceAggression: number; // 0.5 - 1.5
  hype: number; // 0 - 100
  cash: number;
  burnRate: number;
  valuation: number;
  active: boolean;
  acquired: boolean;
  imploded: boolean;
  attackCooldown: number;
  lastAction: string;
}

export interface FundingRound {
  id: 'angel' | 'seed' | 'series_a' | 'series_b';
  name: string;
  minValuation: number;
  offers: Array<{
    id: string;
    investorName: string;
    firm: string;
    style: 'Operator' | 'Balanced' | 'Aggressive';
    amount: number;
    equityPct: number;
    boardPressure: number;
    perk: string;
  }>;
}

export interface InvestorEntry {
  id: string;
  name: string;
  firm: string;
  equityPct: number;
  invested: number;
  round: string;
}

export interface HistoryPoint {
  week: number;
  cash: number;
  revenue: number;
  expenses: number;
  valuation: number;
  users: number;
}

export interface FeedItem {
  id: string;
  week: number;
  category: 'story' | 'money' | 'product' | 'rival' | 'team' | 'alert';
  text: string;
}

export interface StoryChoice {
  id: string;
  label: string;
  hint: string;
  effectsPreview: string[];
  requiresFlag?: string;
  costCash?: number;
  effect: (state: GameState) => StoryEffectResult;
}

export interface StoryEffectResult {
  summary: string;
  cashDelta?: number;
  energyDelta?: number;
  trustDelta?: number;
  hypeDelta?: number;
  moraleDelta?: number;
  qualityDelta?: number;
  uxDelta?: number;
  bugsDelta?: number;
  usersDelta?: number;
  progressDelta?: number;
  founderEquityDelta?: number;
  investorEntry?: InvestorEntry;
  addFlag?: string;
  hireMeera?: boolean;
  rivalDelta?: {
    id: RivalCompany['id'];
    shareDelta?: number;
    hypeDelta?: number;
    qualityDelta?: number;
    cashDelta?: number;
    imploded?: boolean;
  };
  triggerEnding?: EndingType;
}

export interface StoryEvent {
  id: string;
  act: 1 | 2 | 3 | 4 | 5;
  title: string;
  speaker: string;
  speakerRole: string;
  speakerEmoji: string;
  speakerAvatar?: string;
  speakerColor: string;
  body: string;
  isUrgent?: boolean;
  condition: (state: GameState) => boolean;
  choices: StoryChoice[];
}

export interface StoryLogEntry {
  eventId: string;
  act: number;
  week: number;
  title: string;
  speaker: string;
  choiceLabel: string;
  summary: string;
}

export interface GameState {
  started: boolean;
  companyName: string;
  founderName: string;
  sectorId: SectorId;

  week: number;
  speed: 0 | 1 | 2 | 4;
  act: 1 | 2 | 3 | 4 | 5;
  highestActCelebrated: number;

  cash: number;
  debt: number;
  totalRevenueEarned: number;
  totalExpensesPaid: number;
  valuation: number;
  peakValuation: number;
  founderEquity: number;
  esopEquity: number;
  boardPressure: number; // 0 - 100

  founderEnergy: number; // 0 - 100
  brandTrust: number; // 0 - 100
  hype: number; // 0 - 100
  officeTier: number; // 0 - 4

  lastWeekRevenue: number;
  lastWeekExpenses: number;
  lastWeekNet: number;
  lastWeekCloudCost: number;
  lastWeekSalaryCost: number;
  lastWeekRentCost: number;
  lastWeekInterestCost: number;
  lastWeekGigIncome: number;

  employees: Employee[];
  candidates: Employee[];
  products: Product[];
  researchedIds: string[];
  activeCampaigns: ActiveCampaign[];
  gigs: FreelanceGig[];
  rivals: RivalCompany[];
  investors: InvestorEntry[];
  roundsRaised: string[];

  playerMarketShare: number;
  storyFlags: string[];
  triggeredEventIds: string[];
  unlockedAchievementIds: string[];
  completedWorkCount: number;
  claimedMissionIds: string[];
  workLog: WorkLogEntry[];
  pendingEvent: StoryEvent | null;
  storyLog: StoryLogEntry[];

  history: HistoryPoint[];
  feed: FeedItem[];

  soundEnabled: boolean;
  activeTab: GameTab;
  toast: { id: string; text: string; tone: 'good' | 'warn' | 'bad' | 'info' } | null;
  ending: { type: EndingType; title: string; subtitle: string; summary: string; score: number } | null;
  endlessMode: boolean;
  lastGigRefreshWeek: number;
  lastCandidateRefreshWeek: number;
  negativeCashWeeks: number;
  rivalActionCooldown: number;
  actBanner: { act: number; title: string; subtitle: string } | null;
}
