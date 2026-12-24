// The room stores the pattern, not a wall-clock deadline. A resumed
// round keeps the recipe and the completed checkpoints.
export function prepareTrial(r,seed){
  if(!['bake','sled','wire'].includes(r.kind))return;
  let x=seed>>>0;
  const rand=n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x*n/4294967296);};
  r.trial=true;r.misses=0;
  if(r.kind==='bake'){
    r.targets=Array.from({length:3},(_,j)=>[(rand(2)?1:-1)*(1+rand(3)),(rand(2)?1:-1)*(1+(j%2))]);
  }else if(r.kind==='sled'){
    r.course=Array.from({length:5},()=>rand(2)?1:-1);r.course[1]=-r.course[0];
  }else{
    const west=rand(2),other=1-west;
    r.pattern=[[west,'pine'],[other,'cone'],[west,'left'],[other,'right'],[west,'snow']];
    if(rand(2))r.pattern=[r.pattern[1],r.pattern[0],r.pattern[3],r.pattern[2],r.pattern[4]];
  }
}
export function beatAt(r,ms){
  const length=3200-r.count*420;
  const radius=Math.min(.245,.161-.025*r.count+.023*r.misses+.018*(r.paired||0));
  const phase=(ms%length)/length;
  return {bar:phase,hit:Math.abs(phase-.5)<=radius,radius,cycle:Math.floor(ms/length)};
}
export function gateAt(r){
  const mid=r.slalom&&r.count%2?.565:[.54,.43,.62,.48,.57][r.count];
  const margin=Math.min(.25,.17-r.count*.016+Math.min(3,r.crashes)*.025);
  return [mid-margin,mid+margin];
}
export const inGate=(r,d)=>{const [a,b]=gateAt(r);return d>=a&&d<=b;};
export function nextHook(r){
  return r.pattern?.find(([seat,hook])=>!r.path.some(p=>p.seat===seat&&p.hook===hook));
}
export function stars(r){
  if(r.slalom)return Math.max(1,3-r.crashes);
  const misses=r.misses+(r.crashes||0);
  return misses===0?3:misses<4?2:1;
}
