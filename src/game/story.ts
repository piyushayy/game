import type { GameState, StoryEvent } from './types';

export const STORY_EVENTS: StoryEvent[] = [
  // ==================== ACT I: PG ROOM HUSTLE ====================
  {
    id: 'act1_day_zero',
    act: 1,
    title: 'Day Zero in Room 304',
    speaker: 'Aarav Nair',
    speakerRole: 'College Friend & Unofficial Advisor',
    speakerEmoji: '☕',
    speakerAvatar: '/assets/portraits/aarav.jpg',
    speakerColor: '#D97706',
    body: `Monsoon rain drums against the PG window in Koramangala. Your banking app stares back: **₹10,000**. Aarav slides a chipped glass of cutting chai next to your warm laptop.\n\n"Bro, rent is sorted for this month. After that, it's Maggi or momentum. How are we spending Week 1?"`,
    condition: (s) => s.act === 1 && s.week === 1,
    choices: [
      {
        id: 'code_sprint',
        label: 'Lock in and code the MVP',
        hint: 'Pure product speed from day one.',
        effectsPreview: ['+32% MVP Progress', '+8 Quality', '−10 Energy'],
        effect: () => ({
          summary: 'Three sleepless nights later, your core build actually runs smoothly.',
          progressDelta: 32,
          qualityDelta: 8,
          energyDelta: -10,
          addFlag: 'sprint_starter',
        }),
      },
      {
        id: 'build_in_public',
        label: 'Share the ₹10K story online',
        hint: 'Generate early waitlist curiosity.',
        effectsPreview: ['+14 Hype', '+12 Early Users', '+18% MVP Progress'],
        effect: () => ({
          summary: 'A raw thread from your PG desk hits a nerve—early adopters start DMing you.',
          hypeDelta: 14,
          usersDelta: 12,
          progressDelta: 18,
          addFlag: 'public_builder',
        }),
      },
      {
        id: 'weekend_gig',
        label: 'Knock out a friend’s ₹3,000 fix first',
        hint: 'Pad the bank account immediately.',
        effectsPreview: ['+₹3,000 Cash', '+10% MVP Progress', '−8 Energy'],
        effect: () => ({
          summary: 'Extra ₹3,000 in the bank takes the edge off the panic. Time to ship!',
          cashDelta: 3_000,
          progressDelta: 10,
          energyDelta: -8,
          addFlag: 'cash_cautious',
        }),
      },
    ],
  },
  {
    id: 'act1_cloud_bill',
    act: 1,
    title: 'The Free-Tier Crash',
    speaker: 'Aarav Nair',
    speakerRole: 'College Friend',
    speakerEmoji: '🖥️',
    speakerAvatar: '/assets/portraits/aarav.jpg',
    speakerColor: '#D97706',
    body: `Your free hosting sandbox just hit its request limit right as testers start clicking around. The upgrade prompt asks for **₹2,500**.\n\n"Either we pay for real servers, duct-tape it on a spare laptop, or sleep on it and hope no one clicks refresh."`,
    condition: (s) => s.act === 1 && s.week >= 3 && s.products[0]?.progress >= 45,
    choices: [
      {
        id: 'pay_cloud',
        label: 'Upgrade to real cloud hosting',
        hint: 'Reliable uptime costs cash now.',
        costCash: 2_500,
        effectsPreview: ['−₹2,500', '+12 Quality', '+8 Trust', '−10 Bugs'],
        effect: () => ({
          summary: 'Snappy load times impress early users—zero 502 errors!',
          cashDelta: -2_500,
          qualityDelta: 12,
          trustDelta: 8,
          bugsDelta: -10,
        }),
      },
      {
        id: 'hack_server',
        label: 'Repurpose Aarav’s dusty old laptop',
        hint: 'Zero cash, slightly fragile.',
        effectsPreview: ['₹0 Cost', '+14% Progress', '+12 Bugs'],
        effect: () => ({
          summary: 'The fan sounds like a jet engine, but you saved ₹2,500 for another day.',
          progressDelta: 14,
          bugsDelta: 12,
        }),
      },
    ],
  },
  {
    id: 'act1_copycat_appears',
    act: 1,
    title: 'Enter CopyCat Labs',
    speaker: 'Vikram "Vicky" Malhotra',
    speakerRole: 'CEO, CopyCat Labs',
    speakerEmoji: '🦊',
    speakerAvatar: '/assets/portraits/vikram.jpg',
    speakerColor: '#EA580C',
    body: `Scrolling LinkedIn over dosa, you freeze. **Vikram Malhotra** just posted a glossy carousel titled *"Disrupting India with our revolutionary stealth platform"*—and it's literally your landing page copy, word for word.\n\nHe even used your tagline.`,
    condition: (s) => s.act <= 2 && s.week >= 4,
    choices: [
      {
        id: 'roast_thread',
        label: 'Drop a polite receipt thread',
        hint: 'Expose the clone with humor.',
        effectsPreview: ['+14 Hype', '+8 Trust', 'CopyCat −10 Hype'],
        effect: () => ({
          summary: 'Indian tech Twitter loves an underdog receipt. People start rooting for you!',
          hypeDelta: 14,
          trustDelta: 8,
          addFlag: 'roasted_vicky',
          rivalDelta: { id: 'copycat', hypeDelta: -10, shareDelta: -1.5 },
        }),
      },
      {
        id: 'head_down',
        label: 'Ignore him and ship faster',
        hint: 'Execution beats noise.',
        effectsPreview: ['+24% Progress', '+10 Quality', '+5 Trust'],
        effect: () => ({
          summary: 'While Vicky tweaks gradients in Figma, you close the loop on real features.',
          progressDelta: 24,
          qualityDelta: 10,
          trustDelta: 5,
          addFlag: 'silent_builder',
        }),
      },
      {
        id: 'coffee_spy',
        label: 'Meet him for coffee & stay cordial',
        hint: 'Learn his weaknesses up close.',
        effectsPreview: ['+6 Hype', '−4 Energy', 'CopyCat −5 Quality'],
        effect: () => ({
          summary: 'Over cold brew, he accidentally admits he has zero backend engineers. Good to know.',
          hypeDelta: 6,
          energyDelta: -4,
          rivalDelta: { id: 'copycat', qualityDelta: -5 },
        }),
      },
    ],
  },
  {
    id: 'act1_meera_email',
    act: 1,
    title: 'A Midnight Portfolio Email',
    speaker: 'Meera Krishnan',
    speakerRole: 'Independent Product Designer',
    speakerEmoji: '🎨',
    speakerAvatar: '/assets/portraits/meera.jpg',
    speakerColor: '#DB2777',
    body: `"Hi! I tried your demo at 1 AM. The idea is sharp, the onboarding feels like 2012. I'm moonlighting to clear a small loan—let me rebuild your UX for **₹1,400/week** if you'll treat me like a real builder, not a freelancer."`,
    condition: (s) => s.act <= 2 && s.week >= 5 && s.products[0]?.launched && s.employees.length < 2,
    choices: [
      {
        id: 'hire_meera',
        label: 'Welcome Meera to the core team',
        hint: 'Loyal early hire at a steal rate.',
        effectsPreview: ['Hires Meera (Designer)', '+12 UX', 'Story Ally Flag'],
        effect: () => ({
          summary: 'Meera moves her sketchpad onto the tiny PG table. Your product instantly looks 10x sharper.',
          hireMeera: true,
          uxDelta: 12,
          trustDelta: 6,
          addFlag: 'helped_meera',
        }),
      },
      {
        id: 'small_contract',
        label: 'Pay ₹3,000 for a one-time redesign',
        hint: 'Protect recurring payroll.',
        costCash: 3_000,
        effectsPreview: ['−₹3,000', '+16 UX', '+6 Quality'],
        effect: () => ({
          summary: 'Clean typography, warmer buttons, fewer drop-offs—without monthly burn.',
          cashDelta: -3_000,
          uxDelta: 16,
          qualityDelta: 6,
        }),
      },
      {
        id: 'stay_solo',
        label: 'Thank her kindly and stay solo',
        hint: 'Save every last rupee right now.',
        effectsPreview: ['₹0 Cost', '+4 Trust'],
        effect: () => ({
          summary: 'She smiles and wishes you luck: "Ping me when you survive Act I!"',
          trustDelta: 4,
        }),
      },
    ],
  },

  // ==================== ACT II: RAMEN PROFITABILITY ====================
  {
    id: 'act2_viral_spike',
    act: 2,
    title: 'The Unexpected Viral Spike',
    speaker: 'Aarav Nair',
    speakerRole: 'Growth & Chaos Monitor',
    speakerEmoji: '🚀',
    speakerAvatar: '/assets/portraits/aarav.jpg',
    speakerColor: '#059669',
    body: `Your phone won't stop vibrating on the table. A popular Bengaluru creator just called your product *"the cleanest ₹10K startup story of the year."* Signups are flooding in at 8x normal speed—and CPU usage just hit **96%**.`,
    condition: (s) => s.act === 2 && s.week >= 8,
    choices: [
      {
        id: 'scale_fast',
        label: 'Auto-scale servers immediately',
        hint: 'Capture the full wave cleanly.',
        costCash: 8_000,
        effectsPreview: ['−₹8,000', '+180 Users', '+14 Hype'],
        effect: () => ({
          summary: 'Everything holds steady under load. You just had your first real growth moment!',
          cashDelta: -8_000,
          usersDelta: 180,
          hypeDelta: 14,
          trustDelta: 6,
        }),
      },
      {
        id: 'waitlist_velvet',
        label: 'Turn on an invite-only waitlist',
        hint: 'Save server cash & spike FOMO.',
        effectsPreview: ['+90 Users', '+18 Hype', '+5 Trust'],
        effect: () => ({
          summary: 'People begin trading invite codes like concert tickets.',
          usersDelta: 90,
          hypeDelta: 18,
          trustDelta: 5,
        }),
      },
      {
        id: 'concierge_onboard',
        label: 'Personally call the top 40 signups',
        hint: 'Slow, exhausting, deeply loyal.',
        effectsPreview: ['+110 Users', '+12 Quality', '−15 Energy'],
        effect: () => ({
          summary: 'Those handwritten notes turn strangers into evangelists who never churn.',
          usersDelta: 110,
          qualityDelta: 12,
          trustDelta: 10,
          energyDelta: -15,
        }),
      },
    ],
  },
  {
    id: 'act2_kavita_coffee',
    act: 2,
    title: 'Third Wave Coffee with Kavita',
    speaker: 'Kavita Deshmukh',
    speakerRole: 'Ex-Founder & Angel Investor',
    speakerEmoji: '💼',
    speakerAvatar: '/assets/portraits/kavita.jpg',
    speakerColor: '#4F46E5',
    body: `Kavita barely glances at your slides. She stares at your retention chart, takes a sip of Americano, and sets a napkin on the table.\n\n"You have real grit. I'll wire **₹12,00,000 for 10% equity** today—no vanity KPIs, just help building a sturdy company. Or keep your equity and prove me wrong."`,
    condition: (s) => s.act === 2 && s.valuation >= 2_50_000,
    choices: [
      {
        id: 'accept_kavita',
        label: 'Take ₹12L Angel for 10% equity',
        hint: 'Rocket fuel + trusted mentor.',
        effectsPreview: ['+₹12.0L Cash', '−10% Equity', '+10 Trust', 'Ally Flag'],
        effect: () => ({
          summary: 'Kavita wires the cash before the week ends and starts opening doors across Bengaluru.',
          cashDelta: 12_00_000,
          founderEquityDelta: -10,
          trustDelta: 10,
          hypeDelta: 10,
          addFlag: 'angel_kavita',
          investorEntry: {
            id: 'kavita_story_angel',
            name: 'Kavita Deshmukh',
            firm: 'Operator Syndicate',
            equityPct: 10,
            invested: 12_00_000,
            round: 'Angel (Story)',
          },
        }),
      },
      {
        id: 'negotiate_hard',
        label: 'Counter at ₹15L for 9% equity',
        hint: 'Respects boldness, might shrink offer.',
        effectsPreview: ['+₹15.0L or smaller deal', '−9% Equity', '+6 Hype'],
        effect: (s) => {
          if (s.brandTrust >= 55 || s.hype >= 45) {
            return {
              summary: 'Kavita laughs: "Fine. You actually know your worth." Deal signed at ₹15L for 9%!',
              cashDelta: 15_00_000,
              founderEquityDelta: -9,
              hypeDelta: 8,
              addFlag: 'angel_kavita',
              investorEntry: {
                id: 'kavita_story_angel',
                name: 'Kavita Deshmukh',
                firm: 'Operator Syndicate',
                equityPct: 9,
                invested: 15_00_000,
                round: 'Angel (Countered)',
              },
            };
          }
          return {
            summary: 'She smiles politely: "Too early for that price." She respects the hustle, though.',
            trustDelta: 5,
            addFlag: 'bootstrapped',
          };
        },
      },
      {
        id: 'stay_bootstrapped',
        label: 'Politely decline & stay 100% bootstrapped',
        hint: 'Maximum control & founder pride.',
        effectsPreview: ['Keep Equity', '+12 Morale', '+10 Trust', 'Bootstrap Flag'],
        effect: () => ({
          summary: '"Fair enough," Kavita nods. "Keep my number for Series A." Your team rallies around independence.',
          moraleDelta: 12,
          trustDelta: 10,
          hypeDelta: 6,
          addFlag: 'bootstrapped',
        }),
      },
    ],
  },
  {
    id: 'act2_pricing_pushback',
    act: 2,
    title: 'Early Adopters Push Back',
    speaker: 'Meera Krishnan',
    speakerRole: 'Product & Community',
    speakerEmoji: '💬',
    speakerAvatar: '/assets/portraits/meera.jpg',
    speakerColor: '#DB2777',
    body: `Your first 100 customers noticed the new pricing tier and the Discord channel is warming up.\n\n"They love the product," warns the thread, "but raising rates without warning hurts small shops who backed you on Day 1."`,
    condition: (s) => s.act === 2 && s.week >= 14,
    choices: [
      {
        id: 'grandfather',
        label: 'Grandfather early adopters forever',
        hint: 'Sacrifice tiny cash for huge goodwill.',
        effectsPreview: ['+14 Trust', '+10 Hype', '+10 Morale'],
        effect: () => ({
          summary: 'Screenshots of your apology email go mini-viral. Churn drops immediately.',
          trustDelta: 14,
          hypeDelta: 10,
          moraleDelta: 10,
          addFlag: 'customer_first',
        }),
      },
      {
        id: 'hold_firm',
        label: 'Hold firm—quality isn’t free',
        hint: 'Short-term backlash, stronger margin.',
        effectsPreview: ['+₹35,000 Annual Contracts', '−6 Trust'],
        effect: () => ({
          summary: 'A few vocal users leave, but serious paying customers respect your confidence.',
          cashDelta: 35_000,
          trustDelta: -6,
        }),
      },
    ],
  },

  // ==================== ACT III: THE SCALING CRUNCH ====================
  {
    id: 'act3_blitzscale_enters',
    act: 3,
    title: 'BlitzScale Enters the Ring',
    speaker: 'Rohan Sethi',
    speakerRole: 'CEO, BlitzScale Tech',
    speakerEmoji: '⚡',
    speakerAvatar: '/assets/portraits/rohan.jpg',
    speakerColor: '#DC2626',
    body: `Billboards pop up overnight along Outer Ring Road: **"50% OFF FOREVER — Switch to BlitzScale."**\n\nRohan Sethi just closed a flashy mega-round and is burning investor money to squeeze everyone out of your category.`,
    condition: (s) => s.act >= 3,
    isUrgent: true,
    choices: [
      {
        id: 'price_defense',
        label: 'Launch a sharp 20% counter-discount',
        hint: 'Hold share, sacrifice cash buffer.',
        costCash: 60_000,
        effectsPreview: ['−₹60,000', '+240 Users', 'BlitzScale −2.5% Share'],
        effect: () => ({
          summary: 'You blunt their launch blitz and keep fence-sitters firmly in your camp.',
          cashDelta: -60_000,
          usersDelta: 240,
          rivalDelta: { id: 'blitzscale', shareDelta: -2.5 },
        }),
      },
      {
        id: 'double_quality',
        label: 'Refuse the price war—double down on craft',
        hint: 'Protect unit economics & brand.',
        effectsPreview: ['+14 Quality', '+10 Trust', '+8 Morale'],
        effect: () => ({
          summary: '"Let them buy churn," you tell the team. Serious buyers stick with reliability.',
          qualityDelta: 14,
          trustDelta: 10,
          moraleDelta: 8,
          addFlag: 'anti_discount',
        }),
      },
      {
        id: 'upmarket',
        label: 'Pivot marketing toward bigger businesses',
        hint: 'Escape coupon-hunters entirely.',
        effectsPreview: ['+10 Hype', '+₹1.2L Enterprise Retainer'],
        effect: () => ({
          summary: 'Two mid-market CFOs sign annual deals immediately after testing BlitzScale’s bugs.',
          cashDelta: 1_20_000,
          hypeDelta: 10,
        }),
      },
    ],
  },
  {
    id: 'act3_outage',
    act: 3,
    title: 'Peak-Day Festival Outage',
    speaker: 'Aarav Nair',
    speakerRole: 'War Room Alert',
    speakerEmoji: '🚨',
    speakerAvatar: '/assets/portraits/aarav.jpg',
    speakerColor: '#DC2626',
    body: `Diwali rush just spiked traffic to **12x normal**—and your primary database locked up at 9:14 PM! Support tickets are climbing past 400 and Twitter is refreshing your status page every second.`,
    condition: (s) => s.act >= 3 && s.week >= 20,
    isUrgent: true,
    choices: [
      {
        id: 'transparent_postmortem',
        label: 'Issue an honest postmortem + credits',
        hint: 'Costs money, wins fierce trust.',
        costCash: 75_000,
        effectsPreview: ['−₹75,000', '+18 Trust', '−18 Bugs', 'Transparency Flag'],
        effect: () => ({
          summary: 'Your blameless 6-paragraph engineering postmortem is shared by CTOs across India.',
          cashDelta: -75_000,
          trustDelta: 18,
          bugsDelta: -18,
          addFlag: 'transparent_leader',
        }),
      },
      {
        id: 'all_night_patch',
        label: 'All-hands war room until 5 AM',
        hint: 'Fast recovery, drains team.',
        effectsPreview: ['−18 Bugs', '−12 Morale', '−18 Energy'],
        effect: () => ({
          summary: 'Empty pizza boxes line the table, but uptime is back to 99.98% before sunrise.',
          bugsDelta: -18,
          moraleDelta: -12,
          energyDelta: -18,
        }),
      },
      {
        id: 'blame_vendor',
        label: 'Blame the cloud vendor publicly',
        hint: 'Cheap shield, hurts credibility.',
        effectsPreview: ['₹0 Cost', '−14 Trust', '−8 Hype'],
        effect: () => ({
          summary: 'Experienced engineers see straight through the excuse. Never fun.',
          trustDelta: -14,
          hypeDelta: -8,
        }),
      },
    ],
  },
  {
    id: 'act3_data_dilemma',
    act: 3,
    title: 'The ₹3 Lakh Data Shortcut',
    speaker: 'Arjun Rao',
    speakerRole: 'Growth & Enterprise Lead',
    speakerEmoji: '📊',
    speakerColor: '#0284C7',
    body: `Arjun closes the glass door and lowers his voice. *"Look, a broker wants anonymized customer trends for ₹3,00,000 upfront. Nobody gets named, technically legal in a grey zone. Easy non-dilutive cash."*`,
    condition: (s) => s.act >= 3 && s.week >= 24,
    choices: [
      {
        id: 'reject_data',
        label: 'Shut it down—zero tolerance',
        hint: 'Build a clean privacy moat.',
        effectsPreview: ['+16 Trust', '+10 Morale', 'Ethical Data Flag'],
        effect: () => ({
          summary: 'You publish a plain-English Privacy Pledge. Customers and Neha Verma applaud.',
          trustDelta: 16,
          moraleDelta: 10,
          addFlag: 'ethical_data',
        }),
      },
      {
        id: 'take_data_cash',
        label: 'Take the ₹3L quietly',
        hint: 'Fast cash, ethical shadow later.',
        effectsPreview: ['+₹3.0L Cash', '−14 Trust', 'Dark Growth Flag'],
        effect: () => ({
          summary: 'Cash lands in your account, though Meera and Aarav feel uncomfortable in standup.',
          cashDelta: 3_00_000,
          trustDelta: -14,
          moraleDelta: -8,
          addFlag: 'dark_growth',
        }),
      },
      {
        id: 'optin_addon',
        label: 'Build an opt-in benchmarking add-on',
        hint: 'Balanced, slower upside.',
        costCash: 35_000,
        effectsPreview: ['−₹35,000', '+10 Quality', '+8 Trust'],
        effect: () => ({
          summary: 'Customers who opt in love seeing peer stats—clean revenue, zero creepiness.',
          cashDelta: -35_000,
          qualityDelta: 10,
          trustDelta: 8,
          addFlag: 'ethical_data',
        }),
      },
    ],
  },
  {
    id: 'act3_burnout_talk',
    act: 3,
    title: 'Aarav’s Honest Warning',
    speaker: 'Aarav Nair',
    speakerRole: 'Oldest Friend',
    speakerEmoji: '🫶',
    speakerAvatar: '/assets/portraits/aarav.jpg',
    speakerColor: '#D97706',
    body: `At 10 PM, Aarav sits across from you and takes off his glasses.\n\n"Hey. Look around. We stopped laughing at lunch. Two engineers skipped weekends twice in a row. You don't build a decade-long company by hollowing out the people who got you here."`,
    condition: (s) => s.act >= 3 && s.employees.length >= 4 && s.week >= 28,
    choices: [
      {
        id: 'coorg_offsite',
        label: 'Fund a 3-day Coorg team retreat',
        hint: 'Big morale & energy reset.',
        costCash: 1_10_000,
        effectsPreview: ['−₹1.1L', '+24 Morale', '+25 Energy', '+8 Trust'],
        effect: () => ({
          summary: 'Coffee estates, campfires, zero Slack. The team returns electric and deeply aligned.',
          cashDelta: -1_10_000,
          moraleDelta: 24,
          energyDelta: 25,
          trustDelta: 8,
          addFlag: 'people_first',
        }),
      },
      {
        id: 'four_day_reset',
        label: 'Declare a no-meeting Recharge Friday',
        hint: 'Free & thoughtful.',
        effectsPreview: ['+14 Morale', '+18 Energy'],
        effect: () => ({
          summary: 'A simple rule change clears months of mental fog.',
          moraleDelta: 14,
          energyDelta: 18,
        }),
      },
      {
        id: 'one_more_push',
        label: 'Ask for one last crunch month',
        hint: 'Ship faster, risk attrition.',
        effectsPreview: ['+16 Quality', '−14 Morale', '−15 Energy'],
        effect: () => ({
          summary: 'Everyone nods silently. Velocity spikes, warmth dips.',
          qualityDelta: 16,
          moraleDelta: -14,
          energyDelta: -15,
        }),
      },
    ],
  },

  // ==================== ACT IV: WAR ROOM & MARKET LEADER ====================
  {
    id: 'act4_poaching_raid',
    act: 4,
    title: 'The Poaching Raid',
    speaker: 'Meera Krishnan',
    speakerRole: 'Key Team Lead',
    speakerEmoji: '🛡️',
    speakerAvatar: '/assets/portraits/meera.jpg',
    speakerColor: '#DB2777',
    body: `An envelope sits on your desk—BlitzScale just offered your star product lead **double salary** plus a fancy VP title.\n\n"I don't want to leave," they admit quietly. "I just want to know this rocket still has a seat for me."`,
    condition: (s) => s.act >= 4 && s.employees.length >= 3,
    isUrgent: true,
    choices: [
      {
        id: 'equity_mission',
        label: 'Promote them + grant real upside',
        hint: 'Extra powerful if Meera joined early!',
        costCash: 2_50_000,
        effectsPreview: ['−₹2.5L', '+20 Morale', '+10 Quality'],
        effect: (s) => ({
          summary: s.storyFlags.includes('helped_meera')
            ? 'They tear up the BlitzScale offer right in front of you: "I believed in Room 304. I still do."'
            : 'The promotion locks in your leadership core and lifts morale across the floor.',
          cashDelta: -2_50_000,
          moraleDelta: s.storyFlags.includes('helped_meera') ? 26 : 16,
          qualityDelta: 10,
          trustDelta: 8,
        }),
      },
      {
        id: 'wish_well',
        label: 'Keep payroll disciplined & stay gracious',
        hint: 'Avoid salary inflation war.',
        effectsPreview: ['₹0 Cost', '−8 Morale', '+6 Trust'],
        effect: () => ({
          summary: 'Setting firm compensation bands protects runway—and earns quiet respect from your board.',
          moraleDelta: -8,
          trustDelta: 6,
        }),
      },
    ],
  },
  {
    id: 'act4_regulatory_storm',
    act: 4,
    title: 'The Regulatory Storm',
    speaker: 'Neha Verma',
    speakerRole: 'Legal & Compliance Counsel',
    speakerEmoji: '⚖️',
    speakerColor: '#4F46E5',
    body: `Breaking news drops at 6 PM: strict new digital compliance & data-residency norms kick in next quarter. Smaller clones are panicking—**LegacySoft** is telling corporate buyers startups won't survive the audit.`,
    condition: (s) => s.act >= 4 && s.week >= 32,
    choices: [
      {
        id: 'gold_standard',
        label: 'Certify early as the gold standard',
        hint: 'Turn regulation into your moat.',
        costCash: 5_00_000,
        effectsPreview: ['−₹5.0L', '+22 Trust', '+500 Users', 'Compliance Flag'],
        effect: () => ({
          summary: 'Enterprise procurement teams start calling *you* instead of LegacySoft!',
          cashDelta: -5_00_000,
          trustDelta: 22,
          usersDelta: 500,
          addFlag: 'compliance_leader',
          rivalDelta: { id: 'legacysoft', shareDelta: -4 },
        }),
      },
      {
        id: 'lean_patch',
        label: 'Ship minimum viable compliance',
        hint: 'Cheaper, decent protection.',
        costCash: 1_50_000,
        effectsPreview: ['−₹1.5L', '+8 Trust'],
        effect: () => ({
          summary: 'You clear the legal bar cleanly without delaying your roadmap.',
          cashDelta: -1_50_000,
          trustDelta: 8,
        }),
      },
    ],
  },
  {
    id: 'act4_copycat_implodes',
    act: 4,
    title: 'CopyCat Labs Implodes',
    speaker: 'Vikram "Vicky" Malhotra',
    speakerRole: 'Former Rival CEO',
    speakerEmoji: '📉',
    speakerAvatar: '/assets/portraits/vikram.jpg',
    speakerColor: '#EA580C',
    body: `Vicky calls from an unknown number. His voice is completely stripped of LinkedIn swagger.\n\n"The hype round dried up. My engineers are owed back pay. You beat us fair and square. Do you want our user base—or just to watch us shut down?"`,
    condition: (s) =>
      s.act >= 4 &&
      s.triggeredEventIds.includes('act1_copycat_appears') &&
      !s.rivals.find((r) => r.id === 'copycat')?.acquired &&
      !s.rivals.find((r) => r.id === 'copycat')?.imploded,
    choices: [
      {
        id: 'buy_users',
        label: 'Buy their active customer book',
        hint: 'Massive instant market share jump.',
        costCash: 8_00_000,
        effectsPreview: ['−₹8.0L', '+1,400 Users', 'CopyCat Exits'],
        effect: () => ({
          summary: 'Overnight you inherit thousands of eager users—and eliminate CopyCat Labs forever.',
          cashDelta: -8_00_000,
          usersDelta: 1_400,
          hypeDelta: 16,
          rivalDelta: { id: 'copycat', shareDelta: -8, imploded: true },
        }),
      },
      {
        id: 'gracious_truce',
        label: 'Offer his builders jobs & wish him well',
        hint: 'Classy leadership win.',
        costCash: 2_00_000,
        effectsPreview: ['−₹2.0L', '+16 Trust', '+16 Morale', 'CopyCat Exits'],
        effect: () => ({
          summary: 'Word spreads fast across Bengaluru: you compete ruthlessly, and win gracefully.',
          cashDelta: -2_00_000,
          trustDelta: 16,
          moraleDelta: 16,
          qualityDelta: 10,
          rivalDelta: { id: 'copycat', shareDelta: -7, imploded: true },
        }),
      },
    ],
  },
  {
    id: 'act4_early_buyout',
    act: 4,
    title: 'The Unsolicited Buyout Offer',
    speaker: 'Kavita Deshmukh',
    speakerRole: 'Board Advisor',
    speakerEmoji: '💎',
    speakerAvatar: '/assets/portraits/kavita.jpg',
    speakerColor: '#059669',
    body: `A global tech giant just faxed a term sheet offering to acquire your company **today** for a massive cash windfall.\n\nKavita raises an eyebrow: *"Generous life-changing exit right now—or bet on yourself and push all the way to ₹100 Cr?"*`,
    condition: (s) => s.act === 4 && s.valuation >= 12_00_00_000,
    choices: [
      {
        id: 'push_unicorn',
        label: 'Reject it—we’re building a ₹100 Cr giant',
        hint: 'Massive hype & team rally!',
        effectsPreview: ['+20 Hype', '+18 Morale', '+10 Trust'],
        effect: () => ({
          summary: 'The room erupts when you tear up the term sheet at Townhall. The Unicorn march begins!',
          hypeDelta: 20,
          moraleDelta: 18,
          trustDelta: 10,
          addFlag: 'rejected_buyout',
        }),
      },
      {
        id: 'take_early_exit',
        label: 'Sign the buyout & exit now',
        hint: 'Triggers the Early Exit Ending.',
        effectsPreview: ['Triggers Game Ending', 'Generational Wealth'],
        effect: () => ({
          summary: 'You ring a quiet bell, thank everyone from Room 304, and walk into legend.',
          triggerEnding: 'early_exit',
        }),
      },
    ],
  },

  // ==================== ACT V: UNICORN HORIZON ====================
  {
    id: 'act5_blitzscale_reckoning',
    act: 5,
    title: 'The BlitzScale Reckoning',
    speaker: 'Rohan Sethi',
    speakerRole: 'CEO, BlitzScale Tech',
    speakerEmoji: '❄️',
    speakerAvatar: '/assets/portraits/rohan.jpg',
    speakerColor: '#DC2626',
    body: `Funding winter hits India hard. BlitzScale's board just pulled their bridge line, and Rohan's unit economics are underwater.\n\nThe market is watching what the **category leader** does next.`,
    condition: (s) => s.act === 5 && !s.rivals.find((r) => r.id === 'blitzscale')?.acquired && !s.rivals.find((r) => r.id === 'blitzscale')?.imploded,
    choices: [
      {
        id: 'acquire_blitz',
        label: 'Acquire their assets at a steep discount',
        hint: 'Crown yourself the undisputed leader.',
        costCash: 35_00_000,
        effectsPreview: ['−₹35.0L', '+3,500 Users', 'BlitzScale Implodes'],
        effect: () => ({
          summary: 'Your billboards quietly replace theirs across Outer Ring Road. Historic moment!',
          cashDelta: -35_00_000,
          usersDelta: 3_500,
          hypeDelta: 25,
          rivalDelta: { id: 'blitzscale', shareDelta: -12, imploded: true },
        }),
      },
      {
        id: 'outlast_profitably',
        label: 'Let discipline win—stay profitable',
        hint: 'Zero cash risk, pure momentum.',
        effectsPreview: ['+18 Trust', '+2,000 Users', 'BlitzScale −8% Share'],
        effect: () => ({
          summary: 'Rohan’s customers migrate directly to your stable, profitable platform.',
          trustDelta: 18,
          usersDelta: 2_000,
          rivalDelta: { id: 'blitzscale', shareDelta: -8, hypeDelta: -25 },
        }),
      },
    ],
  },
  {
    id: 'act5_board_reckoning',
    act: 5,
    title: 'The Legacy Audit',
    speaker: 'Aarav Nair',
    speakerRole: 'Co-Builder & Friend',
    speakerEmoji: '🏆',
    speakerAvatar: '/assets/portraits/aarav.jpg',
    speakerColor: '#D97706',
    body: `Before the final valuation milestone, your board and earliest teammates review the choices that carried you from **₹10,000 in Koramangala** to a national powerhouse.\n\nEverything you stood for now pays its dividend.`,
    condition: (s) => s.act === 5 && s.valuation >= 45_00_00_000,
    choices: [
      {
        id: 'honor_journey',
        label: 'Publish the open Founder Chronicle',
        hint: 'Story Flags multiply your reward!',
        effectsPreview: ['Reputation Payoff', '+Hype', '+Morale'],
        effect: (s) => {
          const goodFlags = ['ethical_data', 'transparent_leader', 'helped_meera', 'bootstrapped', 'customer_first', 'compliance_leader', 'people_first']
            .filter((f) => s.storyFlags.includes(f)).length;
          const badFlag = s.storyFlags.includes('dark_growth') ? -10 : 0;
          return {
            summary:
              badFlag < 0
                ? 'Press applauds your scale, though one column resurfaces the old data shortcut. You weather it cleanly.'
                : `Your track record (${goodFlags} integrity flags) turns you into India’s most admired builder!`,
            trustDelta: Math.max(-6, goodFlags * 4 + badFlag),
            hypeDelta: 12 + goodFlags * 3,
            moraleDelta: 12 + goodFlags * 2,
          };
        },
      },
    ],
  },
  {
    id: 'act5_unicorn_finale',
    act: 5,
    title: '₹100 Crore — Choose Your Legacy',
    speaker: 'Kavita Deshmukh & Aarav Nair',
    speakerRole: 'The Grand Finale',
    speakerEmoji: '🦄',
    speakerColor: '#4F46E5',
    body: `The LED wall in HQ flashes emerald green: **₹100 CRORE+ VALUATION.**\n\nAarav holds up two chipped glasses of cutting chai—the exact same toast from Room 304.\n\n*"From ₹10,000 to a legend. How do you want to write the final chapter?"*`,
    condition: (s) => s.valuation >= 100_00_00_000 && !s.endlessMode && !s.ending,
    isUrgent: true,
    choices: [
      {
        id: 'ending_ipo',
        label: 'Ring the Bell — Go Public (IPO)',
        hint: 'Public market glory & historic ticker.',
        effectsPreview: ['IPO Ending', 'Founder Chronicle & Score'],
        effect: () => ({
          summary: 'Confetti rains over Dalal Street as your startup lists at a blockbuster premium!',
          triggerEnding: 'ipo',
        }),
      },
      {
        id: 'ending_acquisition',
        label: 'Mega Strategic Acquisition',
        hint: 'Historic multi-hundred-crore cash exit.',
        effectsPreview: ['Acquisition Ending', 'Maximum Payout'],
        effect: () => ({
          summary: 'A landmark global deal makes headlines across every financial front page.',
          triggerEnding: 'acquisition',
        }),
      },
      {
        id: 'ending_bootstrap',
        label: 'Stay Independent — Dividend King',
        hint: 'Own your destiny, pay forever.',
        effectsPreview: ['Bootstrap King Ending', 'Pure Freedom'],
        effect: () => ({
          summary: 'No bells, no quarterly circus—just soaring profits and fiercely proud builders.',
          triggerEnding: 'bootstrap',
        }),
      },
    ],
  },
];

export function pickNextStoryEvent(state: GameState): StoryEvent | null {
  // Give the player at least 2 weeks to breathe & play between story scenes (except Day Zero)
  const lastLogWeek = state.storyLog[0]?.week;
  if (lastLogWeek !== undefined && state.week - lastLogWeek < 2) {
    // Always allow the grand ₹100 Cr finale immediately when reached
    const finale = STORY_EVENTS.find((e) => e.id === 'act5_unicorn_finale');
    if (finale && !state.triggeredEventIds.includes(finale.id) && finale.condition(state)) {
      return finale;
    }
    return null;
  }

  for (const ev of STORY_EVENTS) {
    if (state.triggeredEventIds.includes(ev.id)) continue;
    if (ev.condition(state)) {
      return ev;
    }
  }
  return null;
}
