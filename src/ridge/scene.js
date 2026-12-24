import * as T from 'three';
import {landscapeView} from '../frost/outdoors.js';
import {point,rampHeight,grade,ramps,airAt,clamp,length} from './track.js';
import {scenery} from './scenery.js';
import {sleeves} from '../corner/friends.js';

function contact(scene,i){
  const shadow=new T.Group();
  for(let j=0;j<5;j++){
    const mat=new T.MeshBasicMaterial({color:0x24365c,transparent:true,opacity:.115,depthWrite:false});
    const disc=new T.Mesh(new T.CircleGeometry(1,28).rotateX(-Math.PI/2),mat);
    disc.scale.set(.31+.09*j,1,.65+.118*j);disc.position.y=.014+j*.0015;shadow.add(disc);
  }
  scene.add(shadow);
  // The ski tips leave two thin grooves on the actual snow, broken in the air.
  const size=120,m=new T.MeshBasicMaterial({color:i?0x318594:0xb35977,transparent:true,opacity:.48,depthWrite:false});
  const tracks=new T.InstancedMesh(new T.BoxGeometry(),m,size*2);
  const flakes=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial({color:0xffffff}),26);
  tracks.frustumCulled=flakes.frustumCulled=false;
  scene.add(tracks,flakes);
  let prior,n=0,round=null;
  const dummy=new T.Object3D(),axis=new T.Vector3(0,0,1);
  return (a,air,flight,id,t,reduce)=>{
    const q=point(a.d,a.x,.018);
    const height=air-a.up;
    shadow.visible=tracks.visible=flakes.visible=id!=null;
    if(!shadow.visible)return;
    shadow.position.set(q.x,q.y+a.up,q.z);shadow.rotation.set(a.pitch,-q.a,0,'YXZ');
    const k=1-.57*Math.min(1,height/2);shadow.scale.setScalar(k);
    if(round!==id){round=id;prior=null;tracks.count=n=0;}
    if(flight||a.up>0)prior=null;
    else if(!prior||a.d-prior.d>.136){
      const next=[-.163,.163].map(x=>{
        const p=point(a.d,a.x+x,.031);return new T.Vector3(p.x,p.y,p.z);
      });
      if(prior&&a.d-prior.d<.92){
        for(let j=0;j<2;j++){
          const dir=next[j].clone().sub(prior.points[j]);
          dummy.position.copy(next[j]).lerp(prior.points[j],.5);
          dummy.scale.set(.046,.009,dir.length()+.018);
          dummy.quaternion.setFromUnitVectors(axis,dir.normalize());
          dummy.updateMatrix();tracks.setMatrixAt(n++%(size*2),dummy.matrix);
        }
        tracks.count=Math.min(size*2,n);tracks.instanceMatrix.needsUpdate=true;
      }
      prior={d:a.d,points:next};
    }
    flakes.visible=!reduce&&a.v>3&&!flight;
    if(flakes.visible){
      for(let j=0;j<26;j++){
        const u=(j*.371+t*1.9)%1,s=j%2?1:-1;
        const p=point(a.d-.4-u*2.06,a.x+s*(.21+u*.62)-a.side*u*.12,a.up+.029+(.14+.27*Math.abs(a.edging))*Math.sin(u*3.14));
        dummy.position.set(p.x,p.y,p.z);dummy.scale.setScalar((1-u)*(.03+.021*(j%3)));
        dummy.updateMatrix();flakes.setMatrixAt(j,dummy.matrix);
      }
      flakes.instanceMatrix.needsUpdate=true;
    }
  };
}
function pose(a,t,reduce){
  const f=a.flight,u=f?clamp((t-f.at)/f.duration,0,1):0;
  const q=a.ramp>=0?ramps[a.ramp]:null;
  a.up=q?rampHeight(q,a.d):0;
  const lift=airAt(a,t);
  const p=point(a.d,a.x,a.up+.016);
  const angle=Math.atan2(a.side,Math.max(5,a.v));
  const climb=q?(rampHeight(q,a.d)-rampHeight(q,a.d-.12))/.12:0;
  a.pitch=Math.atan(climb-grade(a.d))*Math.cos(angle);
  return {...p,downhill:true,skates:false,face:p.a+angle,edging:a.edging,brake:a.brake,
    pitch:a.pitch,trick:f?{ski:true,turn:f.turn,weight:Math.sin(u*Math.PI),air:lift,u,
      yaw:reduce?0:f.turn*2*Math.PI*u*u*(3-2*u)}:null};
}

