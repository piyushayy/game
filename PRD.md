# Product Requirements Document (PRD)
# **Startup Tycoon: ₹10K to Unicorn**

| Field | Detail |
| :--- | :--- |
| **Title** | Startup Tycoon: ₹10K to Unicorn |
| **Genre** | Narrative Business Simulation / Tycoon Strategy (Web Browser) |
| **Platform** | Desktop & Mobile Web Browser (responsive HTML5/React SPA) |
| **Starting Capital** | ₹10,000 (100% Founder Equity, PG Room in Koramangala) |
| **End Goal** | Reach ₹100 Cr Valuation & choose an Ending (IPO, Acquisition, Bootstrap Dividend King, or Endless Mode) |
| **Session Length** | 25–45 minutes for a full run (with LocalStorage auto-save across sessions) |
| **Version** | v1.0 (MVP + Complete 5-Act Storyline) |

---

## 1. Vision & Product Philosophy

**Startup Tycoon: ₹10K to Unicorn** drops players into a tiny Bengaluru PG room with a second-hand laptop, a cup of roadside chai, and exactly **₹10,000** in savings. Unlike spreadsheet-heavy clickers, the game blends **tactile financial simulation** with a **grounded, witty 5-Act narrative** inspired by the real Indian startup ecosystem.

### Core Pillars
1. **Every Rupee Hurts & Matters Early:** Starting with ₹10,000 forces genuine hustle—taking freelance gigs, launching grassroots WhatsApp/LinkedIn campaigns, and deciding when to pay for cloud hosting vs. staying frugal.
2. **Real Tradeoffs, Not Free Upgrades:** Raising prices steals margin but boosts churn. Taking VC cash buys speed but costs equity and raises board pressure. Pushing sprints builds features faster but burns out employees.
3. **A Living Office & Cast:** A dynamic SVG office scene visually transforms from a cramped Koramangala PG room into a glass-tower Unicorn HQ populated by hired employees, while recurring characters and rivals react to your choices.
4. **Readable Numbers at a Glance:** Clear Indian numbering (`₹10,000`, `₹4.50L`, `₹12.80Cr`), live profit/burn breakdowns, runway meter, market share bars, and crisp charts without overwhelming tables.

---

## 2. Target Audience & Player Fantasy

- **Audience:** Casual-to-midcore strategy players, business/tech enthusiasts, students, founders, and fans of *Game Dev Tycoon*, *Software Inc.*, and *Startup Company*.
- **Player Fantasy:** *"I turned my last ₹10,000 into a category-defining company, outsmarted copycat competitors, kept my first loyal teammates with me, and walked into the boardroom on my own terms."*

---

## 3. Complete Storyline & Narrative Bible

### 3.1 Setting & Tone
- **Setting:** Bengaluru, India (Koramangala → Indiranagar → HSR Layout → Outer Ring Road).
- **Tone:** Sharp, warm, optimistic, lightly satirical of hustle culture and vanity metrics—celebrating real builders while poking fun at buzzword-heavy pitch decks.

### 3.2 Cast of Characters

#### Allies & Stakeholders
| Character | Role | Personality & Arc |
| :--- | :--- | :--- |
| **Aarav Nair** | College Friend & Unofficial Advisor | Loud, generous, chai-addicted optimist. Grounds the player early, offers honest sanity checks, and warns you when ego creeps in. |
| **Meera Krishnan** | First Key Hire / Design Prodigy | Pragmatic, fiercely talented, moonlighted to pay off student debt. Her loyalty is tested when big rivals try to poach her. |
| **Kavita Deshmukh** | Ex-Founder & Operator Angel | Blunt, numbers-first investor who respects unit economics over pitch fluff. Offers pivotal Angel/Seed terms with real mentorship. |
| **Arjun Rao** | Lead Growth / Enterprise Partner | Slick dealmaker who unlocks corporate buyers—but sometimes pushes aggressive growth tactics that challenge your ethics. |
| **Neha Verma** | Legal & Compliance Counsel | Calm realist who appears during the scaling crunch and regulatory storm, turning chaos into competitive advantage if trusted. |

