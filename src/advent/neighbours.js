import * as T from 'three';
import {recital} from './enabled.js';
import {clayResident} from '../clay/person.js';
import {regulars,localPoint} from '../rink/locals.js';
import {square} from '../life/square.js';
import {cast} from '../life/schedule.js';
import {shape} from '../corner/craft.js';
import {pool} from '../corner/prints.js';
import {surface} from '../corner/locomotion.js';
import {residents,pathAt,giveWay,angle} from './routes.js';
import {step} from './tailor.js';
import {puppyVisit} from './visit.js';
import {puppy} from './puppy.js';
import {critter,wildlife,wildlifePath} from './wildlife.js';
import {resident} from './people.js';
import {deer} from './turn.js';
import {reindeer} from './reindeer.js';
import {giftSleigh} from './sleigh.js';

const {atan2,hypot,PI}=Math;
const clamp=T.MathUtils.clamp;
const headHeight=r=>(r.height??(r.dog?.382:1.108))*r.size;

export function neighbours(scene,kit,view,town,sound){
  const activity=town?square(scene,kit,view,town,sound):null;
  const coach=giftSleigh(scene,kit);
  const members=(town?recital?[...cast,...regulars]:cast:[...residents,...wildlife,deer]).map((r,i)=>{
    const toy=r.local?clayResident(kit,r.coat,!!r.circle):r===deer?reindeer(kit):r.height?critter(kit,r):r.dog?puppy(kit,r.role==='spaniel',town?r.role:null):resident(kit,r.role);
    toy.root.visible=false;toy.root.scale.setScalar(r.size);
    scene.add(toy.root);
    return {r,toy,root:toy.root,phase:i*23.174,tag:-10,look:0,dx:0,dz:0,
      landing:null,point:null,distance:Infinity,reply:0};
  });
  const shade=kit.mats.shadow.clone();shade.color.set(0x362746);shade.opacity=.87;
  shade.polygonOffset=true;shade.polygonOffsetFactor=-1;shade.polygonOffsetUnits=-1;
  const shadows=new T.InstancedMesh(shape.disk,shade,5*members.length);
  shadows.name='镇民与小狗的脚底阴影';shadows.frustumCulled=false;
  shadows.instanceMatrix.setUsage(T.DynamicDrawUsage);shadows.renderOrder=2;
  shadows.count=0;scene.add(shadows);
  const prints={paw:pool(scene,true,32),sole:pool(scene,false,23)};
  const dummy=new T.Object3D(),v=new T.Vector3(),eye=new T.Vector3(),end=new T.Vector3();
  const epoch=town?0:performance.timeOrigin*.001;
  let time=0,seen=0,interactions=0,tracks=0;
  function shadow(x,y,z,yaw,w,d){
    dummy.position.set(x,y+.005,z);dummy.rotation.y=yaw;
    dummy.scale.set(w,1,d);dummy.updateMatrix();shadows.setMatrixAt(shadows.count++,dummy.matrix);
  }
  function contact(m,point,y,phase,close){
    const {r,toy}=m,k=r.size,heading=point.yaw;
    if(r===deer){
      shadow(point.x,y,point.z,heading,1.36,1.97);
      if(close)for(const foot of toy.feet){
        foot.getWorldPosition(v);shadow(v.x,y+.001,v.z,heading,.37,.451);
      }
      return;
    }
    if(r.height){
      if(point.lift<.376){
        const f=r.role==='hare'?.906:.47;
        shadow(point.x,y-point.lift,point.z,heading,f*.89,f);
      }
      return;
    }
    shadow(point.x,y,point.z,heading,k*(r.dog?1.014:1.301),k*(r.dog?1.522:1.053));
    const frame=Math.floor(phase*2);
    if(close)for(const {leg,s,front} of toy.feet){
      leg.tip.getWorldPosition(v);
      const floor=(r.dog?.035:r.circle?.105:.071)*k;
      const height=v.y-y-floor;
      if(height<.033){
        const f=k*(1-step(.016,.05,height));
        shadow(v.x,y+.001,v.z,heading,f*(r.dog?.264:.37),f*(r.dog?.341:.478));
      }
      if(!r.circle&&front!==false&&m.landing!==null&&frame!==m.landing&&height<.011&&
          point.walk>.67&&s===(frame%2?1:-1)){
        const pen=r.dog?prints.paw:prints.sole;
        pen.add(v.x,v.z,PI-heading,time);tracks++;
      }
    }
    m.landing=frame;
  }
  function update(now,dt,p,partner,low,shared,skater){
    if(town)time=shared;
    else if(!view.reduce||time===0)time=epoch+now*.001;
    const outdoors=!view.cinema&&!view.high&&!p.lift;
    const cam=view.camera.position;
    const points=activity?.update(time,outdoors,low);
    const actors=town?.events.actors;
    const home=skater??(town?actors?.[0]:p),guest=skater?partner:town?actors?.[1]:partner;
    coach.visible=outdoors&&coach.position.distanceTo(cam)<(low?28:49);
    shadows.count=0;seen=0;p.pat=0;
    for(const m of members){
      const {r,toy,root}=m;
      const visit=m.visit?.point(time+m.phase,p,view.reduce,p.puppy===r.role);
      if(!visit&&m.visit){m.visit=null;m.landing=null;if(p.puppy===r.role)p.puppy=null;}
      const point=r.local?localPoint(r,time):points?.[r.role]??(r===deer?{x:r.start[0],z:r.start[1],yaw:r.yaw,walk:0,distance:0}:
        visit||(r.height?wildlifePath(r,time+m.phase,view.reduce):pathAt(r,time+m.phase)));
      const wave=town?.events.waves?.[r.role];
      const visitAt=town?.events.visits?.[r.role];
      if(town&&!r.local){
        m.tag=wave?.start??-10;
        if(point.rest)m.tag=Math.max(m.tag,visitAt.arrive+3.5*Math.floor((time-visitAt.arrive)/3.5));
        if(p.puppy===r.role&&town.synced&&time>m.pendingUntil&&
          (!point.visit||visitAt.seat!==town.seat||time>=visitAt.leave))p.puppy=null;
      }else if(point.rest&&!m.point?.rest)m.tag=time;
      if(m.visit?.stay&&point.rest&&time-m.tag>3.5)m.tag=time;
      const distance=hypot(cam.x-point.x,cam.z-point.z);
      const old=root.visible;
      root.visible=outdoors&&distance<(low?28:49);
      if(!root.visible){m.landing=null;continue;}
      const x=point.x,z=point.z;
      const a=home?hypot(home.x-x,home.z-z):Infinity,b=guest?hypot(guest.x-x,guest.z-z):Infinity;
      m.fromMe=hypot(p.x-x,p.z-z);
      const visitor=point.visit?visitAt.target:(b<a&&(town||!point.rest)?guest:home)??point;
      const d=m.distance=point.action?Infinity:Math.min(a,b);
      if((!r.local||r.circle)&&!r.height&&!point.visit&&d<1.32)giveWay(r,point,visitor);
      const ease=(!town||r.local)&&old&&!view.reduce?1-Math.exp(-dt*10):1;
      m.dx+=ease*(point.x-x-m.dx);m.dz+=ease*(point.z-z-m.dz);
      point.x=x+m.dx;point.z=z+m.dz;
      const {yaw}=point,y=surface(point.x,point.z)+(point.lift||0);
      // Prevent a passing face from clipping through the first-person lens.
      if(distance<.91&&hypot(cam.x-point.x,cam.z-point.z)<(r.dog?.283:.447)){
        root.visible=false;m.landing=null;continue;
      }
      const age=time-m.tag,attention=1-step(2.06,r.dog?6.4:5.54,d);
      const reply=m.reply=!town&&view.reduce?0:step(0,.231,age)*(1-step(1.116,1.76,age));
      const near=!town&&view.reduce?0:Math.max(attention,reply);
      // Dodge the nearest traveller, but answer the one who tapped here.
      // Blend along the short arc, so crossing north cannot flip the neck.
      const heading=atan2(visitor.x-point.x,visitor.z-point.z);
      const responder=town?(wave&&m.tag===wave.start?wave:visitor):p;
      const self=atan2(responder.x-point.x,responder.z-point.z);
      const toward=angle(yaw,heading+reply*angle(heading,self));
      // Idle dogs can turn their chest too, while walkers watch the road.
      const lean=(point.action||r===deer?0:r.height?.407:r.dog?.82:.342)*near*(1-point.walk)*clamp(toward,-1.56,1.56);
      const gaze=point.action?0:near*clamp(toward-lean,-.824,.824);
      m.look+=ease*(gaze-m.look);
      point.yaw+=lean;
      if(toy.fibres)toy.fibres.visible=distance<(low?2.8:6.1);
      if(point.rest&&p.puppy===r.role){
        const aligned=Math.cos(view.look.yaw-atan2(point.x-p.x,p.z-point.z));
        p.pat=reply*step(.948,.998,aligned)*(1-step(.054,.256,Math.abs(view.look.first-.258)));
      }
      m.point=point;
      root.position.set(point.x,y,point.z);
      root.rotation.y=point.yaw;
      const phase=point.distance/(toy.stride*r.size);
      if(point.action?.street)point.action.wave=Math.max(point.action.wave||0,reply);
      toy.pose(time+m.phase,phase,point.walk,m.look,near,reply,view.reduce,point.action);
      contact(m,point,y,phase,distance<(low?4.22:13.2));
      seen++;
    }
    shadows.visible=shadows.count>0;shadows.instanceMatrix.needsUpdate=true;
    for(const pen of Object.values(prints)){
      pen.mesh.visible=outdoors&&!low&&pen.mesh.count>0;
      if(pen.mesh.visible)pen.update(time);
    }
  }
  function call(role,p,partner,stay=true){
    const m=members.find(m=>m.r.role===role);
    if(!m||!m.r.dog)return false;
    if(town){
      const f=town.events.play?.fetch;
      if(f?.end>time&&((role==='corgi')===(f.role==='corgi')))return false;
      if(role==='husky'||!town.act(role,stay?'call':'come'))return false;
      if(stay){p.puppy=role;m.pendingUntil=time+.72;}
      return true;
    }
    if(m.visit&&!stay)return false;
    const at=time+m.phase;
    if(m.visit?.renew(at,p,view.look.yaw)){p.puppy=role;m.tag=time;return true;}
    const start=m.root.visible?m.point:pathAt(m.r,at);
    const visit=puppyVisit(m.r,start,p,view.look.yaw,partner,at,stay);
    if(!visit)return false;
    m.visit=visit;
    if(stay)p.puppy=role;
    return true;
  }
  function greet(ray,player,partner,sound){
    let closest=Infinity,picked;
    if(view.high||view.cinema)return;
    for(const m of members){
      if(!m.root.visible||m.fromMe>9.5)continue;
      const p=m.root.position,r=m.r;
      if(r===deer)m.toy.head.getWorldPosition(eye);
      else {eye.copy(p);eye.y+=headHeight(r);}
      end.copy(p);end.y+=(r.height?.11:.226)*r.size;
      const gap=ray.distanceSqToSegment(eye,end);
      const range=ray.origin.distanceTo(eye);
      const padding=.013*range;
      if(range>=closest||gap>(r.radius*r.size+padding)**2||!view.barriers.visible(ray.origin,eye,true))continue;
      picked=m;closest=range;
    }
    if(!picked)return;
    if(picked.r.local){
      picked.tag=time;interactions++;
      return picked.r.name+' · '+picked.r.line;
    }
    if(town?.choose&&!picked.r.height){town.choose(picked.r);interactions++;return;}
    if(!town)picked.tag=time;
    interactions++;
    if(!town)sound.visitor(picked.r.role);
    if((town||!view.reduce)&&picked.r.dog&&picked.fromMe>3.17&&call(picked.r.role,player,partner,false))
      return picked.r.name+'听见你啦，正朝这边跑来。';
    town?.act(picked.r.role);
    return picked.r.name+' · '+picked.r.line;
  }
  function stats(){
    const visible=[];
    for(const m of members)if(m.root.visible){
      const {r,point,root}=m;
      if(r===deer)m.toy.head.getWorldPosition(eye);
      const pixel=r===deer?view.project(eye.x,eye.y,eye.z):view.project(point.x,root.position.y+headHeight(r)*.81,point.z);
      visible.push({id:r.role,x:point.x,z:point.z,yaw:point.yaw,walk:point.walk,look:m.look,
        expression:m.toy.expression,gesture:m.toy.gesture,reply:m.reply,distance:m.fromMe,visit:!!m.visit||!!point.visit,action:point.action,rest:!!point.rest,pixel});
    }
    return {scene:activity?.stats(),total:members.length,people:members.filter(({r})=>!r.dog&&!r.height).length,dogs:town?3:2,wildlife:wildlife.length+1,seen,tracks,interactions,visible};
  }
  return {stats,update,greet,call};
}
