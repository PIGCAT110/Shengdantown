import * as T from 'three';
import {shape} from '../corner/craft.js';
import {surface} from '../corner/locomotion.js';
import {residents} from '../advent/routes.js';
import {chaseStride,pawStep} from '../advent/puppy.js';

const {sin,cos,atan2}=Math;
const smooth=T.MathUtils.smoothstep;
export const playmate={role:'husky',name:'小霜',dog:true,start:[1.09,17.94],yaw:-1.32,
  size:1.04,radius:.29,line:'小霜抖了抖耳朵，鼻尖还沾着雪。'};
export const puppyView={x:0,z:21.45,yaw:.12,tilt:.212,friend:[1.14,21.45]};

// The first and last knots on either side of the midpoint are the two
// resting spots. Measure along the snow, so the dogs don't slide in bends.
function round(knots){
  const path=new T.CatmullRomCurve3([[.56,17.96],playmate.start,...knots,[.03,17.94]]
    .map(([x,z])=>new T.Vector3(x,0,z)),true);
  const n=48,dist=path.getLengths(path.arcLengthDivisions=n*path.points.length);
  const length=dist.at(-1);
  return {path,length,husky:dist[n],spaniel:dist.at(-1-n)};
}
const east=round([[2.45,17.47],[2.97,16.53],[2.25,15.49],[.57,15.04],
  [-1.19,15.43],[-1.98,16.7],[-1.17,17.68]]);
const west=round([[2.14,17.76],[2.91,16.62],[2.16,15.62],[.53,15.81],
  [-1.48,15.09],[-2.08,16.13],[-1.48,17.5]]);
const span=6.64,ramp=.48;
const pos=new T.Vector3(),dir=new T.Vector3();
const paw=new T.Vector3(),forward=new T.Vector3();
const spaniel=residents.find(r=>r.role==='spaniel');

// Sample the midpoint of each paw's stance on the curved track. That point
// stays fixed in world space for the whole time the pad bears weight.
function footfalls(arc,u,sign,size,distance){
  const pads=[],phase=distance/(size*chaseStride);
  for(const s of [-1,1])for(const front of [true,false]){
    const {reach}=pawStep(phase,s,front,chaseStride);
    const v=(u+1+reach*size*sign/arc.length)%1;
    arc.path.getPointAt(v,paw);arc.path.getTangentAt(v,forward);
    const x=.083*s,z=front?.161:-.151;
    const dx=sign*(paw.x-pos.x)/size+forward.z*x+forward.x*z;
    const dz=sign*(paw.z-pos.z)/size+forward.z*z-forward.x*x;
    pads.push({x:dx*dir.z-dz*dir.x-x,z:dx*dir.x+dz*dir.z-z});
  }
  return pads;
}
function pulse(t,a,b){
  const mid=(a+b)/2;
  return smooth(t,a,mid)-smooth(t,mid,b);
}
function lap(t,side,pace=1){
  const husky=side===1,role=husky?'husky':'spaniel';
  const second=t>=11.5,arc=second?west:east,sign=second?-1:1;
  const lead=side===sign;
  const start=(second?13:3)+(lead?0:.36);
  const elapsed=t-start;
  const dt=T.MathUtils.clamp(elapsed,0,span),left=span-dt;
  // Integrate linear acceleration, cruise and braking over exactly a lap.
  const run=dt<ramp?.5*dt*dt/ramp:left<ramp?span-ramp-.5*left*left/ramp:dt-ramp*.5;
  const walked=arc.length*run/(span-ramp);
  const u=(1+(arc[role]+sign*walked)/arc.length)%1;
  arc.path.getPointAt(u,pos);arc.path.getTangentAt(u,dir);
  const walk=Math.min(1,dt/ramp,left/ramp);
  const yaw=atan2(sign*dir.x,sign*dir.z),rest=side*playmate.yaw;
  const facing=smooth(elapsed,-.65,0)-smooth(elapsed,span,span+.65);
  const turn=atan2(sin(yaw-rest),cos(yaw-rest));
  // The leader springs round, the follower copies the pounce a beat later.
  const spin=lead?pulse(elapsed,-.66,.01)+pulse(elapsed,span-.01,span+.66):0;
  const inAir=dt-(lead?2.77:2.65);
  const jump=Math.max(0,1-(inAir/.218)**2);
  const bow=husky?pulse(t,1.02,2.21)+pulse(t,10.58,12.03):pulse(t,.13,1.54)+pulse(t,11.18,12.25);
  const tilt=side*(pulse(t,husky?.26:1.36,husky?1.41:2.65)+pulse(t,20.49+(husky?.4:0),22.37));
  const nuzzle=pulse(t,21.32,23.75);
  const distance=(second?east.length:0)+walked;
  const action={bow:pace*bow,tilt:pace*tilt,nuzzle:pace*nuzzle,spin:pace*spin,
    jump:pace*jump,pitch:pace*jump*inAir*1.5,
    glance:sign*pace*walk*(.13-(lead?.56*pulse(dt,3.63,4.66):0)),bank:sign*pace*walk};
  if(pace*walk>0)action.pads=footfalls(arc,u,sign,husky?playmate.size:spaniel.size,distance);
  return {x:pos.x,z:pos.z,yaw:rest+facing*turn,walk:pace*walk,action,distance};
}