export function raceScene(game,seat){
  const {renderer,actors,view,signal}=game;
  const scene=new T.Group(),environment=scenery(scene,game.kit);
  const camera=new T.PerspectiveCamera(60,1,.042,540);
  scene.add(camera);
  const snow=[contact(environment.ski,0),contact(environment.ski,1)],cuffs=[];
  const rigs=[null,null],parents=[null,null];
  const sets=new Set(),size=new T.Vector2();
  function leave(){
    for(const i of [0,1]){
      if(!rigs[i])continue;
      parents[i].add(rigs[i].root);rigs[i].root.visible=true;
      rigs[i].gait.reset();rigs[i]=null;
    }
  }
  signal.addEventListener('abort',()=>{
    leave();scene.removeFromParent();scene.traverse(o=>{
      if(o.geometry&&!o.userData.shared)sets.add(o.geometry);
      if(o.material&&!Object.values(game.kit.mats).includes(o.material))sets.add(o.material);
      if(o.isInstancedMesh)sets.add(o);
    });
    for(const v of sets)v.dispose();
  },{once:true});
  function aim(a,t,mode,aspect,preview,end){
    if(end){
      const narrow=aspect<.95;
      const eye=point(length+4.95,0,narrow?2.25:2.04),target=point(length,0,narrow?-.42:.91);
      camera.aspect=aspect;camera.fov=narrow?64:47;camera.updateProjectionMatrix();
      camera.position.set(eye.x,eye.y,eye.z);camera.lookAt(target.x,target.y,target.z);
      camera.updateMatrixWorld();environment(camera,length);return;
    }
    const close=mode==='first',high=mode==='map',narrow=aspect<.72;
    const arm=preview?7.5:high?10.2:close?-.24:narrow?6.5:4.95;
    const height=preview?3.56:high?13.8:close?1.06:narrow?3.56:2.29;
    const up=airAt(a,t)+a.up;
    const from=point(a.d-arm,a.x*(close?1:preview?0:.91),height+up*(close?1:.61));
    const to=point(a.d+(high?4.6:close?8:preview?9:6.35),a.x*(close?.86:preview?0:.68),
      (close?.23:high?.03:preview?.24:narrow?1.26:1.06)+up*.43);
    camera.fov=(close?65:high?63:preview?55:narrow?73:61)+(view.reduce?0:clamp((a.v-8)*.81,0,5));
    camera.aspect=aspect;camera.updateProjectionMatrix();
    camera.position.set(from.x,from.y,from.z);
    camera.lookAt(to.x,to.y,to.z);
    if(!view.reduce&&!end&&!preview&&!high)camera.rotateZ(-a.edging*.035);
    camera.updateMatrixWorld();
    environment(camera,a.d);
  }
  function frameSet(r,shared,preview,mode,end,dt,low,present){
    const t=r.elapsed,reduce=view.reduce,ids=r.ids;
    renderer.getSize(size);
    const w=size.x,h=size.y;
    const split=shared&&r.duo&&!preview;
    const order=split?[0,1]:[seat];
    const stacked=split&&w/h<1.12;
    const cols=split&&!stacked?2:1,rows=stacked?2:1;
    const poses=[];
    if(actors.some((v,i)=>rigs[i]&&v!==rigs[i]))leave();
    for(const i of [0,1]){
      const actor=actors[i===seat?0:1];
      if(!rigs[i]){
        rigs[i]=actor;parents[i]=actor.root.parent;scene.add(actor.root);
      }
      const a={...r.people[i],preview};
      if(preview&&w/h<.87)a.x=(i?1:-1)*1.22;
      if(end){
        const span=w/h<.95?.62:Math.min(2.81,1.46*w/h);
        a.d=length;a.x=(i?-1:1)*span;a.ramp=-1;a.flight=null;a.edging=a.brake=a.side=a.v=0;
      }
      const info=pose(a,t,reduce);
      if(end){info.face=(i?1:-1)*.09;info.pitch=-info.pitch;info.y+=.049;}
      a.pos=info;poses[i]=a;
      snow[i](a,airAt(a,t)+a.up,a.flight,ids.includes(i)?r.id:null,t,reduce);
      actor.root.visible=ids.includes(i);
      if(!actor.root.visible)continue;
      actor.pose({...info,epoch:'speed-'+r.id},info.y,t,dt,{camera,reduce,showBody:true},low);
    }
    for(const [page,i] of order.entries()){
      const x=Math.floor(w*(page%cols)/cols),y=stacked&&page===0?Math.floor(h/2):0;
      const width=cols===1?w:page?w-x:Math.floor(w/2),height=rows===1?h:page?Math.floor(h/2):h-y;
      const a=poses[i];
      const spectate=!split&&!end&&!preview&&a.done&&r.duo&&!poses[1-i].done;
      const lens=preview||end||spectate?'follow':mode;
      aim(spectate?poses[1-i]:a,t,lens,width/height,preview,end);
      const close=lens==='first';
      for(const k of [0,1]){
        const v=poses[k],near=Math.abs(a.d-v.d)<1.9&&Math.abs(a.x-v.x)<.58;
        rigs[k].root.visible=ids.includes(k)&&(spectate?k!==i:i===k?!close:!near||preview);
      }
      for(const glove of cuffs)glove?.hide();
      if(close){
        const index=rigs[i].look;
        const glove=cuffs[index]??=sleeves(camera,game.kit,index);
        glove({camera,reduce,showGloves:true,p:a.pos},rigs[i].gait,0,0,t,low);
      }
      const subject=spectate?poses[1-i]:a;
      const v=landscapeView(scene,camera,subject.pos,close?0:lens==='map'?15:5,lens==='map',reduce,
        environment.lamps,subject.pos.y,t);
      present(v,split?{x,y,width,height,cols,rows,index:page}:null);
    }
  }
  return {set:scene,environment,frame:frameSet,leave};
}
