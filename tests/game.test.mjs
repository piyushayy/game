import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

async function loadSource(entry){
  const result=await build({entryPoints:[entry],bundle:true,platform:'node',format:'esm',write:false,logLevel:'silent'});
  return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
}
const map=await loadSource('src/game/world/map.ts');
const engine=await loadSource('src/game/engine.ts');
const storage=await loadSource('src/game/storage.ts');
const opened=(sector='saas')=>{const state=engine.createNewGame('TestCo','Founder',sector);return engine.applyStoryChoice(state,state.pendingEvent.choices[0]);};

for(let tier=0;tier<5;tier++){
  test(`office tier ${tier}: capacity, collision and every station reachable`,()=>{
    const world=map.makeOfficeMap(tier);
    assert.equal(world.desks.length,[2,5,10,18,30][tier]);
    assert.ok(map.canWalk(world,world.spawn));
    for(const station of world.stations){
      assert.ok(!map.canWalk(world,{x:station.rect.x+station.rect.w/2,y:station.rect.y+station.rect.h/2}));
      assert.equal(map.stationAt(world,{x:station.rect.x+station.rect.w/2,y:station.rect.y+station.rect.h/2})?.id,station.id);
      assert.ok(map.canWalk(world,station.approach));
      for(const start of [world.spawn,...world.stations.map(s=>s.approach)]){
        const path=map.findPath(world,start,station.approach);
        assert.ok(path.length,`Unreachable ${station.id} from ${JSON.stringify(start)}`);
        assert.ok(map.distance(path.at(-1),station.approach)<24);
        let p=start;
        for(const q of path){
          assert.ok(map.canWalk(world,q));
          const d=map.distance(p,q); // sample movement at the same collision granularity as the game loop
          const steps=Math.max(1,Math.ceil(d/2));
          for(let n=1;n<=steps;n++)assert.ok(map.canWalk(world,{x:p.x+(q.x-p.x)*n/steps,y:p.y+(q.y-p.y)*n/steps}));
          p=q;
        }
      }
    }
    assert.deepEqual(map.movePlayer(world,{x:20,y:155},{x:-4,y:0}),{x:20,y:155});
  });
}

test('opening event pauses progression, coding launches a product exactly once',()=>{
  const fresh=engine.createNewGame('TestCo','Founder','saas');
  assert.equal(fresh.cash,10000);assert.ok(fresh.pendingEvent);assert.equal(engine.advanceWeek(fresh),fresh);
  let s=engine.applyStoryChoice(fresh,fresh.pendingEvent.choices[0]);
  assert.equal(s.pendingEvent,null);assert.equal(s.products[0].progress,56);assert.equal(s.founderEnergy,90);
  for(let i=0;i<3;i++)s=engine.hustleFounderSprint(s);
  assert.equal(s.products[0].progress,100);assert.equal(s.products[0].launched,true);assert.equal(s.founderEnergy,54);
  const previous=s; s=engine.hustleFounderSprint(s);assert.equal(s.products[0].launchWeek,previous.products[0].launchWeek);assert.ok(s.products[0].bugs<previous.products[0].bugs);
});

test('gig pays once, consumes energy, and hiring consumes salary and adds staff',()=>{
  let s=opened();const gig=s.gigs[0];const before=s;s=engine.takeGig(s,gig.id);
  assert.equal(s.cash,before.cash+gig.payout);assert.equal(s.founderEnergy,before.founderEnergy-gig.energyCost);assert.ok(!s.gigs.some(g=>g.id===gig.id));
  assert.equal(engine.takeGig(s,gig.id),s);
  const candidate=s.candidates.find(c=>c.salaryPerWeek<=s.cash);assert.ok(candidate);
  const cash=s.cash;s=engine.hireEmployee(s,candidate.id);assert.equal(s.cash,cash-candidate.salaryPerWeek);assert.ok(s.employees.some(e=>e.id===candidate.id));
});

test('weekly progression across all five sectors remains finite and bounded',()=>{
  for(const sector of ['saas','d2c','fintech','edtech','ai']){
    let s=opened(sector);
    for(let i=0;i<3;i++)s=engine.hustleFounderSprint(s);
    for(let i=0;i<45;i++){
      if(s.ending)break;
      if(s.pendingEvent){const choice=s.pendingEvent.choices.find(c=>(!c.costCash||c.costCash<=s.cash)&&(!c.requiresFlag||s.storyFlags.includes(c.requiresFlag)));assert.ok(choice);s=engine.applyStoryChoice(s,choice);}
      else s=engine.advanceWeek(s);
      for(const k of ['cash','valuation','founderEnergy','founderEquity','playerMarketShare','lastWeekNet'])assert.ok(Number.isFinite(s[k]),`${sector}: ${k}`);
      assert.ok(s.founderEnergy>=0&&s.founderEnergy<=100);assert.ok(s.playerMarketShare>=0&&s.playerMarketShare<=100);
      for(const p of s.products){assert.ok(p.progress>=0&&p.progress<=100);assert.ok(p.users>=0);}
    }
  }
});

test('saved game preserves pending story and restores paused',()=>{
  const data=new Map();globalThis.localStorage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k)};
  let s=engine.createNewGame('SaveTest','Founder','edtech');assert.ok(storage.saveGame(s));assert.ok(storage.hasSavedGame());
  let r=engine.hydrateSavedState(storage.loadGameRaw());assert.equal(r.pendingEvent.id,s.pendingEvent.id);assert.equal(typeof r.pendingEvent.choices[0].effect,'function');
  s=engine.applyStoryChoice(r,r.pendingEvent.choices[0]);s=engine.hustleFounderSprint(s);assert.ok(storage.saveGame({...s,speed:4}));
  r=engine.hydrateSavedState(storage.loadGameRaw());assert.equal(r.products[0].progress,s.products[0].progress);assert.equal(r.speed,0);assert.equal(r.companyName,'SaveTest');storage.clearSavedGame();assert.equal(storage.hasSavedGame(),false);
});

const renderer=await loadSource('src/game/world/render.ts');
test('each office upgrade changes capacity and deducts the exact deposit',()=>{
  let s={...opened(),cash:100_000_000};
  for(let tier=1;tier<5;tier++){
    const required=engine.getOffice(tier).upgradeCost, prior=s.cash;
    s=engine.upgradeOffice(s);
    assert.equal(s.officeTier,tier);assert.equal(s.cash,prior-required);
    assert.equal(map.makeOfficeMap(tier).desks.length,engine.getOffice(tier).maxSeats);
  }
  assert.equal(engine.upgradeOffice(s),s);
});

test('renderer draws every station and full staff capacity at all office tiers',()=>{
  for(let tier=0;tier<5;tier++){
    const world=map.makeOfficeMap(tier), labels=[];let fills=0;
    const ctx={fillRect:(...args)=>{assert.ok(args.every(Number.isFinite));fills++;},strokeRect:(...args)=>assert.ok(args.every(Number.isFinite)),fillText:(value,x,y)=>{assert.ok(Number.isFinite(x)&&Number.isFinite(y));labels.push(value);}};
    const s=opened();s.officeTier=tier;s.employees=Array.from({length:world.desks.length},(_,i)=>({...s.candidates[i%s.candidates.length],id:`staff-${i}`}));
    renderer.renderRoom(ctx,world,s,world.spawn,[],world.stations[0],1200,true,1);
    assert.ok(fills>500);for(const station of world.stations)assert.ok(labels.includes(station.name.toUpperCase()));
  }
});
