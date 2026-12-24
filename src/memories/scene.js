import * as T from 'three';
import {pi} from '../corner/craft.js';

// One short ribbon per accepted segment. A break after a jump or a
// teleport prevents a straight line across the lake or through the town.
export function ribbons(parent,width=.068){
  const g=new T.PlaneGeometry().rotateX(-pi/2);
  const mat=new T.MeshBasicMaterial({transparent:true,opacity:.91,depthWrite:false});
  const mesh=new T.InstancedMesh(g,mat,512);
  mesh.frustumCulled=false;mesh.count=0;mesh.renderOrder=3;
  const part=new T.Object3D(),colors=[new T.Color(1.65,.32,.108),new T.Color(.06,1.19,1.54)];
  parent.add(mesh);
  let count=0;
  function trace(points){
    mesh.count=0;
    const last=[];
    for(const point of points){
      const [i,x,z,cut]=point,p=last[i];last[i]=point;
      if(cut||!p)continue;
      const dx=x-p[1],dz=z-p[2];
      part.position.set(x-dx/2,.066+i*.001,z-dz/2);
      part.rotation.y=Math.atan2(dx,dz);
      part.scale.set(width,1,Math.hypot(dx,dz)+width*.32);
      part.updateMatrix();
      mesh.setMatrixAt(mesh.count,part.matrix);
      mesh.setColorAt(mesh.count++,colors[i]);
    }
    count=mesh.count;mesh.instanceMatrix.needsUpdate=true;
    if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  trace.show=fraction=>{mesh.count=Math.round(count*Math.min(1,Math.max(0,fraction)));};
  return trace;
}
export function tip(hat,pot){
  hat.visible=pot!==null;
  hat.rotation.z=pot===null?0:.31*(1-pot)-.136;
}
export function streetMemories(game){
  const {plazaSnow,p}=game,trace=ribbons(game.scene);
  let previous,at=0;
  function update(state){
    const m=state.memories;
    if(m.pot!==previous){
      previous=m.pot;tip(plazaSnow.hat,m.pot);
      at=game.clock();
    }
    p.perch=state.town.items.find(o=>o.id===m.perch?.[2]);
  }
  function paint(){
    trace.show(game.view.cinema?.stroke??1);
    const t=Math.min(1,(game.clock()-at)*1.7);
    plazaSnow.hat.position.y=1.446+(game.view.reduce?0:(1-t)**2*Math.abs(Math.cos(t*pi*1.7))*.51);
  }
  return {trace,update,paint};
}