#### Rival CEOs & Companies
| Company | CEO | Strategy | Archetype |
| :--- | :--- | :--- | :--- |
| **CopyCat Labs** | Vikram "Vicky" Malhotra | Clones trending products fast, buys loud PR, ships buggy MVPs. | The Hype Mimic (Early–Mid Threat) |
| **BlitzScale Tech** | Rohan Sethi | Flush with VC money, undercuts prices by 40–50%, aggressively poaches top staff. | The Cash Burner (Mid–Late Threat) |
| **LegacySoft India** | Suresh Kulkarni | Slow giant with massive enterprise lock-in and deep cash reserves. | The Incumbent (Late Boss) |

### 3.3 Five-Act Story Structure

```mermaid
flowchart LR
    A1["Act I: PG Room Hustle<br/>₹10K to ₹1L Val"] --> A2["Act II: Ramen Profit<br/>₹1L to ₹15L Val"]
    A2 --> A3["Act III: Scaling Crunch<br/>₹15L to ₹2Cr Val"]
    A3 --> A4["Act IV: War Room<br/>₹2Cr to ₹25Cr Val"]
    A4 --> A5["Act V: Unicorn Horizon<br/>₹25Cr to ₹100Cr+"]
```

#### **Act I — The PG Room Hustle** *(Week 1+ | Target: First Product Launched & ₹1,00,000 Valuation)*
- **Opening Scene ("Day Zero"):** Rain taps the window of Room 304 in Koramangala. Your bank app shows **₹10,000**. Aarav slides over a cutting chai: *"One month's rent left. Quit dreaming or ship v1 this week?"*
  - *Choice shapes starting perk:* Fast Prototype (+MVP progress), Grassroots Buzz (+hype & initial users), or Lean Cash Reserve (+₹2,500 side gig lead).
- **Key Beats:**
  1. **The Cloud Hosting Bill:** Your free tier is dying before launch. Pay ₹2,500 for reliable cloud, patch it with a risky hack, or ask Aarav for an old server box.
  2. **First Freelance Temptation:** A neighborhood bakery/clinic offers ₹12,000 for a quick project. Take the cash detour or stay laser-focused on your flagship MVP.
  3. **Enter CopyCat Labs:** Vikram posts a LinkedIn carousel *suspiciously* identical to your landing page. Respond with a savage public teardown, quietly ship faster, or invite him for coffee to read his plan.
  4. **Meera's Portfolio:** A brilliant designer emails offering to help part-time for low cash + equity/respect. Bring her aboard (`helped_meera` flag) or stay solo to protect cash.
- **Act Transition:** Your first product crosses launch & you hit ₹1L valuation. Time to leave the bed-desk behind.

#### **Act II — First Revenue & Ramen Profitability** *(Target: ₹15,00,000 Valuation)*
- **Setting Upgrade:** Shared Co-Working Desk (buzzing espresso machine, sticky-note walls).
- **Key Beats:**
  1. **The Viral Spike:** A niche creator mentions your product. Servers tremble! Scale infrastructure fast (₹8,000), put up a waitlist for exclusivity (+hype, −short-term cash), or personally onboard top users (+retention, −founder energy).
  2. **Third Wave Coffee with Kavita:** Operator Angel Kavita Deshmukh notices your retention curve. **Take ₹15L for 12% equity** (`angel_kavita` flag), **Negotiate harder** (risky roll for ₹18L at 10% or worse terms), or **Stay Bootstrapped** (`bootstrapped` flag, +pride, +morale, +equity).
  3. **First Price Pushback:** Early loyal users complain when you nudge pricing upward. Grandfather early adopters (+brand trust), hold firm (+revenue), or launch a pro tier (+quality demand).
  4. **CopyCat's Fake Metrics:** Vikram raises noise funding on inflated user counts. Expose the vanity metrics, ignore the drama and ship v2, or buy targeted ads targeting his disappointed users.
- **Act Transition:** Valuation crosses ₹15L. Your inbox stops being rejection templates and starts holding investor cold emails.

