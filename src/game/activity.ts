import { clamp, formatINR } from './format';
import type { Employee, EmployeeRole, GameState, WorkKind } from './types';

export interface WorkDefinition { kind: WorkKind; label: string; description: string; result: string; specialists: EmployeeRole[]; requiresProduct: boolean; }
export const WORK: Record<WorkKind, WorkDefinition> = {
  build: {kind:'build',label:'Build feature',description:'Implement a focused product improvement.',result:'+18 development progress, or +6 quality if launched.',specialists:['engineer'],requiresProduct:true},
  qa: {kind:'qa',label:'Quality pass',description:'Test the product and refine usability.',result:'−12 bugs, +6 UX.',specialists:['engineer','designer'],requiresProduct:true},
  outreach: {kind:'outreach',label:'Outreach',description:'Talk to prospective customers and grow awareness.',result:'+8 hype; launched products gain targeted users.',specialists:['marketer','sales'],requiresProduct:true},
  care: {kind:'care',label:'Customer care',description:'Improve the company’s reputation and customer experience.',result:'+5 brand trust and +3 employee morale.',specialists:['ops','sales','designer'],requiresProduct:false},
  recovery: {kind:'recovery',label:'Recovery week',description:'Take a paid week off. No routine output or project work.',result:'+35 energy, +6 morale after one week.',specialists:[],requiresProduct:false},
};
const blocked=(s:GameState)=>!s.started||!!s.pendingEvent||!!s.ending;
const message=(s:GameState,text:string,tone:'warn'|'good'|'info'='info'):GameState=>({...s,toast:{id:`activity-${Date.now()}-${Math.random()}`,text,tone}});
export function assignEmployeeWork(s:GameState,id:string,kind:WorkKind,productId?:string):GameState {
  if(blocked(s))return s;
  const emp=s.employees.find(e=>e.id===id),def=WORK[kind];
  if(!emp||!def)return s;
  if(emp.assignment)return message(s,'Finish or cancel the current assignment first.','warn');
  if(kind!=='recovery'&&emp.energy<25)return message(s,'Energy is too low. Schedule a recovery week first.','warn');
  if(def.requiresProduct&&!s.products.some(p=>p.id===productId))return message(s,'Choose an active product first.','warn');
  return message({...s,employees:s.employees.map(e=>e.id===id?{...e,assignment:{kind,productId:def.requiresProduct?productId:undefined,progress:0,assignedWeek:s.week}}:e)},`${emp.name} assigned: ${def.label}`,'good');
}
export function cancelEmployeeWork(s:GameState,id:string):GameState {
  if(blocked(s))return s;
  const emp=s.employees.find(e=>e.id===id);
  if(!emp?.assignment)return s;
  return message({...s,employees:s.employees.map(e=>e.id===id?{...e,assignment:undefined}:e)},`${emp.name} returned to routine work. Completed effort is lost.`);
}
export function checkInEmployee(s:GameState,id:string):GameState {
  if(blocked(s))return s;
  const emp=s.employees.find(e=>e.id===id);
  if(!emp)return s;
  if(emp.lastCheckInWeek===s.week)return message(s,'You have already checked in with this employee this week.','warn');
  if(s.founderEnergy<4)return message(s,'A team check-in requires 4 founder energy.','warn');
  return message({...s,founderEnergy:s.founderEnergy-4,employees:s.employees.map(e=>e.id===id?{...e,lastCheckInWeek:s.week,morale:clamp(e.morale+6,0,100),loyalty:clamp(e.loyalty+3,0,100)}:e)},`${emp.name} appreciates the check-in. +6 morale, +3 loyalty.`,'good');
}
export function routineFactor(e:Employee):number { return e.assignment?.kind==='recovery'?0:e.assignment?0.5:1; }
export function weeklyWorkProgress(e:Employee,kind:WorkKind):number {
  if(kind==='recovery')return 100;
  if(e.energy<25)return 0;
  const specialist=WORK[kind].specialists.includes(e.role)?1.25:1;
  return Math.round(clamp((20+e.skill*.32)*(0.62+e.morale*.0038)*(0.62+e.energy*.0038)*specialist,12,60));
}
export function employeeDialogue(e:Employee,s:GameState):string {
  if(e.energy<25)return 'I’m running low on energy. Could I take a recovery week before starting more work?';
  if(e.assignment?.kind==='recovery')return 'Thanks for the break. I’ll return to routine work next week.';
  if(e.assignment)return `I’m working on ${WORK[e.assignment.kind].label.toLowerCase()}. We’re ${Math.floor(e.assignment.progress)}% done.`;
  if(e.morale<45)return 'I’ve been feeling stretched lately. A check-in would help.';
  if(s.cash<e.salaryPerWeek*2)return 'We should keep an eye on runway. I can help with focused work when you need it.';
  const lines:Record<EmployeeRole,string>={engineer:'I can tackle a feature or a quality pass. Which product needs attention?',designer:'Let’s make our product easier to use. A quality pass could help.',marketer:'I have ideas to reach more people. Shall I start outreach?',sales:'I can build a stronger pipeline or speak to customers.',ops:'I can work on customer care or help the team keep operations running.'};
  return lines[e.role];
}

