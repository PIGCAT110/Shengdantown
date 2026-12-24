import {company} from '../fair/rules.js';
import {clamp,railPoint,scale,pines,buildings,wings} from '../world.js';
import {bounds,local,types} from '../yard/sites.js';
import {perch,shopOf,lengths} from '../memories/rules.js';
import {vergeFirs} from '../corner/vista.js';
import {slopeFirs} from '../corner/locomotion.js';

// Route time 0 is the instant the wheels start to turn. The two walks
// at the platform have separate checkpoints outside the 80 s circuit.
export const stops=[-5,0,8,16,26,34,39,49,57,66,74,80,86];
export const end=stops.length-1;
export const duration=step=>(stops[step+1]-stops[step])*1000;
export const headings=['登上夜车','出站','西山松林','第一处回忆','越过北坡','东边的灯','第二处回忆','再看一眼','广场烟花','南岸雪松','慢慢靠站','四只铃'];
export const stationAngle=Math.asin(21.9/scale.rail);
export const circumference=2*Math.PI*scale.rail;
export function trainAt(seconds){
  const t=clamp(seconds,0,80),v=circumference/72;
  const distance=v*(t<8?t*t/16:t>72?72-(80-t)**2/16:t-4);
  const angle=stationAngle-distance/scale.rail;
  const [x,z]=railPoint(angle);
  return {angle,x,z,distance,speed:v*Math.min(1,t/8,(80-t)/8)};
}
export function coachPoint(angle,across,height,along){
  const a=Math.sin(angle),b=Math.cos(angle),r=scale.rail+across;
  return [a*r-b*along,height,b*r+a*along];
}
export function rampFloor(x,z){
  const r=x*Math.sin(stationAngle)+z*Math.cos(stationAngle);
  return .058+1.233*clamp((r-125.36)/5.36,0,1);
}
export function landing(i){
  const [x,,z]=coachPoint(stationAngle,-7.35,0,i?-.59:.59);
  return {place:10,x,z,face:Math.PI/2-.15};
}
const obstacles=[
  ...buildings.map(o=>({...o,h:o.kind==='tower'?18:8})),
  ...wings.map(([x,z,w,d])=>({x,z,w,d,h:8})),
  ...pines.concat(vergeFirs.concat(slopeFirs).map(o=>[o.x,o.z,o.h]))
    .map(([x,z,h])=>({x,z,h,w:.43*h,d:.43*h})),
  {x:0,z:0,w:11.4,d:11.4,h:18}
];
// Intersect a padded sight line with an upright box. Padding covers
// the entire lateral travel between the two ends of a close-up.
export function blocked(eye,at,box,margin=.46){
  let lo=0,hi=1;
  for(const [k,c,r] of [[0,box.x,box.w/2+margin],[1,box.h/2,box.h/2+.18],[2,box.z,box.d/2+margin]]){
    const d=at[k]-eye[k],a=c-eye[k];
    if(Math.abs(d)<1e-8){if(Math.abs(a)>r)return false;continue;}
    const near=(a-r)/d,far=(a+r)/d;
    lo=Math.max(lo,Math.min(near,far));hi=Math.min(hi,Math.max(near,far));
    if(lo>hi)return false;
  }
  return true;
}
function frame(o,items){
  const bench=o.kind==='bench',fair=o.kind==='cocoa'||o.kind==='stage';
  const obstaclesHere=obstacles.concat(items.filter(q=>!q.packed&&q.id!==o.id)
    .map(q=>({...bounds(q),h:types[q.kind].h})));
  const pos=(u,v,h)=>{const {x,z}=local(o,u,v);return [x,h,z];};
  const at=fair?pos(0,1,1.85):bench?pos(0,0,.91):pos(0,3.38,2.94);
  const poses=fair?[[0,8.1,2.65],[-1.7,8.6,3.1],[1.7,8.6,3.1],[0,7,4.1],[0,5.9,2.55],[0,5,2.45]]:bench?[[0,3.52,1.35],[1.2,3.2,1.59],[-1.2,3.2,1.59],[0,2.76,2.3],[0,1.85,2.15]]:
    [[0,12.6,3.84],[4.6,11.2,4.7],[-4.6,11.2,4.7],[0,10,7.56],[0,8,4.66],[0,6.3,3.47]];
  for(const [angle,args] of poses.entries()){
    const eye=pos(...args);
    if(obstaclesHere.some(b=>blocked(eye,at,b)))continue;
    return {eye,at,angle,fov:fair?(angle>=4?61:39):bench?(angle>2?51:39):angle>=4?69:44};
  }
  return null;
}
const westFirst=key=>({station:0,snow:1,ice:4})[key]??2;
export function itinerary(data,picks){
  const {items,version}=data.town;
  const {photos,points,pot}=data.memories;
  const shop=shopOf(items),cat=perch(items)?.[2];
  const chosen=[],targets=new Set();
  const group=company(items),extra=group.cocoa||group.stage;
  const defaults=[group.cocoa?.id,group.stage?.id,shop?.id,'ice','snow','station'].filter(Boolean);
  // Resolve every distinct choice before allocating a replacement. A
  // missing first choice must never steal the second traveller's only shot.
  for(const [seat,id] of picks.entries()){
    if(!id)continue;
    const photo=photos.find(p=>p.id===id);
    if(!photo)throw Error('选一张这趟旅程里的照片');
    const same=chosen.find(o=>o.anchor===photo.anchor);
    if(same){same.seats.push(seat);same.photos.push(id);continue;}
    chosen.push({anchor:photo.anchor,seats:[seat],photos:[id]});
  }
  function locate(anchor){
    if(['station','ice','snow'].includes(anchor))return {kind:anchor};
    const o=items.find(a=>a.id===anchor&&!a.packed);
    if(!o)return {reason:'packed'};
    if(o.kind==='bench'&&o.id!==cat)return {reason:'moved-cat'};
    if(o.kind==='cocoa'&&chosen.some(q=>q.anchor===anchor)&&!group.seat)return {reason:'cold'};
    const camera=frame(o,items);
    if(!camera)return {reason:'blocked'};
    return {kind:o.kind==='bench'?'cat':o.kind,x:o.x,z:o.z,r:o.r,camera};
  }
  for(const q of chosen){
    Object.assign(q,locate(q.anchor));
    if(q.kind)targets.add(q.anchor);
    if(q.camera){
      const old=photos.find(p=>p.id===q.photos[0]).items.find(a=>a.id===q.anchor);
      q.moved=!!old&&(old.x!==q.x||old.z!==q.z||old.r!==q.r);
    }
  }
  while(chosen.length<2)chosen.push({seats:[],photos:[]});
  function fill(q){
    for(const id of defaults){
      if(targets.has(id))continue;
      const item=locate(id);
      if(!item.kind)continue;
      targets.add(id);
      return Object.assign(q,item,{target:id});
    }
  }
  for(const q of chosen)if(q.kind)q.target=q.anchor;else fill(q);
  const order=q=>q.x!=null?2+q.x/40:westFirst(q.kind);
  chosen.sort((a,b)=>order(a)-order(b));
  if(!extra&&!targets.has('ice'))chosen.push({kind:'ice',target:'ice',seats:[],photos:[]});
  else chosen.push(fill({seats:[],photos:[]}));
  const xs=points.map(p=>p[1]),zs=points.map(p=>p[2]);
  const strokes=lengths(points);
  const rink=strokes.some(v=>v>.01)?{
    x:(Math.min(...xs)+Math.max(...xs))/2,z:(Math.min(...zs)+Math.max(...zs))/2,
    w:Math.max(...xs)-Math.min(...xs),d:Math.max(...zs)-Math.min(...zs),strokes
  }:null;
  return {townRevision:version,picks:[...picks],shots:chosen,sparks:data.festival.sparks.length?[...data.festival.sparks]:[-1],
    rink,pot,light:data.festival.route.some(h=>h.hook==='snow')};
}
