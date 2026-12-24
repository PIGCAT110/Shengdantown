import {clamp,ground,move,scale} from '../world.js';
import {turn} from '../visit/camera.js';

const {sin,cos,PI,abs,hypot}=Math;
const mix=(a,b,k)=>a+(b-a)*k;
export function ramp(lo,hi,x){const k=clamp((x-lo)/(hi-lo),0,1);return k*k*(3-2*k);}
export const walkingSpeed=1.5;
export const hipY=.547,ankleY=.093,halfStance=.113;
export const thigh=.236,shin=.222;
export const summit={name:'双板雪坡',x:-46,z:-48.3,yaw:PI-.032,tilt:.174,friend:[-48.04,-43.59]};
export const catSpot={name:'站台小橘',x:22.65,z:122.861,yaw:.541,tilt:.382,friend:[23.59,125.96]};
export const slopeFirs=[-1,1].flatMap(s=>Array.from({length:13},(_,i)=>{
  const h=4.28+3.17*(.5+.5*cos(4.61*i+s))+(i%3)*1.08;
  return {kind:'fir',x:-46+s*(10.3+1.52*(i%3)+.63*cos(i)),z:-51.56+i*3.14+.76*s*sin(i+1),
    h,w:.061*h,d:.061*h};
}));
export function iceAt(x,z){
  const [u,v,w,d]=scale.lake;
  return 1-ramp(.87,.96,((x-u)*2/w)**2+((z-v)*2/d)**2);
}
// Keep the teaching slope in the undeveloped snow field, with a continuous
// margin before the public roads. The render, soles and camera all sample it.
export function hill(x,z){
  if(x<=-62||x>=-30||z<=-56||z>=-10)return 0;
  const u=(z+54)/44;
  return (1-ramp(7.8,16,abs(x+46)))*ramp(-56,-49,z)*(1-ramp(.006,.995,u))*6.12;
}
export const surface=(x,z)=>ground(x,z)+.058+hill(x,z);
export const groomed=(x,z)=>Math.max(.052,hill(x,z)+.05);
export function slope(x,z,angle){
  const a=sin(angle)*.21,b=-cos(angle)*.21;
  return Math.atan2(surface(x+a,z+b)-surface(x-a,z-b),.42);
}
export const onRun=p=>p.ski&&Math.abs(p.x+46)<10.7&&p.z>-51.8&&p.z<-10.25;

