import * as T from 'three';
import {obstacle} from '../world.js';
import {collision} from '../corner/score.js';
import {pathAt,angle} from './routes.js';

const {hypot,atan2,sin,cos}=Math;
const smooth=T.MathUtils.smoothstep;
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);

// Dogs may be called to the open snow beside a visitor. Never head through
// the chime stand, the passenger seat or the miniature station's waiting room.
function clear(a,b,dog,avoid){
  const n=Math.max(1,Math.ceil(distance(a,b)/.063));
  for(let i=0;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;
    if(obstacle(x,z,.309,collision))return false;
    if(dog==='spaniel'&&hypot(x,z)<8.76)return false;
    if(dog==='corgi'&&(z<121.64||hypot(x-23.194,z-122.018)<.54))return false;
    if(avoid&&hypot(x-avoid.x,z-avoid.z)<.52)return false;
  }
  return true;
}
function path(a,b,dog,avoid){
  const ways=[[a,b]];
  if(dog==='corgi'){
    const around=[{x:24.98,z:126.065},{x:23.289,z:126.213},{x:21.885,z:126.24}];
    if(a.x<24.15)around.reverse();
    for(const stops of [around,around.slice(0,2),around.slice(1),[around[1]]])ways.push([a,...stops,b]);
  }
  for(const way of ways){
    if(way.some((p,i)=>i&&!clear(way[i-1],p,dog,avoid)))continue;
    const points=way.map(({x,z})=>new T.Vector3(x,0,z));
    const curve=new T.CatmullRomCurve3(points,false,'catmullrom',.278);
    if(curve.getLength()<.045)continue;
    // Validate the interpolated arc too. The curved corners are the pieces
    // that matter at the ends of the railings.
    if(curve.getSpacedPoints(84).some(p=>!clear(p,p,dog,avoid)))continue;
    return curve;
  }
}
const v=new T.Vector3(),dir=new T.Vector3();
export function callPath(r,from,visitor,yaw,other,d=1.483,detour){
  for(const side of [0,.46,-.46,.97,-.97]){
    const a=yaw+side;
    const to={x:visitor.x+sin(a)*d,z:visitor.z-cos(a)*d,yaw:-a};
    let route=path(from,to,r.role,other);
    if(route&&detour)route=detour(route,p=>clear(p,p,r.role,other));
    if(route)return {curve:route,to};
  }
}
export function puppyVisit(r,from,visitor,yaw,partner,now,stay){
  const outbound=callPath(r,from,visitor,yaw,partner,stay?1.483:2.54);
  if(!outbound)return null;
  const {curve,to}=outbound,speed=1.41;
  const duration=curve.getLength()/speed+.36;
  let back,leave,arrived,returning=false,until=now+duration+(stay?18:5.1);
  const origin={x:visitor.x,z:visitor.z};
  // The destination follows the original local timetable. Rejoin from a
  // fixed waypoint on the outbound lane, without changing the room clock.
  function headHome(t){
    leave=t;returning=true;
    arrived=t+duration+2.44;
    for(let i=0;i<5;i++){
      const dest=pathAt(r,arrived);
      const candidate=path(to,dest,r.role);
      if(!candidate)break;
      back=candidate;
      if(i<4)arrived=t+back.getLength()/1.287+.41;
    }
    if(!back){
      back=new T.CatmullRomCurve3(curve.points.slice().reverse(),false,'catmullrom',.278);
      arrived=t+duration;
    }
  }
  function along(arc,u,duration,first,last,dist){
    const ease=.275/duration;
    const s=(u<ease?.5*u*u/ease:u>1-ease?1-ease-.5*(1-u)**2/ease:u-ease*.5)/(1-ease);
    arc.getPointAt(s,v);arc.getTangentAt(s,dir);
    const yaw=atan2(dir.x,dir.z);
    const start=smooth(u*duration,0,.347),end=smooth((1-u)*duration,0,.36);
    return {x:v.x,z:v.z,yaw:yaw+angle(yaw,first)*(1-start)+angle(yaw,last)*(1-end),
      distance:dist+arc.getLength()*s,walk:Math.min(1,u/ease,(1-u)/ease)};
  }
  function renew(t,p,face){
    if(returning||!stay||distance(p,origin)>.01||Math.abs(angle(face,yaw))>.01)return false;
    until=Math.max(until,t+18);return true;
  }
  function point(t,p,reduce,keeping){
    const dt=t-now;
    if(reduce)return stay&&keeping?{...to,distance:from.distance,walk:0,rest:true}:null;
    if(dt<duration)return along(curve,dt/duration,duration,from.yaw,to.yaw,from.distance);
    if(!returning){
      if(t>until||distance(p,origin)>1.327||stay&&!keeping)headHome(t);
      else return {...to,distance:from.distance+curve.getLength(),walk:0,rest:true};
    }
    if(t>=arrived)return null;
    return along(back,(t-leave)/(arrived-leave),arrived-leave,to.yaw,pathAt(r,arrived).yaw,from.distance+curve.getLength());
  }
  return {point,duration,stay,renew};
}
