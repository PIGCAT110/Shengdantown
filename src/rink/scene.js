import * as T from 'three';
import {recital} from '../advent/enabled.js';
import {landscapeView} from '../frost/outdoors.js';
import {sleeves} from '../corner/friends.js';
import {skater,skaters,clamp,distance,centre,goal} from './course.js';
import {skatePhrase} from './recital.js';
import {dancePose} from './poses.js';
import {marks,blades} from './marks.js';
import {garden} from './garden.js';

function opening(t){
  const face=Math.PI+.32*Math.sin(.72*t);
  const x=1.3*Math.sin(.52*t),z=2.33*Math.cos(.52*t);
  const people=[0,1].map(i=>({...skater(i),face,x:x+(i?1:-1)*.579*Math.cos(face),z:z+(i?1:-1)*.579*Math.sin(face)}));
  return {people,route:'dance',linked:true,id:0,ids:[0,1],duo:true,elapsed:t};
}
export function rinkScene(game,seat){
  const {renderer,actors,signal,view}=game;
  const scene=new T.Group(),environment=garden(scene,renderer,game.kit),setMarks=marks(scene);
  const trails=[blades(scene,0),blades(scene,1)];
  const camera=new T.PerspectiveCamera(52,1,.043,218);
  scene.add(camera);
  const rigs=[],homes=[],cuffs=[],size=new T.Vector2(),arm=new T.Vector3(),point=new T.Vector3();
  let viewID='',frame;
  function leave(){
    for(const [i,v] of rigs.entries()){
      homes[i].add(v.root);v.gait.reset();v.root.visible=true;
    }
    rigs.length=0;viewID='';
  }
  signal.addEventListener('abort',()=>{
    leave();scene.removeFromParent();environment.dispose();
    const resources=new Set();
    scene.traverse(v=>{
      if(v.isInstancedMesh)resources.add(v);
      if(v.geometry&&!v.userData.shared)resources.add(v.geometry);
      if(v.material&&!Object.values(game.kit.mats).includes(v.material))resources.add(v.material);
    });
    for(const item of resources)item.dispose();
  },{once:true});
  function frameSet(run,t,mode,end,local,dt,low,present){
    const reduce=view.reduce,preview=!run,r=run||opening(reduce?0:t);
    const id=r.id+'/'+mode+'/'+end;
    const snap=id!==viewID;
    viewID=id;
    const clock=r.elapsed,move=r.move;
    renderer.getSize(size);
    const aspect=size.x/size.y,portrait=aspect<.86;
    const first=!end&&!preview&&mode==='first'&&!local,high=!end&&!preview&&mode==='map';
    if(rigs.some((v,i)=>v!==actors[i===seat?0:1]))leave();
    const concert=r.route==='recital',pair=r.duo;
    const people=(concert?skatePhrase(r,clock):r.people).map((a,i)=>{
      const v=end?{x:pair?(i?-1:1)*.579:0,z:0,face:Math.PI}:null;
      return {...a,...v,linked:end?pair:r.linked,spin:end?null:a.spin};
    });
    const posed=people.map((_,i)=>dancePose(i,people,end?null:move,clock,reduce));
    const mid=centre({...r,people});
    const separation=pair?distance(...people):0;
    // Wide shots keep both skaters in frame. The rink is north-up whenever
    // the pair can steer. In a lift the camera floats down to the support.
    let x=mid.x,z=mid.z,h=.82,back=4.85,up=2.44,fov=48;
    if(preview||end){
      back=portrait?6:4.79;up=portrait?2.12:1.68;fov=portrait?58:44;h=end?-.01:.825;
      if(preview&&recital){
        // Keep the blades above the taller two-row ticket on short screens.
        const compact=size.y<=545;
        h=compact?.23:portrait?.29:.57;
        if(compact||size.y<690)back*=1.22;
      }
      if(end&&!portrait){x=1.31;h=.741;}
      if(end&&portrait)h=.36;
    }else if(concert&&!high&&!first){
      const lift=move?.kind==='lift';
      back=portrait?(r.linked?5.32:6.47):lift?5.24:4.55;
      up=lift?1.69:1.56;h=lift?.98:.76;fov=portrait?61:44;
      if(!portrait&&size.y<510){back*=1.19;h-=.19;}
    }else if(high){
      const d=Math.max(23,separation*.68/Math.min(aspect,1));
      up=d;back=d*.29;fov=66;h=0;
    }else if(first){
      const p=people[seat];x=p.x;z=p.z;back=.025;up=1.24+posed[seat].p.y;h=up-.115;
      fov=portrait?88:74;
    }else{
      const q=goal(r),focus=move&&move.kind!=='join';
      const wide=q&&!focus;
      if(wide){
        const d=distance(q,mid);
        const n=Math.min(.32,2.4/(d||1));
        x+=(q.x-mid.x)*n;z+=(q.z-mid.z)*n;
      }
      if(!local&&!r.linked&&separation>9){
        const p=people[seat],f=clamp((separation-9)/7);
        x+=(p.x-x)*f;z+=(p.z-z)*f;
      }
      const span=local?separation:Math.min(separation,10);
      const extent=span*(portrait?.83/aspect:.73);
      if(focus){h=move.kind==='lift'?1.15:.87;up=h+1.03;back=portrait?5.55:4.84;fov=portrait?58:44;}
      else{
        const speed=Math.hypot(people[seat].vx,people[seat].vz);
        const scale=Math.max(wide?8.6:4.7+speed*.54,extent+2.52);
        back=scale*.76;up=h+scale*(wide?.82:.52);fov=portrait?64:54;
        if(local&&span>9){up=scale*1.08;back=scale*.49;fov=68;}
      }
    }
    const f=snap||reduce||first||preview?1:1-Math.exp(-dt*7.75);
    const orbit=concert&&!high&&!reduce&&!end&&!first?.24*Math.sin(clock*.36):0;
    arm.lerp(new T.Vector3(x+back*Math.sin(orbit),up,z+back*Math.cos(orbit)),f);
    point.lerp(new T.Vector3(x,h,z-(first?1:0)),f);
    camera.position.copy(arm);camera.lookAt(point);camera.aspect=aspect;camera.fov+=(fov-camera.fov)*f;
    camera.far=Math.max(540,up+71);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    for(const [i,o] of posed.entries()){
      const actor=actors[i===seat?0:1];
      if(!rigs[i]){
        rigs[i]=actor;homes[i]=actor.root.parent;scene.add(actor.root);actor.gait.reset();
      }
      const {p,grip}=o;
      const visible=skaters(r).includes(i);
      actor.root.visible=visible&&(!first||i!==seat);
      if(visible)actor.pose({...p,epoch:'rink-'+r.id},p.y,clock,dt,{camera,reduce,showBody:true},low,grip);
      trails[i](r.id,visible&&!end?p:null,actor);
    }
    for(const v of cuffs)v?.hide();
    if(first){
      const a=rigs[seat];
      const glove=cuffs[a.look]??=sleeves(camera,game.kit,a.look);
      glove({camera,reduce,showGloves:true,p:posed[seat].p},a.gait,0,0,t,low);
    }
    setMarks(r,posed,clock,reduce,preview);
    present(landscapeView(scene,camera,mid,Math.hypot(back,up),high,reduce,environment.lamps,0,clock,environment.pond));
    frame={posed,move};
  }
  // Compare the rig's solved end points to the intended support positions.
  function contact(){
    if(!rigs.length||!frame)return null;
    const hands=rigs.map(v=>v.palms.map(p=>p.getWorldPosition(new T.Vector3())));
    const base=frame.move?.kind==='lift'?frame.move.base:null;
    return {gap:hands[0][1].distanceTo(hands[1][0]),heights:frame.posed.map(v=>v.p.y),
      support:base==null?[]:hands[base].map((v,j)=>v.distanceTo(frame.posed[base].grip.targets[j])),
      blades:rigs.map(v=>v.boots.map(b=>b.getWorldPosition(new T.Vector3()).y))};
  }
  return {set:scene,frame:frameSet,leave,contact};
}
