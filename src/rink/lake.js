import * as T from 'three';
import {surface} from '../corner/locomotion.js';
import {centre,distance} from './course.js';
import {dancePose} from './poses.js';
import {marks,blades} from './marks.js';
import {lakeScale,lakePeople} from './placement.js';

// Only the course marks belong to this layer. The town keeps ownership
// of its scene, actors, lake material, lights, weather and camera.
export function lakePlay(game,seat){
  const {view,scene,actors}=game,y=surface(60,-48);
  const overlay=new T.Group(),course=new T.Group();
  overlay.name='冰面指引';overlay.visible=false;overlay.position.y=y;
  course.position.set(60,0,-48);course.scale.set(lakeScale,1,lakeScale);
  overlay.add(course);scene.add(overlay);
  const draw=marks(course),lines=[blades(overlay,0),blades(overlay,1)];
  const rigs=i=>actors[i===seat?0:1];
  let posed=null,run=null;
  function update(r,mode,end){
    run=r;overlay.visible=!!r;
    if(!r){posed=null;return;}
    const people=lakePeople(r),self=people[seat],mid=centre({...r,people});
    posed=people.map((a,i)=>{
      if(!a)return null;
      const v=dancePose(i,people,end?null:r.move,r.elapsed,view.reduce);
      v.p.lift=v.p.y;v.p.epoch='lake-'+r.id;
      for(const pin of v.grip.targets)if(pin)pin.y+=y;
      return v;
    });
    const pair=r.duo&&distance(...people)<5.5;
    const focus=pair?mid:self,concert=r.route==='recital',wide=view.camera.aspect>.89;
    const arm=concert?(wide?4.4:5.5):pair?6.5:5.3;
    const first=!end&&mode==='first',high=!end&&mode==='map';
    view.sportShot=first?
      {x:self.x,z:self.z,y:y+1.31+posed[seat].p.y,arm:0,yaw:0,tilt:.18,fov:69,high:0}:
      high?{x:60,z:-48,y,arm:Math.max(29,39/view.camera.aspect),yaw:0,tilt:1.39,fov:64,high:0}:
      {x:focus.x+(end&&wide?1.25:0),z:focus.z,y:y+.76,arm,yaw:0,tilt:concert?.19:.47,fov:wide?54:63,high:0};
    draw(r,posed.filter(Boolean),r.elapsed,view.reduce,false);
  }
  function after(){
    if(!posed)return;
    for(const i of [0,1])lines[i](run.id,posed[i]?.p,rigs(i));
  }
  function contact(){
    if(!posed)return null;
    const palms=i=>rigs(i).palms.map(p=>p.getWorldPosition(new T.Vector3()));
    const base=run.move?.kind==='lift'?run.move.base:null;
    return {ids:run.ids,positions:posed.map(v=>v&&[v.p.x,v.p.z]),
      gap:run.duo?palms(0)[1].distanceTo(palms(1)[0]):null,heights:posed.map(v=>v?.p.y),
      support:base==null?[]:palms(base).map((v,j)=>v.distanceTo(posed[base].grip.targets[j])),
      blades:posed.map((v,i)=>v&&rigs(i).boots.map(b=>b.getWorldPosition(new T.Vector3()).y-y))};
  }
  return {update,after,contact,get sampleTime(){return run?.elapsed;},pose:j=>posed?.[j?1-seat:seat]?.p,hand:j=>posed?.[j?1-seat:seat]?.grip};
}
