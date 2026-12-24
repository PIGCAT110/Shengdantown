import {surface} from '../corner/locomotion.js';
import {handPoint} from '../play/gesture.js';

const {atan2,sin,cos,hypot,min,max,sqrt,PI}=Math;
export const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export const angle=(a,b)=>atan2(sin(b-a),cos(b-a));
const mix=(a,b,u)=>a+(b-a)*u;
function smooth(u){
  u=max(0,min(1,u));
  return u*u*(3-2*u);
}
export const contact={hold:.50,hug:.71,five:.57,carry:.94,snow:0};
export const releaseSpan=kind=>kind==='carry'?.91:.58;
export function poseBetween(a,b,u){
  return {x:mix(a.x,b.x,u),z:mix(a.z,b.z,u),face:a.face+angle(a.face,b.face)*u,place:a.place};
}
const between=(a,b,u)=>a.map((p,i)=>poseBetween(p,b[i],u));
export function center(poses){
  return {x:(poses[0].x+poses[1].x)*.5,z:(poses[0].z+poses[1].z)*.5};
}

// A seat's face is a camera bearing (zero points north). The right hand
// points along (cos(face),sin(face)), including after swapping the lead.
export function formation(kind,lead,side,c,face,places,snowGap=3.6){
  const distance={hold:.874,hug:.502,five:.832,carry:.425,snow:snowGap}[kind];
  const facing=kind!=='hold'&&kind!=='carry';
  const a=kind==='hold'?face+side*PI/2:kind==='carry'?face+PI:face;
  return places.map((p,i)=>{
    const sign=i===lead?-1:1;
    return {x:c.x+sign*distance*.5*sin(a),z:c.z-sign*distance*.5*cos(a),
      face:i!==lead&&facing?face+PI:face,place:p.place};
  });
}

// Leave both boots a landing place before carrying anyone into a gap.
export function standing(kind,lead,poses){
  if(kind!=='hug'&&kind!=='carry')return poses;
  const a=poses[lead],face=a.face;
  return poses.map((p,i)=>{
    const d=kind==='hug'?(i===lead?-.207:.207):i===lead?0:-.465;
    return {...p,x:p.x+sin(face)*d,z:p.z-cos(face)*d};
  });
}

// Use the last few authoritative samples for walking. Abrupt changes of
// camera, frame rate or seat cannot advance this timeline independently.
export function posesAt(pair,t){
  if(!pair||pair.start==null)return null;
  const {from,approach,start,kind,meet,ready,release,end}=pair;
  if(t<start)return between(from,ready,smooth((t-approach)/(start-approach)));
  if(release!=null&&t>=release)return between(pair.poses,pair.landing,smooth((t-release)/(end-release)));
  if(t<start+contact[kind])return between(ready,meet,smooth((t-start)/contact[kind]));
  const history=pair.history;
  if(history?.length&&t<pair.at){
    // Interpolate the centre and bearing as one rigid pair. Interpolating
    // both positions independently would shorten the grip during a turn.
    const along=(a,b,u)=>{
      const c=between(a,b,u);
      return formation(kind,pair.lead,pair.side,center(c),c[pair.lead].face,c);
    };
    let last=history[0];
    for(const next of history){
      if(next.at>=t)return next===last?next.poses:along(last.poses,next.poses,(t-last.at)/(next.at-last.at));
      last=next;
    }
    return along(last.poses,pair.poses,(t-last.at)/(pair.at-last.at));
  }
  return pair.poses;
}

export const throwOrigin=actor=>handPoint(actor,.24,1.09,.515);
export function aim(shot,target){
  const {from,release}=shot;
  const to=shot.to={x:target.x,y:surface(target.x,target.z)+.86,z:target.z};
  const flight=min(1.12,.49+.05*gap(from,to));
  shot.at=release+flight;
  const vy=(to.y-from.y)/flight+4.905*flight;
  const height=from.y-surface(to.x,to.z)-.099;
  shot.land=release+(vy+sqrt(max(0,vy*vy+19.62*height)))/9.81;
}
export function ballAt(shot,t){
  const {from,to,release,at,land,impact}=shot;
  const dt=max(0,min(impact??land,t)-release),duration=at-release,u=dt/duration;
  return {x:mix(from.x,to.x,u),z:mix(from.z,to.z,u),
    y:mix(from.y,to.y,u)+4.905*dt*(duration-dt)};
}
