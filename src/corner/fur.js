import * as T from 'three';
import {seeded,v} from './craft.js';

export function colourFur(geometry,tint){
  const {position:p,normal:n}=geometry.attributes;
  const a=new Float32Array(3*p.count),c=new T.Color();
  for(let j=0;j<p.count;j++){
    tint(c,p.getX(j),p.getY(j),p.getZ(j),n.getY(j),j);
    c.toArray(a,3*j);
  }
  geometry.setAttribute('color',new T.BufferAttribute(a,3));
  return geometry;
}

// Area sampling keeps the tips evenly distributed on the pelt. One bent,
// tapered ribbon per fibre, oriented with the surrounding surface rather
// than toward the eye. The vertex weights are sampled in the same bind space
// as the underlying skin, including on the curved tail.
export function groom(source,count,seed,length,width,comb){
  const {position:p,normal:n,color:c}=source.attributes;
  const ix=source.index?.array,M=(ix?.length||p.count)/3;
  const random=seeded(seed),cdf=new Float32Array(M);
  const v0=v(),v1=v(),v2=v(),a=v(),b=v(),normal=v(),base=v(),tint=v(),dir=v(),side=v(),tmp=v();
  function vertex(j){return ix?ix[j]:j;}
  let area=0;
  for(let j=0;j<M;j++){
    v0.fromBufferAttribute(p,vertex(j*3));v1.fromBufferAttribute(p,vertex(j*3+1));v2.fromBufferAttribute(p,vertex(j*3+2));
    area+=a.subVectors(v1,v0).cross(b.subVectors(v2,v0)).length();
    cdf[j]=area;
  }
  const points=[],normals=[],colors=[],indexes=[];
  function store(pt,shade){
    points.push(pt.x,pt.y,pt.z);normals.push(normal.x,normal.y,normal.z);
    colors.push(tint.x*shade,tint.y*shade,tint.z*shade);
  }
  for(let i=0;i<count;i++){
    const j=area*random();let lo=0,hi=M-1;
    while(lo<hi){const mid=(lo+hi)>>1;if(j<cdf[mid])hi=mid;else lo=mid+1;}
    const A=vertex(lo*3),B=vertex(lo*3+1),C=vertex(lo*3+2);
    const l=Math.sqrt(random()),u=1-l,m=l*random(),r=l-m;
    const project=(out,data)=>out.fromBufferAttribute(data,A).multiplyScalar(u)
      .addScaledVector(v1.fromBufferAttribute(data,B),m).addScaledVector(v2.fromBufferAttribute(data,C),r);
    project(base,p);project(normal,n).normalize();project(tint,c);
    dir.set(0,-1,0);
    const scale=comb(dir,base,normal,A);
    if(scale===0)continue;
    dir.addScaledVector(normal,-normal.dot(dir)).normalize();
    dir.addScaledVector(normal,.48+.78*random());
    dir.x+=.49*(random()-.5);dir.z+=.47*(random()-.5);dir.y+=.36*(random()-.5);dir.normalize();
    side.crossVectors(normal,dir).normalize();
    const h=length*scale*(.46+.83*random()),w=width*(.44+.71*random());
    side.multiplyScalar(w);
    base.addScaledVector(normal,-.00068);
    const q=points.length/3,brightness=.84+.28*random();
    store(tmp.copy(base).sub(side),brightness*.91);store(tmp.copy(base).add(side),brightness*.93);
    base.addScaledVector(dir,h*.52).addScaledVector(normal,h*.071);
    store(tmp.copy(base).addScaledVector(side,-.61),brightness);store(tmp.copy(base).addScaledVector(side,.61),brightness*1.04);
    store(base.addScaledVector(dir,h*.48).addScaledVector(normal,-h*.059),brightness*1.15);
    indexes.push(q,q+1,q+2,q+2,q+1,q+3,q+2,q+3,q+4);
  }
  const g=new T.BufferGeometry();
  for(const [id,data] of [['position',points],['normal',normals],['color',colors]])g.setAttribute(id,new T.Float32BufferAttribute(data,3));
  return g.setIndex(indexes);
}
export function furMaterial(){
  const material=new T.MeshStandardMaterial({roughness:.97,vertexColors:true,side:T.DoubleSide});
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
      T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))
      .replace('#include <opaque_fragment>',`
        float nap=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
        outgoingLight+=nap*(diffuseColor.rgb*.48+vec3(.059,.041,.025));
        #include <opaque_fragment>`);
  };
  return material;
}
