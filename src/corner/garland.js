import * as T from 'three';
import {group,v,turned} from './craft.js';

// One cable, two real wrist anchors. Hanging sockets stay vertical as
// the cord sags. The spare line winds back round the brass pegs on release.
export function garland(scene,kit,me,partner,gloves){
  const root=group(scene),count=17,links=54;
  const pegs=[-1,1].map(s=>v(s*1.72*Math.cos(.225),1.423,8-s*1.72*Math.sin(.225)));
  const ends=pegs.map(p=>p.clone()),tips=[v(),v()];
  const up=v(0,1,0),axis=v(),proxy=new T.Object3D();
  function batch(geometry,material,n){
    const mesh=new T.InstancedMesh(geometry,material,n);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
    mesh.castShadow=mesh.receiveShadow=!material.isMeshBasicMaterial;
    root.add(mesh);return mesh;
  }
  const chord=batch(new T.CylinderGeometry(.009,.009,1,10),kit.mats.plain,links);
  const sockets=batch(turned([[0,0],[.01,0],[.012,-.019],[.023,-.027],[.022,-.048],[.025,-.052],[.024,-.058],[0,-.059]].reverse(),18),kit.mats.copper,count);
  const glass=batch(turned([[0,-.038],[.017,-.041],[.024,-.057],[.038,-.074],[.042,-.101],[.038,-.121],[.027,-.142],[.013,-.15],[0,-.151]].reverse(),24),
    new T.MeshBasicMaterial({color:new T.Color(4.9,3.12,1.39)}),count);
  const halo=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({map:kit.radial,
    size:.565,opacity:.6,color:0xffba52,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  const dots=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
  halo.geometry.setAttribute('position',dots);halo.frustumCulled=false;
  root.add(halo);
  const colors=[0xffdc93,0xff9a52,0xfffaae,0xffe29a,0xf59653,0x96edba,0xffef9d,0xfd765c];
  const c=new T.Color();
  for(let i=0;i<count;i++){
    glass.setColorAt(i,c.set(colors[i%colors.length]));sockets.setColorAt(i,c.set(0xcd8c42));
  }
  for(let i=0;i<links;i++)chord.setColorAt(i,c.set(0x174536));
  const previous=v(),next=v(),at=v(),thumb=v();
  let sag,wind,weight=0;
  function point(out,t){
    const bell=4*t*(1-t);
    out.lerpVectors(ends[0],ends[1],t);
    out.y-=sag*bell;out.z+=bell*(.58*(1-weight)+wind);
    return out;
  }
  function update(w,view,clock,low){
    weight=w<.0001?0:w;
    root.visible=Math.hypot(view.focus.x,view.focus.z-9)<58||view.frame.high>.01;
    if(!root.visible)return;
    if(weight>0){
      me.palm.getWorldPosition(tips[0]);partner.palm.getWorldPosition(tips[1]);
      if(view.showGloves&&gloves.right.visible){
        gloves.right.getWorldPosition(thumb);
        tips[0].lerp(thumb,1-T.MathUtils.smoothstep(view.arm,0,.49));
      }
    }
    for(let j=0;j<2;j++)ends[j].copy(pegs[j]).lerp(tips[j],weight);
    const {x,y,z}=ends[0],dx=ends[1].x-x,dz=ends[1].z-z;
    const span=Math.hypot(dx,dz);
    sag=Math.min(.51,.022+.112*span,Math.min(y,ends[1].y)-.277);
    wind=view.reduce?0:.023*Math.sin(clock*1.46);
    previous.copy(ends[0]);
    for(let j=0;j<links;j++){
      point(next,(j+1)/links);axis.subVectors(next,previous);
      proxy.position.lerpVectors(previous,next,.5);proxy.scale.set(1,axis.length()+.002,1);
      proxy.quaternion.setFromUnitVectors(up,axis.normalize());
      proxy.updateMatrix();chord.setMatrixAt(j,proxy.matrix);
      previous.copy(next);
    }
    proxy.quaternion.identity();proxy.scale.setScalar(.684);
    for(let j=0;j<count;j++){
      point(at,(j+1)/(count+1));
      proxy.position.copy(at);proxy.updateMatrix();
      sockets.setMatrixAt(j,proxy.matrix);glass.setMatrixAt(j,proxy.matrix);
      dots.setXYZ(j,at.x,at.y-.066,at.z);
    }
    halo.visible=!low;dots.needsUpdate=true;
    for(const mesh of [chord,sockets,glass])mesh.instanceMatrix.needsUpdate=true;
  }
  return {update,hide(){root.visible=false;},report:()=>({weight,count,sag,ends:ends.map(p=>p.toArray()),
    toGloves:ends.map((p,i)=>p.distanceTo(tips[i])),toPegs:ends.map((p,i)=>p.distanceTo(pegs[i]))})};
}