// No private tick or random state: either seat can join between paw strikes.
export function pupsAt(seconds,paused=0){
  const t=seconds-24*Math.floor(seconds/24);
  const stage=t<3?'bow':t<10?'chase':t<13?'turn':t<20?'reverse':'nuzzle';
  const pace=1-T.MathUtils.clamp(paused,0,1);
  return {t,stage,pace,points:{spaniel:lap(t,-1,pace),husky:lap(t,1,pace)}};
}

// Bake the places the hind paws kick up snow. Even the settling flecks are
// evaluated from their age, never from the previous rendered frame.
function snowMarks(){
  const marks=[];
  for(const side of [-1,1])for(const start of [3,13]){
    const leads=side===(start===3?1:-1);
    const at=start+(leads?0:.36),size=side===1?playmate.size:spaniel.size;
    const speed=(start===3?east:west).length/(span-ramp);
    const stride=size*chaseStride,offset=start===3?0:east.length/stride;
    // The hind paws are half a stride apart. Throw a little powder near
    // the end of each push, with a larger burst on takeoff and landing.
    for(let i=Math.floor(offset*2);;i++){
      const elapsed=(i*.5+.32-.549-offset)*stride/speed+ramp/2;
      if(elapsed>=span-ramp)break;
      if(elapsed<ramp)continue;
      const t=at+elapsed,p=lap(t,side);
      if(p.action.jump>0)continue;
      const dx=sin(p.yaw),dz=cos(p.yaw),s=i%2?1:-1;
      const pad=p.action.pads[s===1?3:1];
      const back=(.151-pad.z)*size,out=(s*.083+pad.x)*size;
      const x=p.x-back*dx+out*dz,z=p.z-back*dz-out*dx;
      const burst=elapsed<.63||Math.abs(elapsed-(leads?2.77:2.65))<.36;
      marks.push({t,x,z,y:surface(x,z),dx,dz,k:i*.93+side,burst});
    }
  }
  return marks;
}
export function dogPlay(scene,kit){
  const marks=snowMarks(),m=new T.Object3D();
  const snow=new T.InstancedMesh(shape.berry,kit.mats.snow,64);
  snow.name='小霜与可可 · 爪下飞雪';snow.count=0;snow.frustumCulled=false;
  snow.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(snow);
  return (state,visible,reduce,low)=>{
    snow.visible=false;snow.count=0;
    if(!visible||reduce||!state?.pace)return;
    for(const mark of marks){
      const age=state.t-mark.t;
      if(age<0||age>.46)continue;
      const {x,y,z,dx,dz,k,burst}=mark;
      const count=(burst?8:4)/(low?2:1);
      for(let j=0;j<count;j++){
        const a=k+j*2.4,vy=1.28+.46*cos(a)+(burst?.41:0);
        const h=age*(vy-4.91*age);
        if(h<=0)continue;
        const behind=age*(.93+.39*sin(1.1*a)),out=sin(a)*(.05+age*1.08);
        const r=(.021+.009*sin(4.7*a))*(1-.68*age*4.91/vy)*state.pace;
        m.position.set(x-dx*behind+dz*out,y+h,z-dz*behind-dx*out);
        m.scale.set(r,r*1.23,r);m.rotation.z=a+age*8;m.updateMatrix();
        snow.setMatrixAt(snow.count++,m.matrix);
      }
    }
    snow.visible=snow.count>0;
    if(snow.visible)snow.instanceMatrix.needsUpdate=true;
  };
}