#### **Act III — The Scaling Crunch** *(Target: ₹2,00,00,000 / ₹2 Cr Valuation)*
- **Setting Upgrade:** Boutique Indiranagar Office (plants, standing desks, real whiteboard war room).
- **Key Beats:**
  1. **BlitzScale Enters the Ring:** Rohan Sethi raises massive VC cash and slashes pricing to steal your segment. Match their price war (burns cash), double down on UX & support (defends loyal base), or pivot upmarket to enterprise buyers.
  2. **The Peak-Day Outage:** Right during a major festival traffic surge, checkout/API stalls. Pull an all-nighter patch (burns team energy), issue transparent refunds + postmortem (`transparent_leader` flag, boosts trust massively), or blame the cloud provider (short-term save, reputation risk).
  3. **The Data Shortcut:** Arjun proposes scraping competitor leads / selling anonymized usage insights for a quick ₹2,50,000 windfall. Approve (`dark_growth` flag), reject firmly (`ethical_data` flag), or build a slower opt-in analytics add-on.
  4. **Series A Crossroads:** Apex Ventures offers a massive capital injection (₹1.5 Cr) at the cost of board pressure and dilution. Accept, counter for founder-friendly control, or decline and ride profits.
  5. **Co-Founder / Team Burnout:** Late nights catch up. Aarav pulls you aside: *"People are sleeping under desks."* Fund a team offsite, hire Ops/HR relief, or push one more crunch week.
- **Act Transition:** ₹2 Cr valuation achieved. The press finally stops calling you a "small Bengaluru app."

#### **Act IV — War Room & Market Leader** *(Target: ₹25,00,00,000 / ₹25 Cr Valuation)*
- **Setting Upgrade:** Glass Tower Floor, HSR Layout (city skyline, conference pod, dedicated war room).
- **Key Beats:**
  1. **The Poaching Raid:** BlitzScale sends a double-salary offer to your top teammate (or Meera if hired!). Match salary + promotion, grant emotional equity/mission appeal (extra effective if `helped_meera` is set!), or let them go cleanly with a strong referral pipeline.
  2. **LegacySoft's Enterprise Lobby:** Suresh Kulkarni whispers doubts to corporate buyers about your "young startup" reliability. Invest in ISO/SOC compliance (guided by Neha), sign a marquee anchor client at a discount, or launch a bold comparison campaign.
  3. **The Regulatory Storm:** New data-privacy & fintech/AI guidelines hit the industry overnight. Pay early to become the certified gold standard (`compliance_leader` flag), scramble with minimum patches, or delay enterprise expansion while lobbying via an industry body.
  4. **The CopyCat Implosion:** Vikram's hype bubble finally bursts—his team quits and his product stalls. **Acqui-hire his best engineers**, **buy his remaining user base**, or **extend a gracious truce** (unlocking an unexpected ally!).
  5. **The Unsolicited Buyout:** A global conglomerate drops a massive cash offer on the table to buy you out early. Take the tempting early win (triggers **Early Exit Ending**), use it as leverage for higher valuation, or tear it up in front of the team (+huge morale & hype!).
- **Act Transition:** ₹25 Cr valuation reached. The final ascent to ₹100 Cr begins.

#### **Act V — The Unicorn Horizon** *(Target: ₹100,00,00,000 / ₹100 Cr Valuation & Finale)*
- **Setting Upgrade:** Unicorn HQ, Outer Ring Road (iconic campus skyline, townhall amphitheater).
- **Key Beats:**
  1. **The BlitzScale Reckoning:** Funding winter hits. Rohan's burn rate catches up—acquire BlitzScale at a steep discount, outlast them profitably, or poach their top sales org.
  2. **The Boardroom Reckoning:** Stakeholders review your Story Flags (`bootstrapped`, `ethical_data`, `transparent_leader`, `helped_meera`, `dark_growth`, `angel_kavita`). Each past decision pays off dramatically in reputation, valuation multiple, and morale!
  3. **The Grand Finale — Choose Your Legacy (Endings):**
     - **Bell Ringing IPO (Public Market Legend):** Ring the NSE/BSE bell with high governance, brand trust, and public valuation.
     - **Strategic Acquisition (Mega Exit):** Cash out at a huge multiplier based on tech quality & market share.
     - **Bootstrap Dividend King (Independent Icon):** Retain maximum founder equity, generate sustainable cash dividends forever.
     - **Continue in Endless Mode:** Keep building past ₹100 Cr to ₹1,000 Cr+ and dominate 80%+ market share!
  - *(Fail State)* **Bankruptcy / Runway Exhausted:** If cash remains below `-₹25,000` (beyond emergency credit) and the company cannot recover, an empathetic **Postmortem Epilogue** displays lessons learned and a one-click **Restart Run**.

---

## 4. Core Gameplay Systems & Balancing

