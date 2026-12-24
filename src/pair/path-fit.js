import {obstacle} from '../world.js';
import {surface} from '../corner/locomotion.js';
import {gap,angle,center,formation,standing,poseBetween} from './path.js';

const {abs,atan2,cos,hypot,min,max,PI}=Math;
const floor=p=>surface(p.x,p.z);
const clear=(p,walls)=>!obstacle(p.x,p.z,.32,walls);
function lane(a,b,walls,r=.32){
  const n=max(1,Math.ceil(gap(a,b)/.068));
  for(let i=1;i<=n;i++){
    const u=i/n;
    if(obstacle(a.x+u*(b.x-a.x),a.z+u*(b.z-a.z),r,walls))return false;
  }
  return true;
}
function fits(kind,lead,poses,landing,walls){
  if(poses.some(p=>!clear(p,walls)))return false;
  if(kind==='snow')return true;
  if(abs(floor(poses[0])-floor(poses[1]))>.116||!lane(poses[0],poses[1],walls,.21))return false;
  if(kind==='carry'||kind==='hug'){
    if(!landing.every((p,i)=>lane(poses[i],p,walls)))return false;
    if(abs(floor(landing[lead])-floor(landing[1-lead]))>.125)return false;
  }
  return true;
}
function crossed(a,b){
  const x=a[0].x-a[1].x,z=a[0].z-a[1].z;
  const dx=b[0].x-b[1].x-x,dz=b[0].z-b[1].z-z;
  const u=min(1,max(0,-(x*dx+z*dz)/(dx*dx+dz*dz||1)));
  return hypot(x+u*dx,z+u*dz)<min(.505,hypot(x,z)-.01);
}

// Try a mutual approach before asking either traveller to move somewhere else.
// Reject paths through a wall, and avoid swapping bodies on the way in.
export function meetAt(from,kind,lead,walls){
  const a=from[lead],b=from[1-lead],d=gap(a,b);
  const toward=d>.025?atan2(b.x-a.x,a.z-b.z):a.face;
  const face=kind==='hold'||kind==='carry'?a.face:toward;
  const c=center(from);
  const offsets=kind==='snow'&&d>=2.65?[0]:[0,.45,-.45,.91,-.91,PI/2,-PI/2,PI];
  for(const turn of offsets){
    const yaw=face+turn,side=cos(toward-yaw-PI/2)>=0?1:-1;
    const meet=formation(kind,lead,side,c,yaw,from,d>=2.65?d:3.6);
    const ready=standing(kind,lead,meet);
    if(crossed(from,ready)||!fits(kind,lead,meet,ready,walls))continue;
    if(!from.every((p,i)=>lane(p,ready[i],walls)))continue;
    const travel=max(...from.map((p,i)=>gap(p,ready[i])));
    return {meet,ready,side,duration:.36+travel/1.62};
  }
}

// Advance as one formation. Subdivide translation and turning, validating
// both swept bodies, the space between them and the eventual dismount.
export function stride(pair,intent,dt,walls){
  const {kind,lead,side,poses}=pair;
  const {vx,vz}=intent,magnitude=min(1,hypot(vx,vz));
  if(magnitude<.025)return;
  const velocity=kind==='carry'?1.185:1.72;
  const face=poses[lead].face,want=atan2(vx,-vz),delta=angle(face,want);
  const limit=(kind==='carry'?2.72:3.68)*dt;
  const turn=max(-limit,min(limit,delta));
  const travel=velocity*dt*max(0,cos(delta));
  const retreat=velocity*dt*.7;
  const c=center(poses);
  // If the outside partner cannot turn at a wall, sidestep or back away
  // together until there is space to face the intended direction again.
  for(const [dx,dz,rotate] of [[vx*travel,vz*travel,turn],[0,0,turn],
    [vx*retreat,vz*retreat,0],[vx*retreat,0,0],[0,vz*retreat,0]]){
    if(abs(rotate)+abs(dx)+abs(dz)<.00001)continue;
    const dest=formation(kind,lead,side,{x:c.x+dx,z:c.z+dz},face+rotate,poses);
    const landing=standing(kind,lead,dest);
    if(!fits(kind,lead,dest,landing,walls))continue;
    if(!poses.every((p,i)=>lane(p,dest[i],walls)))continue;
    const mid=poses.map((p,i)=>poseBetween(p,dest[i],.5));
    if(!fits(kind,lead,mid,standing(kind,lead,mid),walls))continue;
    return {dest,landing};
  }
}
