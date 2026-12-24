// Shared by the town camera, the controls and the authoritative room.
export const venueGame=k=>k==='stage'||k==='cocoa';
export const stallGame=k=>k==='match'||k==='roof';
export const deepGame=k=>venueGame(k)||stallGame(k);
export const limit=n=>Math.max(0,Math.min(1,n));
export const assisted=r=>r.wide||!r.trial;
export function refrain(r){
  const [a,b]=r.first,[c,d]=r.beats;
  // Solo turns the two chords into a rising and a falling four-note run.
  if(r.solo)return [a,c,b,d,b,c,a,d,a,b,d,c].map(note=>[r.seat,note]);
  return [[0,a],[1,c],[2,b],[1,d],[0,b],[1,c],[0,a],[2,d]];
}
export function melody(r,ms){
  const finale=r.finale!=null;
  const fast=finale&&r.solo&&!assisted(r);
  const duration=assisted(r)?1100:fast?[820,720,630][Math.min(2,Math.floor(r.finale/4))]:finale?820:r.count?615:720;
  // Each group of four starts on the same clock even after changing speed.
  const offset=fast?(r.barAt||0):0;
  const time=Math.max(0,ms-offset)/duration,cycle=Math.floor(time),phase=time-cycle;
  const pulse=cycle%4;
  const [who,note]=finale?refrain(r)[r.finale]??[r.seat,null]:
    r.beats.length<2?[r.count,null]:[1-r.count,r.beats[r.echo.length]];
  const range=finale?(r.finale<4?.29:.245):.5;
  const hit=assisted(r)||(finale?r.lastHit!==cycle&&ms>=offset&&Math.abs(phase-.5)<=range:pulse===note);
  return {who:r.solo?r.seat:who,note,pulse,phase,hit,cycle,duration,range,offset,
    perfect:!assisted(r)&&Math.abs(phase-.5)<.115};
}
export const charge=(ms,period)=>1-Math.abs(1-(Math.max(ms,0)/period)%2);
export const baker=r=>r.solo?r.seat:r.count%2;
// The garnish comes from the next cup on the tray; the final cup has two layers.
export function recipe(r){
  const k=r.order[r.count];
  if(!r.solo||!r.count)return [k];
  return r.count===1?[r.order[2]]:[r.order[0],r.order[1]];
}
export const topping=r=>recipe(r)[r.layer||0];
export function brew(r,ms){
  const k=r.order[r.count],drop=r.sugar!=null;
  const target=drop?.5:[.54,.76,.66][k],range=assisted(r)?.49:Math.min(.26,.131-.021*r.count+.018*(r.spills||0));
  const phase=ms/(530-60*r.count)+(r.solo?Math.PI/2:0);
  const value=drop?.5+.5*Math.sin(phase+(r.solo&&r.count===2?.27*Math.sin(phase*2):0)):charge(ms,1970-190*r.count);
  return {target,range,value,hit:assisted(r)||Math.abs(value-target)<=range};
}
export const totalPairs=m=>m.tiles.length/2;
export const jumps=m=>m.outdoor?9:6;
export const roofRise=[0,.66,.13,1.05,.54,.03,.76,.25,.93,.38];
const spans=[4.1,5.5,3.7,6,4.5,5.8,3.8,5.4,6.3];
export function roofGap(m,n){
  return m.outdoor?spans[n]+(n?((m.serial+n*5)%3-1)*.29:0):[5,6,4,6,5,4][n];
}
export function roofX(m,n){
  let x=0;
  for(let j=0;j<n;j++)x+=roofGap(m,j);
  return x;
}
export function jumpPlan(m,ms){
  const n=Math.min(m.step,jumps(m)-1),gap=roofGap(m,n);
  const wind=n<2||m.shelter?0:(n%2?-1:1)*(.36+.092*n);
  const rise=roofRise[n+1]-roofRise[n];
  const base=1.24+wind-rise*.42;
  const speed=m.slow?2960:1790-Math.min(7,n)*72;
  const value=charge(ms,speed),distance=base+value*7.2;
  const radius=(m.slow?1.24:1.04-.055*n)+Math.min(.21,(m.retries||0)*.07);
  const error=distance-gap;
  // A star on the lip of every third roof rewards aiming off centre.
  const star=m.outdoor&&n%3===2?(n===5?-.43:.43):0;
  const caught=!!star&&Math.abs(error-star)<.21&&Math.abs(error)<=radius;
  return {gap,wind,speed,radius,distance,error,value,star,caught,starAt:(gap+star-base)/7.2,target:(gap-base)/7.2,range:radius/7.2,
    hit:Math.abs(error)<=radius,perfect:Math.abs(error)<.31};
}
