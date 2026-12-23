import {
  ACT_META,
  AVATAR_HUES,
  createInitialRivals,
  EMPLOYEE_TRAITS,
  FUNDING_ROUNDS,
  GIG_TEMPLATES,
  INDIAN_NAMES,
  MARKETING_CAMPAIGNS,
  OFFICES,
  RESEARCH_UPGRADES,
  SECTORS,
  UNICORN_TARGET,
} from './data';
import { clamp, formatINR } from './format';
import { advanceAssignments, assignEmployeeWork, routineFactor } from './activity';
import { findNewAchievements } from './achievements';
import { pickNextStoryEvent, STORY_EVENTS } from './story';
import type {
  Employee,
  EmployeeRole,
  EndingType,
  FeedItem,
  FreelanceGig,
  GameState,
  Product,
  ProductFocus,
  RivalCompany,
  SectorId,
  StoryChoice,
} from './types';

let idCounter = 1;
function uid(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter}`;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getSector(sectorId: SectorId) {
  return SECTORS.find((s) => s.id === sectorId) || SECTORS[0];
}

export function getOffice(tier: number) {
  return OFFICES[clamp(tier, 0, OFFICES.length - 1)];
}

export function generateCandidate(act: number, usedNames: string[]): Employee {
  const roles: EmployeeRole[] = ['engineer', 'designer', 'marketer', 'sales', 'ops'];
  const role = pick(roles);
  const availableNames = INDIAN_NAMES.filter((n) => !usedNames.includes(n));
  const name = availableNames.length > 0 ? pick(availableNames) : pick(INDIAN_NAMES);
  const baseSkill = 38 + (act - 1) * 10 + Math.floor(Math.random() * 26);
  const skill = clamp(baseSkill, 30, 96);
  const salaryScale = 1 + (act - 1) * 0.55;
  const rawSalary = (1_400 + skill * 26) * salaryScale;
  const salaryPerWeek = Math.round(rawSalary / 100) * 100;
  const trait = pick(EMPLOYEE_TRAITS);
  return {
    id: uid('emp'),
    name,
    role,
    skill,
    salaryPerWeek,
    morale: 72 + Math.floor(Math.random() * 18),
    energy: 82 + Math.floor(Math.random() * 15),
    loyalty: 65 + Math.floor(Math.random() * 20),
    trait,
    hiredWeek: 0,
    avatarHue: pick(AVATAR_HUES),
  };
}

export function generateGigs(act: number): FreelanceGig[] {
  const pool = [...GIG_TEMPLATES].sort(() => Math.random() - 0.5).slice(0, 3);
  const mult = 1 + (act - 1) * 0.75;
  return pool.map((tpl) => ({
    ...tpl,
    id: uid('gig'),
    payout: Math.round((tpl.payout * mult) / 100) * 100,
  }));
}

export function refreshCandidates(state: GameState): Employee[] {
  const used = state.employees.map((e) => e.name);
  const list: Employee[] = [];
  for (let i = 0; i < 4; i++) {
    const c = generateCandidate(state.act, [...used, ...list.map((x) => x.name)]);
    list.push(c);
  }
  return list;
}

export function createNewGame(companyName: string, founderName: string, sectorId: SectorId): GameState {
  const sector = getSector(sectorId);
  const starter: Product = {
    id: uid('prod'),
    tier: 1,
    name: sector.starterProduct,
    desc: sector.starterDesc,
    progress: 24,
    launched: false,
    quality: 38,
    ux: 36,
    stability: 82,
    bugs: 18,
    users: 0,
    baseArpu: sector.baseArpu,
    priceMultiplier: 1.0,
    focus: 'features',
    marketFit: 55,
    weeklyRevenue: 0,
    weeklyChurn: sector.churnBase,
  };

  const state: GameState = {
    started: true,
    companyName: companyName.trim() || 'ChaiStack',
    founderName: founderName.trim() || 'Founder',
    sectorId,

    week: 1,
    speed: 0,
    act: 1,
    highestActCelebrated: 1,

    cash: 10_000,
    debt: 0,
    totalRevenueEarned: 0,
    totalExpensesPaid: 0,
    valuation: 25_000,
    peakValuation: 25_000,
    founderEquity: 100,
    esopEquity: 0,
    boardPressure: 0,

    founderEnergy: 100,
    brandTrust: 52,
    hype: 22,
    officeTier: 0,

    lastWeekRevenue: 0,
    lastWeekExpenses: 0,
    lastWeekNet: 0,
    lastWeekCloudCost: 0,
    lastWeekSalaryCost: 0,
    lastWeekRentCost: 0,
    lastWeekInterestCost: 0,
    lastWeekGigIncome: 0,

    employees: [],
    candidates: [],
    products: [starter],
    researchedIds: [],
    activeCampaigns: [],
    gigs: generateGigs(1),
    rivals: createInitialRivals(),
    investors: [],
    roundsRaised: [],

    playerMarketShare: 0.4,
    storyFlags: [],
    triggeredEventIds: [],
    unlockedAchievementIds: [],
    completedWorkCount: 0,
    claimedMissionIds: [],
    workLog: [],
    pendingEvent: null,
    storyLog: [],

    history: [{ week: 1, cash: 10_000, revenue: 0, expenses: 0, valuation: 25_000, users: 0 }],
    feed: [
      {
        id: uid('feed'),
        week: 1,
        category: 'story',
        text: `Welcome to Room 304, Koramangala! ${companyName.trim() || 'ChaiStack'} begins with ₹10,000 and a dream.`,
      },
    ],

    soundEnabled: true,
    activeTab: 'overview',
    toast: null,
    ending: null,
    endlessMode: false,
    lastGigRefreshWeek: 1,
    lastCandidateRefreshWeek: 1,
    negativeCashWeeks: 0,
    rivalActionCooldown: 0,
    actBanner: null,
  };

  state.candidates = refreshCandidates(state);
  const opening = pickNextStoryEvent(state);
  if (opening) {
    state.pendingEvent = opening;
    state.triggeredEventIds = [opening.id];
  }
  return state;
}

export function hydrateSavedState(raw: Partial<GameState> & { pendingEventId?: string | null }): GameState {
  const base = createNewGame(raw.companyName || 'ChaiStack', raw.founderName || 'Founder', raw.sectorId || 'saas');
  const merged: GameState = {
    ...base,
    ...raw,
    pendingEvent: raw.pendingEventId ? STORY_EVENTS.find((e) => e.id === raw.pendingEventId) || null : null,
    toast: null,
    actBanner: null,
    speed: 0,
  };
  return merged;
}

function addFeed(state: GameState, category: FeedItem['category'], text: string): FeedItem[] {
  const item: FeedItem = { id: uid('feed'), week: state.week, category, text };
  return [item, ...state.feed].slice(0, 35);
}

function buildEnding(state: GameState, type: EndingType): NonNullable<GameState['ending']> {
  const integrityFlags = ['ethical_data', 'transparent_leader', 'helped_meera', 'bootstrapped', 'customer_first', 'compliance_leader', 'people_first'].filter((f) =>
    state.storyFlags.includes(f)
  ).length;
  const darkPenalty = state.storyFlags.includes('dark_growth') ? -120 : 0;
  const equityBonus = Math.round(state.founderEquity * 8);
  const score = Math.max(
    120,
    Math.round(
      state.peakValuation / 5_00_000 +
        state.brandTrust * 6 +
        integrityFlags * 110 +
        equityBonus +
        state.playerMarketShare * 18 +
        darkPenalty
    )
  );

  switch (type) {
    case 'ipo':
      return {
        type,
        title: 'Bell-Ringing IPO Legend',
        subtitle: `${state.companyName} lists on the NSE/BSE at ${formatINR(state.valuation)}!`,
        summary: `From a flickering tubelight in Koramangala with ₹10,000 to ringing the exchange bell with ${state.founderEquity.toFixed(1)}% founder equity and ${state.brandTrust}/100 brand trust. Your investors smile, your first hires cheer, and Aarav finally upgrades from cutting chai to espresso.`,
        score,
      };
    case 'acquisition':
      return {
        type,
        title: 'Historic Mega Acquisition',
        subtitle: `Global giant acquires ${state.companyName} for ${formatINR(state.valuation * 1.25)}!`,
        summary: `Your product quality and market share forced the biggest players on earth to write a historic check. You turned ₹10,000 into generational wealth and cemented your name in Indian startup lore.`,
        score,
      };
    case 'bootstrap':
      return {
        type,
        title: 'Bootstrap Dividend King',
        subtitle: `Independent forever with ${state.founderEquity.toFixed(1)}% founder equity!`,
        summary: `No quarterly analyst panic. No vanity blitzes. You built a fiercely profitable cash-generating machine on your own terms, turning ₹10,000 into a timeless company.`,
        score: score + 180,
      };
    case 'early_exit':
      return {
        type,
        title: 'Smart Early Exit',
        subtitle: `Cashed out at ${formatINR(state.valuation)} with calm conviction!`,
        summary: `You outsmarted copycats, built something people loved, and took life-changing freedom off the table before burnout could catch you. Legend says you’re mentoring three new ₹10K founders in Indiranagar.`,
        score,
      };
    case 'bankrupt':
      return {
        type,
        title: 'Runway Exhausted',
        subtitle: `${state.companyName} ran out of cash in Week ${state.week}.`,
        summary: `Every great founder wears a scar or two. Cash dipped past emergency limits after burning too fast—but the instincts you sharpened building to ${formatINR(state.peakValuation)} carry directly into your next run.`,
        score: Math.max(50, Math.round(state.peakValuation / 1_00_000)),
      };
  }
}

export function advanceWeek(prev: GameState): GameState {
  if (!prev.started || prev.pendingEvent || prev.ending) return prev;

  let state: GameState = {
    ...prev,
    week: prev.week + 1,
    employees: prev.employees.map((e) => ({ ...e })),
    products: prev.products.map((p) => ({ ...p })),
    activeCampaigns: prev.activeCampaigns.map((c) => ({ ...c })),
    rivals: prev.rivals.map((r) => ({ ...r })),
    storyFlags: [...prev.storyFlags],
    triggeredEventIds: [...prev.triggeredEventIds],
    unlockedAchievementIds: [...(prev.unlockedAchievementIds || [])],
    feed: [...prev.feed],
  };

  const sector = getSector(state.sectorId);
  const office = getOffice(state.officeTier);
  const hasResearch = (id: string) => state.researchedIds.includes(id);

  // Team aggregate stats
  let engPower = 18; // founder baseline
  let desPower = 12;
  let mktPower = 8;
  let salesPower = 6;
  let opsPower = 0;
  let frugalBonus = 0;
  let traitMoraleLift = 0;
  let traitGrowthBonus = 0;
  let traitQualityBonus = 0;
  let traitSalesBonus = 0;

  for (const emp of state.employees) {
    const moodFactor = 0.55 + (emp.morale / 100) * 0.45;
    const energyFactor = 0.5 + (emp.energy / 100) * 0.5;
    const speedTrait = emp.trait.effect === 'speed' ? 1 + emp.trait.value : 1;
    const routine = routineFactor(emp);
    const eff = emp.skill * moodFactor * energyFactor * speedTrait * routine;

    if (emp.role === 'engineer') engPower += eff * 0.55;
    if (emp.role === 'designer') desPower += eff * 0.52;
    if (emp.role === 'marketer') mktPower += eff * 0.55;
    if (emp.role === 'sales') salesPower += eff * 0.52;
    if (emp.role === 'ops') opsPower += eff * 0.45;

    if (emp.trait.effect === 'frugal') frugalBonus += emp.trait.value * routine;
    if (emp.trait.effect === 'morale') traitMoraleLift += emp.trait.value * routine;
    if (emp.trait.effect === 'growth') traitGrowthBonus += emp.trait.value * routine;
    if (emp.trait.effect === 'quality') traitQualityBonus += emp.trait.value * routine;
    if (emp.trait.effect === 'sales') traitSalesBonus += emp.trait.value * routine;

    // Drain energy mildly; recover morale with office tier & ops
    const energyDrain = emp.trait.effect === 'energy' ? 2.4 : 3.2;
    emp.energy = clamp(emp.energy - (emp.assignment?.kind === 'recovery' ? 0 : energyDrain) + opsPower * 0.03 + office.tier * 0.35, emp.assignment ? 0 : 18, 100);
    const targetMorale = 58 + office.moraleBonus + (hasResearch('esop_pool') ? 10 : 0) + opsPower * 0.14;
    emp.morale = clamp(emp.morale + (targetMorale - emp.morale) * 0.08 + traitMoraleLift * 0.25, 12, 100);
    emp.loyalty = clamp(emp.loyalty + (emp.morale > 68 ? 0.6 : emp.morale < 42 ? -1.4 : 0), hasResearch('esop_pool') ? 45 : 10, 100);
  }

  state = advanceAssignments(state);

  // Founder gentle energy recovery
  state.founderEnergy = clamp(state.founderEnergy + 9, 0, 100);
  state.rivalActionCooldown = Math.max(0, state.rivalActionCooldown - 1);

  // Active campaigns
  let campaignUsers = 0;
  const remainingCampaigns = [];
  for (const camp of state.activeCampaigns) {
    const roiBoost = hasResearch('analytics') ? 1.25 : 1.0;
    campaignUsers += camp.usersPerWeek * roiBoost;
    if (camp.weeksLeft - 1 > 0) {
      remainingCampaigns.push({ ...camp, weeksLeft: camp.weeksLeft - 1 });
    }
  }
  state.activeCampaigns = remainingCampaigns;

  // Products tick
  let totalUsers = 0;
  let totalRevenue = 0;
  const activeRivalShare = state.rivals
    .filter((r) => r.active && !r.acquired && !r.imploded)
    .reduce((acc, r) => acc + r.marketShare, 0);
  const averageRivalQuality = (() => {
    const actRivals = state.rivals.filter((r) => r.active && !r.acquired && !r.imploded);
    if (actRivals.length === 0) return 50;
    return actRivals.reduce((a, r) => a + r.quality, 0) / actRivals.length;
  })();

  for (const prod of state.products) {
    if (!prod.launched) {
      const progressGain = Math.max(5, engPower * 0.42 + desPower * 0.14);
      prod.progress = clamp(prod.progress + progressGain, 0, 100);
      prod.quality = clamp(prod.quality + (engPower * 0.045 + desPower * 0.04) * (1 + traitQualityBonus), 10, 100);
      prod.ux = clamp(prod.ux + desPower * 0.075 * (1 + traitQualityBonus), 10, 100);
      if (prod.progress >= 100) {
        prod.launched = true;
        prod.launchWeek = state.week;
        prod.users = Math.max(prod.users, 18 + Math.round(state.hype * 0.8 + mktPower * 1.4));
        state.hype = clamp(state.hype + 10, 0, 100);
        state.brandTrust = clamp(state.brandTrust + 4, 0, 100);
        state.feed = addFeed(state, 'product', `Launched ${prod.name}! Early adopters are jumping in.`);
        state.toast = { id: uid('toast'), text: `${prod.name} is LIVE!`, tone: 'good' };
      }
    } else {
      // Focus effects
      const bugMult = hasResearch('cicd') ? 0.65 : 1.0;
      if (prod.focus === 'features') {
        prod.quality = clamp(prod.quality + (engPower * 0.055) * (1 + traitQualityBonus), 10, 100);
        prod.bugs = clamp(prod.bugs + 2.2 * bugMult, 0, 100);
      } else if (prod.focus === 'bugs') {
        prod.bugs = clamp(prod.bugs - (4.5 + engPower * 0.11), 0, 100);
        prod.quality = clamp(prod.quality + 0.6, 10, 100);
      } else if (prod.focus === 'ux') {
        prod.ux = clamp(prod.ux + (desPower * 0.12 + 1.8) * (1 + traitQualityBonus), 10, 100);
        prod.bugs = clamp(prod.bugs - 1.2, 0, 100);
      }
      prod.stability = clamp(100 - prod.bugs, 0, 100);

      // Market fit & churn
      const pricePenalty = prod.priceMultiplier > 1 ? (prod.priceMultiplier - 1) * 28 : (prod.priceMultiplier - 1) * 14;
      const qualityDiff = (prod.quality + prod.ux) / 2 - averageRivalQuality;
      prod.marketFit = clamp(50 + qualityDiff * 0.7 - prod.bugs * 0.35 - pricePenalty * 0.55 + state.brandTrust * 0.2, 15, 100);

      let churn = sector.churnBase;
      churn += (prod.priceMultiplier - 1) * 0.05;
      churn += (prod.bugs / 100) * 0.065 * sector.trustSensitivity;
      churn -= (prod.ux / 100) * 0.025;
      churn -= hasResearch('ai_support') ? 0.014 : 0;
      churn -= opsPower * 0.0005;
      prod.weeklyChurn = clamp(churn, 0.01, 0.22);

      // Organic & campaign growth
      const referralBoost = hasResearch('referral') ? 1.4 : 1.0;
      const priceDemand = clamp(1.35 - prod.priceMultiplier * 0.48, 0.35, 1.45);
      const tierWeight = prod.tier === 1 ? 1 : prod.tier === 2 ? 0.72 : prod.tier === 3 ? 0.48 : 0.3;
      const organic =
        (3.5 + mktPower * 0.65 + (state.hype * 0.35 * sector.hypeSensitivity) + (prod.marketFit * 0.22)) *
        referralBoost *
        priceDemand *
        (1 + traitGrowthBonus) *
        (1 + (state.act - 1) * 0.55) *
        tierWeight;
      const wordOfMouth = prod.users * Math.max(0, (prod.marketFit - 42) / 900) * referralBoost;
      const shareAllocatedCampaign = campaignUsers / Math.max(1, state.products.filter((p) => p.launched).length);

      const lostUsers = prod.users * prod.weeklyChurn;
      prod.users = Math.max(0, Math.round(prod.users - lostUsers + organic + wordOfMouth + shareAllocatedCampaign));

      // Revenue
      const salesBoost = 1 + salesPower * 0.003 + traitSalesBonus + (hasResearch('soc2') ? 0.22 : 0);
      const weeklyArpu = (prod.baseArpu / 4) * prod.priceMultiplier * salesBoost;
      prod.weeklyRevenue = Math.round(prod.users * weeklyArpu);

      totalUsers += prod.users;
      totalRevenue += prod.weeklyRevenue;
    }
  }

  // Expenses
  const rentCost = office.rentPerWeek;
  const salaryCost = state.employees.reduce((sum, e) => sum + e.salaryPerWeek, 0);
  const cloudReduction = (hasResearch('autoscale') ? 0.28 : 0) + Math.min(0.24, frugalBonus);
  const cloudCost = Math.round(totalUsers * sector.cloudCostPerUser * 0.22 * (1 - cloudReduction));
  const interestCost = Math.round(state.debt * 0.028); // ~2.8% weekly emergency credit interest
  const totalExpenses = rentCost + salaryCost + cloudCost + interestCost;

  const netCash = totalRevenue - totalExpenses;
  state.cash = Math.round(state.cash + netCash);
  state.totalRevenueEarned += totalRevenue;
  state.totalExpensesPaid += totalExpenses;
  state.lastWeekRevenue = totalRevenue;
  state.lastWeekExpenses = totalExpenses;
  state.lastWeekNet = netCash;
  state.lastWeekCloudCost = cloudCost;
  state.lastWeekSalaryCost = salaryCost;
  state.lastWeekRentCost = rentCost;
  state.lastWeekInterestCost = interestCost;
  state.lastWeekGigIncome = 0;

  // Gentle hype decay
  state.hype = clamp(state.hype - 0.8 + mktPower * 0.04, 5, 100);
  if (state.debt > 0) state.boardPressure = clamp(state.boardPressure + 0.4, 0, 100);

  // Market share calculation
  const playerShareRaw = Math.min(72, Math.log10(totalUsers + 10) * 6.2 + (totalUsers / 650) * 0.75 + (state.hype * 0.04));
  state.playerMarketShare = Number(clamp(Math.max(0.4, Math.min(100 - activeRivalShare + 6, playerShareRaw)), 0.4, 78).toFixed(1));

  // Valuation — driven primarily by traction, revenue, quality & trust (not raw cash alone)
  const annualizedRev = totalRevenue * 52;
  const avgProdQual = state.products.reduce((s, p) => s + p.quality, 0) / Math.max(1, state.products.length);
  const trustQualityMod = 0.72 + ((state.brandTrust + avgProdQual) / 200) * 0.78;
  const brandMoatBonus = hasResearch('brand_moat') ? 1.25 : 1.0;
  const hypeBonus = state.hype * 1_100 * Math.pow(state.act, 1.25);
  const userEquityVal = totalUsers * (sector.baseArpu * 3.1);
  const cashFloor = Math.min(state.cash, 60_000 + state.act * 1_20_000);
  const computedVal = Math.max(
    cashFloor + 15_000,
    annualizedRev * sector.valuationMultiple * trustQualityMod * brandMoatBonus + hypeBonus + userEquityVal
  );
  state.valuation = Math.round(Math.max(state.valuation * 0.94, computedVal)); // smooth valuation inertia
  state.peakValuation = Math.max(state.peakValuation, state.valuation);

  // Rival AI updates
  for (const rival of state.rivals) {
    if (rival.acquired || rival.imploded) continue;
    if (rival.id === 'blitzscale' && !rival.active && state.act >= 2) {
      rival.active = true;
      state.feed = addFeed(state, 'rival', `BlitzScale Tech raised huge VC funding and entered your market!`);
    }
    if (!rival.active) continue;

    rival.cash -= rival.burnRate;
    rival.quality = clamp(rival.quality + (Math.random() * 0.7 - 0.15), 25, 92);
    rival.hype = clamp(rival.hype + (Math.random() * 1.4 - 0.7), 15, 96);
    if (rival.id === 'copycat' && Math.random() < 0.08 && rival.attackCooldown <= 0) {
      rival.lastAction = 'Copied one of your marketing taglines on LinkedIn.';
      rival.attackCooldown = 6;
      state.feed = addFeed(state, 'rival', `CopyCat Labs tweeted a lookalike feature demo.`);
    } else if (rival.id === 'blitzscale' && Math.random() < 0.09 && rival.attackCooldown <= 0) {
      rival.lastAction = 'Running heavy discount billboards in Bengaluru.';
      rival.attackCooldown = 7;
      state.feed = addFeed(state, 'rival', `BlitzScale slashed prices to grab users.`);
    }
    rival.attackCooldown = Math.max(0, rival.attackCooldown - 1);
    rival.marketShare = Number(
      clamp(
        rival.marketShare + (rival.quality - avgProdQual) * 0.008 + (rival.priceAggression - 0.95) * 0.04 - state.playerMarketShare * 0.004,
        1.5,
        42
      ).toFixed(1)
    );
    rival.valuation = Math.round(rival.marketShare * 48_00_000 + rival.hype * 12_00_000);
  }

  // Refresh gigs / candidates periodically
  if (state.week - state.lastGigRefreshWeek >= 5) {
    state.gigs = generateGigs(state.act);
    state.lastGigRefreshWeek = state.week;
  }
  if (state.week - state.lastCandidateRefreshWeek >= 8) {
    state.candidates = refreshCandidates(state);
    state.lastCandidateRefreshWeek = state.week;
  }

  // Act advancement check (requires both valuation AND minimum story week pacing)
  let newAct = state.act;
  if (state.valuation >= 25_00_00_000 && state.week >= 34) newAct = 5;
  else if (state.valuation >= 2_50_00_000 && state.week >= 24) newAct = 4;
  else if (state.valuation >= 18_00_000 && state.week >= 14) newAct = 3;
  else if ((state.valuation >= 1_00_000 && state.week >= 6) || state.products.some((p) => p.launched && p.users >= 80 && state.week >= 5)) newAct = 2;

  if (newAct > state.act) {
    state.act = newAct as 1 | 2 | 3 | 4 | 5;
    if (newAct > state.highestActCelebrated) {
      state.highestActCelebrated = newAct;
      const meta = ACT_META[state.act];
      state.actBanner = { act: state.act, title: meta.title, subtitle: meta.subtitle };
      state.feed = addFeed(state, 'story', `Entered ${meta.title}!`);
      state.candidates = refreshCandidates(state);
      state.gigs = generateGigs(state.act);
    }
  }

  // Check Achievements
  const freshAch = findNewAchievements(state);
  if (freshAch.length > 0) {
    state.unlockedAchievementIds = [...state.unlockedAchievementIds, ...freshAch.map((a) => a.id)];
    const first = freshAch[0];
    state.feed = addFeed(state, 'story', `Achievement Unlocked: ${first.icon} ${first.title}!`);
    state.toast = { id: uid('toast'), text: `${first.icon} Achievement: ${first.title}!`, tone: 'good' };
  }

  // History snapshot
  state.history = [
    ...state.history,
    {
      week: state.week,
      cash: state.cash,
      revenue: totalRevenue,
      expenses: totalExpenses,
      valuation: state.valuation,
      users: totalUsers,
    },
  ].slice(-48);

  // Bankruptcy check (forgiving buffer so new players aren't shocked)
  if (state.cash < -25_000) {
    state.negativeCashWeeks += 1;
    if (state.negativeCashWeeks >= 3) {
      state.ending = buildEnding(state, 'bankrupt');
      state.speed = 0;
      return state;
    } else {
      state.toast = {
        id: uid('toast'),
        text: `Warning: Cash critical! (${3 - state.negativeCashWeeks} wks to insolvency)`,
        tone: 'bad',
      };
    }
  } else {
    state.negativeCashWeeks = 0;
  }

  // Story event trigger (auto-pauses cleanly!)
  const nextEv = pickNextStoryEvent(state);
  if (nextEv) {
    state.pendingEvent = nextEv;
    state.triggeredEventIds = [...state.triggeredEventIds, nextEv.id];
    state.speed = 0;
  }

  return state;
}

export function applyStoryChoice(state: GameState, choice: StoryChoice): GameState {
  if (!state.pendingEvent) return state;
  if (choice.costCash && state.cash < choice.costCash) {
    return {
      ...state,
      toast: { id: uid('toast'), text: `Need ${formatINR(choice.costCash)} cash for that choice.`, tone: 'warn' },
    };
  }

  const ev = state.pendingEvent;
  const res = choice.effect(state);
  let next: GameState = {
    ...state,
    pendingEvent: null,
    employees: state.employees.map((e) => ({ ...e })),
    products: state.products.map((p) => ({ ...p })),
    rivals: state.rivals.map((r) => ({ ...r })),
    storyFlags: res.addFlag && !state.storyFlags.includes(res.addFlag) ? [...state.storyFlags, res.addFlag] : [...state.storyFlags],
    investors: res.investorEntry ? [...state.investors, res.investorEntry] : [...state.investors],
    storyLog: [
      {
        eventId: ev.id,
        act: ev.act,
        week: state.week,
        title: ev.title,
        speaker: ev.speaker,
        choiceLabel: choice.label,
        summary: res.summary,
      },
      ...state.storyLog,
    ],
  };

  if (res.cashDelta) next.cash += res.cashDelta;
  if (res.energyDelta) next.founderEnergy = clamp(next.founderEnergy + res.energyDelta, 0, 100);
  if (res.trustDelta) next.brandTrust = clamp(next.brandTrust + res.trustDelta, 0, 100);
  if (res.hypeDelta) next.hype = clamp(next.hype + res.hypeDelta, 0, 100);
  if (res.founderEquityDelta) next.founderEquity = clamp(Number((next.founderEquity + res.founderEquityDelta).toFixed(1)), 5, 100);

  if (res.moraleDelta) {
    next.employees = next.employees.map((e) => ({ ...e, morale: clamp(e.morale + res.moraleDelta!, 10, 100) }));
  }

  if (res.qualityDelta || res.uxDelta || res.bugsDelta || res.progressDelta || res.usersDelta) {
    const primary = next.products[0];
    if (primary) {
      if (res.qualityDelta) primary.quality = clamp(primary.quality + res.qualityDelta, 10, 100);
      if (res.uxDelta) primary.ux = clamp(primary.ux + res.uxDelta, 10, 100);
      if (res.bugsDelta) {
        primary.bugs = clamp(primary.bugs + res.bugsDelta, 0, 100);
        primary.stability = 100 - primary.bugs;
      }
      if (res.progressDelta && !primary.launched) {
        primary.progress = clamp(primary.progress + res.progressDelta, 0, 100);
        if (primary.progress >= 100) {
          primary.launched = true;
          primary.launchWeek = next.week;
          primary.users = Math.max(primary.users, 20);
        }
      }
      if (res.usersDelta) {
        if (!primary.launched) primary.users += Math.max(0, Math.round(res.usersDelta / 2));
        else primary.users = Math.max(0, primary.users + res.usersDelta);
      }
    }
  }

  if (res.hireMeera) {
    const meera: Employee = {
      id: 'story_meera',
      name: 'Meera Krishnan',
      role: 'designer',
      skill: 74,
      salaryPerWeek: 1_400,
      morale: 92,
      energy: 90,
      loyalty: 95,
      trait: { id: 'pixel', name: 'Craft Obsessed', desc: '+18% quality & UX polish', effect: 'quality', value: 0.18 },
      hiredWeek: next.week,
      isStoryCharacter: true,
      avatarHue: '#DB2777',
    };
    if (next.employees.length < getOffice(next.officeTier).maxSeats) {
      next.employees = [...next.employees, meera];
    } else {
      // Allow Meera to squeeze in on the story moment
      next.employees = [...next.employees, meera];
    }
  }

  if (res.rivalDelta) {
    next.rivals = next.rivals.map((r) => {
      if (r.id !== res.rivalDelta!.id) return r;
      return {
        ...r,
        marketShare: Number(clamp(r.marketShare + (res.rivalDelta!.shareDelta || 0), 0, 45).toFixed(1)),
        hype: clamp(r.hype + (res.rivalDelta!.hypeDelta || 0), 0, 100),
        quality: clamp(r.quality + (res.rivalDelta!.qualityDelta || 0), 10, 100),
        cash: r.cash + (res.rivalDelta!.cashDelta || 0),
        imploded: res.rivalDelta!.imploded ?? r.imploded,
        lastAction: res.rivalDelta!.imploded ? 'Shut down operations after funding collapse.' : r.lastAction,
      };
    });
  }

  next.feed = addFeed(next, 'story', `${ev.title}: ${res.summary}`);
  next.toast = { id: uid('toast'), text: res.summary, tone: 'info' };

  if (res.triggerEnding) {
    next.ending = buildEnding(next, res.triggerEnding);
    next.speed = 0;
  }

  return next;
}

// ==================== PLAYER ACTIONS ====================

export function takeGig(state: GameState, gigId: string): GameState {
  const gig = state.gigs.find((g) => g.id === gigId);
  if (!gig) return state;
  if (state.founderEnergy < gig.energyCost) {
    return {
      ...state,
      toast: { id: uid('toast'), text: 'Not enough Founder Energy! Advance a week or rest.', tone: 'warn' },
    };
  }
  return {
    ...state,
    cash: state.cash + gig.payout,
    totalRevenueEarned: state.totalRevenueEarned + gig.payout,
    lastWeekGigIncome: state.lastWeekGigIncome + gig.payout,
    founderEnergy: clamp(state.founderEnergy - gig.energyCost, 0, 100),
    gigs: state.gigs.filter((g) => g.id !== gigId),
    feed: addFeed(state, 'money', `Completed freelance gig "${gig.title}" (+${formatINR(gig.payout)}).`),
    toast: { id: uid('toast'), text: `+${formatINR(gig.payout)} from ${gig.client}!`, tone: 'good' },
  };
}

export function hustleFounderSprint(state: GameState): GameState {
  if (state.founderEnergy < 12) {
    return { ...state, toast: { id: uid('toast'), text: 'Take a quick breather (+1 Week) to recharge.', tone: 'warn' } };
  }
  const products = state.products.map((p, idx) => {
    if (idx !== 0) return p;
    if (!p.launched) {
      const progress = clamp(p.progress + 16, 0, 100);
      const justLaunched = progress >= 100;
      return {
        ...p,
        progress,
        launched: justLaunched || p.launched,
        quality: clamp(p.quality + 3, 10, 100),
        users: justLaunched ? Math.max(p.users, 20) : p.users,
        launchWeek: justLaunched ? state.week : p.launchWeek,
      };
    }
    return {
      ...p,
      quality: clamp(p.quality + 3.5, 10, 100),
      bugs: clamp(p.bugs - 4, 0, 100),
      stability: clamp(100 - clamp(p.bugs - 4, 0, 100), 0, 100),
    };
  });
  const launchedNow = !state.products[0].launched && products[0].launched;
  return {
    ...state,
    founderEnergy: clamp(state.founderEnergy - 12, 0, 100),
    products,
    feed: launchedNow
      ? addFeed(state, 'product', `${products[0].name} launched after a founder sprint!`)
      : state.feed,
    toast: {
      id: uid('toast'),
      text: launchedNow ? `${products[0].name} is LIVE!` : state.products[0].launched ? 'Product polished & bugs squashed!' : '+16% MVP progress!',
      tone: 'good',
    },
  };
}

export function hireEmployee(state: GameState, candidateId: string): GameState {
  const office = getOffice(state.officeTier);
  if (state.employees.length >= office.maxSeats) {
    return {
      ...state,
      toast: { id: uid('toast'), text: `No open seats in ${office.name}! Upgrade your office first.`, tone: 'warn' },
    };
  }
  const cand = state.candidates.find((c) => c.id === candidateId);
  if (!cand) return state;
  const signingFee = cand.salaryPerWeek;
  if (state.cash < signingFee) {
    return {
      ...state,
      toast: { id: uid('toast'), text: `Need ${formatINR(signingFee)} upfront for first week salary.`, tone: 'warn' },
    };
  }
  return {
    ...state,
    cash: state.cash - signingFee,
    employees: [...state.employees, { ...cand, hiredWeek: state.week }],
    candidates: state.candidates.filter((c) => c.id !== candidateId),
    feed: addFeed(state, 'team', `Hired ${cand.name} (${cand.role}) at ${formatINR(cand.salaryPerWeek)}/wk.`),
    toast: { id: uid('toast'), text: `${cand.name} joined the team!`, tone: 'good' },
  };
}

export function employeeAction(state: GameState, empId: string, action: 'bonus' | 'train' | 'rest' | 'fire'): GameState {
  const emp = state.employees.find((e) => e.id === empId);
  if (!emp) return state;

  if (action === 'bonus') {
    const cost = Math.max(1_000, Math.round(emp.salaryPerWeek * 0.75));
    if (state.cash < cost) return { ...state, toast: { id: uid('toast'), text: `Need ${formatINR(cost)} for bonus.`, tone: 'warn' } };
    return {
      ...state,
      cash: state.cash - cost,
      employees: state.employees.map((e) => (e.id === empId ? { ...e, morale: clamp(e.morale + 18, 0, 100), loyalty: clamp(e.loyalty + 14, 0, 100) } : e)),
      toast: { id: uid('toast'), text: `Spot bonus sent to ${emp.name}!`, tone: 'good' },
    };
  }

  if (action === 'train') {
    const cost = Math.max(1_800, Math.round(emp.salaryPerWeek * 1.1));
    if (state.cash < cost) return { ...state, toast: { id: uid('toast'), text: `Need ${formatINR(cost)} for training.`, tone: 'warn' } };
    return {
      ...state,
      cash: state.cash - cost,
      employees: state.employees.map((e) => (e.id === empId ? { ...e, skill: clamp(e.skill + 7, 1, 99), morale: clamp(e.morale + 6, 0, 100) } : e)),
      toast: { id: uid('toast'), text: `${emp.name} leveled up (+7 Skill)!`, tone: 'good' },
    };
  }

  if (action === 'rest') return assignEmployeeWork(state, empId, 'recovery');

  // fire
  const severance = emp.salaryPerWeek;
  return {
    ...state,
    cash: state.cash - severance,
    employees: state.employees
      .filter((e) => e.id !== empId)
      .map((e) => ({ ...e, morale: clamp(e.morale - 6, 10, 100) })),
    feed: addFeed(state, 'team', `Parted ways with ${emp.name} (severance ${formatINR(severance)}).`),
    toast: { id: uid('toast'), text: `${emp.name} left the company.`, tone: 'warn' },
  };
}

export function rerollCandidates(state: GameState): GameState {
  const fee = Math.round(500 * Math.pow(2.2, state.act - 1));
  if (state.cash < fee) return { ...state, toast: { id: uid('toast'), text: `Need ${formatINR(fee)} to refresh hiring pool.`, tone: 'warn' } };
  return {
    ...state,
    cash: state.cash - fee,
    candidates: refreshCandidates(state),
    lastCandidateRefreshWeek: state.week,
    toast: { id: uid('toast'), text: 'Fresh talent profiles loaded!', tone: 'info' },
  };
}

export function setProductFocus(state: GameState, productId: string, focus: ProductFocus): GameState {
  return {
    ...state,
    products: state.products.map((p) => (p.id === productId ? { ...p, focus } : p)),
  };
}

export function setProductPrice(state: GameState, productId: string, priceMultiplier: number): GameState {
  return {
    ...state,
    products: state.products.map((p) => (p.id === productId ? { ...p, priceMultiplier: clamp(priceMultiplier, 0.5, 2.0) } : p)),
  };
}

export function startNewProduct(state: GameState, tier: number): GameState {
  const sector = getSector(state.sectorId);
  const idea = sector.productIdeas.find((i) => i.tier === tier);
  if (!idea) return state;
  if (state.products.some((p) => p.tier === tier)) return state;
  if (state.cash < idea.devCost) {
    return { ...state, toast: { id: uid('toast'), text: `Need ${formatINR(idea.devCost)} to kick off ${idea.name}.`, tone: 'warn' } };
  }
  const prod: Product = {
    id: uid('prod'),
    tier: idea.tier,
    name: idea.name,
    desc: idea.desc,
    progress: 12,
    launched: false,
    quality: 42 + tier * 6,
    ux: 40 + tier * 6,
    stability: 88,
    bugs: 12,
    users: 0,
    baseArpu: idea.baseArpu,
    priceMultiplier: 1.0,
    focus: 'features',
    marketFit: 62,
    weeklyRevenue: 0,
    weeklyChurn: sector.churnBase,
  };
  return {
    ...state,
    cash: state.cash - idea.devCost,
    products: [...state.products, prod],
    feed: addFeed(state, 'product', `Started R&D on ${idea.name}!`),
    toast: { id: uid('toast'), text: `${idea.name} entered development!`, tone: 'good' },
  };
}

export function buyResearch(state: GameState, upgradeId: string): GameState {
  const up = RESEARCH_UPGRADES.find((r) => r.id === upgradeId);
  if (!up || state.researchedIds.includes(upgradeId)) return state;
  if (state.cash < up.cost) {
    return { ...state, toast: { id: uid('toast'), text: `Need ${formatINR(up.cost)} for ${up.name}.`, tone: 'warn' } };
  }
  return {
    ...state,
    cash: state.cash - up.cost,
    researchedIds: [...state.researchedIds, upgradeId],
    brandTrust: up.id === 'soc2' || up.id === 'brand_moat' ? clamp(state.brandTrust + 10, 0, 100) : state.brandTrust,
    feed: addFeed(state, 'product', `Unlocked R&D: ${up.name} (${up.effectLabel}).`),
    toast: { id: uid('toast'), text: `Unlocked ${up.name}!`, tone: 'good' },
  };
}

export function launchCampaign(state: GameState, campaignId: string): GameState {
  const camp = MARKETING_CAMPAIGNS.find((c) => c.id === campaignId);
  if (!camp) return state;
  if (state.cash < camp.cost) {
    return { ...state, toast: { id: uid('toast'), text: `Need ${formatINR(camp.cost)} for ${camp.name}.`, tone: 'warn' } };
  }
  if (state.founderEnergy < camp.energyCost) {
    return { ...state, toast: { id: uid('toast'), text: `Need ${camp.energyCost} Founder Energy.`, tone: 'warn' } };
  }
  return {
    ...state,
    cash: state.cash - camp.cost,
    founderEnergy: clamp(state.founderEnergy - camp.energyCost, 0, 100),
    hype: clamp(state.hype + camp.hypeGain, 0, 100),
    activeCampaigns: [
      ...state.activeCampaigns,
      {
        id: uid('camp'),
        campaignId: camp.id,
        name: camp.name,
        weeksLeft: camp.durationWeeks,
        totalWeeks: camp.durationWeeks,
        usersPerWeek: camp.usersPerWeek,
      },
    ],
    feed: addFeed(state, 'money', `Launched "${camp.name}" (${camp.durationWeeks} wks).`),
    toast: { id: uid('toast'), text: `${camp.name} live! (+${camp.hypeGain} Hype)`, tone: 'good' },
  };
}

export function rivalMove(state: GameState, rivalId: RivalCompany['id'], move: 'pr' | 'benchmark' | 'poach' | 'acquire'): GameState {
  const rival = state.rivals.find((r) => r.id === rivalId);
  if (!rival || rival.acquired || rival.imploded) return state;

  if (move === 'acquire') {
    const price = Math.round(rival.valuation * 0.65);
    if (state.cash < price) return { ...state, toast: { id: uid('toast'), text: `Need ${formatINR(price)} to acquire ${rival.name}.`, tone: 'warn' } };
    const products = state.products.map((p, i) => (i === 0 ? { ...p, users: p.users + Math.round(rival.marketShare * 180) } : p));
    return {
      ...state,
      cash: state.cash - price,
      products,
      hype: clamp(state.hype + 22, 0, 100),
      rivals: state.rivals.map((r) => (r.id === rivalId ? { ...r, acquired: true, marketShare: 0, lastAction: `Acquired by ${state.companyName}!` } : r)),
      feed: addFeed(state, 'rival', `BREAKING: ${state.companyName} acquired ${rival.name} for ${formatINR(price)}!`),
      toast: { id: uid('toast'), text: `Acquired ${rival.name}!`, tone: 'good' },
    };
  }

  if (state.rivalActionCooldown > 0) {
    return { ...state, toast: { id: uid('toast'), text: `Competitive ops cooling down (${state.rivalActionCooldown} wks).`, tone: 'warn' } };
  }

  if (move === 'pr') {
    const cost = Math.round(3_500 * Math.pow(2.4, state.act - 1));
    if (state.cash < cost) return { ...state, toast: { id: uid('toast'), text: `Need ${formatINR(cost)}.`, tone: 'warn' } };
    return {
      ...state,
      cash: state.cash - cost,
      hype: clamp(state.hype + 9, 0, 100),
      rivalActionCooldown: 3,
      rivals: state.rivals.map((r) => (r.id === rivalId ? { ...r, hype: clamp(r.hype - 12, 0, 100), marketShare: Number(clamp(r.marketShare - 1.4, 0.5, 45).toFixed(1)) } : r)),
      feed: addFeed(state, 'rival', `PR counter-punch slowed ${rival.name}'s momentum.`),
      toast: { id: uid('toast'), text: `Outshined ${rival.name} in the press!`, tone: 'good' },
    };
  }

  if (move === 'benchmark') {
    const cost = Math.round(6_000 * Math.pow(2.2, state.act - 1));
    if (state.cash < cost) return { ...state, toast: { id: uid('toast'), text: `Need ${formatINR(cost)}.`, tone: 'warn' } };
    const bonusUsers = 55 * state.act;
    const products = state.products.map((p, i) => (i === 0 ? { ...p, users: p.users + bonusUsers } : p));
    return {
      ...state,
      cash: state.cash - cost,
      products,
      brandTrust: clamp(state.brandTrust + 6, 0, 100),
      rivalActionCooldown: 4,
      rivals: state.rivals.map((r) => (r.id === rivalId ? { ...r, marketShare: Number(clamp(r.marketShare - 1.8, 0.5, 45).toFixed(1)) } : r)),
      feed: addFeed(state, 'rival', `Published honest benchmark study vs ${rival.name} (+${bonusUsers} users).`),
      toast: { id: uid('toast'), text: `+${bonusUsers} switchers from ${rival.name}!`, tone: 'good' },
    };
  }

  // poach
  const cost = Math.round(18_000 * Math.pow(2.0, state.act - 1));
  if (state.cash < cost) return { ...state, toast: { id: uid('toast'), text: `Need ${formatINR(cost)} signing bonus.`, tone: 'warn' } };
  if (state.employees.length >= getOffice(state.officeTier).maxSeats) {
    return { ...state, toast: { id: uid('toast'), text: 'Free up an office seat first!', tone: 'warn' } };
  }
  const poached: Employee = {
    ...generateCandidate(state.act + 1, state.employees.map((e) => e.name)),
    skill: clamp(72 + state.act * 4, 72, 95),
    hiredWeek: state.week,
    loyalty: 68,
  };
  return {
    ...state,
    cash: state.cash - cost,
    employees: [...state.employees, poached],
    rivalActionCooldown: 5,
    rivals: state.rivals.map((r) => (r.id === rivalId ? { ...r, quality: clamp(r.quality - 6, 20, 95) } : r)),
    feed: addFeed(state, 'team', `Poached senior ${poached.role} ${poached.name} from ${rival.name}!`),
    toast: { id: uid('toast'), text: `Hired ${poached.name} from ${rival.name}!`, tone: 'good' },
  };
}

