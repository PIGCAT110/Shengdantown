import * as T from 'three';
import {clamp} from '../world.js';
import {spawn} from '../duet/positions.js';
import {smooth} from '../eve/score.js';
import {stationAngle,coachPoint,trainAt,stops,rampFloor} from './route.js';
import {surface} from '../corner/locomotion.js';

const lerp=(a,b,u)=>a+(b-a)*u;
export const slot=step=>step===3?0:step===6?1:step===7?2:-1;
export const labels={stage:'鼓手谢幕',cocoa:'可可亭',cat:'小橘的长椅',shop:'姜饼店',ice:'冰湖',snow:'广场雪人',station:'四只铜铃'};
const pi=Math.PI;

// The parked train is made of moving meshes, outside the town's static
// obstruction grid. Probe each car in its own tangent frame on free walks.
export function guardCoaches(view){
  const limit=view.barriers.limit,ray=new T.Ray(),hit=new T.Vector3();
  const box=new T.Box3(new T.Vector3(-1.69,.13,-4.35),new T.Vector3(1.69,4.32,4.35));
  const frames=[-1,0,1].map(i=>{
    const a=stationAngle+i*8.335/132;
    return new T.Matrix4().makeRotationY(a-pi/2).setPosition(...coachPoint(a,0,0,0)).invert();
  });
  view.barriers.limit=(from,to)=>{
    let safe=limit(from,to);
    if(view.cinema||from.z<119||from.x<2||from.x>42||safe<.001)return safe;
    for(const frame of frames){
      ray.origin.copy(from).applyMatrix4(frame);
      ray.direction.subVectors(to,from).transformDirection(frame);
      if(ray.intersectBox(box,hit))safe=Math.min(safe,ray.origin.distanceTo(hit));
    }
    return safe;
  };
}

export function travellers(game,seat){
  const people=[game.p,game.other],grip=[null,null],palm=new T.Vector3();
  let seated=false,angle=0;
  const mine=k=>k?1-seat:seat;
  function walk(t){
    const arriving=t>=80;
    angle=trainAt(t).angle;
    seated=t>=0&&!arriving;
    // While seated the pose is solved in a stationary reference frame.
    // Only the completed rig rides on the moving coach, so the speed of
    // the train can never start a walk cycle or cause footprints.
    for(const [k,p] of people.entries()){
      const i=mine(k),s=i?-1:1;
      const u=arriving?clamp((t-80.39)/4.46,0,1):clamp((t+4.82)/4.41,0,1);
      const r=seated?.61:lerp(-7.35,-.42,arriving?1-u:u);
      const side=s*(seated?.59:.791-.20*(1-smooth(r,-7.35,-6.31))-.2*smooth(r,-1.85,-1.12));
      let [x,,z]=coachPoint(stationAngle,r,0,side);
      const end=arriving?smooth(t,84.01,85.91):0,at=spawn(i);
      if(arriving){
        x=lerp(x,at.x,end);z=lerp(z,at.z,end);
      }
      const face=seated||arriving?-stationAngle:pi-stationAngle;
      Object.assign(p,{x,z,face:lerp(face,at.face,smooth(end,.42,1)),lift:rampFloor(x,z)-surface(x,z),walkway:rampFloor,
        seated,platform:false,holding:0,watch:0,counter:0,ski:false,cat:false});
      const weight=seated?0:smooth(r,-6.14,-5.54)*(1-smooth(r,-2.43,-1.82));
      const handR=r+(arriving?-.154:.154);
      const [hx,,hz]=coachPoint(stationAngle,handR,0,s*1.211);
      grip[k]=weight?{x:hx,y:rampFloor(hx,hz)+.86,z:hz,arm:arriving?i:1-i,weight}:null;
    }
  }
  function actors(actors){
    for(const [k,a] of actors.entries()){
      a.root.visible=true;
      if(seated){
        a.root.position.set(...coachPoint(angle,.61,1.291,mine(k)?-.59:.59));
        a.root.rotation.y=angle;
      }
    }
  }
  function gaps(){
    return game.actors.map((a,k)=>{
      const g=grip[k];if(!g||g.weight<1)return null;
      a.palms[g.arm].getWorldPosition(palm);
      return Math.hypot(palm.x-g.x,palm.y-g.y,palm.z-g.z);
    });
  }
  return {walk,actors,gaps,hand:k=>grip[k],clear(){
    for(const p of people)Object.assign(p,{seated:false,walkway:null,lift:0});
  }};
}

