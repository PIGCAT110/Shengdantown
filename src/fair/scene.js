import * as T from 'three';
import {group,pi} from '../corner/craft.js';
import {surface} from '../corner/locomotion.js';
import {shops} from './shops.js';
import {shelf} from './shelf.js';
import {roofs} from './roofs.js';

export function festivalScene(game,kind,seat){
  const root=group(game.scene),{kit,view}=game;
  const scene=kind==='match'?shelf(root,kit):kind==='roof'?roofs(root,kit):shops(root,kit,kind);
  const world=(x,y,z)=>root.localToWorld(new T.Vector3(x,y,z));
  let epoch,paired;
  const api={
    points:[],
    person(i,x,y,z,face,bow){
      const p=world(x,y,z);
      return {x:p.x,z:p.z,lift:p.y-surface(p.x,p.z),face:face-root.rotation.y,
        epoch,skates:false,pair:{weight:.67,look:i?.063:-.063,bow,neck:-.06,pitch:-.134,twist:0}};
    },
    hand(i,x,y,z){return {...world(x,y,z),weight:1,arm:i,greeting:true};},
    shot(from,to,fov,width){
      const eye=world(...from),at=world(...to);
      const desired=2*Math.atan(width/(2*eye.distanceTo(at)*view.camera.aspect))*180/pi;
      return {eye:eye.toArray(),at:at.toArray(),fov:Math.max(fov,desired)};
    }
  };
  function enter(state,r){
    epoch=5100+(r.id??r.serial);
    root.visible=true;paired=!r.solo&&!!state.pair;
    scene.enter(state,r);
  }
  function tick(r,f,t,dt,mode){
    api.points.length=0;api.dt=dt;api.reduce=view.reduce;
    const out=scene.draw(r,f,t,mode,api);
    if(r.solo||!paired&&!r.id)out.poses[1-seat].hide=true;
    return out;
  }
  function hit(x,y){
    if(kind==='roof')return 'act';
    let best,key;
    for(const [id,dx,dy,dz,r] of api.points){
      const p=world(dx,dy,dz),q=view.project(p.x,p.y,p.z);
      const d=Math.hypot(x-q.x,y-q.y);
      const radius=innerHeight*r/(2*p.distanceTo(view.camera.position)*Math.tan(view.camera.fov*pi/360));
      if(q.inFront&&d<Math.max(18,radius*1.18)&&(!key||d<best)){best=d;key=id;}
    }
    return key;
  }
  return {root,enter,tick,hit};
}
