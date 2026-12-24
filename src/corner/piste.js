import * as T from 'three';
import {group,workshop,seeded,v,pi,paint} from './craft.js';
import {hill,surface,ramp,iceAt,slopeFirs} from './locomotion.js';
import {whorl} from './grove.js';
import {snowShadow} from './penumbra.js';

const {sin,cos,abs,hypot}=Math;
const center=-46;
export function piste(scene,kit){
  const root=group(scene),b=workshop(root,kit,true),rng=seeded(8210);
  root.name='练习坡';
  const mesh=new T.PlaneGeometry(32,46,100,145).rotateX(-pi/2).translate(center,0,-33);
  // The hill is ground, not an upright plane. Its bounding box spans the
  // full slope and must never act as a solid wall in the boom trace.
  mesh.type='PisteGeometry';
  const {position,uv}=mesh.attributes;
  const color=new Float32Array(position.count*3),tone=new T.Color();
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i),d=abs(x-center);
    const k=ramp(6.84,10.36,d);
    const h=hill(x,z);
    const rim=ramp(.001,.21,h)*k*(.047*sin(3.1*x+z)*sin(z*2.37)+.14*sin(.92*x+z*.78)+.24);
    position.setY(i,h+.05+rim-.015*(1-ramp(.00001,.003,h)));
    uv.setXY(i,x*.74,z*.59);
    tone.set(0xf6f8ff).multiplyScalar(1+.014*sin(x*2.7+z*.48)+k*.019*sin(z*7.3));
    tone.toArray(color,i*3);
  }
  mesh.setAttribute('color',new T.BufferAttribute(color,3));
  mesh.computeVertexNormals();
  const mat=kit.mats.snow.clone();mat.vertexColors=true;
  mat.onBeforeCompile=snowShadow;
  const surfaceMesh=new T.Mesh(mesh,mat);surfaceMesh.receiveShadow=true;root.add(surfaceMesh);
  const grove=new T.InstancedMesh(whorl(1),new T.MeshLambertMaterial({vertexColors:true}),slopeFirs.length*5);
  const stem=new T.Object3D(),snow=new T.SphereGeometry(1,30,19);
  for(const [i,{x,z,h}] of slopeFirs.entries()){
    const base=hill(x,z);
    b.put('pole','post',0x764027,x,base+.112*h,z,h*.031,h*.622,h*.031);
    b.put(snow,'snow',0xf4f8ff,x,base+.068,z,h*.163,h*.091,h*.128);
    b.put('disk','shadow',0x3e3856,x,base+.075,z,h*.66,1,h*.61);
    for(let j=0;j<5;j++){
      const t=j/5,rad=h*(.243+.023*sin(i*5.49))*(1-.79*t),y=(.17+.668*t+.032*cos(3.12*i+j*2.97))*h;
      stem.position.set(x,base+y,z);stem.rotation.set(.061*sin(i+j),i*1.38+j*1.73,.057*cos(5*i+j*1.394));
      stem.scale.set(rad,(h-y)*(j===4?1:.433),rad*(1+.076*cos(2*i+j)));
      stem.updateMatrix();grove.setMatrixAt(i*5+j,stem.matrix);
    }
  }
  grove.castShadow=grove.receiveShadow=true;root.add(grove);
  if(kit.aura)Object.assign(grove.userData,{firDetail:true,distant:true,range:53});
  for(const s of [-1,1]){
    for(let i=0;i<14;i++){
      const z=-51.15+2.85*i,x=center+s*(7.42+.51*sin(.59*i));
      const y=hill(x,z),tint=i%2?0x266865:0xae3034;
      b.put('pole','post',0xb57141,x,y+.46,z,.052,1.17,.052);
      b.put('pole','enamel',tint,x,y+.906,z,.055,.237,.055);
      b.ball('snow',0xfffaff,x,y+1.055,z,.079,.061,.079);
      b.ball('snow',0xe7efff,x,y+.014,z,.49,.206,.55);
      if(i%2===0){
        b.box('felt',tint,x+s*.251,y+.768,z,.537,.268,.029,.09,-.14*s,.031*s);
        b.box('felt',0xffe6a8,x+s*.361,y+.768,z+.017,.074,.266,.009,.09,-.14*s,.034*s);
      }
    }
    for(let i=0;i<69;i++){
      const x=center+s*(8.96+rng()*5.2),z=-51+rng()*36;
      const size=.46+rng()*1.13;
      b.put(snow,'snow',0xf4f8ff,x,hill(x,z),z,size,.29+.52*rng(),size*1.32,.195);
    }
  }
  b.finish();
  return view=>{root.visible=view.high||Math.hypot(view.p.x-center,view.p.z+33)<124;};
}

