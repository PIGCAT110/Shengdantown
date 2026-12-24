import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Rig} from '../corner/rig.js';

// Townsfolk and pets share this tailor. Author in the local space of
// a joint, then bind the rigid costume parts by material. Indices survive
// the merge, so a hundred little stitches cost no extra draw calls.
const shapes={
  ball:new T.SphereGeometry(1,20,14),
  dot:new T.SphereGeometry(1,11,7),
  box:new RoundedBoxGeometry(1,1,1,2,.136),
  edge:new T.BoxGeometry(),pole:new T.CylinderGeometry(1,1,1,16),
  loop:new T.TorusGeometry(1,.1,8,28)
};
const up=new T.Vector3(0,1,0),tmp=new T.Object3D();

export class Toy extends Rig {
  constructor(kit,name){
    super(new T.Group());
    kit.coloured??={};this.kit=kit;this.root.name=name;
    this.groups=new Map();
    this.base=this.joint('Hips',null);
  }
  add(bone,shape,mat,tint,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    tmp.position.set(x,y,z);
    if(rx?.isQuaternion)tmp.quaternion.copy(rx);else tmp.rotation.set(rx,ry,rz,'YXZ');
    tmp.scale.set(w,h,d);tmp.updateMatrix();
    const g=typeof shape==='string'?shapes[shape]:shape;
    let set=this.groups.get(mat);
    if(!set)this.groups.set(mat,set={parts:[],vertices:0,indices:0});
    set.parts.push({bone,g,color:new T.Color(tint),matrix:tmp.matrix.clone()});
    set.vertices+=g.attributes.position.count;
    set.indices+=g.index?g.index.count:g.attributes.position.count;
  }
  ball(bone,mat,...args){this.add(bone,'ball',mat,...args);}
  dot(bone,mat,...args){this.add(bone,'dot',mat,...args);}
  box(bone,mat,...args){this.add(bone,'box',mat,...args);}
  pole(bone,mat,tint,x,y,z,r,h){this.add(bone,'pole',mat,tint,x,y,z,r,h,r);}
  ring(bone,mat,tint,x,y,z,w,d,r,rx=Math.PI/2,ry=0,rz=0){
    this.add(bone,'loop',mat,tint,x,y,z,w,d,r,rx,ry,rz);
  }
  line(bone,mat,tint,a,b,r){
    const c=new T.Vector3(...a),delta=new T.Vector3(...b).sub(c),h=delta.length();
    c.addScaledVector(delta,.5);
    this.add(bone,'pole',mat,tint,c.x,c.y,c.z,r,h,r,new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
  }
  tube(bone,mat,tint,path,r,n=12){
    const arc=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    this.add(bone,new T.TubeGeometry(arc,n,r,8,false),mat,tint);
  }
  finish(trim){
    this.root.updateMatrixWorld(true);
    const matrix=new T.Matrix4(),normal=new T.Matrix3(),point=new T.Vector3();
    const weights=this.bones.map(b=>[b,1]);
    for(const [name,{parts,vertices,indices}] of this.groups){
      const pos=new Float32Array(vertices*3),norm=new Float32Array(vertices*3),color=new Float32Array(vertices*3);
      const uv=new Float32Array(vertices*2),joint=new Uint8Array(vertices);
      const index=vertices>65535?new Uint32Array(indices):new Uint16Array(indices);
      let at=0,offset=0;
      for(const item of parts){
        const {bone,g}=item,src=g.attributes;
        matrix.multiplyMatrices(bone.matrixWorld,item.matrix);
        normal.getNormalMatrix(matrix);
        const count=src.position.count;
        for(let j=0;j<count;j++){
          const i=offset+j;
          point.fromBufferAttribute(src.position,j).applyMatrix4(matrix).toArray(pos,i*3);
          point.fromBufferAttribute(src.normal,j).applyNormalMatrix(normal).toArray(norm,i*3);
          // Little contact-darkening on undersides of the soft volumes.
          const k=.916+.084*point.y;
          color[3*i]=item.color.r*k;color[3*i+1]=item.color.g*k;color[3*i+2]=item.color.b*k;
          if(src.uv){uv[2*i]=src.uv.getX(j);uv[2*i+1]=src.uv.getY(j);}
          joint[i]=bone.slot;
        }
        if(g.index)for(let j=0;j<g.index.count;j++)index[at++]=offset+g.index.array[j];
        else for(let j=0;j<count;j++)index[at++]=offset+j;
        offset+=count;
      }
      const geometry=new T.BufferGeometry();
      for(const [id,data,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',color,3]])
        geometry.setAttribute(id,new T.BufferAttribute(data,size));
      geometry.setIndex(new T.BufferAttribute(index,1));
      const {mats,coloured}=this.kit;
      if(!coloured[name]){
        const m=coloured[name]=mats[name].clone();
        m.vertexColors=true;m.onBeforeCompile=mats[name].onBeforeCompile;
      }
      this.skin(this.root,geometry,coloured[name],name,(x,y,z,i)=>weights[joint[i]]);
    }
    this.groups.clear();trim?.();this.bind();
  }
}

export const brass=0xffc96c,ivory=0xffefd6,berry=0xca2632,umber=0x512b24,ink=0x2b1a25;
export function blink(time){
  const t=time%3.47;
  return 1-.931*Math.exp(-((t-.12)**2)/.00261);
}
export const step=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
export function footAt(phase,stride,lift){
  const u=phase-Math.floor(phase);
  if(u<.5)return {reach:(.25-u)*stride,lift:0};
  const a=2*u-1;
  return {reach:(.5*a*a*(3-2*a)-.25)*stride,lift:lift*Math.sin(Math.PI*a)**2};
}
