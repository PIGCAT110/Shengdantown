import * as T from 'three';
import {workshop,group,seeded} from './craft.js';
import {whorl} from './grove.js';
import {cap} from './joinery.js';
import {solstice} from '../advent/enabled.js';

const {sin,cos}=Math;
// New trunks inside the loop get a matching footprint. In the distance the
// firs live outside the rail line, beyond the existing movement boundary.
export const vergeFirs=[
  [19.11,119.615,10.26],[28.17,118.81,7.91],[32.74,116.96,6.99],[36.4,118.42,4.89],
  [41.65,115.39,7.21],[47.27,113.46,5.88],[52.78,111.8,7.6],[56.61,109.13,6.64],
  [-53.85,-9.7,6.4],[-54.74,-6.44,4.7],[-57.88,-8.17,5.82],[-39.46,-7.64,5.97],
  [-36.72,-8.25,8.71],[-35.73,-10.85,5.77],[-55.36,7.71,6.3],[-56.52,11.67,4.46],
  [-40.11,8.53,7.08],[-38.34,10.8,5.16],[-43.47,13.3,4.7],[-49.99,12.48,5.73]
].map(([x,z,h])=>({x,z,h,w:h*.059,d:h*.059,kind:'fir'}));
export const fenceLine=Array.from({length:33},(_,i)=>({
  x:26.96+(i+.5)*1.37/3,z:120.912-(i+.5)*.301/3,w:.484,d:.194,kind:'snow-rail'
}));

function firs(scene,kit,points,lod,seed){
  const groupRoot=group(scene),b=workshop(groupRoot,kit,true,true),rng=seeded(seed);
  const layers=lod?6:5;
  const needles=new T.InstancedMesh(whorl(lod),new T.MeshLambertMaterial({vertexColors:true}),layers*points.length);
  if(solstice)needles.name='snow-fir';
  const stem=new T.Object3D(),hue=new T.Color();
  const snow=new T.SphereGeometry(1,24,16);
  for(const [i,{x,z,h}] of points.entries()){
    const start=lod===2?.273:.136;
    const r=h*(.024+.009*rng());
    b.put('pole','post',0x6c3722,x,h*.306,z,r,h*.626,r);
    b.put('disk','shadow',0x403a63,x,.064,z,h*.69,1,h*.583);
    b.put(snow,'snow',0xf8f7ff,x,.019,z,.177*h,.081*h,.139*h);
    for(let j=0;j<(lod?6:2);j++){
      const a=j*1.146,d=.055+rng()*.105,k=h*(.069+.097*rng());
      b.put(snow,'snow',j%2?0xedf3ff:0xf9fcff,x+cos(a)*h*d,.058,z+sin(a)*h*d,k,.362*k,.68*k,.064,a+.06,.089);
    }
    for(let j=0;j<layers;j++){
      const t=j/layers,w=(lod===2?.293:.234)*h*(1-.849*t)*(1+.083*rng());
      const y=(start+(1-start)*t*.948)*h;
      stem.position.set(x,y,z);stem.rotation.y=j*2.517+i*.674;
      stem.scale.set(w,(h-y)*(j===layers-1?1.17:.521),w*(.924+.119*rng()));
      if(solstice){
        stem.scale.y=j===layers-1?h-y:(1-start)*h*1.47/layers;
        stem.rotation.x=.046*sin(3.28*i+j*1.59);
        stem.rotation.z=.042*cos(2.23*j-i*1.88);
      }
      stem.updateMatrix();const n=i*layers+j;
      needles.setMatrixAt(n,stem.matrix);
      needles.setColorAt(n,hue.set([0xfffbff,0xf8faff,0xeaf2ff,0xf7f2f7][i%4]));
    }
  }
  needles.castShadow=lod>0;needles.receiveShadow=true;
  if(kit.aura&&!lod)Object.assign(needles.userData,{distant:true,firDetail:true,range:41});
  groupRoot.add(needles);b.finish();return groupRoot;
}

export function vista(scene,kit){
  const rng=seeded(3113);
  const rows=[];
  for(let i=0;i<58;i++){
    const a=.234+i*.0118+.009*rng(),r=137.37+3.68*(i%3)+rng();
    const opening=1-.47*T.MathUtils.smoothstep(Math.cos(a-.564),.981,.998);
    rows.push({x:r*sin(a),z:r*cos(a),h:(4.46+5.68*rng()+1.42*sin(i*.35))*opening});
  }
  const groups=[firs(scene,kit,vergeFirs.slice(0,2),2,279),firs(scene,kit,vergeFirs.slice(2,8),1,920),
    firs(scene,kit,rows,0,409),firs(scene,kit,vergeFirs.slice(8),1,72)];
  const b=workshop(groups[1],kit,true,true);
  // A paired line of snow banks leads the eye past the platform railing.
  const puff=new T.SphereGeometry(1,28,20);
  for(let i=0;i<78;i++){
    const x=25+rng()*18.4,z=120.37-(x-25)*.214-.78*rng(),w=.27+.824*rng();
    b.put(puff,'snow',0xf5f8ff,x,.052,z,w,.061+.26*w,.59*w,0,.247);
  }
  for(let i=0;i<12;i++){
    const x=26.96+1.37*i,z=120.912-i*.301;
    b.box('post',0x894420,x,.551,z,.141,1.112,.146,0,.218);
    b.put(puff,'snow',0xf6f9ff,x,1.115,z,.14,.108,.136);
    if(i<11)for(const h of [.381,.875]){
      b.box('wood',0xaa653f,x+.685,h,z-.15,1.4,.121,.097,0,.218);
      b.put(cap,'snow',0xfffbff,x+.685,h+.077,z-.15,1.444,.063,.122,0,.218);
    }
  }
  b.finish();
  // Keep the original six tiers and transforms. Share the simpler needle
  // buffers with the nearby grove in economy mode, including the overview.
  const crowns=groups.map(g=>g.children.find(o=>o.isInstancedMesh&&o.material.isMeshLambertMaterial));
  let lastLow=false,fine,light;
  function update(view,low=false){
    if(low!==lastLow){
      // barriers() adds one opacity attribute per batch after construction.
      // Sharing that attribute across groups would hide unrelated trees.
      fine??=crowns.map(o=>o.geometry);
      light??=fine.map((full,i)=>{
        if(i===2)return full;
        const src=fine[i===0?1:2],g=new T.BufferGeometry();
        for(const k of ['position','color','normal'])g.setAttribute(k,src.attributes[k]);
        g.setIndex(src.index);g.setAttribute('localOpacity',full.attributes.localOpacity);
        return g;
      });
      crowns.forEach((o,i)=>o.geometry=(low?light:fine)[i]);
      lastLow=low;
    }
    const {x,z}=view.focus;
    for(const [i,tree] of groups.entries()){
      tree.visible=view.high||(i===3?Math.hypot(x+46,z)<105:Math.hypot(x-36,z-119)<(i>1?165:107));
    }
  };
  update.dispose=()=>crowns.forEach((o,i)=>{
    for(const g of [fine?.[i],light?.[i]])if(g&&g!==o.geometry)g.dispose();
  });
  return update;
}
