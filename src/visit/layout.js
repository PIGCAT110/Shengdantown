import {buildings,boxes,fixtures,obstacle,stops,ground,scale} from '../world.js';

export const cabin=buildings.find(b=>b.x===-65.5 && b.z>80);
const {x,z,w,d}=cabin;
const halfDoor=.92;
const sideWidth=w/2-halfDoor;
const front=z+d/2-.12;
// The same wall sections supply both the floor plan and the rendered shell.
export const walls=[
  [x,z-d/2+.12,w,.24],
  ...[-1,1].flatMap(s=>[[x+s*(w/2-.12),z,.24,d],
    [x+s*(halfDoor+sideWidth/2),front,sideWidth,.24]])
].map(([x,z,w,d])=>({x,z,w,d,kind:'wall'}));
const omitted=new Set(['unit','model','figure','door']);
export const props=fixtures.filter(b=>!omitted.has(b.kind));
export const solids=boxes.filter(b=>!omitted.has(b.kind) && !(b.x===x && b.z===z)).concat(walls);
for(const x of [-3.75,3.75])for(const z of [118.7,126.6])solids.push({kind:'pillar',x,z,w:.38,d:.38});
export const inside=(u,v)=>Math.abs(x-u)<w/2 && Math.abs(z-v)<d/2;
export const blocked=(x,z,r=scale.radius)=>obstacle(x,z,r,solids);
export const spots=[
  ...stops.slice(0,5).map(([name,x,z,yaw],i)=>({
    name,x,z,yaw:[0,0,-1.07,Math.PI+.235,.23][i]??yaw,tilt:[.035,-.23,.065,.025,-.68][i]
  })),
  {name:'花园小巷',x:-50,z:76,yaw:Math.PI,tilt:0},
  {name:'小屋门口',x,z:88.9,yaw:0,tilt:.018},
  {name:'南站台',x:0,z:128.3,yaw:-2.1,tilt:-.06},
  {name:'入口街',x:0,z:94,yaw:0,tilt:.015}
];
export function partnerAt(p){
  for(const angle of [.39,-.39,.75,-.75,0,1.6,-1.6,Math.PI]){
    const a=p.yaw+angle, x=p.x+3.6*Math.sin(a),z=p.z-3.6*Math.cos(a);
    const clear=[.25,.5,.75,1].every(t=>!blocked(p.x+(x-p.x)*t,p.z+(z-p.z)*t,.47));
    if(clear&&Math.abs(ground(x,z)-ground(p.x,p.z))<.6)
      return {x,z,face:a+Math.PI};
  }
  return {x:1.35,z:112.65,face:Math.PI};
}
export function previewError(x,z){
  if(Math.hypot((x-60)/25,(z+48)/17.5)<1)return '冰面请留给滑冰的人';
  if(Math.hypot(x,z)<7.5)return '请给星光树留点空地';
  if(inside(x,z)||blocked(x,z,.55)||Math.hypot(x,z)>128)return '换一处开阔的雪地';
  return '';
}
