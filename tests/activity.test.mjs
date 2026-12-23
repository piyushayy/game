import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
const load=async entry=>{const r=await build({entryPoints:[entry],bundle:true,platform:'node',format:'esm',write:false,logLevel:'silent'});return import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));};
const activity=await load('src/game/activity.ts'), engine=await load('src/game/engine.ts'), map=await load('src/game/world/map.ts'),storage=await load('src/game/storage.ts');
const fresh=()=>{const s=engine.createNewGame('WorkCo','Founder','saas');return engine.applyStoryChoice(s,s.pendingEvent.choices[0]);};
function staffed(){const s=fresh();const emp={...s.candidates[0],id:'worker',role:'engineer',skill:80,morale:90,energy:95,loyalty:75};return {...s,employees:[emp],cash:100_000};}
function tickWork(s){return activity.advanceAssignments({...s,week:s.week+1});}

for(let tier=0;tier<5;tier++)test(`every seated NPC can be approached in office tier ${tier}`,()=>{
  const world=map.makeOfficeMap(tier),roster=Array.from({length:world.desks.length},(_,i)=>({id:`npc-${i}`,name:`Employee ${i}`}));
  const targets=map.employeeTargets(world,roster);assert.equal(targets.length,roster.length);
  for(const target of targets){assert.ok(map.canWalk(world,target.approach));const path=map.findPath(world,world.spawn,target.approach);assert.ok(path.length);assert.ok(map.distance(path.at(-1),target.approach)<24);assert.equal(map.nearestTarget(world,targets,target.approach)?.id,target.id);assert.equal(map.targetAt(world,targets,{x:target.point.x,y:target.point.y-10})?.id,target.id);}
});

test('work assignment validates product, prevents duplicate starts, and completes exactly once',()=>{
  let s=staffed(), before=s;
  assert.equal(activity.assignEmployeeWork(s,'missing','build',s.products[0].id),s);
  assert.equal(activity.assignEmployeeWork(s,'worker','build','invalid').employees[0].assignment,undefined);
  s=activity.assignEmployeeWork(s,'worker','build',s.products[0].id);assert.equal(s.employees[0].assignment.progress,0);assert.equal(before.employees[0].assignment,undefined);
  assert.equal(activity.routineFactor(s.employees[0]),0.5);
  assert.equal(activity.assignEmployeeWork(s,'worker','care').employees[0].assignment.kind,'build');
  for(let i=0;i<6&&s.employees[0].assignment;i++)s=tickWork(s);
  assert.equal(s.completedWorkCount,1);assert.equal(s.employees[0].assignment,undefined);assert.equal(s.products[0].progress,before.products[0].progress+18);assert.equal(s.workLog.length,1);assert.equal(activity.routineFactor(s.employees[0]),1);
  s=tickWork(s);assert.equal(s.completedWorkCount,1);
});

test('assignment uses a real engine week, charges payroll, reduces energy and preserves progress',()=>{
  let s=staffed();s=activity.assignEmployeeWork(s,'worker','qa',s.products[0].id);const initialEnergy=s.employees[0].energy;const n=engine.advanceWeek(s);
  assert.equal(n.week,s.week+1);assert.equal(n.lastWeekSalaryCost,s.employees[0].salaryPerWeek);assert.ok(n.employees[0].assignment.progress>0);assert.ok(n.employees[0].energy<initialEnergy);assert.equal(s.employees[0].assignment.progress,0);
});

test('canceling work forfeits progress and restarting does not duplicate rewards',()=>{
  let s=staffed();s=activity.assignEmployeeWork(s,'worker','care');s=tickWork(s);assert.ok(s.employees[0].assignment.progress>0);
  s=activity.cancelEmployeeWork(s,'worker');assert.equal(s.completedWorkCount,0);s=activity.assignEmployeeWork(s,'worker','care');assert.equal(s.employees[0].assignment.progress,0);
});

test('exhausted employees cannot start productive work; recovery consumes a week and has no mission credit',()=>{
  let s=staffed();s.employees[0].energy=12;
  assert.equal(activity.assignEmployeeWork(s,'worker','care').employees[0].assignment,undefined);
  s=engine.employeeAction(s,'worker','rest');assert.equal(s.employees[0].assignment.kind,'recovery');assert.equal(s.employees[0].energy,12);assert.equal(activity.routineFactor(s.employees[0]),0);
  s=tickWork(s);assert.equal(s.employees[0].assignment,undefined);assert.equal(s.employees[0].energy,47);assert.equal(s.completedWorkCount,0);
});

test('team check-in spends energy and is limited to once per employee per week',()=>{
  const s=staffed(),next=activity.checkInEmployee(s,'worker');assert.equal(next.founderEnergy,s.founderEnergy-4);assert.equal(next.employees[0].morale,96);assert.equal(next.employees[0].loyalty,78);assert.equal(activity.checkInEmployee(next,'worker').founderEnergy,next.founderEnergy);
  const after=activity.checkInEmployee({...next,week:next.week+1},'worker');assert.equal(after.founderEnergy,next.founderEnergy-4);
});

test('mission rewards require completion, cannot be claimed twice and do not count as sales',()=>{
  const s=staffed();assert.equal(activity.claimMission(s,'delegate').cash,s.cash);const n=activity.claimMission(s,'hire');assert.equal(n.cash,s.cash+1500);assert.equal(n.totalRevenueEarned,s.totalRevenueEarned);assert.ok(n.claimedMissionIds.includes('hire'));assert.equal(activity.claimMission(n,'hire'),n);
  const blocked={...s,pendingEvent:engine.createNewGame('X','Y','saas').pendingEvent};assert.equal(activity.claimMission(blocked,'hire'),blocked);
});

test('previous saves migrate and task, mission and check-in progress survive storage',()=>{
  const old=staffed();delete old.completedWorkCount;delete old.claimedMissionIds;delete old.workLog;
  let s=engine.hydrateSavedState(old);assert.equal(s.completedWorkCount,0);assert.deepEqual(s.claimedMissionIds,[]);assert.deepEqual(s.workLog,[]);
  s=activity.claimMission(s,'hire');s=activity.checkInEmployee(s,'worker');s=activity.assignEmployeeWork(s,'worker','outreach',s.products[0].id);s=tickWork(s);
  const data=new Map();globalThis.localStorage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k)};
  assert.ok(storage.saveGame(s));const r=engine.hydrateSavedState(storage.loadGameRaw());assert.deepEqual(r.claimedMissionIds,s.claimedMissionIds);assert.deepEqual(r.employees[0].assignment,s.employees[0].assignment);assert.equal(r.employees[0].lastCheckInWeek,s.employees[0].lastCheckInWeek);assert.equal(r.speed,0);
});

test('a task cannot advance twice in the same week',()=>{
  let s=staffed();s=activity.assignEmployeeWork(s,'worker','qa',s.products[0].id);assert.equal(activity.advanceAssignments(s).employees[0].assignment.progress,0);
  const n=tickWork(s);assert.equal(activity.advanceAssignments(n).employees[0].assignment.progress,n.employees[0].assignment.progress);assert.equal(activity.advanceAssignments(n).employees[0].energy,n.employees[0].energy);
});
