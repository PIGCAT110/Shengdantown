import * as T from 'three';
import {goal,centre,distance,radius,clamp} from './course.js';
const {sin,cos,PI}=Math,tau=2*PI;
const gold=0xffce52,ivory=0xfff7cb;
function disc(g,c,x,y,z,r,w,opacity=1){
  const mesh=new T.Mesh(new T.RingGeometry(r-w,r,88).rotateX(-PI/2),new T.MeshBasicMaterial({
    color:c,depthWrite:false,transparent:true,opacity,side:T.DoubleSide}));
  mesh.position.set(x,y,z);g.add(mesh);return mesh;
}
function star(){
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i*PI/5,r=i%2?.47:1;
    shape[i?'lineTo':'moveTo'](r*sin(a),r*cos(a));
  }
  shape.closePath();return new T.ExtrudeGeometry(shape,{bevelSegments:2,bevelThickness:.055,bevelSize:.055,depth:.14});
}
const multi=(scene,geometry,n,color,opacity=1)=>{
  const m=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1}),n);
  m.frustumCulled=false;m.count=0;scene.add(m);return m;
};
export function marks(scene){
  const ring=new T.Group(),shape=star(),temp=new T.Object3D();
  scene.add(ring);
  const outside=disc(ring,gold,0,.023,0,1,.037,.95);
  disc(ring,ivory,0,.025,0,.917,.011,.91);
  disc(ring,ivory,0,.013,0,.992,.975,.107);
  for(let j=0;j<8;j++){
    const a=j*PI/4,q=disc(ring,ivory,.34*sin(a),.024,.34*cos(a),.35,.021,.56);
    q.scale.x=.4;q.rotation.y=a;
  }
  const emblem=new T.Mesh(shape,new T.MeshBasicMaterial({color:gold}));scene.add(emblem);
  const portal=new T.Group();scene.add(portal);
  for(const s of [-1,1]){
    const post=new T.Mesh(new T.CylinderGeometry(.062,.097,1.82,12),new T.MeshLambertMaterial({color:0xbe4e47}));
    post.position.set(s*2.73,.915,0);portal.add(post);
    const lamp=emblem.clone();lamp.position.set(s*2.73,2.12,0);lamp.scale.setScalar(.38);portal.add(lamp);
    disc(portal,ivory,s*2.73,.03,0,.47,.124);
  }
  const dots=multi(scene,new T.SphereGeometry(.096,8,6),60,ivory,.83);
  const sparks=multi(scene,shape,36,gold,.92);
  const bloom=multi(scene,new T.OctahedronGeometry(),27,ivory,.88);
  let serial=0,id,birth=-9,spot;
  function at(mesh,x,y,z,w=1,h=w,d=w,yaw=0,roll=0){
    temp.position.set(x,y,z);temp.rotation.set(0,yaw,roll,'YXZ');
    temp.scale.set(w,h,d);temp.updateMatrix();mesh.setMatrixAt(mesh.count++,temp.matrix);
  }
  return (r,actors,t,reduce,preview)=>{
    const q=goal(r),mid=centre(r);
    dots.count=sparks.count=bloom.count=0;
    ring.visible=emblem.visible=!!q;portal.visible=q?.kind==='gate';
    if(q){
      const d=distance(mid,q),u=radius(q.kind),near=d<u,angle=Math.atan2(q.x-mid.x,q.z-mid.z);
      outside.material.color.setHex(near?0x6fffe2:gold);
      ring.position.set(q.x,0,q.z);ring.scale.set(u,1,u);
      portal.position.copy(ring.position);
      if(d>u+.7)portal.rotation.y=angle;
      emblem.scale.setScalar(near?.24:.45);
      emblem.position.set(q.x,near?.085:1.31+(reduce?0:.112*sin(t*3.8)),q.z);
      emblem.rotation.set(near?-PI/2:0,near||reduce?0:.43*sin(t*2),0);
      const delta=reduce?0:t*1.8%1;
      for(let j=1+delta;j<d-u&&dots.count<60;j+=.73)at(dots,mid.x+sin(angle)*j,.075,mid.z+cos(angle)*j,1,.34,1);
      for(let j=0;j<16;j++){
        const a=j*tau/16+(reduce?0:t*.36);
        at(bloom,q.x+u*sin(a),.19+.12*cos(3*a),q.z+u*cos(a),.07,.137,.07);
      }
    }
    if(id!==r.id){birth=-9;serial=0;id=r.id;}
    if(serial!==r.serial){
      serial=r.serial;if(r.sound==='sync'){spot=mid;birth=t;}
    }
    const dt=t-birth;
    if(!reduce&&dt>=0&&dt<1.49){
      for(let j=0;j<18;j++){
        const a=j*tau/18,w=.047+.029*(j%3);
        const u=1+dt*(.9+.4*(j%2));
        if(cos(a)>0&&Math.abs(sin(a))<.65)continue;
        at(sparks,spot.x+u*sin(a),.27+dt*(4.8+.74*(j%3)-3.92*dt),spot.z+u*cos(a),
          w*(1-dt/1.49),w*(1-dt/1.49),w*.47,.36*sin(t*2),dt+a);
      }
    }
    if(preview){
      for(let i=0;i<12;i++){
        const a=i*tau/12+(reduce?0:t*.125);
        at(sparks,mid.x+2.38*sin(a),.064,mid.z+1.45*cos(a),.091,.091,.05,.45*sin(a),a);
      }
    }
    if(!reduce&&actors.some(v=>v.glow>.13)){
      for(let j=0;j<17;j++){
        const a=j*2.41+t*3.81,k=j/17,dx=1.31+.33*k;
        if(cos(a)<0||Math.abs(sin(a))>.7)at(sparks,mid.x+dx*sin(a),.32+k*1.59,mid.z+dx*cos(a),.049,.057,.041,0,t+a);
      }
    }
    for(const mesh of [dots,sparks,bloom])if(mesh.count)mesh.instanceMatrix.needsUpdate=true;
  };
}
// Keep blade cuts in a bounded ring buffer. The flying blades leave no trails.
export function blades(scene,i){
  const color=i?0x79ffea:0xffaca3;
  const trail=multi(scene,new T.BoxGeometry(),430,color,.65);
  const shadow=new T.Group();scene.add(shadow);
  for(let j=0;j<5;j++){
    const s=disc(shadow,0x0a1d48,0,.008+.0006*j,0,.29+.053*j,.29+.053*j,.09);
    s.scale.z=.61;
  }
  let prior,id,cursor=0;
  const dummy=new T.Object3D();
  return (key,p,rig)=>{
    if(id!==key){id=key;prior=null;cursor=trail.count=0;}
    shadow.visible=trail.visible=!!p;
    if(!p)return;
    shadow.position.set(p.x,0,p.z);shadow.scale.setScalar(1-.48*p.y);
    shadow.rotation.y=-p.face;
    if(p.y>.04){prior=null;return;}
    const points=rig.boots.map(b=>b.getWorldPosition(new T.Vector3()));
    if(!prior){prior=points;return;}
    if(points.every((v,k)=>v.distanceTo(prior[k])<.084))return;
    for(const [j,v] of points.entries()){
      const u=prior[j],d=Math.hypot(v.x-u.x,v.z-u.z);
      if(d<.006||d>.87||v.y>.2||u.y>.2)continue;
      dummy.position.set((u.x+v.x)*.5,.016+i*.001,(u.z+v.z)*.5);
      dummy.rotation.y=Math.atan2(v.x-u.x,v.z-u.z);
      dummy.scale.set(.039,.004,d+.014);dummy.updateMatrix();
      trail.setMatrixAt(cursor++%430,dummy.matrix);
      trail.count=Math.min(430,cursor);trail.instanceMatrix.needsUpdate=true;
    }
    prior=points;
  };
}
