import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MutableRefObject, type PointerEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BriefcaseBusiness, Code2, Landmark, Megaphone, Moon, NotebookText, Users2 } from 'lucide-react';
import { getOffice } from '../game/engine';
import { ACT_META } from '../game/data';
import { formatINR } from '../game/format';
import type { GameState, GameTab } from '../game/types';
import { canWalk, distance, findPath, HEIGHT, makeOfficeMap, movePlayer, nearestStation, stationAt, WIDTH, type Point, type Station, type StationId } from '../game/world/map';
import { renderRoom } from '../game/world/render';

export type OfficePosition = { tier: number; point: Point } | null;
interface OfficeSceneProps {
  state: GameState;
  positionRef: MutableRefObject<OfficePosition>;
  onHustle: () => void;
  onTakeGig: (id:string) => void;
  onNavigate: (tab:GameTab)=>void;
  onStepWeek: ()=>void;
}
const icons = {code:Code2,gigs:BriefcaseBusiness,team:Users2,growth:Megaphone,funding:Landmark,rest:Moon,story:NotebookText};
const dirs:Record<string,Point>={KeyW:{x:0,y:-1},ArrowUp:{x:0,y:-1},KeyS:{x:0,y:1},ArrowDown:{x:0,y:1},KeyA:{x:-1,y:0},ArrowLeft:{x:-1,y:0},KeyD:{x:1,y:0},ArrowRight:{x:1,y:0}};
const tabs:Partial<Record<StationId,GameTab>>={team:'team',growth:'market',funding:'funding',story:'story'};

