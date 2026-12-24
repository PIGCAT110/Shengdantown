import * as T from 'three';
import {fixtures,buildings,scale} from '../world.js';
import {group,shape} from '../corner/craft.js';
import {pathBezels} from '../advent/ornaments.js';
import {shopPoint} from './camera.js';
import {smooth} from './score.js';

const gold=0xffab45;
const lake=p=>Math.abs(p.z+48)>20&&Math.abs(p.z+48)<21&&p.x>25;
export function arrival(p){
  if(lake(p))return 5.25+(p.x-33)*.022;
  return .25+Math.min(2.43,(Math.abs(p.z+34)+Math.abs(p.x)*.83)*.0167);
}
export function warmth(o,t){
  if(o.kind==='stage')return smooth(t,5.12,5.83);
  if(o.kind==='cocoa')return smooth(t,3.25,3.92);
  if(o.kind==='lamp')return smooth(t,arrival(o),arrival(o)+.26);
  if(o.kind==='shop'||o.kind==='stand'||o.kind==='cabin')return smooth(t,3.25,3.92);
  return 1;
}

// One halo and one opaque source per world position, in two draws per batch.
// Only the intensities change during playback, never the cable geometry.
function chain(parent,kit,size,steps,radius=0){
  const root=group(parent);
  const lens=kit.aura&&radius===.092;
  const cool=new T.Color(0xbacdde);
  const cores=radius?new T.InstancedMesh(lens?shape.sphere:shape.berry,new T.MeshBasicMaterial(),steps.length):null;
  if(lens){
    cores.material.dispose();
    cores.material=new T.MeshStandardMaterial({metalness:.28,roughness:.217,envMap:kit.metalSky,envMapIntensity:.715});
    cores.material.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight+=max(diffuseColor.r-1.,0.)*vec3(.88,.397,.06);\n#include <opaque_fragment>');
    };
  }
  const pos=new T.BufferGeometry().setFromPoints(steps);
  const colors=new T.BufferAttribute(new Float32Array(steps.length*3),3);
  pos.setAttribute('color',colors);
  const halos=new T.Points(pos,new T.PointsMaterial({map:kit.aura??kit.radial,color:0xffffff,size:kit.aura?size*1.32:size,vertexColors:true,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  root.add(halos);
  if(cores)root.add(cores);
  const mat=new T.Matrix4(),c=new T.Color();
  for(const [i,p] of steps.entries()){
    p.color=new T.Color(p.tint??gold);
    cores?.setMatrixAt(i,mat.makeScale(radius,radius*1.16,radius).setPosition(p.x,p.y,p.z));
  }
  let count=0;
  return {
    draw(t){
      count=0;
      for(const [i,p] of steps.entries()){
        const k=smooth(t,p.at,p.at+(p.fade??.19));
        if(k>.5)count++;
        c.copy(p.color).multiplyScalar((p.power??1)*k);
        colors.setXYZ(i,c.r,c.g,c.b);
        if(cores){
          c.copy(p.color).multiplyScalar(.174+5.81*k);
          if(lens)c.lerp(cool,1-k);
          cores.setColorAt(i,c);
        }
      }
      if(cores?.instanceColor)cores.instanceColor.needsUpdate=true;
      colors.needsUpdate=true;
      halos.visible=count>0;
      return count;
    },
    dispose(){
      root.removeFromParent();pos.dispose();halos.material.dispose();
      cores?.dispose();cores?.material.dispose();
    }
  };
}

function streets({scene,kit}){
  const lamps=fixtures.filter(p=>p.kind==='lamp');
  const sources=lamps.map(p=>({...p,y:3.21,at:arrival(p),power:.94}));
  const {x:cx,z:cz,d}=buildings.find(b=>b.kind==='tower');
  const rims=[-1,1].flatMap(s=>Array.from({length:44},(_,i)=>{
    const a=i*2*Math.PI/44;
    return {x:cx+1.965*Math.sin(a),y:10.78+1.965*Math.cos(a),z:cz+s*(d/2+.46),at:i*.006};
  }));
  const dial=chain(scene,kit,2.16,rims,.066);
  // A run of low brass studs leads from the tower across the gap to the
  // main street. Along the plazas it divides and follows the kerbs.
  const foot=[];
  for(let j=0;j<8;j++)foot.push({x:-13+j,y:.118,z:-34.85,at:.07+j*.035});
  for(let j=0;j<66;j++){
    const z=-34+j*2.11;
    const edge=Math.max(5.93,Math.sqrt(Math.max(0,22.9**2-z*z)));
    const shift=z>43&&z<86?-9*Math.min((z-43)/22,(86-z)/21):0;
    for(const s of [-1,1])foot.push({x:shift+s*edge,y:.099,z,at:.35+j*.0354});
  }
  if(kit.aura)pathBezels(scene,kit,foot);
  const path=chain(scene,kit,2.94,foot,.092),pools=chain(scene,kit,4.43,sources);
  const bindings=[],color=new T.Color();
  scene.traverse(o=>{
    if(!o.isInstancedMesh||!['kerosene','spill'].includes(o.name)||!o.instanceColor)return;
    for(let i=0;i<o.count;i++){
      const a=o.instanceMatrix.array,j=16*i;
      const p=sources.find(p=>Math.abs(p.x-a[j+12])<.01&&Math.abs(p.z-a[j+14])<.01);
      if(!p)continue;
      const rgb=new T.Color();o.getColorAt(i,rgb);
      bindings.push({p,o,i,rgb});
    }
  });
  return t=>{
    dial.draw(t);path.draw(t);
    for(const {p,o,i,rgb} of bindings){
      const k=smooth(t,p.at,p.at+.195);
      o.setColorAt(i,color.copy(rgb).multiplyScalar(o.name==='spill'?(kit.aura?.88:1.63)*k:.026+1.12*k));
      o.instanceColor.needsUpdate=true;
    }
    return pools.draw(t);
  };
}

export function lighting(game){
  const {scene,kit,gameBoard}=game;
  const road=streets(game),[x,z,w,d]=scale.lake;
  const shore=chain(scene,kit,5.3,Array.from({length:78},(_,n)=>{
    const a=2*Math.PI*n/78;
    return {x:x+Math.sin(a)*w*.481,y:.301,z:z-Math.cos(a)*d*.478,at:5.24+Math.min(n,78-n)*.036,
      tint:n%4===0?0xff6444:0xffbf65};
  }),.121);
  const snow=chain(scene,kit,1.615,[{x:-.085,y:.837,z:8.384,tint:0xff9835,at:0}]);
  const star=chain(scene,kit,12.94,[{x:0,y:17.3,z:.55,power:kit.aura?.257:.53,at:12.12,fade:.622}]);
  let wire,points,facades,litAt=Infinity,layout=-1,previous,sig;
  const stats={};
  function update(s){
    if(gameBoard.bulbs!==points){
      points=gameBoard.bulbs;
      litAt=Infinity;
      wire?.dispose();
      const line=points.flatMap(side=>side.map((p,j)=>{
        const at=7.126+(1-(j+1)/side.length)*2.43;
        if(Math.hypot(p.x,p.z-8.44)<.19)litAt=Math.min(at,litAt);
        return {...p,at,fade:.12};
      }));
      wire=line.length?chain(scene,kit,.81,line,.051):null;
      stats.bulbs=line.length;stats.snowAt=Number.isFinite(litAt)?litAt:null;
      previous=null;
    }
    if(layout!==s.town.version){
      layout=s.town.version;
      const list=[];
      for(const o of s.town.items.filter(o=>!o.packed)){
        const positions=o.kind==='shop'?[[-2.22,1.79,3.49],[2.22,1.79,3.49],[0,3.65,3.64]]:
          o.kind==='cocoa'||o.kind==='stage'?[[-1.88,2.15,1.73],[1.88,2.15,1.73]]:
          o.kind==='lamp'?[[0,2.32,0]]:o.kind==='stand'?[[-1,2.04,.87],[1,2.04,.87]]:[];
        for(const [u,h,v] of positions){
          const [x,y,z]=shopPoint(o,u,h,v);
          list.push({x,y,z,at:o.kind==='lamp'?arrival(o):o.kind==='stage'?5.12:3.31,fade:.54,power:.58});
        }
      }
      facades?.dispose();facades=list.length?chain(scene,kit,3.19,list):null;
      previous=null;
    }
    sig=s.festival.route.some(h=>h.hook==='snow');
  }
  function paint(t){
    if(t===previous)return;
    previous=t;
    stats.street=road(t);stats.lake=shore.draw(t);stats.shop=facades?.draw(t)??0;
    stats.line=wire?.draw(t)??0;
    stats.snow=snow.draw(sig?t-litAt:-1)>0;star.draw(t);
  }
  return {update,paint,stats};
}
