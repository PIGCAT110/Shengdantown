// Local coordinates in metres, with the long axis east–west.
export const rx=42,rz=29;
export const names={skill:'动作挑战',practice:'单人练习',dance:'双人花滑',suite:'默契挑战',recital:'双人花滑表演'};
export const rings=[
  {x:0,z:10,kind:'gate'},{x:-11,z:2,kind:'gate'},{x:-19,z:-9,kind:'gate'},
  {x:-8,z:-17,kind:'turn'},{x:9,z:-12,kind:'turn'},
  {x:20,z:-1,kind:'lift',base:0},{x:10,z:12,kind:'lift',base:1}
];
export const titles={gate:'牵手穿灯',turn:'双人圆舞',lift:'换手托举'};
export const tapWindow={join:3,turn:1.65,lift:2.6};
export const jumpReady=.69,jumpLand=1.28;
export const length={jump:1.54,join:.82,turn:2.55,lift:4.3,solo:1.48};
export const readyAt=1.41,landAt=3.16;
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export function ease(n){const k=clamp(n);return k*k*(3-2*k);}
export function turn(a,b,k){
  const d=b-a;return a+Math.atan2(Math.sin(d),Math.cos(d))*k;
}
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const skaters=r=>r.ids;
export function goal(r){
  if(r.route==='recital'||r.route==='dance'||r.index>=rings.length)return null;
  const q=rings[r.index];
  const kind=r.duo?q.kind:r.route==='skill'?(q.kind==='lift'?'jump':q.kind):'solo';
  return {...q,kind,x:r.variant?-q.x:q.x,base:!r.duo||q.base==null?null:q.base^r.variant};
}
export const radius=kind=>kind==='gate'?2.65:3.25;
export function centre(r){
  const ids=skaters(r),a=r.people[ids[0]],b=r.people[ids.at(-1)];
  return {x:(a.x+b.x)/2,z:(a.z+b.z)/2};
}
export function skater(i){
  return {x:i?1.12:-1.12,z:19,vx:0,vz:0,face:0,spin:null,solos:0,leads:0,flights:0};
}
// The waist travels towards the supporting hands while the supporting skater
// bends, then rises. Both blades are back down before the pair opens out.
export function liftPose(age){
  const tuck=ease(age/.67)*(1-ease((age-3.7)/.6));
  const rise=ease((age-.57)/.83)*(1-ease((age-3.13)/.7));
  const dip=.112*(Math.sin(Math.PI*clamp(age/1.08))**2+Math.sin(Math.PI*clamp((age-3.27)/1.03))**2);
  return {tuck,rise,dip,y:rise*.615};
}
export function spread(m,age){
  const phase=clamp(age/m.duration);
  if(m.kind==='turn')return Math.PI*4*ease(phase)*m.sign;
  if(m.kind==='lift')return Math.PI*2*ease((age-.4)/3.55)*m.sign;
  return 0;
}
