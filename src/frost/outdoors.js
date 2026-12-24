import * as T from 'three';
import {whorl} from '../corner/grove.js';

// The same textured materials, layered boughs and lamp scatter as the streets.
// The world owns the materials. Each location owns only its batches.
export function winterPalette(kit){
  const foliage=new T.MeshLambertMaterial({vertexColors:true});
  const fir=[whorl(0,true),foliage],branch=[whorl(1),foliage];
  const windows=new T.MeshBasicMaterial({color:new T.Color(3.1,2.44,1.73)});
  return {fir,branch,windows,wood:kit.mats.wood,snow:kit.mats.snow};
}

export function landscapeView(set,camera,focus,arm,high,reduce,lamps,floor,time,ice){
  const keys=lamps.filter(l=>Math.abs(l.z-focus.z)<16&&Math.abs(l.x-focus.x)<16);
  const range=l=>(l.x-focus.x)**2+(l.z-focus.z)**2;
  keys.sort((a,b)=>range(a)-range(b));
  // Soft front light on the two coats from the rink spotlight or ski lamps.
  const key={x:focus.x-1.57,y:floor+3.25,z:focus.z+2.02,power:15};
  return {set,camera,p:focus,focus,arm,high,frame:{high:+high},reduce,lamps,floor,
    keys:[key,keys[0]],time,ice,mist:ice?.0112:.0148};
}

export function cabins(root,kit,houses){
  const m=new T.Matrix4();
  const stamps=houses.map(({x,y=0,z,yaw,scale})=>new T.Matrix4()
    .makeRotationY(yaw).scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,z));
  for(const {geometry,material,name,parts} of kit.lodge){
    const mesh=new T.InstancedMesh(geometry,material,parts.length*stamps.length);
    let n=0;
    for(const transform of stamps)for(const {local,color} of parts){
      mesh.setMatrixAt(n,m.multiplyMatrices(transform,local));mesh.setColorAt(n++,color);
    }
    mesh.name=name;mesh.userData.shared=true;
    mesh.receiveShadow=mesh.castShadow=!material.transparent&&!material.isMeshBasicMaterial;
    root.add(mesh);
  }
}