### 4.1 Time & Control Loop
- **Hybrid Simulation Clock:** Runs in **Weeks** (1 game week ≈ 3.5 seconds at `1x`, faster at `2x` / `4x`).
- **Pause & Step Controls:** Players can pause at any time (`Space`), adjust speed (`Pause / 1x / 2x / 4x`), or click **`+1 Week`** to advance immediately when making calculated decisions.
- **Auto-Pause on Story Events:** Critical narrative decision cards gently pause the clock so players never lose money while reading dialogue.

### 4.2 Starting Sector Selection (Replayability)
At New Game, players enter their **Company Name**, **Founder Name**, and pick 1 of 5 sectors:

| Sector | Starter Product | Characteristics |
| :--- | :--- | :--- |
| **SaaS** (`CloudFlow`) | Task & Billing Suite | Balanced churn, steady MRR, strong enterprise upside |
| **D2C** (`BharatCart`) | Everyday Goods Brand | High marketing leverage, viral swings, faster initial sales |
| **FinTech** (`PaisaFlow`) | SME Payments & Ledger | High ARPU, strict trust & bug sensitivity |
| **EdTech** (`SkillSetu`) | Career Cohort Platform | Strong community buzz, medium ARPU, sensitive to hype |
| **AI Tools** (`IndiAI`) | Copilot & Workflow AI | Highest valuation multiple & hype, higher cloud/server cost |

### 4.3 Economy & Financial Formulas
- **Starting State:** Cash = `₹10,000`, Equity = `100%`, Office = `PG Room` (`₹0/wk` rent, `2` seats), Founder Energy = `100%`, Brand Trust = `50`, Valuation = `₹25,000`.
- **Weekly Revenue:**
  $$\text{Revenue} = \sum_{\text{launched products}} (\text{Active Users} \times \text{Weekly ARPU}) + \text{Enterprise Bonus} + \text{Side Gigs}$$
- **Weekly Expenses:**
  $$\text{Expenses} = \text{Office Rent} + \sum \text{Salaries} + \text{Cloud Cost}(\text{Users, Sector}) + \text{Active Marketing}$$
- **Valuation Model:**
  $$\text{Valuation} = \max\Big(\text{Cash}, \; \text{Annualized Rev} \times \text{Sector Multiple} \times \text{Quality/Trust Mod} + \text{Hype Bonus}\Big)$$
  *(Floor rises smoothly with launched product quality, active user base, and investor rounds.)*
- **Runway:** Calculated live as `Cash / abs(Net Burn)` when burning cash, or `"Profitable"` when net positive.
- **Emergency Credit Line:** If cash dips near ₹0, players can draw a temporary high-interest founder credit line (capped, adds weekly interest) to survive tight sprints—never creating a softlock too early.

### 4.4 Employees & Team Roles
| Role | Primary Impact | Secondary Impact |
| :--- | :--- | :--- |
| **Engineer** | +Product Dev Speed | −Bug Generation / Faster Bug Fixes |
| **Designer** | +UX & Quality Polish | +Conversion & User Retention |
| **Marketer** | +Weekly Organic Users | +Campaign ROI & Hype |
| **Sales** | +ARPU & Enterprise Deals | +Market Share Capture |
| **Ops / HR** | −Team Burnout Rate | −Cloud Waste & +Morale Recovery |

- **Traits:** Each candidate rolls 1 flavor trait (e.g., *10x Coder*, *Night Owl*, *Chai Lover*, *Frugal Hacker*, *Growth Ace*, *Mentor*, *Perfectionist*) that adds a tangible modifier.
- **Candidate Pool:** 4–5 candidates displayed; refreshable for a small fee (scaled by office tier).
- **Employee Actions:** Hire, Give Bonus (+morale, +loyalty), Train (+skill), Rest (+energy), Fire (severance cost + minor morale hit).

