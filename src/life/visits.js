import {callPath} from '../advent/visit.js';
import {angle,pathAt,residents} from '../advent/routes.js';
import {pupsAt} from './pups.js';
import {CatmullRomCurve3,LineCurve3,Vector3,MathUtils} from 'three';

const clamp=MathUtils.clamp;
const {hypot,atan2,acos,cos,sin,PI}=Math;
const corgi=residents.find(r=>r.role==='corgi');
const spaniel=residents.find(r=>r.role==='spaniel');
export const stationPhase=residents.indexOf(corgi)*23.174;
export function playTime(visit,t){
  if(!visit)return t;
  return t-visit.delay-clamp(t-visit.start,0,visit.end-visit.start);
}

// The husky waits where the shared chase paused. If she blocks the straight
// approach, follow the two tangents and the shorter arc around her. Recheck
// the interpolated path against both visitors and the town's solid objects.
function around(waiting,visitor){
  const radius=1.04;
  const range=p=>hypot(p.x-waiting.x,p.z-waiting.z);
  return (line,open)=>{
    const [a,b]=line.points,dx=b.x-a.x,dz=b.z-a.z;
    const u=clamp(((waiting.x-a.x)*dx+(waiting.z-a.z)*dz)/(dx*dx+dz*dz),0,1);
    const away=p=>hypot(p.x-visitor.x,p.z-visitor.z)>.54;
    if(range({x:a.x+u*dx,z:a.z+u*dz})>=radius){
      // A two-knot Catmull-Rom curve briefly doubles back at takeoff.
      const direct=new LineCurve3(a,b);
      return direct.getSpacedPoints(84).every(away)?direct:null;
    }
    if(range(a)<=radius||range(b)<=radius)return null;
    const start=atan2(a.z-waiting.z,a.x-waiting.x);
    const end=atan2(b.z-waiting.z,b.x-waiting.x);
    const left=acos(radius/range(a)),right=acos(radius/range(b));
    const delta=angle(start,end),side=delta>=0?1:-1;
    for(const sweep of [delta,delta-2*PI*side]){
      const sign=Math.sign(sweep),arc=sweep-sign*(left+right);
      const n=Math.max(1,Math.ceil(Math.abs(arc)/.47)),points=[a];
      for(let i=0;i<=n;i++){
        const theta=start+sign*left+arc*i/n;
        points.push(new Vector3(waiting.x+radius*cos(theta),0,waiting.z+radius*sin(theta)));
      }
      points.push(b);
      const curve=new CatmullRomCurve3(points);
      if(curve.getSpacedPoints(128).every(p=>range(p)>1&&away(p)&&open(p)))return curve;
    }
  };
}

// Only one compact record per dog ever crosses the socket. Both players
// reconstruct the same validated curve, even if they arrive on the way back.
export function trip(event){
  const {role,start,delay,target,other,stay}=event;
  const at=start-delay;
  const pair=role==='spaniel'?pupsAt(at).points:null;
  const from=pair?pair.spaniel:pathAt(corgi,at+stationPhase);
  const path=callPath(pair?spaniel:corgi,from,target,target.face,other,stay?1.483:2.54,
    pair&&around(pair.husky,target));
  if(!path)return null;
  const {curve,to}=path,dist=curve.getLength(),duration=dist/1.61+.46;
  const v=new Vector3(),dir=new Vector3();
  function sample(t,visit){
    if(t<start||t>=visit.end)return;
    const back=t>=visit.leave;
    const elapsed=back?visit.end-t:t-start;
    if(!back&&elapsed>=duration)return {...to,distance:from.distance+dist,walk:0,rest:true};
    const u=clamp(elapsed/duration,0,1),a=.216/duration;
    const s=(u<a?.5*u*u/a:u>1-a?1-a-.5*(1-u)**2/a:u-a*.5)/(1-a);
    curve.getPointAt(s,v);curve.getTangentAt(s,dir);
    const forward=Math.atan2(dir.x,dir.z)+(back?Math.PI:0);
    const yaw=forward+angle(forward,from.yaw)*(1-MathUtils.smoothstep(elapsed,0,.36))
      +angle(forward,to.yaw)*(1-MathUtils.smoothstep(duration-elapsed,0,.36));
    return {x:v.x,z:v.z,yaw,distance:from.distance+(back?2-s:s)*dist,walk:Math.min(1,u/a,(1-u)/a)};
  }
  return {duration,sample};
}
export function beginVisit(role,seat,target,other,stay,start,previous){
  const event={role,seat,target,other,stay,start,delay:start-playTime(previous,start)};
  const route=trip(event);
  if(!route)return;
  event.arrive=start+route.duration;
  event.leave=event.arrive+(stay?18:5.1);
  event.end=event.leave+route.duration;
  return event;
}
export function visiting(event,t){
  return !!event&&t>=event.start&&t<event.end;
}