export function upgradeOffice(state: GameState): GameState {
  const nextTier = state.officeTier + 1;
  if (nextTier >= OFFICES.length) return state;
  const office = OFFICES[nextTier];
  if (state.cash < office.upgradeCost) {
    return { ...state, toast: { id: uid('toast'), text: `Need ${formatINR(office.upgradeCost)} deposit for ${office.name}.`, tone: 'warn' } };
  }
  return {
    ...state,
    cash: state.cash - office.upgradeCost,
    officeTier: nextTier,
    brandTrust: clamp(state.brandTrust + 6, 0, 100),
    hype: clamp(state.hype + 8, 0, 100),
    employees: state.employees.map((e) => ({ ...e, morale: clamp(e.morale + 14, 0, 100) })),
    feed: addFeed(state, 'story', `Moved HQ to ${office.name}, ${office.location}!`),
    toast: { id: uid('toast'), text: `Welcome to ${office.name}!`, tone: 'good' },
  };
}

export function acceptFundingOffer(state: GameState, roundId: string, offerId: string): GameState {
  if (state.roundsRaised.includes(roundId)) return state;
  const round = FUNDING_ROUNDS.find((r) => r.id === roundId);
  const offer = round?.offers.find((o) => o.id === offerId);
  if (!round || !offer) return state;
  if (state.valuation < round.minValuation) {
    return { ...state, toast: { id: uid('toast'), text: `Reach ${formatINR(round.minValuation)} valuation first.`, tone: 'warn' } };
  }
  return {
    ...state,
    cash: state.cash + offer.amount,
    founderEquity: clamp(Number((state.founderEquity - offer.equityPct).toFixed(1)), 5, 100),
    boardPressure: clamp(state.boardPressure + offer.boardPressure, 0, 100),
    hype: clamp(state.hype + 12, 0, 100),
    roundsRaised: [...state.roundsRaised, roundId],
    investors: [
      ...state.investors,
      {
        id: uid('inv'),
        name: offer.investorName,
        firm: offer.firm,
        equityPct: offer.equityPct,
        invested: offer.amount,
        round: round.name,
      },
    ],
    feed: addFeed(state, 'money', `Closed ${round.name}: +${formatINR(offer.amount)} from ${offer.firm} (${offer.equityPct}% equity).`),
    toast: { id: uid('toast'), text: `${round.name} closed! +${formatINR(offer.amount)}`, tone: 'good' },
  };
}

export function manageDebt(state: GameState, amount: number, mode: 'borrow' | 'repay'): GameState {
  if (mode === 'borrow') {
    const maxDebt = Math.max(25_000, Math.round(state.valuation * 0.25));
    if (state.debt + amount > maxDebt) {
      return { ...state, toast: { id: uid('toast'), text: `Credit line capped at ${formatINR(maxDebt)}.`, tone: 'warn' } };
    }
    return {
      ...state,
      cash: state.cash + amount,
      debt: state.debt + amount,
      toast: { id: uid('toast'), text: `Drew ${formatINR(amount)} credit (2.8%/wk interest).`, tone: 'warn' },
    };
  }
  const actual = Math.min(amount, state.debt, state.cash);
  if (actual <= 0) return state;
  return {
    ...state,
    cash: state.cash - actual,
    debt: state.debt - actual,
    toast: { id: uid('toast'), text: `Repaid ${formatINR(actual)} debt!`, tone: 'good' },
  };
}

export { UNICORN_TARGET };
