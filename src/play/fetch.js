import {MathUtils,Vector3} from 'three';
import {surface} from '../corner/locomotion.js';
import {angle,pathAt,residents} from '../advent/routes.js';
import {fetchMouth} from '../advent/puppy.js';
import {playmate,pupsAt} from '../life/pups.js';
import {playTime,stationPhase} from '../life/visits.js';
import {release} from './gesture.js';
import {distance,fetchCurve,fetchingPaths} from './fetch-path.js';
export {renderFetch} from './fetch-snow.js';

const {sin,cos,atan2}=Math;
const dogs=Object.fromEntries([...residents,playmate].filter(r=>r.dog).map(r=>[r.role,r]));
const smooth=MathUtils.smoothstep;
const cache=new WeakMap();
function routes(f){
  if(!cache.has(f)){
    const from=startPoints(f.role,f.start-f.delay)[f.role];
    cache.set(f,{from,arcs:[f.chase,f.carry,f.home].map(fetchCurve)});
  }
  return cache.get(f);
}
function startPoints(role,at){
  return role==='corgi'?{corgi:pathAt(dogs.corgi,at+stationPhase)}:pupsAt(at,1).points;
}

export function planFetch(play,ctx){
  const {role,seat,t,start,actor,events}=ctx;
  if(play.fetch?.end>t)return {error:dogs[play.fetch.role].name+'还在捡球，等它跑回来再扔吧。'};
  const old=events.visits?.[role==='corgi'?'corgi':'spaniel'];
  if(old?.end>t)return {error:'小狗正在和旅客碰爪，等它回来再扔吧。'};
  const at=playTime(old,start),points=startPoints(role,at);
  const path=fetchingPaths(ctx,points[role],points[role==='spaniel'?'husky':'spaniel']);
  if(!path)return {error:'前面没有足够的空地，转向开阔的雪地再试试吧。'};
  const f={role,seat,start,delay:start-at,origin:release(actor),...path};
  const {arcs:[chase,carry,home]}=routes(f);
  const run=arc=>.51+arc.getLength()/2.78;
  f.release=start+.55;
  f.land=f.release+.62+distance(actor,chase.getPointAt(1))*.051;
  f.pick=Math.max(f.land+.26,f.release+run(chase))+.32;
  f.drop=f.pick+.41+run(carry)+.32;
  f.end=f.drop+1.03+run(home);
  play.fetch=f;
  return {text:dogs[role].name+'追着雪球跑去啦！',duration:1.12};
}

const point=new Vector3(),before=new Vector3(),ahead=new Vector3();
function run(arc,t,start,end,first,last,dist){
  const span=end-start,u=MathUtils.clamp(t-start,0,span),v=span-u,a=.27;
  const d=(u<a?.5*u*u/a:v<a?span-a-.5*v*v/a:u-a*.5)/(span-a);
  const s=MathUtils.clamp(d,0,1);
  // Orient along the body length instead of swivelling at a single paw
  // when the dog threads the gap behind the station's chimes.
  const spanAlong=.31/arc.getLength();
  arc.getPointAt(s,point);
  arc.getPointAt(Math.max(0,s-spanAlong),before);
  arc.getPointAt(Math.min(1,s+spanAlong),ahead);
  const facing=atan2(ahead.x-before.x,ahead.z-before.z);
  const yaw=facing+angle(facing,first)*(1-smooth(u,0,.38))+angle(facing,last)*(1-smooth(v,0,.38));
  return {x:point.x,z:point.z,yaw,walk:Math.min(1,u/a,v/a),distance:dist+s*arc.getLength()};
}
export function runner(f,t){
  const {arcs:[out,back,home],from}=routes(f);
  let p;
  if(t<f.pick)p=run(out,t,f.release,f.pick-.32,from.yaw,f.pickYaw,0);
  else if(t<f.drop)p=run(back,t,f.pick+.41,f.drop-.32,f.pickYaw,f.offer,out.getLength());
  else p=run(home,t,f.drop+1.03,f.end,f.offer,from.yaw,out.getLength()+back.getLength());
  const dip=smooth(t,f.pick-.32,f.pick)-smooth(t,f.pick,f.pick+.41)
    +smooth(t,f.drop-.32,f.drop)-smooth(t,f.drop,f.drop+.42);
  const watch=smooth(t,f.start,f.release)*(1-smooth(t,f.release,f.land));
  const proud=smooth(t,f.drop+.36,f.drop+.71)*(1-smooth(t,f.drop+.71,f.drop+1.12));
  const aim=atan2(f.origin.x-p.x,f.origin.z-p.z);
  p.action={fetch:true,dip,carrying:t>=f.pick&&t<f.drop,distance:p.distance,
    watch,proud,glance:watch*MathUtils.clamp(angle(p.yaw,aim),-.71,.71)};
  return p;
}
function mouth(role,p){
  const {y,z}=fetchMouth(role,p.action.dip,p.walk,p.distance),scale=dogs[role].size;
  return {x:p.x+scale*z*sin(p.yaw),y:surface(p.x,p.z)+scale*y,z:p.z+scale*z*cos(p.yaw)};
}
export function flight(f,t){
  const a=f.origin,b=mouth(f.role,runner(f,f.pick));
  const u=MathUtils.clamp((t-f.release)/(f.land-f.release),0,1);
  return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u+4.905*(f.land-f.release)**2*u*(1-u),z:a.z+(b.z-a.z)*u};
}
export function applyFetch(frame,play){
  const f=play?.fetch,t=frame.t;
  if(!f||t<f.start||t>=f.end)return;
  const {role,seat,start,release,land,pick,drop,end}=f;
  const p=runner(f,t);
  if(role!=='corgi'){
    frame.dogs=pupsAt(start-f.delay,1);frame.dogs.stage='fetch';
    Object.assign(frame.points,frame.dogs.points);
    frame.dogs.points[role]=p;
  }
  frame.points[role]=p;
  const stage=t<release?'ready':t<land?'throw':t<pick-.32?'chase':t<pick+.41?'pick':
    t<drop-.32?'carry':t<drop+1.03?'drop':'home';
  const ball=t<pick?flight(f,t):mouth(role,t<drop?p:runner(f,drop));
  ball.radius=t<release?0:.111*(1-smooth(t,end-.65,end));
  frame.fetch={role,seat,start,release,land,pick,drop,end,stage,ball,carrying:p.action.carrying};
  Object.defineProperty(frame.fetch,'route',{value:f});
}
