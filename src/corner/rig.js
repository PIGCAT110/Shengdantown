import * as T from 'three';

const down=new T.Vector3(0,-1,0),identity=new T.Matrix4();
const {clamp,smoothstep}=T.MathUtils;
export const blend=(a,b,f)=>[a,1-f,b,f];

// All bind coordinates are in the character's own metre space. The bone tree
// and the skinned surfaces share one unscaled root. A rigid prop can be
// attached to any joint without re-solving it in world coordinates.
export class Rig {
  constructor(root){
    this.root=root;this.bones=[];this.meshes=[];
    this.inv=new T.Matrix4();this.rotation=new T.Matrix4();
  }
  joint(name,parent,x=0,y=0,z=0){
    if(this.skeleton)throw Error('Bone added after bind');
    const b=new T.Bone();
    b.name=name;b.position.set(x,y,z);b.slot=this.bones.length;
    this.bones.push(b);(parent||this.root).add(b);
    return b;
  }
  bind(){
    this.root.updateWorldMatrix(true,true);
    this.skeleton=new T.Skeleton(this.bones);
    this.skeleton.calculateInverses();
    // Make inverse bind matrices independent of the spawn point.
    for(const m of this.skeleton.boneInverses)m.multiply(this.root.matrixWorld);
    for(const mesh of this.meshes)mesh.bind(this.skeleton,identity);
  }
  skin(node,geo,material,name,weights){
    const p=geo.attributes.position;
    const ids=this.bones.length<=256?new Uint8Array(p.count*4):new Uint16Array(p.count*4);
    const w=new Float32Array(p.count*4);
    for(let i=0;i<p.count;i++){
      const list=weights(p.getX(i),p.getY(i),p.getZ(i),i);
      let sum=0;
      for(let j=0;j<list.length;j+=2){
        const k=i*4+(j>>1);
        ids[k]=list[j].slot;w[k]=list[j+1];sum+=list[j+1];
      }
      if(Math.abs(sum-1)>.0001||list.length>8)throw Error('Invalid weights in '+name);
    }
    geo.setAttribute('skinIndex',new T.BufferAttribute(ids,4));
    geo.setAttribute('skinWeight',new T.BufferAttribute(w,4));
    const m=new T.SkinnedMesh(geo,material);
    m.name=name;m.castShadow=m.receiveShadow=true;
    // Small characters use an envelope, avoiding a CPU reskin for bounds
    // every frame. The envelope includes the largest dynamic gesture.
    m.boundingSphere=new T.Sphere(new T.Vector3(0,.7,0),1.8);
    node.add(m);this.meshes.push(m);return m;
  }
  dress(node,source,choose,weights){
    node.updateWorldMatrix(true,true);
    this.inv.copy(this.root.matrixWorld).invert();
    for(const m of [...source.children]){
      if(!m.isMesh||!choose(m))continue;
      m.updateWorldMatrix(true,false);
      const geo=m.geometry.applyMatrix4(new T.Matrix4().multiplyMatrices(this.inv,m.matrixWorld));
      const cloth=this.skin(node,geo,m.material,m.name,weights);
      cloth.renderOrder=m.renderOrder;m.removeFromParent();
    }
  }
  start(){
    this.root.updateWorldMatrix(true,false);
    this.inv.copy(this.root.matrixWorld).invert();
  }
  space(bone,out){
    bone.updateWorldMatrix(true,false);
    return out.setFromMatrixPosition(bone.matrixWorld).applyMatrix4(this.inv);
  }
  orientation(bone,out){
    bone.updateWorldMatrix(true,false);
    return out.setFromRotationMatrix(this.rotation.multiplyMatrices(this.inv,bone.matrixWorld));
  }
  summary(){
    return {bones:this.bones.length,skins:this.meshes.length,
      weights:this.meshes.reduce((n,m)=>n+m.geometry.attributes.skinWeight.count,0)};
  }
}

