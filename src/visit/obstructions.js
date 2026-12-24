import * as T from 'three';

// Static batches stay batched. Only the affected instances in this renderer
// receive a cutaway. Shadow geometry and the other window stay untouched.
const cell=6;
const key=(x,z)=>x*256+z;
function mask(mesh){
  // Scenery vertices are immutable. Keep a separate geometry wrapper for
  // each camera mask without cloning the same fir buffers for every tile.
  const src=mesh.geometry,geometry=new T.BufferGeometry(),material=mesh.material.clone();
  geometry.type=src.type;
  geometry.setIndex(src.index);
  for(const [name,attribute] of Object.entries(src.attributes))geometry.setAttribute(name,attribute);
  for(const {start,count,materialIndex} of src.groups)geometry.addGroup(start,count,materialIndex);
  geometry.setDrawRange(src.drawRange.start,src.drawRange.count);
  if(!src.boundingBox)src.computeBoundingBox();
  if(!src.boundingSphere)src.computeBoundingSphere();
  geometry.boundingBox=src.boundingBox.clone();
  geometry.boundingSphere=src.boundingSphere.clone();
  const opacity=new T.InstancedBufferAttribute(new Float32Array(mesh.count).fill(1),1);
  geometry.setAttribute('localOpacity',opacity);
  // Keep the lamp's day and night glass shader on the camera-local copy.
  // A material clone resets onBeforeCompile, so chain the two transforms.
  const etched=mesh.material.userData.etched?mesh.material.onBeforeCompile:null;
  if(etched)material.customProgramCacheKey=()=> 'etched-cutaway-v1';
  material.onBeforeCompile=(s,renderer)=>{
    etched?.call(material,s,renderer);
    s.vertexShader='attribute float localOpacity; varying float vLocal;\n'+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvLocal = localOpacity;');
    s.fragmentShader='varying float vLocal;\n'+s.fragmentShader
      .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
        if (vLocal < 1.0 && vLocal <= fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(0.06711,0.00584))))) discard;`);
  };
  mesh.geometry=geometry;
  mesh.material=material;
  return opacity;
}

export function barriers(scene){
  const grid=new Map(), fading=new Set(),wanted=new Set();
  const mat=new T.Matrix4(),point=new T.Vector3(),hit=new T.Vector3(),ray=new T.Ray();
  const oriented=new T.Ray(),span=new T.Vector3();
  const sight=new T.Raycaster(),hits=[];
  let objectProbe=null;
  let visit=0;
  scene.updateMatrixWorld(true);
  // Index individual solids, never the bounding box of an entire town batch.
  scene.traverse(mesh=>{
    if(!mesh.isMesh || !mesh.material.depthWrite || mesh.geometry.type==='SphereGeometry')return;
    if(!mesh.isInstancedMesh && mesh.geometry.type!=='PlaneGeometry')return;
    const leaves=mesh.geometry.type==='BufferGeometry';
    const opacity=mesh.isInstancedMesh?mask(mesh):null;
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
    for(let i=0;i<(mesh.count??1);i++){
      if(opacity){mesh.getMatrixAt(i,mat);mat.premultiply(mesh.matrixWorld);}
      else mat.copy(mesh.matrixWorld);
      const bounds=mesh.geometry.boundingBox.clone().applyMatrix4(mat);
      if(bounds.max.y<.39 || bounds.max.x-bounds.min.x>36)continue;
      if(leaves){
        // Firs are tapered. A rotated AABB overestimates their skirt.
        const e=mat.elements,r=Math.hypot(e[0],e[2])*.98;
        bounds.min.x=e[12]-r;bounds.max.x=e[12]+r;
        bounds.min.z=e[14]-r;bounds.max.z=e[14]+r;
      }
      const entry={bounds:bounds.expandByScalar(.145),leaves,opacity,mesh,i,value:1,last:0};
      if(leaves){
        entry.toWorld=mat.clone();
      }
      // A long sloping bridge or roof would fill the air below its AABB.
      if(!leaves && mesh.geometry.type==='BoxGeometry'){
        span.setFromMatrixScale(mat);
        entry.toLocal=mat.clone().invert();
        entry.toWorld=mat.clone();
        entry.local=mesh.geometry.boundingBox.clone().expandByVector(
          span.set(.145/span.x,.145/span.y,.145/span.z));
      }
      for(let x=Math.floor(bounds.min.x/cell);x<=Math.floor(bounds.max.x/cell);x++){
        for(let z=Math.floor(bounds.min.z/cell);z<=Math.floor(bounds.max.z/cell);z++){
          const id=key(x,z);
          if(!grid.has(id))grid.set(id,[]);
          grid.get(id).push(entry);
        }
      }
    }
  });
  function trace(from,to,mode,precise=false){
    const length=from.distanceTo(to);
    if(length<.00001)return length;
    ray.origin.copy(from);ray.direction.subVectors(to,from).normalize();
    let limit=length;
    visit++;
    for(let x=Math.floor(Math.min(from.x,to.x)/cell);x<=Math.floor(Math.max(from.x,to.x)/cell);x++){
      for(let z=Math.floor(Math.min(from.z,to.z)/cell);z<=Math.floor(Math.max(from.z,to.z)/cell);z++){
        const bucket=grid.get(key(x,z));
        if(!bucket)continue;
        for(const part of bucket){
          if(part.last===visit)continue;
          part.last=visit;
          const {bounds,leaves}=part;
          let d=0;
          if(!bounds.containsPoint(from)){
            if(!ray.intersectBox(bounds,hit))continue;
            d=hit.distanceTo(from);
          }
          if(d>=length)continue;
          if(part.local){
            oriented.copy(ray).applyMatrix4(part.toLocal);
            if(part.local.containsPoint(oriented.origin))d=0;
            else {
              if(!oriented.intersectBox(part.local,hit))continue;
              d=hit.applyMatrix4(part.toWorld).distanceTo(from);
              if(d>=length)continue;
            }
          }
          if(mode==='sight'&&(precise||leaves)){
            // A knitted awning and a pine can both be BufferGeometry. For
            // an actual tap test the individual object, without the margin
            // used to keep the camera away from walls and snow banks.
            if(part.value<=.55)continue;
            const {mesh,i}=part;
            objectProbe??=new T.Mesh(mesh.geometry,mesh.material);
            objectProbe.geometry=mesh.geometry;objectProbe.material=mesh.material;
            if(leaves)objectProbe.matrixWorld.copy(part.toWorld);
            else if(mesh.isInstancedMesh){
              mesh.getMatrixAt(i,objectProbe.matrixWorld);
              objectProbe.matrixWorld.premultiply(mesh.matrixWorld);
            }else objectProbe.matrixWorld.copy(mesh.matrixWorld);
            sight.ray.copy(ray);sight.far=length;hits.length=0;
            objectProbe.raycast(sight,hits);
            if(!hits.length)continue;
            if(precise){
              for(const h of hits)limit=Math.min(limit,h.distance);
              continue;
            }
          }
          if(mode==='cut'||(mode==='branch'&&leaves)){
            wanted.add(part);
          }else if(mode==='solid'&&!leaves || mode==='sight' && part.value>.55){
            limit=Math.min(limit,Math.max(0,d-.035));
          }
        }
      }
    }
    return limit;
  }
  function apply(dt,instant){
    for(const part of wanted)fading.add(part);
    for(const part of fading){
      const goal=wanted.has(part)?0:1;
      const alpha=instant||!goal?goal:Math.min(1,part.value+dt*5);
      if(part.value!==alpha){
        if(part.opacity){
          part.opacity.setX(part.i,alpha);
          part.opacity.needsUpdate=true;
        }else part.mesh.visible=alpha>.55;
        part.value=alpha;
      }
      if(alpha===1)fading.delete(part);
    }
    wanted.clear();
  }
  return {
    clearCutaways(){apply(0,true);},
    limit:(from,to)=>trace(from,to,'solid'),
    visible:(from,to,precise=false)=>trace(from,to,'sight',precise)>=from.distanceTo(to)-.02,
    update(focus,camera,overhead,dt,instant,avatar,flag){
      if(overhead){
        // At town scale only the location pins need to remain legible.
        if(camera.position.distanceTo(focus)<=300){
          for(const target of [focus,avatar,flag]){
            if(!target||target.distanceToSquared(focus)>34*34)continue;
            point.copy(camera.position).sub(target).clampLength(0,34).add(target);
            trace(target,point,'cut');
          }
        }
      }else{
        trace(focus,camera.position,'branch');
        camera.getWorldDirection(point).multiplyScalar(.52).add(camera.position);
        trace(camera.position,point,'branch');
      }
      apply(dt,instant);
      return fading.size;
    }
  };
}