### 4.5 Product Development & R&D
- **Up to 4 Active Products** (Tier 1 MVP → Tier 4 Flagship). Only the starter Tier 1 product is available at ₹10,000; higher tiers unlock with team capacity and valuation.
- **Sprint Focus Selector per Product:** `Ship Features`, `Fix Bugs`, `Polish UX`.
- **Dynamic Pricing Slider:** Players set `Price` relative to market fair value (`0.5×` budget penetrator → `2.0×` premium). Directly affects conversion, churn, and ARPU!
- **R&D Tech Tree (6–8 Upgrades):**
  - *CI/CD Pipeline* (−30% bug rate)
  - *Auto-Scaling Cloud* (−25% cloud cost)
  - *Referral Engine* (+35% organic growth)
  - *AI Support Bot* (+15% retention, −10% ops load)
  - *SOC-2 / ISO Compliance* (+25% enterprise ARPU & shield vs. regulatory storms)
  - *Brand Moat* (+30% rival defense & valuation multiple)
  - *Analytics Engine* (+20% marketing campaign ROI)
  - *Esop Loyalty Program* (−35% poaching & resignation risk)

### 4.6 Marketing & Hustle Board
- **Freelance Side-Gigs (Early Game Lifeline):** Instant or 1-week contracts earning ₹4,000–₹25,000 at the cost of Founder Energy (and slight product focus slowdown), preventing the player from getting stuck at ₹10,000.
- **Scaled Campaigns:**
  - *LinkedIn Build-in-Public Thread* (₹0, costs Founder Energy)
  - *WhatsApp & Reddit Community Hustle* (₹600)
  - *Campus Ambassador Drive* (₹4,000)
  - *Creator / Reel Collaborations* (₹18,000)
  - *Startup Summit Booth* (₹75,000)
  - *National Digital Blitz* (₹4,50,000)

### 4.7 Rival AI & Market Share
- Total addressable market is shared across **You**, **CopyCat Labs**, **BlitzScale Tech**, **LegacySoft India**, and **Untapped Market**.
- Each week, rivals adapt cash, product quality, price aggression, and market share—emitting concise live news tickers (e.g., *"CopyCat Labs launched a flashy clone — market hype up, stability low."*).
- **Direct Competitive Moves:** *PR Counter-Punch*, *Match/Undercut Price*, *Quality Benchmark Study*, *Poach Rival Talent*, *Acquire Rival* (when valuation exceeds rival significantly).

### 4.8 Fundraising, Equity & Office Progression
- **5 Office Tiers:** PG Room (`₹0/wk`, 2 seats) → Shared Co-Work (`₹2,500/wk`, 5 seats) → Indiranagar Office (`₹12,000/wk`, 10 seats) → HSR Glass Tower (`₹38,000/wk`, 18 seats) → Unicorn HQ (`₹95,000/wk`, 30 seats).
- **4 Funding Rounds:** Angel (₹15L), Seed (₹80L), Series A (₹4Cr), Series B (₹18Cr) — unlocked by valuation & traction, offering choices between conservative operator investors and aggressive growth VCs.

---

## 5. UX, Visual Direction & Audio

### 5.1 Design Language
- **Palette:** Warm Cream Executive canvas (`#F7F5F0`), crisp white cards (`#FFFFFF`), ink charcoal text (`#111827`), muted slate secondary text (`#64748B`), **Emerald** (`#059669`) for cash/revenue/profit, **Saffron Amber** (`#D97706`) for Indian startup warmth/₹10K milestones, **Indigo** (`#4F46E5`) for product/R&D, **Crimson** (`#DC2626`) for burn/crisis.
- **Typography:** Clean modern sans (`Plus Jakarta Sans` / `Inter` fallback) with `tabular-nums` on every financial counter so numbers never jitter.
- **Spatial Layout:**
  - **Top HUD Bar:** Company Name & Chapter pill, Cash (with Δ/wk), Valuation (with progress bar to ₹100Cr), Active Users, Brand Trust/Morale, Founder Equity, Time Controls (`Pause / 1x / 2x / 4x / +1W`), Sound Toggle, Save/Menu.
  - **Compact Left Navigation Rail (or Bottom Tabs on Mobile):**
    1. `HQ & Overview` (Living SVG office + Cash/Valuation Charts + Quick Hustle Actions + Live News Feed)
    2. `Team` (Current Roster + Candidate Pool + Actions)
    3. `Products & R&D` (Pipeline, Sprint Focus, Pricing Slider, Tech Tree)
    4. `Market & Growth` (Campaigns, Freelance Gigs, Market Share & Rival Actions)
    5. `Funding & Office` (Cap Table, Investor Rounds, Loans, Office Upgrades)
    6. `Story Log` (Act Progress, Story Flags, Decision History)
  - **Modal Overlay Layer:** High-craft **Story Decision Card** (speaker portrait badge, dialogue, preview effect badges, keyboard-friendly selection), **Milestone / Act Celebration Banner**, and **Ending Founder Chronicle**.