// Two rigid segments, a bend pole in character space and an optional absolute
// orientation for the end effector. No joint translation during solving.
export class Chain {
  constructor(rig,name,parent,x,y,z,a,b,names=['Upper','Lower','End']){
    this.rig=rig;this.a=a;this.b=b;
    this.base=rig.joint(name+names[0],parent,x,y,z);
    this.hinge=rig.joint(name+names[1],this.base,0,-a,0);
    this.tip=rig.joint(name+names[2],this.hinge,0,-b,0);
    this.start=new T.Vector3();this.middle=new T.Vector3();this.end=new T.Vector3();
    this.axis=new T.Vector3();this.bend=new T.Vector3();this.temp=new T.Vector3();
    this.parentQ=new T.Quaternion();this.q0=new T.Quaternion();this.q1=new T.Quaternion();
  }
  // An extra deform joint takes the halfway rotation at the hinge. This
  // keeps the fabric round as two rigid links close, without displacing
  // the wrist, ankle or their contact targets.
  clothing(){
    this.fold??=this.rig.joint(this.hinge.name+'.Fold',this.base,0,-this.a,0);
    return this;
  }
  solve(target,pole,orientation,maxBendTurn=Math.PI){
    const {start,middle,end,axis,bend,temp,a,b,q0,q1,rig}=this;
    rig.space(this.base,start);
    rig.orientation(this.base.parent,this.parentQ);
    axis.subVectors(target,start);
    const len=axis.length(),d=clamp(len,Math.abs(a-b)+1e-5,a+b-.000075);
    if(len<1e-6)axis.copy(down);else axis.multiplyScalar(1/len);
    end.copy(start).addScaledVector(axis,d);
    // Near a straight elbow the pole can cross the aim axis. Transport
    // the old bend direction onto the new plane before steering it. Only
    // the plane rotates, so the wrist still hits its exact target.
    const steer=maxBendTurn<Math.PI;
    if(steer)temp.copy(bend).addScaledVector(axis,-axis.dot(bend));
    bend.copy(pole).addScaledVector(axis,-axis.dot(pole));
    if(steer&&temp.lengthSq()>1e-6){
      temp.normalize();
      if(bend.lengthSq()<1e-6)bend.copy(temp);
      else{
        const angle=temp.angleTo(bend);
        if(angle>maxBendTurn){
          const sign=axis.dot(this.middle.crossVectors(temp,bend))<0?-1:1;
          bend.copy(temp).applyAxisAngle(axis,sign*maxBendTurn);
        }
      }
    }
    if(bend.lengthSq()<1e-8){
      bend.set(0,0,1);if(Math.abs(axis.z)>.99)bend.set(1,0,0);
      bend.addScaledVector(axis,-axis.dot(bend));
    }
    const forward=(a*a-b*b+d*d)/(2*d),height=Math.sqrt(Math.max(0,a*a-forward*forward));
    this.flex=Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1));
    middle.copy(start).addScaledVector(axis,forward).addScaledVector(bend.normalize(),height);
    q0.setFromUnitVectors(down,temp.subVectors(middle,start).normalize());
    if(this.fold){
      // Rotate the lower link about the hinge rather than binding it to
      // world down independently. Raising a forearm past vertical must
      // not spin the sleeve or its half-angle joint.
      const normal=temp.crossVectors(axis,bend).normalize();
      q1.setFromAxisAngle(normal,-this.flex).multiply(q0);
    }else q1.setFromUnitVectors(down,temp.subVectors(end,middle).normalize());
    this.base.quaternion.copy(this.parentQ).invert().multiply(q0);
    this.hinge.quaternion.copy(q0).invert().multiply(q1);
    if(this.fold)this.fold.quaternion.identity().slerp(this.hinge.quaternion,.5);
    if(orientation)this.tip.quaternion.copy(q1).invert().multiply(orientation);
    else this.tip.quaternion.identity();
    this.error=Math.max(0,len-d);
    return this;
  }
}

// A smooth loft using elliptical sections [height,width,depth,cx,cz].
// Neighbouring sections are Hermite-interpolated with a monotone tangent
// near the end caps. The duplicated UV seam shares a geometric normal.
export function loft(rows,sides=44,sub=3,detail){
  const pts=rows.map(([y,w,d=w,x=0,z=0])=>[y,w,d,x,z]),cols=[],faces=[],coords=[],uv=[];
  function half(i,j){
    const q=pts[i][j],l=q-(pts[i-1]?.[j]??q),r=(pts[i+1]?.[j]??q)-q;
    return l*r<=0?0:2*l*r/(l+r);
  }
  for(let i=0;i<pts.length-1;i++)for(let s=0;s<sub;s++){
    const t=s/sub,f=t*t*(3-2*t);
    cols.push(pts[i].map((v,j)=>v*(1-f)+pts[i+1][j]*f+t*(1-t)*((1-t)*half(i,j)-t*half(i+1,j))));
  }
  cols.push(pts.at(-1));
  const M=cols.length,N=sides+1,pt=new T.Vector3();
  for(let j=0;j<M;j++){
    const [y,w,d,x,z]=cols[j];
    for(let i=0;i<N;i++){
      const a=i/sides*2*Math.PI;
      pt.set(x+Math.max(.00001,w)*Math.sin(a),y,z+Math.max(.00001,d)*Math.cos(a));
      if(detail)detail(pt,a,j/(M-1));
      coords.push(pt.x,pt.y,pt.z);uv.push(i/sides,(y-cols[0][0])/(cols[M-1][0]-cols[0][0]));
      if(i<sides&&j<M-1){
        const k=j*N+i;
        faces.push(k,k+1,k+N,k+N,k+1,k+N+1);
      }
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals();
  const n=g.attributes.normal,aux=new T.Vector3();
  for(let j=0;j<M;j++){
    const k=j*N;
    pt.fromBufferAttribute(n,k).add(aux.fromBufferAttribute(n,k+sides)).normalize();
    for(const i of [k,k+sides])n.setXYZ(i,pt.x,pt.y,pt.z);
  }
  return g;
}
export function shade(g,color,shadeAt){
  const col=new T.Color(color),p=g.attributes.position,n=g.attributes.normal;
  const data=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
    const k=shadeAt?shadeAt(p.getX(i),p.getY(i),p.getZ(i),n.getY(i),i):1;
    data[3*i]=col.r*k;data[3*i+1]=col.g*k;data[3*i+2]=col.b*k;
  }
  g.setAttribute('color',new T.BufferAttribute(data,3));return g;
}
export function bendWeights(chain,originY,band=.066){
  return (x,y)=>{
    const t=1-smoothstep(y,originY-chain.a-band,originY-chain.a+band);
    if(!chain.fold||t===0||t===1)return blend(chain.base,chain.hinge,t);
    const volume=.894*4*t*(1-t);
    return [chain.base,(1-t)*(1-volume),chain.fold,volume,chain.hinge,t*(1-volume)];
  };
}
