import {iceAt,onRun} from '../corner/locomotion.js';

export const flight=.92,spinTime=.82,gateWidth=1.49,ringRadius=1.96;
export const finishZ=-13.6;
export const names={ski:'双板追风',ice:'心形冰舞'};
export const venue={ski:18,ice:11};
export function field(p,shoes){
  if(p.place===18&&onRun(p))return 'ski';
  if(shoes&&iceAt(p.x,p.z)>.58)return 'ice';
  return '';
}
// Screen left is +X on the downhill. Both lanes can be taken by either seat.
export function flags(variant){
  const spread=variant?[2.1,3.76,2.7,4.52,2.15]:[2.2,4.13,1.93,4.15,2.3];
  return [-42.2,-35.7,-29.1,-22.7,-16.7].map((z,i)=>({
    z,lanes:[-46+spread[i],-46-spread[i]],jump:i===1||i===3,
    gold:(i+Number(!!variant))%2
  }));
}
export function heart(duo,seat,variant){
  const side=(seat?1:-1)*(variant?-1:1);
  const path=[[4.9,-41.4],[9.5,-46.1],[10.1,-52.1],[6.32,-55.5],[2.65,-54.66],[.85,-51.6]];
  if(!duo)path.push([-3.9,-55.45],[-9.2,-54],[-9.63,-47.14],[-5.73,-42.1],[0,-38]);
  return path.map(([dx,z],i)=>({x:60+side*dx,z,spin:i%2===1||i===path.length-1}));
}
export function segmentDistance(p,a,b){
  const x=b.x-a.x,z=b.z-a.z;
  const k=Math.min(1,Math.max(0,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)));
  return Math.hypot(p.x-a.x-x*k,p.z-a.z-z*k);
}
export function crossing(row,a,b){
  if(!(a.z<row.z&&b.z>=row.z))return null;
  const x=a.x+(b.x-a.x)*(row.z-a.z)/(b.z-a.z);
  return row.lanes.findIndex(at=>Math.abs(at-x)<=gateWidth);
}
export function trickPose(trick,t,reduced){
  if(!trick)return null;
  const ski=trick.kind==='ski',u=(t-trick.at)/(ski?flight:spinTime);
  if(u<0||u>=1)return null;
  const weight=Math.sin(Math.PI*u);
  const rotation=u*u*(3-2*u)*Math.PI*2;
  return {ski,u,weight,air:ski?4.905*flight**2*u*(1-u):0,
    yaw:reduced?0:trick.turn*rotation,turn:trick.turn};
}