// Called once per simulated week, after routine contributions have been calculated.
// Assignment work consumes energy and only rewards the company upon completion.
export function advanceAssignments(s:GameState):GameState {
  if(!s.employees.some(e=>e.assignment))return s;
  const next:GameState={...s,employees:s.employees.map(e=>({...e,assignment:e.assignment?{...e.assignment}:undefined})),products:s.products.map(p=>({...p})),workLog:[...(s.workLog??[])],feed:[...s.feed],completedWorkCount:s.completedWorkCount??0};
  for(const emp of next.employees){
    const task=emp.assignment;if(!task||next.week<=task.assignedWeek||task.lastWorkedWeek===next.week)continue;
    task.lastWorkedWeek=next.week;
    const def=WORK[task.kind];
    const product=def.requiresProduct?next.products.find(p=>p.id===task.productId):undefined;
    if(def.requiresProduct&&!product){emp.assignment=undefined;continue;}
    const delta=weeklyWorkProgress(emp,task.kind);
    if(delta===0){emp.energy=clamp(emp.energy+12,0,100);continue;}
    task.progress=Math.min(100,task.progress+delta);
    if(task.kind!=='recovery')emp.energy=clamp(emp.energy-8,0,100);
    if(task.progress<100)continue;
    let summary='';
    if(task.kind==='build'&&product){if(product.launched){product.quality=clamp(product.quality+6,10,100);summary=`Improved ${product.name} quality (+6).`;}else{product.progress=clamp(product.progress+18,0,100);summary=`Advanced ${product.name} development (+18%).`;}}
    if(task.kind==='qa'&&product){product.bugs=clamp(product.bugs-12,0,100);product.stability=100-product.bugs;product.ux=clamp(product.ux+6,10,100);summary=`Tested ${product.name}: fewer bugs and better UX.`;}
    if(task.kind==='outreach'&&product){next.hype=clamp(next.hype+8,0,100);if(product.launched){const users=Math.round(18*(1+(next.act-1)*.65));product.users+=users;summary=`Brought ${users} new users to ${product.name}, +8 hype.`;}else summary=`Built awareness for ${product.name}, +8 hype.`;}
    if(task.kind==='care'){next.brandTrust=clamp(next.brandTrust+5,0,100);emp.morale=clamp(emp.morale+3,0,100);summary='Improved brand trust (+5) through customer care.';}
    if(task.kind==='recovery'){emp.energy=clamp(emp.energy+35,0,100);emp.morale=clamp(emp.morale+6,0,100);summary='Recovered energy and morale after a paid break.';}
    else next.completedWorkCount++;
    emp.assignment=undefined;
    const id=`work-${next.week}-${emp.id}-${task.kind}`;
    next.workLog.unshift({id,week:next.week,employeeName:emp.name,kind:task.kind,summary});
    next.feed.unshift({id,week:next.week,category:'team',text:`${emp.name}: ${summary}`});
    next.toast={id,text:`${emp.name} completed ${def.label.toLowerCase()}!`,tone:'good'};
  }
  next.workLog=next.workLog.slice(0,24);next.feed=next.feed.slice(0,35);
  return next;
}

export interface Mission { id:string; title:string; detail:string; goal:number; value:(s:GameState)=>number; reward:number; }
export const MISSIONS:Mission[]=[
  {id:'launch',title:'Ship the first product',detail:'Complete development of any product.',goal:100,value:s=>Math.max(0,...s.products.map(p=>p.progress)),reward:1000},
  {id:'customers',title:'Find your first customers',detail:'Reach 60 users across launched products.',goal:60,value:s=>Math.max(s.products.filter(p=>p.launched).reduce((n,p)=>n+p.users,0),...s.history.map(h=>h.users)),reward:2000},
  {id:'hire',title:'Build a founding team',detail:'Have at least one employee on your team.',goal:1,value:s=>s.employees.length,reward:1500},
  {id:'delegate',title:'Learn to delegate',detail:'Finish a productive employee assignment.',goal:1,value:s=>s.completedWorkCount??0,reward:2500},
  {id:'profitable',title:'Make a profit',detail:'End a simulated week with positive net income.',goal:1,value:s=>s.week>1&&(s.lastWeekNet>0||s.history.some(h=>h.week>1&&h.revenue>h.expenses))?1:0,reward:2500},
  {id:'office',title:'Leave Room 304',detail:'Upgrade to the first coworking office.',goal:1,value:s=>s.officeTier,reward:4000},
  {id:'team',title:'Build a delivery team',detail:'Complete five productive assignments.',goal:5,value:s=>s.completedWorkCount??0,reward:6000},
  {id:'scale',title:'Reach the next milestone',detail:'Reach the third company act.',goal:3,value:s=>s.act,reward:8000},
];
export function missionProgress(s:GameState,m:Mission):number {return Math.min(m.goal,Math.max(0,Math.floor(m.value(s))));}
export function nextMission(s:GameState):Mission|undefined {const pending=MISSIONS.filter(m=>!(s.claimedMissionIds??[]).includes(m.id));return pending.find(m=>missionProgress(s,m)>=m.goal)??pending[0];}
export function claimMission(s:GameState,id:string):GameState {
  if(blocked(s))return s;
  const m=MISSIONS.find(m=>m.id===id);if(!m||(s.claimedMissionIds??[]).includes(id))return s;
  if(missionProgress(s,m)<m.goal)return message(s,'Complete the mission before claiming its reward.','warn');
  const entry={id:`mission-${id}`,week:s.week,category:'story' as const,text:`Mission completed: ${m.title}. Reward ${formatINR(m.reward)}.`};
  return message({...s,cash:s.cash+m.reward,claimedMissionIds:[...(s.claimedMissionIds??[]),id],feed:[entry,...s.feed].slice(0,35)},`Mission complete! +${formatINR(m.reward)}`,'good');
}