// Per-edge samples, laid down at equal distances. Each quad follows the
// actual board or runner. A discontinuity starts a new track on teleport.
export function grooves(scene,kit){
  const texture=paint(128,(c,n)=>{
    c.clearRect(0,0,n,n);
    const g=c.createLinearGradient(0,0,n,0);
    for(const [x,color] of [[0,'#ffffff00'],[.09,'#fff9fcaa'],[.19,'#839acaab'],[.33,'#adbfeb80'],
      [.62,'#bac9eb92'],[.79,'#8da7d690'],[.89,'#ffffffe0'],[1,'#ffffff00']])g.addColorStop(x,color);
    c.fillStyle=g;c.fillRect(0,0,n,n);
  });
  const size=640,geo=new T.BufferGeometry(),uv=[],positions=new Float32Array(size*18);
  const vert=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
  for(let i=0;i<size;i++)uv.push(0,0,1,0,0,1,0,1,1,0,1,1);
  geo.setAttribute('position',vert);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const mat=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.68});
  const ribbon=new T.Mesh(geo,mat);ribbon.frustumCulled=false;ribbon.renderOrder=1;
  scene.add(ribbon);
  const last=Array(4).fill(null);
  let cursor=0,epoch=-1;
  const flecks=new T.BufferGeometry(),N=156,xyz=new Float32Array(N*3);
  const attr=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage);
  flecks.setAttribute('position',attr);
  const spray=new T.Points(flecks,new T.PointsMaterial({map:kit.radial,transparent:true,depthWrite:false,
    opacity:.84,color:0xfdfbff,size:.057}));
  spray.frustumCulled=false;scene.add(spray);
  const snow=Array.from({length:N},()=>({age:2})),random=seeded(2026);
  let next=0;
  function scatter(x,z,yaw,side){
    const d=.39+random()*1.52,h=.39+random()*1.88;
    const p=snow[next++%N];
    p.x=x;p.z=z;p.age=0;p.y=surface(x,z)+.034;
    p.dx=d*(side*cos(yaw)-.9*sin(yaw));p.dz=d*(side*sin(yaw)+.9*cos(yaw));p.dy=h;
  }
  function add(g,offset,dt,reduced){
    for(const f of g.feet){
      const j=offset+f.i;
      if(!g.sliding||!f.contact){last[j]=null;continue;}
      const back=g.ski?.566:.091,c=cos(f.yaw),s=sin(f.yaw),width=g.ski?.083:.018;
      const x=f.wx-back*s,z=f.wz+back*c;
      const old=last[j],len=old?hypot(old.x-x,old.z-z):0;
      if(old&&len<.058)continue;
      const edge=t=>[x+t*width*c,g.ski?hill(x+t*width*c,z+t*width*s)+.066:.074,z+t*width*s];
      const l=edge(-1),r=edge(1);
      if(old&&len<.86){
        const seq=[old.l,old.r,l,l,old.r,r];let i=cursor*6;
        for(const p of seq)vert.setXYZ(i++,...p);
        cursor=(cursor+1)%size;vert.needsUpdate=true;
        if(!reduced&&g.ski&&g.speed>1.8){
          const n=1+Math.round(14*abs(g.bank));
          for(let k=0;k<n;k++)scatter(x,z,f.yaw,f.s);
        }
      }
      last[j]={x,z,l,r};
    }
  }
  return (me,other,p,dt,low)=>{
    if(epoch!==p.epoch){
      epoch=p.epoch;last.fill(null);positions.fill(0);cursor=0;vert.needsUpdate=true;
      for(const q of snow)q.age=2;
    }
    add(me,0,dt,low);add(other,2,dt,low);
    let count=0;
    if(!low)for(const pt of snow){
      if(pt.age>.42)continue;
      pt.age+=dt;const t=pt.age;
      const y=pt.y+pt.dy*t-4.905*t*t;
      if(y<hill(pt.x,pt.z)+.047){pt.age=2;continue;}
      attr.setXYZ(count++,pt.x+pt.dx*t,y,pt.z+pt.dz*t);
    }
    spray.visible=count>0;flecks.setDrawRange(0,count);attr.needsUpdate=true;
    ribbon.visible=me.sliding||other.sliding;
  };
}

export function paceFriend(p,other,place,dt){
  if(!other.partner)return;
  const ix=place===18;
  const active=p.moving&&(ix||iceAt(p.x,p.z)>.7);
  const delta=active?hypot(p.vx,p.vz)*dt:0;
  other.distance+=delta;
  const d=other.distance;
  if(ix){
    other.z=-43.59+Math.min(30.7,d*.965);
    const q=(other.z+43.59)*.271;
    other.x=-48.04-1.14*sin(q);
    other.face=pi+Math.atan(.309*cos(q));
    other.edging=-.81*sin(q);
  }else{
    const q=d*.115;
    other.x=61.46+7.92*sin(q);other.z=-41.46+7.29*(cos(q)-1);
    other.face=Math.atan2(7.92*cos(q),7.29*sin(q));
  }
}
