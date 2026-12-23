export type Point = { x: number; y: number };
export type Rect = Point & { w: number; h: number };
export type StationId = 'code' | 'gigs' | 'team' | 'growth' | 'funding' | 'rest' | 'story';
export type Station = { id: StationId; name: string; action: string; color: string; rect: Rect; approach: Point };
export type OfficeMap = { tier: number; stations: Station[]; desks: Rect[]; props: Array<{ kind: 'bed' | 'plant' | 'sofa' | 'rug' | 'shelf'; rect: Rect }>; obstacles: Rect[]; spawn: Point };
export const WIDTH = 640;
export const HEIGHT = 376;
const STEP = 8;
const RADIUS = 7;
const bounds = { left: 20, right: WIDTH - 20, top: 72, bottom: HEIGHT - 20 };

const station = (id: StationId, name: string, action: string, color: string, x: number, y: number, w: number, h: number, bottom = false): Station => ({ id, name, action, color, rect: { x, y, w, h }, approach: { x: x + w / 2, y: bottom ? y - 17 : y + h + 17 } });

export function makeOfficeMap(tier: number): OfficeMap {
  const t = Math.max(0, Math.min(4, Math.floor(tier)));
  const stations = [
    station('code', 'Dev desk', 'Code sprint', '#8fb5ff', 34, 90, 92, 38),
    station('gigs', 'Client board', 'Take side gig', '#77d9ac', 154, 90, 92, 38),
    station('team', 'Hiring desk', 'Manage team', '#f3c47b', 274, 90, 92, 38),
    station('growth', 'Marketing', 'Open market', '#e898bb', 394, 90, 92, 38),
    station('funding', 'Investor desk', 'Funding & office', '#b3a4ef', 514, 90, 92, 38),
    station('rest', t === 0 ? 'Bed / rest' : 'Break room', 'Advance one week', '#edb879', 34, 308, 100, 34, true),
    station('story', 'Mission board', 'Open missions', '#9bd4de', 506, 308, 100, 34, true),
  ];
  const desks: Rect[] = [];
  const capacity = [2, 5, 10, 18, 30][t];
  const cols = [2, 5, 5, 6, 6][t];
  const pitchX = t === 0 ? 112 : 66;
  const pitchY = t >= 3 ? 31 : 42;
  const deskW = t === 0 ? 55 : 40;
  for (let i=0;i<capacity;i++) {
    const col=i%cols, row=Math.floor(i/cols);
    desks.push({x: 320-(cols-1)*pitchX/2-deskW/2+col*pitchX, y: 172+row*pitchY, w: deskW, h: 14});
  }
  const props: OfficeMap['props'] = [
    {kind:'plant',rect:{x:25,y:170,w:18,h:20}},
    {kind:'plant',rect:{x:597,y:170,w:18,h:20}},
    {kind:t===0?'shelf':'sofa',rect:{x:30,y:214,w:62,h:38}},
    {kind:t===0?'rug':'sofa',rect:{x:544,y:214,w:60,h:44}},
  ];
  // A clear perimeter and central corridors link each interaction point.
  const obstacles = [...stations.map(s=>s.rect), ...desks, ...props.filter(p=>p.kind!=='rug').map(p=>p.rect)];
  return {tier:t,stations,desks,props,obstacles,spawn:{x:80,y:155}};
}

export function distance(a: Point,b: Point) { return Math.hypot(a.x-b.x,a.y-b.y); }
export function canWalk(map: OfficeMap,p: Point) {
  if(p.x<bounds.left || p.x>bounds.right || p.y<bounds.top || p.y>bounds.bottom) return false;
  return !map.obstacles.some(r=>p.x>r.x-RADIUS && p.x<r.x+r.w+RADIUS && p.y>r.y-RADIUS && p.y<r.y+r.h+RADIUS);
}
export function movePlayer(map: OfficeMap,p: Point,delta: Point): Point {
  const x = canWalk(map,{x:p.x+delta.x,y:p.y}) ? p.x+delta.x : p.x;
  const y = canWalk(map,{x,y:p.y+delta.y}) ? p.y+delta.y : p.y;
  return {x,y};
}
export function nearestStation(map: OfficeMap,p: Point): Station | undefined {
  return map.stations.filter(s=>distance(s.approach,p)<24).sort((a,b)=>distance(a.approach,p)-distance(b.approach,p))[0];
}
export function stationAt(map: OfficeMap,p: Point): Station | undefined {
  return map.stations.find(s=>p.x>=s.rect.x-5 && p.x<=s.rect.x+s.rect.w+5 && p.y>=s.rect.y-16 && p.y<=s.rect.y+s.rect.h+5);
}

