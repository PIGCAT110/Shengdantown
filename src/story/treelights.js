import * as T from 'three';
import {group,workshop,pi} from '../corner/craft.js';
import {surface} from '../corner/locomotion.js';
import {turn} from '../visit/camera.js';
import {own,sockets} from '../festival/rules.js';
import {reach,clips3D as hooks} from './street-rules.js';
import {segment} from '../festival/town.js';
import {move} from '../world.js';

const anchors={
  pine:[-6.07,4.26],cone:[6.07,4.26],left:[-2.46,8.53],right:[2.46,7.71],snow:[0,9.08],band:[5.6,6.39]
};
const faceAt=(p,[x,,z])=>Math.atan2(x-p.x,p.z-z);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// Find a short collision-free approach around the two lamp posts and snowman.
// Every stride is still swept against the town walls and sent over normal motion.
export function routeTo(p,target,walls){
  const open=(a,b)=>!move({x:a.x,z:a.z},b.x-a.x,b.z-a.z,false,walls);
  const nodes=[target,...[7.18,9.52].flatMap(z=>[-4.6,-2.6,-.89,.89,2.6,4.6].map(x=>({x,z})))];
  const queue=[[p,[]]],seen=new Set();
  for(const [a,path] of queue){
    for(const b of nodes){
      if(seen.has(b)||!open(a,b))continue;
      const line=path.concat(b);
      if(b===target)return line;
      queue.push([b,line]);seen.add(b);
    }
  }
  return [];
}
export function treeLights(game,seat){
  const {scene,kit,p,other,view}=game;
  const walls=game.walls.concat(Array.from({length:64},(_,j)=>{
    const a=j*pi/32;
    return {x:Math.sin(a)*6.33,z:Math.cos(a)*6.33,w:.65,d:.65,kind:'gift-fence'};
  }));
  const root=group(scene),strings=group(root),posts={};
  for(const key of Object.keys(hooks)){
    if(key==='root')continue;
    const [x,y,z]=hooks[key].xyz,node=group(root,x,y,z),b=workshop(node,kit,false,true);
    if(['pine','cone','band','join'].includes(key)){
      b.stick('post',0x804121,[0,-y,0],[0,.123,0],.049);
      for(let j=0;j<6;j++)b.put('pole','felt',0xb23227,0,-y+j*y/6+.1,0,.055,.135,.055);
      b.ball('snow',0xfff4ef,0,.142,0,.151,.092,.137);
    }
    b.put('ring','copper',0xffc257,0,0,0,.118,.137,.196);
    b.dot('copper',0xf59926,0,-.118,0,.06,.089,.06);
    b.finish();
    const spark=group(node),s=workshop(spark,kit);
    for(const sign of [-1,1])s.box('glow',0xffbf33,sign*.121,.45,0,.32,.084,.085,0,0,sign*.684);
    s.ball('glow',0xffde58,0,0,0,.073,.091,.075);s.finish();
    posts[key]={node,spark};
  }
  const cords=[0,1].map(()=>{
    const rope=group(root);
    const line=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x1b3529,linewidth:2}));
    const pos=new T.BufferAttribute(new Float32Array(3*31),3);
    line.geometry.setAttribute('position',pos);line.frustumCulled=false;rope.add(line);
    const bulbs=new T.InstancedMesh(new T.SphereGeometry(.041,9,7),new T.MeshBasicMaterial(),15);
    bulbs.frustumCulled=false;rope.add(bulbs);
    for(let i=0;i<15;i++)bulbs.setColorAt(i,new T.Color([0xffd444,0xff5325,0xfff5b2,0x53dba5][i%4]));
    const stick=new T.Mesh(new T.CylinderGeometry(.018,.027,1,9),new T.MeshStandardMaterial({color:0xe3a24a,metalness:.32}));
    rope.add(stick);
    return {rope,bulbs,pos,stick};
  });
  let route=[],finger,signature='',clips=[],snap=[-1,-1],current;
  const tmp=new T.Vector3(),tip=new T.Vector3(),axis=new T.Vector3(0,1,0),mat=new T.Matrix4();
  function enter(){
    root.visible=true;signature='';route=[];finger=null;clips=[];snap=[-1,-1];
  }
  function refresh(r,t){
    const id=r.path.map(h=>h.hook+h.seat).join('.')+r.plug.join();
    if(id===signature)return;
    signature=id;
    for(const m of strings.children)m.geometry.dispose();
    strings.clear();
    const b=workshop(strings,kit);
    for(let i=0;i<2;i++){
      const list=own(r,i);
      if(r.plug[i])list.push('join');
      const prev=clips[i]||[];
      if(list.length>prev.length)snap[i]=t;
      clips[i]=list;
      let h='root';
      for(const v of list){segment(b,h,v,i?1:-1,null,hooks);h=v;}
    }
    b.finish();
  }
  function target(r){
    const left=sockets(r).filter(h=>!r.path.some(item=>item.hook===h));
    if(r.plug[seat])return null;
    if(!r.trial)return own(r,seat).length?'join':left.sort((a,b)=>Math.abs(hooks[a].xyz[0]-p.x)-Math.abs(hooks[b].xyz[0]-p.x))[0];
    return r.pattern.find(([i,h])=>i===seat&&left.includes(h))?.[1]||'join';
  }
  function near(r){
    const h=target(r);
    if(h&&reach(p,h))return h;
    const usable=sockets(r).filter(k=>!r.path.some(h=>h.hook===k)&&reach(p,k));
    if(own(r,seat).length&&reach(p,'join'))usable.push('join');
    return usable.sort((a,b)=>posts[a].node.position.distanceToSquared(tmp.set(p.x,1.35,p.z))-posts[b].node.position.distanceToSquared(tmp))[0];
  }
  function walk(key){
    if(!key)return;
    const [x,z]=key==='join'?[seat?.84:-.84,7.19]:anchors[key];
    route=routeTo(p,{x,z},walls);finger=key;
  }
  function ground(x,y){
    const point=view.groundPoint(x,y);
    if(!point)return;
    const to={x:T.MathUtils.clamp(point.x,-8,8),z:T.MathUtils.clamp(point.z,1.85,12.2)};
    route=routeTo(p,to,walls);finger=null;
  }
  function tick(r,f,t,dt,mode,keys){
    current=r;refresh(r,t);
    const dest=target(r);
    if(finger&&(r.path.some(h=>h.hook===finger)||r.plug[seat])){route=[];finger=null;}
    const dx=+keys.has('right')-keys.has('left'),dz=+keys.has('down')-keys.has('up');
    if(dx||dz){route=[];finger=null;}
    while(route.length&&distance(p,route[0])<.067)route.shift();
    const goal=route[0]||(dx||dz?{x:p.x+dx,z:p.z+dz}:null);
    const start={x:p.x,z:p.z};
    if(goal){
      const dist=distance(p,goal),k=Math.min(1,dt*3.09/Math.max(.001,dist));
      const angle=Math.atan2(goal.x-p.x,p.z-goal.z);
      p.face=turn(p.face,angle,1-Math.exp(-dt*16));
      const x=T.MathUtils.clamp(goal.x,-8,8),z=T.MathUtils.clamp(goal.z,1.85,12.2);
      move(p,(x-p.x)*k,(z-p.z)*k,true,walls);
      if(route.length&&distance(start,p)<.00001)route=[];
    }else if(finger||dest&&reach(p,dest)){
      p.face=turn(p.face,faceAt(p,hooks[finger||dest].xyz),1-Math.exp(-dt*13));
    }
    p.moving=distance(start,p)>.0001;
    for(const [id,{node,spark}] of Object.entries(posts)){
      node.visible=id!=='band'||r.band;
      spark.visible=id===dest;
      spark.position.y=view.reduce?0:.072*Math.sin(t*5);
    }
    const hands=[p,other].map((q,j)=>{
      const i=j?1-seat:seat,h=clips[i]?.at(-1);
      const ask=h&&t-snap[i]<.66;
      const a=ask?faceAt(q,hooks[h].xyz):q.face+.56;
      return {x:q.x+.36*Math.sin(a),y:surface(q.x,q.z)+(ask?1.16:.87),z:q.z-.36*Math.cos(a),weight:1,greeting:true};
    });
    const high=mode===1,nearby=mode===2,narrow=Math.max(0,1-view.camera.aspect);
    const eye=[p.x*1.13,(high?9.92:nearby?2.46:4.56)+3*narrow,p.z+(high?4.8:nearby?3.8:5.46)+narrow];
    const at=[p.x*.82,.96,p.z-(nearby?.31:1.18)];
    return {hands,shot:{eye,at,fov:(nearby?50:57)+16*narrow},hot:dest&&posts[dest].node.position};
  }
  function after(actors,t){
    for(let i=0;i<2;i++){
      const {rope,bulbs,pos,stick}=cords[i],r=current,j=i===seat?0:1;
      const last=clips[i].at(-1)||'root',from=hooks[last].xyz,age=t-snap[i],latch=age>=0&&age<.67;
      rope.visible=!r.plug[i]||latch;
      if(!rope.visible)continue;
      actors[j].palm.getWorldPosition(tip);
      const key=i===seat?near(r):null;
      const mount=latch?last:key;
      stick.visible=!!mount;
      if(mount){
        tmp.fromArray(hooks[mount].xyz);
        const k=latch?Math.min(1,(.67-age)*5):.46;
        tmp.lerp(tip,1-k);stick.position.lerpVectors(tip,tmp,.5);
        stick.scale.y=tmp.distanceTo(tip);
        stick.quaternion.setFromUnitVectors(axis,tmp.sub(tip).normalize());
      }
      const sag=Math.min(.52,Math.hypot(from[0]-tip.x,from[2]-tip.z)*.071);
      for(let k=0;k<=30;k++){
        const u=k/30;tmp.fromArray(from).lerp(tip,u);tmp.y-=4*u*(1-u)*sag;
        pos.setXYZ(k,tmp.x,tmp.y,tmp.z);
        if(k%2)bulbs.setMatrixAt((k-1)/2,mat.makeTranslation(tmp.x,tmp.y-.028,tmp.z));
      }
      pos.needsUpdate=true;bulbs.instanceMatrix.needsUpdate=true;
    }
  }
  return {root,enter,tick,after,walk,ground,target,near,stop(){p.moving=false;route=[];},get walking(){return !!route.length;}};
}