// Input is expressed in the camera plane. Steering on skis changes heading,
// lateral skating has momentum, and ordinary walking settles in a short step.
export function drive(p,view,f,r,run,dt,collision){
  const a=Math.min(1,hypot(f,r)),n=a/Math.max(.001,hypot(f,r));
  f*=n;r*=n;
  const x=p.x,z=p.z,ice=p.skates===false?0:iceAt(x,z),ski=onRun(p);
  let vx=p.vx||0,vz=p.vz||0;
  if(ski){
    const brake=f<-.09;
    const speed=hypot(vx,vz);
    const steer=clamp(r,-1,1);
    const top=p.boost?6.75:p.race?(run?6.75:5.62):run?6.2:4.3,fall=Math.max(0,-slope(x,z,p.face));
    const push=p.boost&&(speed>.12||f>0)?7:p.race?Math.max(f*4.7,Math.min(3,(4.18-speed)*2.5)):Math.max(f,0)*3.7;
    let rate=speed+dt*((brake?-7.6:push)+(speed>.12||f>0?fall*5:0)-.024*speed*speed-.77);
    rate=clamp(rate,0,top);
    rate=Math.min(rate,Math.sqrt(Math.max(0,(-11.65-z)*7.7)));
    // Looking downhill along +Z reverses world X. Ease the skis parallel
    // to the flags before the outside edge reaches the snow bank, taking
    // the turning radius at the current speed into account.
    const lateral=x+46+(vx*.24),side=Math.sign(lateral);
    const margin=ramp(3.45,5.95,abs(lateral));
    const bend=side*steer>=0?steer:mix(steer,.27*side,margin);
    const goal=PI+clamp(bend*.89+(x+46)*(p.race?.008:.025),-1.02,1.02);
    const before=p.face;
    p.face=turn(p.face,goal,1-Math.exp(-dt*(p.trick?.ski?1.6:p.race?6.1:3.5)));
    const spin=(p.face-before)/Math.max(1e-4,dt);
    p.edging=mix(p.edging||0,clamp(spin*.47+.35*bend,-1,1)*ramp(0,2.5,rate),1-Math.exp(-dt*6));
    const wedge=brake?1:ramp(-16.3,-12,z)*ramp(.09,1.75,rate);
    p.brake=mix(p.brake||0,wedge,1-Math.exp(-dt*6));
    vx=sin(p.face)*rate;vz=-cos(p.face)*rate;
    if(rate>.07){
      const first=view.mode==='first';
      p.orbitHold=first?0:Math.max(0,(p.orbitHold||0)-dt);
      p.orbit=first?0:(p.orbit||0)*(p.orbitHold?1:Math.exp(-dt*3.83));
      const axis=p.race&&!first?turn(PI,p.face,.36):p.face;
      view.look.yaw=turn(view.look.yaw,axis+p.orbit,1-Math.exp(-dt*(first?8:p.orbitHold?14:3.18)));
    }
  }else{
    p.ski=false;p.edging=p.brake=0;
    const velocity=mix(run?2.62:walkingSpeed,p.boost?6.42:run?4.62:p.race?4.14:3.05,ice);
    const dx=sin(view.yaw)*f+cos(view.yaw)*r,dz=-cos(view.yaw)*f+sin(view.yaw)*r;
    const accel=1-Math.exp(-dt*mix(a?16:22,p.trick?8:p.race?(a?4.7:2.85):a?3.4:1.7,ice));
    if(a>.01&&ice<.58){
      // Turn through the shoulders before travelling in the new direction.
      // An abrupt reversal of the velocity vector used to send the airborne
      // boot to the other side of the supporting leg in a single frame.
      const change=turn(p.face,Math.atan2(dx,-dz),1)-p.face;
      const turning=(p.pivoting?abs(change)>.02:abs(change)>.92);
      if(!p.pivoting&&turning)p.gather=hypot(vx,vz)>.39?.095:0;
      p.pivoting=turning;p.turnGoal=p.face+change;
      const available=turning?Math.max(0,dt-p.gather):dt;
      if(turning)p.gather=Math.max(0,p.gather-dt);
      const limitSpin=turning?6.8:6.49;
      const spin=clamp(change,-available*limitSpin,available*limitSpin);
      p.face+=spin;
      const rate=mix(hypot(vx,vz),velocity*a,accel);
      const brake=ramp(.24,1.38,abs(change));
      // Give the inside boot time to land before the push out of a tight
      // reversal. A held sprint key should not launch the hips past it.
      p.depart=turning?.20:Math.max(0,(p.depart||0)-dt);
      const limit=mix(velocity,.36,ramp(0,.20,p.depart));
      const pivotRate=mix(hypot(vx,vz),.14*a,1-Math.exp(-dt*47));
      const speed=turning?pivotRate:Math.min(limit,mix(rate,Math.min(rate,.42),brake));
      vx=sin(p.face)*speed;vz=-cos(p.face)*speed;
    }else{
      p.pivoting=false;p.depart=0;
      vx=mix(vx,dx*velocity,accel);vz=mix(vz,dz*velocity,accel);
      if(a&&hypot(vx,vz)>.026)p.face+=clamp(turn(p.face,Math.atan2(vx,-vz),1)-p.face,-dt*8.4,dt*8.4);
    }
  }
  // A small first impulse at high refresh rates must accumulate. Only
  // remove the tail of deceleration, never a deliberate push or stick input.
  if(hypot(vx,vz)<.022&&(ski?f<=0&&(!p.race||f<-.09):a<.02))vx=vz=0;
  move(p,vx*dt,vz*dt,true,collision);
  p.vx=Math.abs(p.x-x)<1e-6?0:vx;p.vz=Math.abs(p.z-z)<1e-6?0:vz;
  p.moving=hypot(p.x-x,p.z-z)>1e-5;
}
const feet=()=>[-1,1].map((s,i)=>({s,i,wx:0,wz:0,yaw:0,x:0,y:0,z:0,roll:0,pitch:0,
  lift:0,contact:true,stepId:0,u:i*.5,land:false,settle:0,weight:0}));
