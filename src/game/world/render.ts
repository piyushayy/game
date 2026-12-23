import { HEIGHT, WIDTH, employeePoint, isEmployeeTarget, type OfficeMap, type Point, type Rect, type Station, type InteractionTarget } from './map';
import type { Employee, GameState } from '../types';

type Ctx = CanvasRenderingContext2D;
const ink='#20283b';
const palettes = [
  {wall:'#ad926f',wallLight:'#c2ab86',floor:'#88775e',floor2:'#928269',wood:'#604a3c',trim:'#5c4a3d',rug:'#6f837c',sky:'#394c65'},
  {wall:'#adae9a',wallLight:'#c6c6ae',floor:'#a08b6b',floor2:'#ac9677',wood:'#735744',trim:'#626e62',rug:'#557e72',sky:'#678e9c'},
  {wall:'#9eb0ab',wallLight:'#bbcec3',floor:'#798c90',floor2:'#84999a',wood:'#d0bba2',trim:'#536770',rug:'#537a7b',sky:'#567d9d'},
  {wall:'#8b9eb2',wallLight:'#b5c7d3',floor:'#657989',floor2:'#728899',wood:'#b6c1c9',trim:'#3e5166',rug:'#4c697d',sky:'#435d86'},
  {wall:'#b1c5c7',wallLight:'#d0ded7',floor:'#778e91',floor2:'#829c9b',wood:'#ccd4c6',trim:'#355b63',rug:'#407b73',sky:'#6b9db0'},
];
function rect(c:Ctx,x:number,y:number,w:number,h:number,color:string){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function frame(c:Ctx,r:Rect,color:string,edge=ink,depth=4){rect(c,r.x+3,r.y+4,r.w,r.h,'#00000030');rect(c,r.x,r.y,r.w,r.h,edge);rect(c,r.x+2,r.y+2,r.w-4,r.h-4,color);rect(c,r.x+2,r.y+r.h-depth-2,r.w-4,depth,'#00000035');rect(c,r.x+3,r.y+3,r.w-6,2,'#ffffff35');}
function label(c:Ctx,s:string,x:number,y:number,color='#efeee4',size=11,align:CanvasTextAlign='center'){c.font=`bold ${size}px monospace`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);}
function monitor(c:Ctx,x:number,y:number,color:string,w=24){frame(c,{x,y,w,h:17},'#334659',ink,2);rect(c,x+3,y+3,w-6,10,color);rect(c,x+5,y+5,w-12,2,'#ffffff50');rect(c,x+5,y+9,Math.max(4,w-17),1,'#fff6');rect(c,x+w/2-2,y+17,4,3,ink);rect(c,x+w/2-6,y+20,12,2,ink);}
function plant(c:Ctx,x:number,y:number){rect(c,x+2,y+16,14,5,'#0003');rect(c,x+4,y+12,11,10,'#805747');rect(c,x+3,y+11,13,4,'#b77b57');rect(c,x+7,y+2,4,11,'#315b46');rect(c,x+1,y+4,7,5,'#417b56');rect(c,x+10,y+1,8,6,'#5f9869');rect(c,x+4,y,5,5,'#85a96a');rect(c,x+12,y+7,5,4,'#52866a');}
function person(c:Ctx,p:Point,shirt:string,t:number,walking=false,face=1,skin='#d8a06f',founder=false){
  const x=Math.round(p.x), y=Math.round(p.y);const stride=walking?(Math.floor(t/110)%2?2:-2):0;
  rect(c,x-8,y+1,16,4,'#00000035');
  rect(c,x-5,y-6,4,8+stride,'#253347');rect(c,x+1,y-6,4,8-stride,'#253347');
  rect(c,x-6,y+1+stride,5,3,'#222a31');rect(c,x+1,y+1-stride,5,3,'#222a31');
  rect(c,x-8,y-17,16,12,ink);rect(c,x-6,y-16,12,9,shirt);rect(c,x-4,y-15,8,2,'#ffffff35');
  rect(c,x-9,y-14,3,8,skin);rect(c,x+6,y-14,3,8,skin);
  rect(c,x-6,y-27,12,12,ink);rect(c,x-5,y-25,10,10,skin);rect(c,x-6,y-27,12,4,'#272c37');rect(c,x-6,y-24,2,4,'#272c37');rect(c,x+4,y-24,2,3,'#272c37');
  rect(c,x+(face<0?-4:-2),y-21,2,2,ink);rect(c,x+(face<0?0:2),y-21,2,2,ink);rect(c,x-1,y-17,3,1,'#86574d');
  if(founder){rect(c,x-3,y-34,6,2,'#fff4b4');rect(c,x-2,y-32,4,2,'#fff4b4');rect(c,x-1,y-30,2,2,'#fff4b4');}
}
function drawStation(c:Ctx,s:Station,tier:number){
  const {x,y,w,h}=s.rect;const p=palettes[tier];
  const color= s.id==='rest'?'#84674f':p.wood;
  frame(c,s.rect,color,ink,5);
  if(s.id==='code'){
    monitor(c,x+29,y+4,'#7ebcc9',28);rect(c,x+21,y+27,45,4,'#242c3f');rect(c,x+24,y+28,38,1,'#b4c4c0');rect(c,x+75,y+11,7,9,'#e0d4af');rect(c,x+82,y+13,3,4,'#c49a70');
  }else if(s.id==='gigs'||s.id==='story'){
    frame(c,{x:x+11,y:y+5,w:w-22,h:h-12},'#9a7557',ink,2);for(let i=0;i<5;i++){let px=x+16+i*14;rect(c,px,y+9+(i%2)*4,10,13,['#e7d7a5','#8cc6b7','#eab493'][i%3]);rect(c,px+2,y+13+(i%2)*4,6,1,'#736553');rect(c,px+2,y+16+(i%2)*4,5,1,'#736553');}
  }else if(s.id==='team'){
    monitor(c,x+14,y+5,'#c5b0de',24);rect(c,x+48,y+8,22,17,'#eee2c4');rect(c,x+51,y+12,16,2,'#6c7883');rect(c,x+51,y+17,13,2,'#6c7883');rect(c,x+51,y+22,8,1,'#6c7883');
  }else if(s.id==='growth'){
    monitor(c,x+10,y+5,'#82bfac',32);for(let i=0;i<4;i++)rect(c,x+55+i*6,y+27-(i+1)*5,4,(i+1)*5,['#75bba5','#dfb864','#ce8578','#89becb'][i]);
  }else if(s.id==='funding'){
    frame(c,{x:x+10,y:y+6,w:38,h:19},'#d7b77c',ink,2);rect(c,x+14,y+9,30,2,'#9d7750');rect(c,x+25,y+14,8,7,'#61584e');monitor(c,x+55,y+5,'#9db7dc',24);
  }else if(s.id==='rest'){
    if(tier===0){frame(c,{x:x+4,y:y+3,w:w-8,h:h-6},'#668d91',ink,3);rect(c,x+9,y+8,22,h-16,'#ded4bc');rect(c,x+33,y+8,w-44,h-16,'#729e9c');rect(c,x+37,y+8,3,h-16,'#527d80');}else{rect(c,x+6,y+7,w-12,9,'#8db1a2');rect(c,x+8,y+18,w-16,10,'#c2c9ad');rect(c,x+8,y+6,7,22,'#536e6a');rect(c,x+w-15,y+6,7,22,'#536e6a');}
  }
  const name=s.name.toUpperCase();const width=Math.max(w,name.length*6+10);
  rect(c,x+w/2-width/2,y-14,width,13,ink);rect(c,x+w/2-width/2+3,y-11,3,7,s.color);label(c,name,x+w/2+3,y-7,s.color,10);
}
function drawProp(c:Ctx,prop:OfficeMap['props'][number]){
  const {x,y,w,h}=prop.rect;
  if(prop.kind==='plant'){plant(c,x,y);return;}
  if(prop.kind==='rug'){rect(c,x,y,w,h,'#536d6a');rect(c,x+3,y+3,w-6,h-6,'#728681');for(let i=8;i<w-6;i+=8)rect(c,x+i,y+6,2,h-12,'#b7a37780');return;}
  frame(c,prop.rect,prop.kind==='shelf'?'#654a3a':'#537a7a');
  if(prop.kind==='shelf'){for(let i=0;i<2;i++){rect(c,x+4,y+10+i*15,w-8,2,'#302e38');for(let j=0;j<6;j++)rect(c,x+6+j*8,y+3+i*15,5,8,['#c3b67a','#7c9e9b','#bd7c6d'][j%3]);}}
  else{rect(c,x+5,y+4,w-10,10,'#83a5a2');rect(c,x+7,y+16,w-14,15,'#7f9894');rect(c,x+w/2,y+16,2,15,'#537a7a');rect(c,x+4,y+15,5,19,'#39565c');rect(c,x+w-9,y+15,5,19,'#39565c');}
}