function memory(q,plan,u,narrow,echo){
  const name=labels[q.kind];
  if(q.camera){
    const {eye,at,fov}=q.camera,side=(u-.5)*.71;
    const dx=at[0]-eye[0],dz=at[2]-eye[2],d=Math.hypot(dx,dz);
    return {name,...(q.kind==='stage'&&{bow:u}),eye:[eye[0]+side*dz/d,eye[1],eye[2]-side*dx/d],at,fov:fov+31*narrow,
      perch:true,key:[[at[0]-dx*.27,at[1]+.56,at[2]-dz*.27,q.kind==='cat'?3.2:14],
        [at[0]-dx*.15+1.56,at[1]+1,at[2]-dz*.23,4.1]]};
  }
  if(q.kind==='station')return {name,eye:[19.54+u*.88,1.46+u*.41,124.38+u*.52],at:[24.14,1.73,123.7],fov:47+30*narrow};
  if(q.kind==='snow')return {name,eye:[-1.91+u*2.25,1.63+u*.66,12.91+.85*narrow],at:[0,1.38,7.97],fov:38+23*narrow,
    key:[[-1,1.83,9.68,5.97],[1.52,1.1,9.15,3.08]]};
  const patch=plan.rink;
  if(patch){
    const {x,z,w,d}=patch,alt=Math.max(9.2,Math.max((w+4)*(.78+narrow*1.6),d+4)*1.33);
    const zoom=smooth(u,0,.57);
    const h=lerp(Math.max(39,alt),alt,zoom);
    return {name:'两双冰刀',eye:[x-h*(.22-.23*u),h,z+h*(.68-.43*zoom)],at:[x,.05,z],fov:45+11*narrow,
      stroke:echo,skater:false};
  }
  return {name,eye:[54+u*9,7-u*4.85,-30-u*8+5*narrow],at:[60,.91,-47],fov:40+30*narrow,
    skater:true,key:[[60,3,-45,19],[63,2.6,-47,17]]};
}
// Only the camera cuts to the remembered streets. The consist always
// remains on the same circular track, including while it is out of frame.
export function lens(t,step,plan,view,pan,echo=1){
  const {angle,distance}=trainAt(t);
  const reduced=view.reduce,narrow=1-smooth(view.camera.aspect,.49,1.4);
  const u=reduced?.52:smooth(t,stops[step],stops[step+1]);
  const v=reduced?trainAt((stops[step]+stops[step+1])/2).angle:angle;
  const point=(x,y,z)=>coachPoint(v,x,y,z);
  let q;
  const n=slot(step);
  if(n>=0)q=memory(plan.shots[n],plan,u,narrow,echo);
  else if(step===0||step===11){
    const entering=step===0;
    const door=entering?1-smooth(t,-.47,-.014):smooth(t,80,80.45);
    const progress=entering?clamp((t+4.82)/4.41,0,1):1-clamp((t-80.39)/4.46,0,1);
    const at=reduced?-4.22:lerp(-7.23,-1.56,progress),off=entering?0:smooth(t,84.08,85.48);
    const y=.91+clamp((at+6.64)/5.36,0,1)*1.23;
    q={name:entering?'登上夜车':'回到站台',door,
      eye:[17.16+.45*u,2.23+.42*(entering?u:1-u)+.68*narrow,122.5+2.51*(entering?u:1-u)-.41*narrow],
      at:point(at+.74*off,y,-.65*off),fov:(reduced?63:51)+32*narrow,
      key:[point(-2.5,3.12,-1.6).concat(12),point(-5.1,2.7,1.78).concat(9)]};
  }else if(step===1&&t<4.85){
    // Inside the observation coach, just behind the two seats.
    const x=reduced?1.15:lerp(1.157,-.94,smooth(t,1.5,4.9));
    q={name:'靠窗的座位',seated:true,eye:coachPoint(angle,x,3.13,0),at:coachPoint(angle,-3,1.94,0),fov:75+10*narrow,
      key:[coachPoint(angle,-.39,3.43,.26).concat(3.7),coachPoint(angle,.63,3.23,-1.04).concat(1.42)]};
  }else if(step===8){
    q={name:'星光广场',eye:[-4.69+u*5.08,3.86+u,34.9+9*narrow],at:[0,14.24,-2],fov:51+14*narrow,
      key:[[-4.7,3.52,8.9,12.47],[1.81,2.13,9.45,7.21]]};
  }else if(step===2||step===5){
    // A high travelling view along the coach window. Keep the roof line
    // and silhouettes clear above the dense pine belt by the track.
    const a=step===2?[-33,4,27]:[34,3,-44];
    q={name:step===2?'西侧的灯火':'越过北坡',window:true,eye:point(-1.55,15+u*3,0),at:a,fov:32+16*narrow};
  }else if(step===10){
    q={name:'雪松站台',eye:coachPoint(stationAngle,9.38+4*narrow,12.56,16.68+4*narrow),at:point(-.71,.35,5.2),fov:46+20*narrow};
  }else{
    q={name:step===4?'林间夜行':step===9?'溪桥和远山':'开往西街',
      eye:point(10.23+1.63*u+3*narrow,15.64+u*1.68,19.23+4.51*u),at:point(-1.4,.64,5.82),fov:48+16*narrow};
  }
  if(pan.x||pan.y){
    const offset=new T.Vector3(...q.at).sub(new T.Vector3(...q.eye));
    const aim=new T.Spherical().setFromVector3(offset);
    aim.theta+=pan.x;aim.phi=clamp(aim.phi+pan.y,.16,pi-.07);
    q.at=offset.setFromSpherical(aim).add(new T.Vector3(...q.eye)).toArray();
  }
  return {...q,distance};
}