### 5.2 Living HQ Scene (Signature Visual)
An evolving inline SVG room illustration at the top of `HQ & Overview` that visually upgrades across all 5 office tiers:
- **PG Room:** Ceiling fan, window with Bengaluru rain, tubelight, wooden bed, plastic chair, glowing laptop, steaming chai cup.
- **Co-Working:** Shared oak desk, warm pendant lamps, coffee bar, potted monstera, sticky-note wall.
- **Indiranagar Office:** Glass partition, standing desks, big whiteboard with growth chart, bean bag.
- **HSR Glass Tower:** Panoramic skyline view, sleek workstations, conference pod, plants.
- **Unicorn HQ:** Grand illuminated campus lounge, giant LED valuation board, celebration confetti on milestones.
- Hired employees appear dynamically as friendly seated avatars with subtle idle bobbing and colored role badges!

### 5.3 Procedural Web Audio (Zero External Assets)
Lightweight Web Audio API synthesizer with mute toggle:
- Crisp coin/chime on revenue ticks and gig payouts
- Soft tactile tap on UI tabs & hires
- Rising major chord on product launches & Act transitions
- Low tense pulse on crisis story cards
- Celebration arpeggio on Unicorn / IPO endings

---

## 6. Technical Architecture

- **Stack:** Vite + React 18 + TypeScript + Tailwind CSS + Lucide Icons
- **State Management:** Deterministic pure-function simulation engine (`src/game/engine.ts`) decoupled from React UI, driven by `useReducer` / centralized state store with weekly tick updates and immutable snapshots.
- **Persistence:** Auto-save every few weeks + on key actions to `localStorage` (`startup_tycoon_save_v1`). Includes Save Export/Import JSON and safe Reset.
- **Directory Structure:**
  ```
  d:\game/
  ├── PRD.md
  ├── index.html
  ├── package.json
  ├── src/
  │   ├── main.tsx
  │   ├── index.css
  │   ├── App.tsx
  │   ├── game/
  │   │   ├── types.ts        # Complete TypeScript models
  │   │   ├── format.ts       # INR formatting (₹10,000 / ₹1.2L / ₹4.5Cr)
  │   │   ├── data.ts         # Sectors, offices, R&D, campaigns, gigs, names, traits
  │   │   ├── story.ts        # 5-Act storyline events, speakers, flags, endings
  │   │   ├── engine.ts       # Simulation tick, rival AI, valuation, actions
  │   │   ├── audio.ts        # Web Audio procedural SFX
  │   │   └── storage.ts      # LocalStorage save/load
  │   └── components/
  │       ├── StartScreen.tsx
  │       ├── TopBar.tsx
  │       ├── OfficeScene.tsx # Evolving animated SVG HQ
  │       ├── Charts.tsx      # Crisp SVG sparklines, area charts, cap table donut
  │       ├── DashboardView.tsx
  │       ├── TeamView.tsx
  │       ├── ProductsView.tsx
  │       ├── MarketView.tsx
  │       ├── FundingView.tsx
  │       ├── StoryLogView.tsx
  │       ├── EventModal.tsx
  │       └── EndingModal.tsx
  ```

---

## 7. Success Criteria & Verification Plan

1. **Playable Start-to-Finish Loop:** Player launches with ₹10,000, takes a gig or runs a ₹0 LinkedIn hustle, ships their first product, hires Meera/employees, survives early burn, beats or negotiates with rivals, raises or bootstraps, experiences Acts I–V story beats, and can reach an Ending.
2. **Zero Simulation Bugs:** No `NaN`, runaway infinity values, negative seat crashes, stuck modals, or unpayable deadlocks on week 1.
3. **Production Build & Visual Verification:** `npm.cmd run build` passes cleanly with zero TypeScript errors, followed by a live browser playthrough check across desktop viewports inspecting layout, contrast, responsiveness, SVG HQ upgrades, charts, story event modals, and financial updates.
4. **Future Post-v1 Roadmap:** Co-founder multiplayer leaderboard, custom stock ticker / quarterly earnings call minigame, city expansion (Mumbai / Delhi / Global), soundscape ambient rain/office lo-fi mode, achievement badges.