// Breadth-first search on a fine grid; return reachable waypoints, never cross furniture.
export function findPath(map:OfficeMap,from:Point,to:Point): Point[] {
  const cols=Math.floor(WIDTH/STEP), rows=Math.floor(HEIGHT/STEP);
  const points:Point[]=[];
  for(let y=0;y<rows;y++) for(let x=0;x<cols;x++) points.push({x:x*STEP+STEP/2,y:y*STEP+STEP/2});
  const free=points.map(p=>canWalk(map,p));
  function closest(p:Point) { let best=-1,d=Infinity; for(let i=0;i<points.length;i++) if(free[i]) { const v=distance(p,points[i]);if(v<d){d=v;best=i;} } return best; }
  const start=closest(from), goal=closest(to);
  if(start<0||goal<0) return [];
  const prev=new Int32Array(points.length).fill(-1), queue=[start];prev[start]=start;
  for(let i=0;i<queue.length;i++){
    const node=queue[i];if(node===goal)break;
    const x=node%cols,y=Math.floor(node/cols);
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const nx=x+dx,ny=y+dy;if(nx<0||nx>=cols||ny<0||ny>=rows) continue;
      const next=ny*cols+nx;if(free[next]&&prev[next]===-1){prev[next]=node;queue.push(next);}
    }
  }
  if(prev[goal]===-1)return [];
  const path:Point[]=[];let cursor=goal;
  while(cursor!==start){path.push(points[cursor]);cursor=prev[cursor];}
  path.push(points[start]);path.reverse();
  return path;
}

export type EmployeeTarget = { id: string; employeeId: string; name: string; point: Point; rect: Rect; approach: Point };
export type InteractionTarget = Station | EmployeeTarget;
export const isEmployeeTarget=(target:InteractionTarget):target is EmployeeTarget=>'employeeId' in target;
export function employeePoint(map:OfficeMap,index:number):Point {
  const d=map.desks[index];return d?{x:d.x+d.w/2,y:d.y+15}:{x:155+(index-map.desks.length)*22,y:289};
}
// Each seated worker has an interaction point in a clear aisle rather than inside their desk.
export function employeeTargets(map:OfficeMap,employees:ReadonlyArray<{id:string;name:string}>):EmployeeTarget[] {
  return employees.slice(0,map.desks.length+4).flatMap((emp,index)=>{
    const point=employeePoint(map,index),d=map.desks[index];
    const options=d?[{x:d.x-11,y:d.y+7},{x:d.x+d.w+11,y:d.y+7},{x:point.x,y:d.y-12},{x:point.x,y:d.y+d.h+12}]:[{x:point.x,y:point.y+12},{x:point.x-15,y:point.y},{x:point.x+15,y:point.y}];
    const approach=options.find(p=>canWalk(map,p)&&findPath(map,map.spawn,p).length>0);
    if(!approach)return [];
    return [{id:`npc:${emp.id}`,employeeId:emp.id,name:emp.name,point,approach,rect:{x:point.x-10,y:point.y-30,w:20,h:34}}];
  });
}
export function nearestTarget(map:OfficeMap,staff:EmployeeTarget[],point:Point):InteractionTarget|undefined {
  return [...staff,...map.stations].filter(t=>distance(t.approach,point)<24).sort((a,b)=>distance(a.approach,point)-distance(b.approach,point))[0];
}
export function targetAt(map:OfficeMap,staff:EmployeeTarget[],point:Point):InteractionTarget|undefined {
  return [...staff].reverse().find(s=>point.x>=s.rect.x-2&&point.x<=s.rect.x+s.rect.w+2&&point.y>=s.rect.y-2&&point.y<=s.rect.y+s.rect.h+2)||stationAt(map,point);
}
