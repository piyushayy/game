import { useEffect, useRef, useState } from 'react';
import { ClipboardList, Coffee, MessageCircle, X } from 'lucide-react';
import { WORK, employeeDialogue, weeklyWorkProgress } from '../game/activity';
import { ROLE_META } from '../game/data';
import { formatINR } from '../game/format';
import type { Employee, GameState, WorkKind } from '../game/types';

interface Props { state:GameState; employee:Employee; onClose:()=>void; onAssign:(kind:WorkKind,productId?:string)=>void; onCancel:()=>void; onCheckIn:()=>void; }
export function EmployeeDialog({state,employee:e,onClose,onAssign,onCancel,onCheckIn}:Props){
  const role=ROLE_META[e.role], assignment=e.assignment;
  const [productId,setProductId]=useState(state.products[0]?.id??'');
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{ref.current?.querySelector<HTMLButtonElement>('button')?.focus();},[]);
  const checked=e.lastCheckInWeek===state.week;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4" onKeyDown={ev=>{if(ev.key==='Escape')onClose();if(ev.key==='Tab'){const controls=ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled),select:not(:disabled)');if(!controls?.length)return;const first=controls[0],last=controls[controls.length-1];if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();last.focus();}else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first.focus();}}}}>
    <section role="dialog" aria-modal="true" aria-label={`Talk to ${e.name}`} ref={ref} className="w-full max-w-xl rounded-2xl bg-white shadow-xl overflow-y-auto max-h-[90dvh] animate-modal-in">
      <header className="bg-slate-900 px-5 py-4 flex items-start gap-3 text-white">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-extrabold shrink-0" style={{background:e.avatarHue}}>{e.name.split(' ').map(n=>n[0]).slice(0,2).join('')}</div>
        <div className="flex-1 min-w-0"><h2 className="text-lg font-extrabold truncate">{e.name}</h2><p className="text-xs text-slate-300">{role.label} · {formatINR(e.salaryPerWeek)}/week · Skill {e.skill}</p></div>
        <button type="button" className="p-2 rounded-lg hover:bg-white/15" aria-label="Close employee conversation" onClick={onClose}><X size={20}/></button>
      </header>
      <div className="p-5 space-y-4">
        <div className="grid grid-cols-3 gap-2">{[['Energy',e.energy],['Morale',e.morale],['Loyalty',e.loyalty]].map(([label,value])=><div key={label} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5"><div className="text-[11px] text-slate-500">{label}</div><strong className="text-sm tabular-nums text-slate-900">{Math.round(Number(value))}%</strong><div className="h-1 bg-slate-200 rounded-full mt-1 overflow-hidden"><div className="bg-teal-600 h-full" style={{width:`${Number(value)}%`}}/></div></div>)}</div>
        <div className="bg-[#f5f0e5] rounded-xl p-4 border border-amber-200/60 text-slate-800 text-sm leading-relaxed"><p className="text-[10px] font-bold tracking-wider text-amber-800 uppercase mb-1">{e.name.split(' ')[0]} says</p>“{employeeDialogue(e,state)}”</div>
        <button type="button" disabled={checked||state.founderEnergy<4} onClick={onCheckIn} className="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 bg-indigo-50 text-indigo-700 font-bold text-xs hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed"><MessageCircle size={15}/>{checked?'Checked in this week':`Check in · −4 founder energy, +6 morale`}</button>
        {state.toast?.id.startsWith("activity-")&&<p role="status" className="text-xs font-semibold text-teal-800">{state.toast.text}</p>}
        {assignment?<div className="rounded-xl border border-teal-200 bg-teal-50 p-4 space-y-3"><div className="flex justify-between gap-2"><div><h3 className="text-sm font-bold text-teal-900">{WORK[assignment.kind].label}</h3><div className="text-xs text-teal-800">{state.products.find(p=>p.id===assignment.productId)?.name||'Company-wide'} · assigned W{assignment.assignedWeek}</div></div><span className="text-sm font-bold text-teal-900">{Math.floor(assignment.progress)}%</span></div><div className="h-2 bg-teal-200 rounded-full overflow-hidden"><div className="h-full bg-teal-700" style={{width:`${assignment.progress}%`}}/></div><p className="text-xs text-teal-800">{e.energy<25&&assignment.kind!=='recovery'?'Recovering energy before work resumes.':`Progress updates when you advance the week. ${WORK[assignment.kind].result}`}</p><button type="button" onClick={onCancel} className="text-xs font-semibold text-rose-700 hover:underline">Cancel assignment (lose progress)</button></div>:<>
        <div className="flex items-center gap-2"><ClipboardList size={17} className="text-indigo-600"/><h3 className="font-extrabold text-sm">Assign work</h3></div>
        <label className="text-xs font-semibold block text-slate-600">Target product<select value={productId} onChange={ev=>setProductId(ev.target.value)} className="mt-1 block w-full p-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900">{state.products.map(p=><option key={p.id} value={p.id}>{p.name}{p.launched?' (live)':' (development)'}</option>)}</select></label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{Object.values(WORK).map(work=>{const specialist=work.specialists.includes(e.role);const estimated=weeklyWorkProgress(e,work.kind);const allowed=work.kind==='recovery'||e.energy>=25;return <button type="button" key={work.kind} disabled={!allowed||(work.requiresProduct&&!productId)} onClick={()=>onAssign(work.kind,work.requiresProduct?productId:undefined)} className={`text-left p-3 rounded-xl border transition hover:border-indigo-500 hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed ${specialist?'border-indigo-200 bg-indigo-50/50':'border-slate-200 bg-white'}`}><div className="flex gap-2 items-center text-sm font-bold text-slate-900">{work.kind==='recovery'&&<Coffee size={15}/>}<span>{work.label}</span>{specialist&&<span className="text-[10px] text-indigo-700">Specialty</span>}</div><p className="text-xs text-slate-600 mt-1">{work.result}</p><p className="text-[11px] text-slate-500 mt-1">{work.kind==='recovery'?'1 week · no routine work':estimated>0?`~${Math.ceil(100/estimated)} weeks · 50% routine output`:'Needs recovery'}</p></button>})}</div>
        <p className="text-[11px] text-slate-500">Your payroll continues during assignments and recovery. Assignments progress only on a simulated week.</p>
        </>}
      </div>
    </section>
  </div>;
}