function fix(f,p,dist=0){
  f.wx=p.x+f.s*halfStance*cos(p.face)+dist*sin(p.face);
  f.wz=p.z+f.s*halfStance*sin(p.face)-dist*cos(p.face);
  f.yaw=p.face+.058*f.s;
}
function startMove(f){
  f.ox=f.wx;f.oz=f.wz;f.startYaw=f.yaw;
  f.fromLift=f.lift;f.fromPitch=f.pitch;
}
function toLocal(f,p,y){
  const x=f.wx-p.x,z=f.wz-p.z;
  f.x=x*cos(p.face)+z*sin(p.face);f.z=z*cos(p.face)-x*sin(p.face);
  const floor=p.walkway||surface;
  const dy=floor(f.wx,f.wz)-floor(p.x,p.z);
  f.y=clamp(dy,-.18,.18)+y;
  f.slope=p.walkway?Math.atan2(floor(f.wx+sin(f.yaw)*.13,f.wz-cos(f.yaw)*.13)-floor(f.wx-sin(f.yaw)*.13,f.wz+cos(f.yaw)*.13),.26):slope(f.wx,f.wz,f.yaw);
  f.toe=p.face-f.yaw;
}
export class Stride {
  constructor(){this.feet=feet();this.events=[];this.reset();}
  reset(){
    this.x=NaN;this.z=NaN;this.phase=.231;this.speed=0;this.weight=0;this.run=0;
    this.angle=0;this.distance=0;this.moving=false;this.settling=false;this.breathe=0;
    this.turn=0;this.bank=0;this.glide=0;this.lands=0;this.pivot=0;this.recover=false;
    this.swing=this.strike=this.sway=this.effort=this.bob=0;
  }
  plant(f){
    f.land=true;f.stepId=++this.lands;f.contact=true;
    this.events.push({x:f.wx,z:f.wz,yaw:f.yaw,s:f.s});
  }
  tick(p,dt,t,reduce=false){
    const isNew=!Number.isFinite(this.x)||hypot(p.x-this.x,p.z-this.z)>.94||p.epoch!==this.epoch;
    const ice=p.rink?1:p.skates===false?0:iceAt(p.x,p.z),ski=!p.rink&&(p.downhill||onRun(p))?1:0,sliding=!!(ski||ice>.58);
    this.fresh=isNew;
    if(isNew||this.sliding!==sliding){
      this.reset();this.x=p.x;this.z=p.z;this.angle=p.face;this.epoch=p.epoch;
      for(const f of this.feet){
        fix(f,p);f.contact=true;f.settle=f.stepId=f.press=0;f.lift=f.pitch=f.roll=0;f.u=.231+f.i*.5;
      }
    }
    const dx=p.x-this.x,dz=p.z-this.z,ds=hypot(dx,dz);
    const delta=turn(this.angle,p.face,1)-this.angle;
    this.turn=mix(this.turn,clamp(delta/Math.max(.001,dt),-3,3),1-Math.exp(-dt*11));
    this.x=p.x;this.z=p.z;this.angle=p.face;this.sliding=sliding;
    this.distance+=ds;
    const rate=dt?ds/dt:0,moving=rate>.03;
    this.speed=mix(this.speed,rate,1-Math.exp(-dt*11));
    this.weight=mix(this.weight,Math.min(1,rate/(sliding?1.4:.73)),1-Math.exp(-dt*(moving?16:11)));
    this.run=sliding?0:ramp(1.74,2.48,this.speed);
    this.ice=ice;this.ski=ski;this.events.length=0;
    for(const f of this.feet)f.land=false;
    const pivoting=p.pivoting||this.pivot;
    if(sliding)this.slide(p,ds,t);
    else if(pivoting)this.reorient(p,dt);
    else if(moving)this.walk(p,ds,dx/ds,dz/ds,delta,dt);
    else this.stop(p,dt);
    this.moving=moving;
    const {phase,run,weight:w}=this,cycle=phase*2*PI;
    // Foot phase is allowed to restart on an interrupted step. Transfer the
    // weight and the opposing arm swing continuously across that boundary.
    const blend=sliding?1:1-Math.exp(-dt*30);
    const drive=pivoting&&!sliding?0:w;
    const apart=clamp((this.feet[1].z-this.feet[0].z)/.46,-1,1);
    this.pace=cycle;
    this.strike=mix(this.strike,cos(cycle)*drive,blend);
    this.sway=mix(this.sway,-sin(cycle)*drive,blend);
    this.effort=mix(this.effort,run*drive,1-Math.exp(-dt*16));
    this.swing=mix(this.swing,mix(cos(cycle),apart,.34*run)*drive,1-Math.exp(-dt*22));
    this.bob=mix(this.bob,-cos(cycle*2-.38)*drive,blend);
    this.breathe=reduce?0:.003*sin(t*2.47);
    this.hipX=.026*this.sway-.005*this.turn;
    this.hipZ=-.012*w+.007*run;
    this.hipTwist=-.125*this.strike;
    this.hipTilt=.032*this.sway;
    const flight=.019*cos(2*cycle-4.852)-.017;
    this.hipHeight=hipY+mix(.011*this.bob-.012*w,w*flight,run);
    this.lean=.071*w+.129*this.effort;
    this.bank=this.turn*.019*w;
    const g=this.glide;
    if(sliding){
      const friend=p.partner?1:0;
      if(ski){
        const edge=p.edging||0,brake=p.brake||0;
        this.bank=edge*.36+friend*(.122-.086*w);
        this.hipX=.209*this.bank;this.hipZ=.091+.021*w+.029*brake;
        const traverse=(this.feet[1].y-this.feet[0].y)/(2*halfStance);
        this.hipTwist=this.bank*.29;
        this.hipTilt=-this.bank*.44+clamp(traverse,-.169,.169);
        this.hipHeight=.511-.036*w-.024*Math.abs(edge)-.03*brake;
        this.lean=.32+.18*w+.13*brake;
      }else{
        this.bank=.17*g+this.turn*.065*w;
        this.hipX=g*.087;this.hipZ=.035;
        this.hipHeight=.548-.021*w+.018*Math.abs(g);
        this.hipTwist=g*.144;this.hipTilt=.048*g;
        this.lean=.186+.172*w;
      }
      if(p.trick){
        const k=p.trick.weight;
        this.bank*=1-k;
        this.hipHeight-=k*(ski?.091:.032);
        this.lean+=k*(ski?.14:-this.lean);
        if(!ski)this.hipX=mix(this.hipX,.082*p.trick.turn,k);
      }
    }
    return this;
  }
  reorient(p,dt){
    const [a,b]=this.feet;
    if(!this.pivot){
      // Shift the free foot first. The planted foot remains a support until
      // its partner has a new anchor. Short arcs keep the knees apart.
      const score=f=>(f.contact?0:.64)+hypot(f.x-halfStance*f.s,f.z)+.081*abs(f.pitch);
      this.free=score(a)>score(b)?a:b;
      this.pivot=1;this.arrive=0;
      this.gather=p.gather>0;
      for(const f of this.feet){
        f.settle=f.press=0;startMove(f);
      }
    }
    const spin=p.pivoting?turn(p.face,p.turnGoal,1)-p.face:0;
    const active=this.free,hold=active===a?b:a;
    if(!this.arrive){
      startMove(active);
      this.fromAngle=turn(p.face,Math.atan2((active.wz-p.z)*active.s,(active.wx-p.x)*active.s),1);
      this.fromRadius=hypot(active.wx-p.x,active.wz-p.z);
      this.duration=this.gather?.116:.142;
      this.toAngle=p.face+clamp(spin,-.51,.51);
      this.toRadius=halfStance+.061*ramp(0,.49,abs(spin));
    }
    // Bound corrections of an existing swing. A new key reversal just
    // before landing otherwise snaps a planted foot to the other side.
    const angle=p.face+clamp(spin,-.51,.51),radius=halfStance+.061*ramp(0,.49,abs(spin));
    this.toAngle+=clamp(turn(this.toAngle,angle,1)-this.toAngle,-7.62*dt,7.62*dt);
    this.toRadius+=clamp(radius-this.toRadius,-1.21*dt,1.21*dt);
    this.arrive=Math.min(1,this.arrive+dt/this.duration);
    const u=this.arrive,t=ramp(0,1,u);
    const r=mix(this.fromRadius,this.toRadius,t)+(.011-.04*ramp(.19,.33,this.fromRadius))*sin(PI*u);
    const arc=turn(this.fromAngle,this.toAngle,t);
    active.wx=p.x+cos(arc)*r*active.s;
    active.wz=p.z+sin(arc)*r*active.s;
    active.yaw=turn(active.startYaw,this.toAngle+.058*active.s,t);
    active.pitch=active.fromPitch*(1-t)-.071*sin(PI*u);
    active.lift=active.fromLift*(1-t)+.051*sin(PI*u);
    active.contact=u===1;
    if(!hold.contact){
      hold.lift*=Math.exp(-33*dt);
      if(hold.lift<.003){hold.contact=true;hold.lift=0;}
    }
    if(Math.abs(hold.z)<.18)hold.pitch*=Math.exp(-21*dt);
    for(const f of this.feet)toLocal(f,p,f.lift);
    this.phase=((this.free===a?.5:0)+u*.5)%1;
    if(u===1){
      this.gather=false;this.arrive=0;this.free=hold;this.pivot++;
      if(hypot(active.wx-active.ox,active.wz-active.oz)>.093)this.plant(active);
      if(!p.pivoting||abs(spin)<.016){
        this.pivot=0;
        this.phase=hold===a?.578:.078;
        // The newly planted foot starts right under the hip after a pivot,
        // not a half step ahead. Complete the first transfer a little sooner.
        this.recover=true;
        for(const f of this.feet)f.u=(this.phase+.5*f.i)%1;
      }
    }
  }
  walk(p,ds,fx,fz,turnAngle,dt){
    const stretch=mix(.51,.797,this.run)*mix(.60,1,ramp(.11,walkingSpeed,this.speed));
    const stride=2*stretch,support=mix(.535,.317,this.run);
    if(!this.moving){
      // The first swing starts under the body. Following cycles start at heel strike.
      const [a,b]=this.feet;
      const left=!a.contact||b.contact&&((a.wx-b.wx)*fx+(a.wz-b.wz)*fz<0);
      this.phase=left?.708:.208;
      for(const f of this.feet){
        f.settle=0;f.u=(this.phase+.5*f.i)%1;
        if(!f.contact){startMove(f);f.takeoff=f.u;f.style=this.run;}
        // A new key press can interrupt the heel rolling down in stop().
        // Retain this angle while the foot takes the weight again.
        f.press=f.contact&&f.u<.5?f.pitch:0;
      }
    }
    // The outside hip covers an extra arc on a turn. Transfer weight
    // earlier instead of dragging a planted boot across the old heading.
    const corner=ramp(.41,2.8,abs(this.turn));
    const advance=ds/stride*(this.recover?1.169:1)+abs(turnAngle)*.231;
    const strideNow=ds/advance,span=stretch*mix(.46,.201,this.run)*(1-.18*corner);
    // Keep the projected landing continuous when the steering input ends.
    // strideNow still measures the exact distance since an actual strike.
    const forecast=stride/((this.recover?1.169:1)+.231*stride*abs(this.turn)/Math.max(.35,this.speed));
    const reach=mix(span,Math.min(span,.234*forecast),corner)*(this.recover?.81:1);
    const lateral=halfStance+.033*corner;
    this.phase=(this.phase+advance)%1;
    for(const f of this.feet){
      const u=(this.phase+.5*f.i)%1;
      if(u<f.u){
        // Account for the fraction of this frame that followed heel strike.
        const d=reach-u*strideNow;
        f.wx=p.x+lateral*f.s*cos(p.face)+d*fx;
        f.wz=p.z+lateral*f.s*sin(p.face)+d*fz;
        f.yaw=p.face+.058*f.s;f.press=0;this.plant(f);this.recover=false;
      }
      f.u=u;f.roll=0;f.lift=0;
      const behind=(f.wz-p.z)*cos(p.face)-(f.wx-p.x)*sin(p.face);
      // At low display rates the foot may already be well past toe-off.
      // Measure the extension at release, not at the end of that frame.
      const extension=ramp(.319,.392,behind-Math.max(0,u-support)*strideNow);
      const off=mix(.453,.688,Math.max(this.run,extension));
      if(u<support&&f.contact&&behind<.392){
        f.contact=true;
        const heelUp=Math.max(ramp(support-mix(.158,.176,this.run),support+.031,u),
          ramp(.114,.334,behind));
        f.press*=Math.exp(-dt*16);
        f.pitch=mix(.205,.113,this.run)*(1-ramp(0,.138,u))-off*heelUp+f.press;
      }else{
        if(f.contact){
          startMove(f);f.takeoff=this.moving&&f.pitch<-.051?Math.min(u,support):u;
          f.style=Math.max(this.run,extension);
        }
        f.contact=false;
        // A released foot cannot become a stance foot if the player slows
        // down. Complete this swing on its own time scale through landing.
        const t=clamp((u-f.takeoff)/(1-f.takeoff),0,1);
        const v=ramp(0,1,t)+(.972-(1.7*t+.028)*f.style)*(t*(1-t))**2;
        const ahead=(1-u)*forecast+reach;
        const push=.012*sin(PI*t);
        const x=p.x+fx*ahead+f.s*(lateral+push)*cos(p.face);
        const z=p.z+fz*ahead+f.s*(lateral+push)*sin(p.face);
        f.wx=mix(f.ox,x,v);f.wz=mix(f.oz,z,v);
        f.yaw=turn(f.startYaw,p.face+.058*f.s,v);
        // The toe already clears the ground as the boot rolls forward.
        // Only add a small arc for clearance. Counting the rollover twice
        // drove the knees into a high march and folded the ankle in flight.
        const heel=mix(f.fromPitch,Math.min(f.fromPitch,-.475-.368*f.style),
          ramp(.048,.36,-f.fromPitch)*ramp(0,.126,t));
        f.pitch=mix(heel,mix(.205,.113,this.run),ramp(.132+.139*f.style,.891,t));
        f.lift=f.fromLift*(1-v)+sin(PI*t)**1.5*(.023+.044*f.style);
      }
      // During acceleration the ground can travel farther than the old
      // step predicted. Roll the trailing heel over the planted toe before
      // that long reach is allowed to drag the pelvis down.
      const trailing=(f.wz-p.z)*cos(p.face)-(f.wx-p.x)*sin(p.face);
      if(trailing>.087){
        const roll=Math.min(.872,8.32*(trailing-.087)**2)*(1-ramp(.003,.026,f.lift));
        f.pitch=Math.min(f.pitch,-roll);
      }
      toLocal(f,p,f.lift);
    }
  }
  stop(p,dt){
    this.recover=false;
    let swing=this.feet.find(f=>f.settle>0);
    if(!swing){
      const score=f=>hypot(f.wx-p.x-f.s*halfStance*cos(p.face),f.wz-p.z-f.s*halfStance*sin(p.face))
        +.041*abs(turn(f.yaw,p.face+.058*f.s,1)-f.yaw)+(f.contact?0:.31);
      const [a,b]=this.feet;
      const select=score(a)>score(b)?a:b;
      if(score(select)>.026){
        swing=select;startMove(swing);
        swing.duration=clamp(.09+score(swing)*.23,.11,.224);swing.settle=.0001;
      }
    }
    for(const f of this.feet){
      if(f===swing){
        f.settle=Math.min(1,f.settle+dt/f.duration);f.contact=false;
        const u=f.settle,q=ramp(0,1,u);
        f.wx=mix(f.ox,p.x+f.s*halfStance*cos(p.face),q);
        f.wz=mix(f.oz,p.z+f.s*halfStance*sin(p.face),q);
        f.yaw=turn(f.startYaw,p.face+f.s*.058,q);
        f.lift=f.fromLift*(1-q)+.024*sin(u*PI);f.pitch=f.fromPitch*(1-q);
        if(u===1){
          f.settle=0;f.contact=true;
          if(hypot(f.wx-f.ox,f.wz-f.oz)>.13)this.plant(f);
        }
      }else{
        f.lift=0;
        if(Math.abs(f.z)<.164||!swing)f.pitch*=Math.exp(-dt*27);
        f.contact=true;
      }
      toLocal(f,p,f.lift);
    }
  }
  slide(p,ds){
    this.phase=(this.phase+ds/(this.ski?4.8:3.96))%1;
    const w=this.weight,cycle=this.phase*2*PI;
    this.glide=mix(p.partner?-.79:.82,sin(cycle),w);
    for(const f of this.feet){
      const s=f.s;
      if(this.ski){
        const edge=this.bank/.36,brake=p.brake||0;
        f.x=s*(.154+.058*brake);f.z=.032*edge*-s;
        f.toe=s*.168*brake;f.pitch=0;f.roll=-edge*.29;
        f.lift=.051+.053*abs(sin(f.roll));f.contact=true;
      }else{
        const free=ramp(.028,.897,-s*this.glide);
        const extend=.56+.44*cos(cycle)*s*w;
        f.x=s*(.11+.133*free*extend);
        f.z=-.041+.327*free;
        f.pitch=-.711*free;f.roll=-.099*this.glide;
        f.toe=-s*(.028+.331*free);
        f.lift=.053+.133*free**1.37;f.contact=free<.03;
      }
      if(p.trick){
        const {weight:k,turn}=p.trick;
        if(this.ski){
          f.lift+=.074*k;f.z-=k*(.063+.069*s*turn);f.pitch+=k*(.17+.094*turn*s);
          f.contact=false;
        }else{
          const free=s!==turn;
          f.lift=mix(f.lift,free?.245:.053,k);
          f.z=mix(f.z,free?.28:0,k);f.x=mix(f.x,s*(free?.184:.069),k);
          f.pitch=mix(f.pitch,free?-.71:0,k);
          if(k>.1)f.contact=false;
        }
      }
      f.wx=p.x+f.x*cos(p.face)-f.z*sin(p.face);
      f.wz=p.z+f.z*cos(p.face)+f.x*sin(p.face);
      f.yaw=p.face-f.toe;
      if(p.rink){f.slope=0;f.y=f.lift;continue;}
      if(p.downhill){
        f.slope=p.pitch;
        f.y=f.lift-f.z*Math.tan(f.slope);
        continue;
      }
      f.slope=slope(f.wx,f.wz,f.yaw);f.y=f.lift+surface(f.wx,f.wz)-surface(p.x,p.z);
      if(this.ski)f.roll=clamp(f.roll+slope(f.wx,f.wz,f.yaw+PI/2),-.303,.303);
    }
  }
}
