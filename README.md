# Startup Tycoon — 2D Playable HQ

A browser-based Indian startup simulation. Start with ₹10,000 in Room 304 and grow into a unicorn. The original five-act narrative, products, fundraising, staff, rivals, and financial simulation are preserved. The animated 2D office now connects directly to these systems.

## Run locally

Prerequisites: Node.js 20+ and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. No server database, API keys, or third-party account is required to play.

```sh
npm test       # map reachability, collision, economy, story and save checks
npm run build  # TypeScript check and optimized production files in dist/
npm run preview
```

## How to play

- Select a sector and name your company. Choose a Day Zero story option.
- **WASD / arrow keys:** move while the office canvas is focused.
- **E / Enter:** interact with the nearby station. Click a station or use the station buttons to walk there and interact. Clicking open floor moves the founder. Escape cancels the route.
- **Space:** play/pause the business simulation. `+1W` advances one week. Each week has real business costs and restores up to 9 founder energy.
- **Dev desk:** code an MVP (+16 progress, −12 energy), or improve a launched product.
- **Client board:** take a freelance gig to earn cash.
- **Hiring, Marketing, Investor and Noticeboard:** open the corresponding simulation menus.
- **Rest / next week:** advance the business week (not a free energy refill).
- Touch devices have movement and interaction controls, too.

All five HQ tiers feature capacity-specific desks, distinct pixel palettes and office furnishings. Hired staff appear at desks. Existing saves retain their economy and story progress; choosing Continue restores a paused simulation. Founder position remains when switching management tabs, but resets after restarting or reloading the game.

## Architecture

- `src/game/engine.ts` — weekly economy, actions, state transitions.
- `src/game/story.ts` — story events and decisions.
- `src/game/world/map.ts` — geometry, stations, collision and breadth-first route finding.
- `src/game/world/render.ts` — original canvas pixel-art scene and characters.
- `src/components/OfficeScene.tsx` — game loop, input and station integration.
- `src/App.tsx` — transaction coordination, clock, persistence and management navigation.
- `tests/game.test.mjs` — automated test suite.

## Current scope

This is a playable single-player web vertical slice, not a shipped commercial game. The original management views remain available. It uses local browser saves, original procedural pixel artwork, and no external game engine. No Git remote is configured in this workspace. Full multi-act balance, playtesting across device/browser combinations, and a deployment workflow remain future work.

Optional browser smoke test (requires desktop Chrome and a running Vite server at `http://127.0.0.1:5173/`): `npm run test:browser`. Set `CHROME_PATH` if Chrome is installed elsewhere. The development environment used for this implementation blocked localhost browser connections, so this optional browser test was not successfully completed; the production build and automated logic/renderer tests were run locally.

## Stage 2 — Staff and missions (v1.1.0)

- Walk up to an employee or click their avatar/employee shortcut; press **E** to talk. The team screen also offers a conversation button. The simulation pauses while the conversation is open.
- Assign build, quality, outreach, customer care or a paid recovery week. Product-specific assignments use your chosen target product. Productive assignments reduce the employee's routine contribution to 50% and cost energy each week. Specialties improve work speed. Tasks complete on the weekly simulation clock and have real product/team effects.
- Talk to an employee once per week for 4 founder energy to improve morale and loyalty. Recovery takes a full simulated week instead of refilling energy instantly.
- Visit the mission board at the bottom-right of the office, or Missions in the navigation. Claim completed milestones for one-time cash grants. The work history records completed assignments.
- Existing browser saves migrate automatically. Mission claims, ongoing work and check-ins persist with the saved company.

### Windows quick start

Double-click `Play-Startup-Tycoon.bat` in the project folder. It starts Vite, opens the game in your default browser and installs dependencies only if missing. Keep the terminal open while playing. Node.js LTS and npm are required. Alternatively, run `npm ci` (first run) and `npm run dev -- --open` in the project folder. If port 5173 is occupied, use the actual URL printed by Vite.

The source repository is https://github.com/piyushayy/game. For a separate checkout, use `git clone https://github.com/piyushayy/game.git` and launch from that folder. Your save belongs to the browser and the exact local URL, so use the same address each time to keep progress.
