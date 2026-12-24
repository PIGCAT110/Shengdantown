import {length,clamp,grade} from '../ridge/track.js';
import {bends} from '../festival/rules.js';

export {length};
export const span=r=>length/(r.course||bends).length;
export const laneWidth=4.35,passLine=.32;
export const gates=r=>r.course||bends;
export const flagAt=(r,n)=>span(r)*(n+1)-(n===gates(r).length-1?15:0);
export const penaltyMs=3000;
export const runSeconds=(ms,hits)=>((ms+penaltyMs*hits)/1000).toFixed(1);

// One clock for the preview, both clients and the swept contact check.
// d follows the curved ridge centre line. Offsets and radii are in metres.
export const hazards=[
  {d:38,kind:'crate',x:0,r:.82},
  {d:113,kind:'ball',x:0,r:1.03,range:4.72,period:8.8},
  {d:141,kind:'crate',x:2.7,r:.82},
  {d:194,kind:'parcel',x:0,r:1.23,range:4.38,period:7.6},
  {d:222,kind:'ball',x:0,r:1.08,range:4.65,period:6.6},
  {d:277,kind:'ball',x:0,r:1.1,range:4.58,period:6.2},
  {d:305,kind:'parcel',x:0,r:1.23,range:4.35,period:7},
  {d:362,kind:'crate',x:-2.9,r:.82},
  {d:384,kind:'ball',x:0,r:1.14,range:4.7,period:5.9}
];
export function lateral(o,ms){
  return o.range?o.range*Math.sin(ms*.002*Math.PI/o.period+o.d*.73):o.x;
}
export const ahead=(r,m)=>r.trial?hazards.find(o=>o.d>m-1.3&&o.d<flagAt(r,r.count)):null;
export const safeSide=(o,ms,m,v)=>lateral(o,ms+1000*clamp((o.d-m)/Math.max(4,v),0,2.6))>0?-1:1;
export function contact(o,m,lane,ms){
  return Math.abs(m-o.d)<=1.11+(o.kind==='parcel'?.52:o.r*.8)&&Math.abs(lane*laneWidth-lateral(o,ms))<o.r+.51;
}
export function steer(s,dt){
  const sign=s.steerUntil>s.at?s.stick:0;
  s.spin+=(sign*1.62-s.spin)*(1-Math.exp(-dt*11));
  s.lane=clamp(s.lane+s.spin*dt,-1,1);
}
// A brake pulse loads the runners for one second. Release settles into a
// glide. The gas lease survives a checkpoint but expires on input loss.
export function advance(s,r,ms){
  const dt=ms/1000;
  steer(s,dt);
  s.at+=ms;
  if(s.started==null)return;
  const coasting=s.at>=s.gasUntil;
  const target=s.until>s.at?2.65:s.brakeUntil>s.at?3.35:
    r.slow?(coasting?3.65:6.6):(coasting?5.3:s.boost>s.at?13.45:11.35);
  const rate=target>s.speed?(coasting?2.25:6.4)+grade(s.m)*6:
    s.until>s.at?20:s.brakeUntil>s.at?11:4.3;
  const v=s.speed+clamp(target-s.speed,-rate*dt,rate*dt);
  s.m+=dt*(v+s.speed)*.5;
  s.speed=v;s.runMs+=ms;
}