export function renderRoom(c:Ctx,map:OfficeMap,state:GameState,p:Point,path:Point[],near:InteractionTarget|undefined,t:number,walking:boolean,face:number){
  const pal=palettes[map.tier];
  rect(c,0,0,WIDTH,HEIGHT,'#242e40');
  rect(c,12,10,616,356,pal.trim);rect(c,17,15,606,58,pal.wall);rect(c,17,15,606,5,pal.wallLight);
  // The view out of the window changes as the company upgrades.
  for(const wx of map.tier===0?[47,470]:[27,180,333,486]){
    const ww=map.tier===0?121:127;
    frame(c,{x:wx,y:23,w:ww,h:39},pal.sky,ink,3);
    for(let i=0;i<8;i++){let bh=8+(i*13+map.tier*9)%23;rect(c,wx+4+i*15,57-bh,12,bh,map.tier===0?'#354254':'#4b657d');for(let j=0;j<bh-4;j+=7)rect(c,wx+7+i*15,55-bh+j,3,2,'#d9cda26b');}
    if(map.tier===0)for(let i=0;i<8;i++){let y=25+((Math.floor(t/55)+i*13)%27);rect(c,wx+6+i*14,y,1,5,'#afd1e77d');}
    rect(c,wx+ww/2-1,25,2,34,ink);rect(c,wx+2,42,ww-4,2,ink);rect(c,wx-2,61,ww+4,3,pal.wallLight);
  }
  if(map.tier===0){frame(c,{x:218,y:26,w:204,h:32},'#51473f',ink,2);label(c,'ROOM 304  /  BUILD MODE',320,42,'#e5d0a0',12);}
  rect(c,17,66,606,7,pal.trim);rect(c,17,73,606,281,pal.floor);
  for(let y=74;y<354;y+=20){for(let x=17;x<623;x+=32){if((Math.floor((x-17)/32)+Math.floor((y-74)/20))%2===0)rect(c,x,y,Math.min(32,623-x),Math.min(20,354-y),pal.floor2);rect(c,x,y,Math.min(32,623-x),1,'#0000000e');}}
  rect(c,17,349,606,5,'#00000022');rect(c,17,73,5,281,'#00000018');rect(c,618,73,5,281,'#00000018');
  // Main assembly floor: a rug, aisle markings and actual employee slots.
  rect(c,104,160,432,146,pal.rug);rect(c,108,164,424,138,'#ffffff12');
  rect(c,110,166,420,1,'#ffffff30');rect(c,110,299,420,1,'#ffffff30');
  for(let x=115;x<530;x+=13){rect(c,x,302,6,1,'#ffffff25');}
  if(map.tier===0){label(c,'WORKSPACE',320,230,'#d6d4c1',12);label(c,'The first two seats are ready.',320,246,'#d6d4c1',9);}
  else if(map.tier<=2){label(c,'ENGINEERING FLOOR',320,274,'#d5e0d1',11);}
  map.props.forEach(prop=>drawProp(c,prop));
  map.stations.forEach(s=>drawStation(c,s,map.tier));
  map.desks.forEach((d,i)=>{
    frame(c,d,pal.wood,ink,2);rect(c,d.x+5,d.y+5,d.w-10,3,'#25394b');rect(c,d.x+8,d.y+5,d.w-16,2,i<state.employees.length?'#7fe29c':'#73838c');
    rect(c,d.x+d.w/2-4,d.y+16,8,7,'#333e48');
  });
  // Explicit route dots keep click-to-move feedback visible.
  path.filter((_,i)=>i%3===0).forEach(q=>rect(c,q.x-1,q.y-1,3,3,'#f9e3a980'));
  const actors:{p:Point;emp?:Employee;index:number}[]=state.employees.slice(0,map.desks.length).map((emp,i)=>({emp,index:i,p:employeePoint(map,i)}));
  const overflow=state.employees.slice(map.desks.length);
  overflow.slice(0,4).forEach((emp,i)=>actors.push({emp,index:map.desks.length+i,p:employeePoint(map,map.desks.length+i)}));
  if(overflow.length)label(c,`+${overflow.length} temporary staff`,235,298,'#f5d29d',10);
  actors.push({p,index:-1});actors.sort((a,b)=>a.p.y-b.p.y);
  const skins=['#d8a06f','#ba805e','#e8b98d','#a97053'];
  for(const a of actors){
    if(!a.emp){person(c,a.p,'#f4ba69',t,walking,face,'#d8a06f',true);}
    else{const bob=Math.floor((t+a.index*180)/500)%2;person(c,{x:a.p.x,y:a.p.y-bob},a.emp.avatarHue,t,false,1,skins[a.index%skins.length]);if(a.emp.assignment){const task=a.emp.assignment;rect(c,a.p.x-11,a.p.y-33,22,4,ink);rect(c,a.p.x-10,a.p.y-32,Math.max(1,20*task.progress/100),2,task.kind==='recovery'?'#e9bb7a':a.emp.energy<25?'#e88d7e':'#8ee4b2');}else if(a.emp.morale<40)rect(c,a.p.x-2,a.p.y-31,4,3,'#f3978b');}
  }
  // Proximity feedback and station selection indication.
  if(near){const {x,y,w,h}=near.rect;c.strokeStyle='#ffe5a0';c.lineWidth=2;c.strokeRect(x-3,y-3,w+6,h+6);rect(c,near.approach.x-8,near.approach.y+12,16,13,ink);label(c,'E',near.approach.x,near.approach.y+19,'#ffe5a0',11);if(isEmployeeTarget(near)){const name=near.name.split(' ')[0].slice(0,14);rect(c,near.point.x-name.length*3-4,near.point.y-49,name.length*6+8,12,ink);label(c,name,near.point.x,near.point.y-43,'#fff0ba',10);}}
  rect(c,0,366,WIDTH,10,'#20283b');
}
