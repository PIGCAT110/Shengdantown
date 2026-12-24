import * as T from 'three';
import {whorl} from '../corner/grove.js';
import {hearth} from './enabled.js';

// Only the first count instances are drawn. Replace a pending prefix rather
// than accumulating ranges when an entire draw is outside the frustum.
function uploaded(attribute,count){
  if(hearth){
    attribute.clearUpdateRanges();
    if(!count)return;
    if(count*2<attribute.count)attribute.addUpdateRange(0,count*attribute.itemSize);
  }
  attribute.needsUpdate=true;
}

// Only fixed scenery participates. The source and its instance order remain
// the owner's, notably the camera cutaway opacity indexed by barriers().
// A near and a distant draw share the original material and the same colours.
function split(source,coarse,threshold){
  const mask=source.geometry.attributes.localOpacity;
  const state=new Int8Array(source.count).fill(-1),index=new Int32Array(source.count);
  const matrix=source.instanceMatrix.array,color=source.instanceColor?.array;
  const pair=[coarse,source.geometry].map(data=>{
    const g=new T.BufferGeometry();
    for(const [id,a] of Object.entries(data.attributes))if(id!=='localOpacity')g.setAttribute(id,a);
    if(data.index)g.setIndex(data.index);
    if(mask)g.setAttribute('localOpacity',new T.InstancedBufferAttribute(new Float32Array(source.count),1));
    const m=new T.InstancedMesh(g,source.material,source.count);
    m.name=source.name;m.castShadow=source.castShadow;m.receiveShadow=source.receiveShadow;
    m.renderOrder=source.renderOrder;
    if(color)m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(source.count*3),3);
    m.position.copy(source.position);m.quaternion.copy(source.quaternion);m.scale.copy(source.scale);
    if(hearth){m.updateMatrix();m.matrixAutoUpdate=false;}
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    source.parent.add(m);return m;
  });
  source.visible=false;
  let version=-1;
  return (cam,low,check)=>{
    let rebuild=false;
    if(check)for(let i=0;i<source.count;i++){
      const j=i*16;
      const dx=cam.x-matrix[j+12],dy=cam.y-matrix[j+13],dz=cam.z-matrix[j+14];
      const radius=threshold*(low?.61:1)+(state[i]===1?4:0);
      const level=+(dx*dx+dy*dy+dz*dz<radius*radius);
      if(level!==state[i]){state[i]=level;rebuild=true;}
    }
    if(rebuild){
      for(const m of pair)m.count=0;
      for(let i=0;i<source.count;i++){
        const m=pair[state[i]],at=index[i]=m.count++;
        if(hearth){
          // Avoid two temporary typed-array views per instance per rebuild.
          const dst=m.instanceMatrix.array;
          for(let k=0;k<16;k++)dst[16*at+k]=matrix[16*i+k];
          if(color)m.instanceColor.copyAt(at,source.instanceColor,i);
        }else{
          m.instanceMatrix.array.set(matrix.subarray(16*i,16*i+16),16*at);
          if(color)m.instanceColor.array.set(color.subarray(3*i,3*i+3),3*at);
        }
      }
      for(const m of pair){
        m.visible=m.count>0;
        if(!m.visible)continue;
        uploaded(m.instanceMatrix,m.count);if(color)uploaded(m.instanceColor,m.count);
        m.computeBoundingSphere();
        if(source.userData.firDetail)m.boundingSphere.radius+=1.6;
      }
    }
    if(mask&&(rebuild||mask.version!==version)){
      for(let i=0;i<source.count;i++)pair[state[i]].geometry.attributes.localOpacity.setX(index[i],mask.getX(i));
      for(const m of pair)uploaded(m.geometry.attributes.localOpacity,m.count);
      version=mask.version;
    }
  };
}
export function distanceDetails(scene){
  const tasks=[],list=[],previous=new T.Vector3();
  let wasLow,farFir;
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{if(o.isInstancedMesh&&o.userData.distant)list.push(o);});
  for(const o of list){
    const {distant,range,firDetail}=o.userData;
    const geo=firDetail?(farFir??=whorl(0,true)):distant;
    tasks.push(split(o,geo,range));
  }
  return (view,low)=>{
    const cam=view.camera.position;
    const check=wasLow!==low||cam.distanceToSquared(previous)>1.5625;
    if(check){previous.copy(cam);wasLow=low;}
    for(const f of tasks)f(cam,low,check);
  };
}