export function OfficeScene(props:OfficeSceneProps) {
  const {state,positionRef}=props;
  const map=useMemo(()=>makeOfficeMap(state.officeTier),[state.officeTier]);
  const office=getOffice(state.officeTier);
  const canvas=useRef<HTMLCanvasElement>(null);
  const latest=useRef(props);latest.current=props;
  const player=useRef<Point>(map.spawn);
  const route=useRef<Point[]>([]);
  const arrival=useRef<Station|null>(null);
  const keys=useRef(new Set<string>());
  const face=useRef(1);
  const [focused,setFocused]=useState<Station|undefined>(nearestStation(map,map.spawn));
  const [destination,setDestination]=useState<Station|null>(null);
  const [notice,setNotice]=useState('');
  const blocked=Boolean(state.pendingEvent||state.ending);
  const primary=state.products[0];
  const gig=state.gigs[0];
  const energy=Math.round(state.founderEnergy);
  const goal=ACT_META[state.act];

  const perform=(station:Station)=>{
    const {state:s,onHustle,onTakeGig,onNavigate,onStepWeek}=latest.current;
    if(s.pendingEvent||s.ending)return;
    if(station.id==='code'){
      if(s.founderEnergy<12){setNotice('Need 12 energy. Rest to advance a week and recover.');return;}
      onHustle();setNotice(s.products[0]?.launched?'Product improved.':'Coding sprint completed.');
    }else if(station.id==='gigs'){
      const g=s.gigs[0];if(!g){onNavigate('market');return;}
      if(s.founderEnergy<g.energyCost){setNotice(`Need ${g.energyCost} energy for this gig.`);return;}
      onTakeGig(g.id);setNotice(`${g.title} completed. +${formatINR(g.payout)}`);
    }else if(station.id==='rest'){onStepWeek();setNotice('A week has passed. Founder energy recovers by up to 9.');}
    else if(tabs[station.id])onNavigate(tabs[station.id]!);
  };
  const performRef=useRef(perform);performRef.current=perform;

  useEffect(()=>{
    const ctx=canvas.current?.getContext('2d');if(!ctx)return;
    const saved=positionRef.current;
    player.current=saved?.tier===map.tier&&canWalk(map,saved.point)?{...saved.point}:{...map.spawn};
    route.current=[];arrival.current=null;keys.current.clear();setDestination(null);setFocused(nearestStation(map,player.current));
    let frame=0,last=0,previousNear:Station|undefined;
    const tick=(time:number)=>{
      const dt=Math.min(.04,last?(time-last)/1000:0);last=time;
      const s=latest.current.state;
      const locked=Boolean(s.pendingEvent||s.ending);
      let walking=false;
      if(locked){keys.current.clear();route.current=[];if(arrival.current){arrival.current=null;setDestination(null);}}
      else{
        let dx=0,dy=0;
        for(const key of keys.current){dx+=dirs[key]?.x||0;dy+=dirs[key]?.y||0;}
        if(dx||dy){
          if(route.current.length||arrival.current){route.current=[];arrival.current=null;setDestination(null);}
          const length=Math.hypot(dx,dy);if(dx)face.current=Math.sign(dx);
          const next=movePlayer(map,player.current,{x:dx/length*105*dt,y:dy/length*105*dt});walking=distance(next,player.current)>.01;player.current=next;
        }else if(route.current.length){
          let remaining=145*dt;
          while(route.current.length&&remaining>0){
            const target=route.current[0];const d=distance(player.current,target);
            if(d<.01){route.current.shift();continue;}
            const travel=Math.min(remaining,d),delta={x:(target.x-player.current.x)*travel/d,y:(target.y-player.current.y)*travel/d};
            if(Math.abs(delta.x)>.1)face.current=Math.sign(delta.x);
            const next=movePlayer(map,player.current,delta);const moved=distance(next,player.current);
            if(moved<.001){route.current=[];arrival.current=null;setDestination(null);setNotice('Path blocked. Try clicking a clear aisle.');break;}
            player.current=next;walking=true;remaining-=travel;
            if(distance(next,target)<.2)route.current.shift();else if(moved<travel-.01)break;
          }
          if(!route.current.length&&arrival.current){const target=arrival.current;arrival.current=null;setDestination(null);if(distance(player.current,target.approach)<24)performRef.current(target);else setNotice('Move closer to the station.');}
        }
      }
      positionRef.current={tier:map.tier,point:player.current};
      const near=nearestStation(map,player.current);
      if(near?.id!==previousNear?.id){previousNear=near;setFocused(near);}
      renderRoom(ctx,map,s,player.current,route.current,near,time,walking,face.current);
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return()=>{cancelAnimationFrame(frame);keys.current.clear();};
  },[map,positionRef]);

  useEffect(()=>{if(!blocked)canvas.current?.focus({preventScroll:true});},[blocked,map]);
  useEffect(()=>{const clear=()=>keys.current.clear();window.addEventListener('blur',clear);return()=>window.removeEventListener('blur',clear);},[]);
  useEffect(()=>{if(!notice)return;const timer=window.setTimeout(()=>setNotice(''),3100);return()=>window.clearTimeout(timer);},[notice]);

  const walkTo=(target:Point,station?:Station)=>{
    if(blocked)return;
    keys.current.clear();
    const path=findPath(map,player.current,target);
    if(!path.length){setNotice('Move through the clear floor to reach this spot.');return;}
    arrival.current=station??null;route.current=path;setDestination(station??null);setNotice('');canvas.current?.focus({preventScroll:true});
  };
  const activateStation=(station:Station)=>{
    if(blocked)return;
    if(distance(player.current,station.approach)<24){route.current=[];arrival.current=null;setDestination(null);perform(station);canvas.current?.focus({preventScroll:true});}
    else walkTo(station.approach,station);
  };
  const onPointer=(event:PointerEvent<HTMLCanvasElement>)=>{
    if(blocked)return;
    const b=event.currentTarget.getBoundingClientRect();const p={x:(event.clientX-b.left)*WIDTH/b.width,y:(event.clientY-b.top)*HEIGHT/b.height};
    const station=stationAt(map,p);if(station)activateStation(station);else walkTo(p);
  };
  const onKeyDown=(e:KeyboardEvent<HTMLCanvasElement>)=>{
    if(dirs[e.code]){e.preventDefault();if(!blocked)keys.current.add(e.code);}
    if(e.code==='KeyE'||e.code==='Enter'){e.preventDefault();if(e.repeat||blocked)return;const station=nearestStation(map,player.current);if(station)activateStation(station);else setNotice('Walk to a workstation first.');}
    if(e.code==='Escape'){route.current=[];arrival.current=null;setDestination(null);keys.current.clear();}
  };
  const actionText=(id:StationId)=>id==='code'?primary?.launched?'Polish product':'Code sprint':id==='gigs'?gig?`Gig +${formatINR(gig.payout)}`:'Open gigs':id==='rest'?'Rest / next week':map.stations.find(s=>s.id===id)!.action;

  return <section className="game-hq" aria-label="Interactive 2D office">
    <div className="game-hq-header">
      <div><div className="game-kicker"><span className="game-live-dot"/> HQ · {office.location}</div><h2>{office.name}</h2></div>
      <div className="game-hq-stats"><div><span>Energy</span><strong>{energy}%</strong><div className="game-meter"><i style={{width:`${energy}%`}}/></div></div><div><span>Team</span><strong>{state.employees.length}/{office.maxSeats}</strong></div><div><span>Week</span><strong>{state.week}</strong></div></div>
    </div>
    <div className="game-objective"><div><span className="game-kicker">Current objective</span><strong>{!primary?.launched?`Launch ${primary?.name ?? 'your MVP'}`:`${goal.title} · Reach ${formatINR(goal.targetVal)}`}</strong></div><div className="game-objective-progress"><span>{primary?.launched?formatINR(state.valuation):`${Math.round(primary?.progress??0)}% complete`}</span><div className="game-meter"><i style={{width:`${primary?.launched?Math.min(100,state.valuation/goal.targetVal*100):primary?.progress??0}%`}}/></div></div></div>
    <div className="game-viewport">
      <canvas ref={canvas} width={WIDTH} height={HEIGHT} tabIndex={0} aria-label="2D office. Move with WASD or arrows, use E or Enter at a station, or click a workstation." onPointerDown={onPointer} onKeyDown={onKeyDown} onKeyUp={e=>keys.current.delete(e.code)} onBlur={()=>keys.current.clear()} />
      {blocked&&<div className="game-blocked">Decision in progress</div>}
    </div>
    <div className="game-status"><div className="game-status-main" aria-live="polite"><span className="game-status-dot"/><strong>{destination?`Walking to ${destination.name}`:notice|| (focused?`At ${focused.name} · Press E to ${actionText(focused.id).toLowerCase()}`:'Walk to a workstation')}</strong></div><span className="game-key-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move <kbd>E</kbd> interact</span></div>
    <div className="game-stations" aria-label="Workstation shortcuts">{map.stations.map(s=>{const Icon=icons[s.id];return <button type="button" key={s.id} disabled={blocked} onClick={()=>activateStation(s)} className={destination?.id===s.id||focused?.id===s.id?'game-station selected':'game-station'} style={{'--station-color':s.color} as React.CSSProperties}><Icon size={17}/><span>{actionText(s.id)}</span></button>;})}</div>
    <div className="game-dpad" aria-label="Touch movement controls">{([['ArrowLeft',ArrowLeft],['ArrowUp',ArrowUp],['ArrowDown',ArrowDown],['ArrowRight',ArrowRight]] as const).map(([key,Icon])=><button key={key} disabled={blocked} aria-label={`Move ${key.slice(5).toLowerCase()}`} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.current.add(key);}} onPointerUp={()=>keys.current.delete(key)} onPointerCancel={()=>keys.current.delete(key)} onLostPointerCapture={()=>keys.current.delete(key)}><Icon size={21}/></button>)}<button disabled={blocked||!focused} onClick={()=>focused&&activateStation(focused)}>Interact</button></div>
  </section>;
}
