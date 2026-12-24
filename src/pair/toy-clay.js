import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {workshop} from '../corner/craft.js';
import {strand} from '../corner/atelier.js';

export const red=0xe7243a,pine=0x315a42,ivory=0xffedcb,cream=0xfff3dc,
  gold=0xffbc28,ginger=0xe78530,leather=0x9f4c26,chocolate=0x5a2d21;
export const unit=[0,0,0,1,1,1];
const box=new RoundedBoxGeometry(1,1,1,2,.27);
const bead=new T.SphereGeometry(1,16,11);
// Soft coloured bounce and a broad highlight along the silhouette. Keep
// the face legible by moonlight without losing the moving key light.
export function materials(kit){
  if(kit.toys)return kit.toys;
  const clay=new T.MeshStandardMaterial({roughness:.77});
  clay.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eyeDir = normalize(vViewPosition);
      float rim = pow(1.0-max(0.,dot(eyeDir,normal)),3.);
      vec3 front = diffuseColor.rgb*vec3(1.,.88,.82);
      float sky = .95+.17*normal.y-.083*normal.x;
      outgoingLight = outgoingLight*.74*sky+front*.245;
      outgoingLight += rim*(vec3(.061,.034,.018)+.29*front);
      #include <opaque_fragment>`);
  };
  const spark=new T.MeshBasicMaterial({toneMapped:false});
  kit.toys={mats:{clay,spark},coloured:{}};
  return kit.toys;
}
export function maker(node,kit){
  const w=workshop(node,materials(kit)),put=w.put;
  return {
    put:(g,c,...p)=>put(g,'clay',c,...(p.length?p:unit)),
    egg:(c,...p)=>put(bead,'clay',c,...p),
    bead:(c,...p)=>w.dot('clay',c,...p),
    gloss:(...p)=>w.ball('spark',0xfffdf1,...p),
    block:(c,...p)=>put(box,'clay',c,...p),
    curl:(c,path,r,n=15,m=9)=>put(strand(path,r,n,m),'clay',c,...unit),
    done:w.finish
  };
}
export function flake(b,x,y,z,r,tilt=0){
  const point=(a,k)=>[x+r*Math.sin(a)*k,y+r*Math.cos(a)*k,z];
  for(let i=0;i<6;i++){
    const a=tilt+i*Math.PI/3;
    const stem=point(a,.95),joint=point(a,.59);
    b.curl(cream,[[x,y,z],joint,stem],.076*r,3,6);
    for(const s of [-1,1]){
      const side=point(a+s*.287,.809);
      b.curl(cream,[joint,side],.062*r,2,6);
    }
  }
}
