import * as T from 'three';
import {seeded,tau} from '../corner/craft.js';

const {sin,cos}=Math;
export const holly=0x226145,berry=0xc92031,honey=0xffbb55;

// The branch runs along +X. Each needle has two lit faces and rises off
// the stem. Sharing the geometry keeps a metre of garland inexpensive.
export function sprig(count=28){
  const p=[],c=[],f=[],rng=seeded(1027);
  const v=(x,y,z,k)=>{p.push(x,y,z);c.push(k*.86,k,k*.91);};
  for(let i=0;i<count;i++){
    const s=(i%2?1:-1),a=i*.827;
    const x=i/count-.49,y=sin(a)*.04,z=cos(a)*.023;
    const ell=.16+rng()*.24,depth=.26+rng()*.28;
    const m=p.length/3;
    const dy=s*(.27+.171*rng())*(1-.6*x),dz=rng()*.38-.12;
    const w=(.037+.026*rng())*Math.sqrt(28/count);
    v(x,y-w,z,.39);v(x,y+w,z,.53);
    v(x+.074,y+.32*dy,z+.12*depth,1.04);
    v(x+ell,y+dy,z+dz,.9+.62*rng());
    f.push(m,m+2,m+3,m+3,m+2,m+1,m,m+3,m+1);
  }
  const g=new T.BufferGeometry();g.setIndex(f);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g;
}
export const needles=sprig();

// Velvet ribbon with the gold edge woven into the same strip. A changing
// section and a turned-back loop give the bow an actual hollow silhouette.
export function ribbon(distant=false){
  const p=[],c=[],faces=[],uv=[];
  for(const side of [-1,1])for(const loop of [true,false]){
    const start=p.length/3,steps=distant?(loop?9:6):loop?28:17;
    const sections=distant?[-1,-.87,-.76,0,.76,.87,1]:[-1,-.897,-.834,-.61,-.25,0,.25,.61,.834,.897,1];
    for(let j=0;j<=steps;j++){
      const u=j/steps,turn=u*Math.PI;
      for(let n=0;n<sections.length;n++){
        const v=sections[n];let x,y,z;
        if(loop){
          const w=.122+.297*sin(turn);
          x=sin(turn)**.73*(.959+.034*v);
          y=.248*x+v*w+.074*sin(tau*u);
          z=.226*sin(tau*u)+.044*(1-v*v)-.051*cos(turn*2);
        }else{
          const a=u-.132*u**9*(1-Math.abs(v));
          x=.086+.572*a-.143*sin(4.1*a)+(.148+.066*a)*v;
          y=-a*1.219-.19*v*a;
          z=-.059+.105*sin(6.9*u)+.076*sin(4.*v+6.*a);
        }
        const edge=Math.abs(v)>.81&&Math.abs(v)<.92;
        p.push(x*side,y,z);
        const brightness=(.78+.22*cos(v*4.+turn))*(loop?.9+.151*sin(tau*u):.79);
        c.push(brightness,(edge?.52:.018)*brightness,(edge?.087:.041)*brightness);uv.push(u,v);
        if(!n||!j)continue;
        const k=start+j*sections.length+n,l=k-sections.length;
        faces.push(l-1,k-1,l,l,k-1,k);
      }
    }
  }
  const g=new T.BufferGeometry();g.setIndex(faces);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
export const loop=ribbon();
export function installTrim(kit){
  kit.mats.ribbon=new T.MeshStandardMaterial({vertexColors:true,roughness:.44,side:T.DoubleSide});
  kit.mats.balsam=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
}
export function bow(b,x,y,z,r,yaw=0,tilt=0){
  b.put(loop,'ribbon',0xfff3ef,x,y,z,r,r,r,0,yaw,tilt);
  b.dot('enamel',berry,x+.177*r*sin(yaw),y,z+.177*r*cos(yaw),.208*r,.205*r,.157*r,0,yaw);
  b.dot('copper',honey,x+.32*r*sin(yaw),y,z+.32*r*cos(yaw),.068*r,.068*r,.046*r,0,yaw);
}
export function ring(b,x,y,z,r,yaw=0){
  const cs=cos(yaw),sn=sin(yaw);
  const u=(t,w)=>x+cs*t+sn*w,v=(t,w)=>z-sn*t+cs*w;
  b.put('ring','plain',0x164932,x,y,z,r,r,r,0,yaw);
  for(let i=0;i<28;i++){
    const a=i*tau/28,dx=r*cos(a),dy=r*sin(a);
    b.put(needles,'balsam',[holly,0x317452,0x16563c][i%3],u(dx,.05*r),y+dy,v(dx,.05*r),
      .42*r,.49*r,.38*r,0,yaw,a+.965);
    if(i%3===0){
      const w=r*(i%2?.114:.086);
      b.dot(i%2?'enamel':'copper',i%2?berry:honey,u(dx,.226*r),y+dy,v(dx,.226*r),w,w,w);
    }
    if(i%5===1&&sin(a)>0)b.dot('snow',0xffffff,u(dx,.06*r),y+dy+r*.154,v(dx,.06*r),r*.23,r*.12,r*.165,0,yaw);
  }
  bow(b,x+r*.206*sn,y-.754*r,z+r*.206*cs,r*.658,yaw,.078);
}

function foldedStar(){
  const p=[],c=[];
  for(let i=0;i<10;i++){
    const point=j=>{const a=j*tau/10,r=j%2?.434:1;return [r*sin(a),r*cos(a),0];};
    for(const s of [1,-1]){
      p.push(...point(i),...point(i+1),0,0,.282*s);
      for(const k of [.935,.95,1.27]){const b=k*(i%2?.71:1.14);c.push(b,b,b);}
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g;
}
export const star=foldedStar();
export function sprinkles(b,x,y,z,k,a=0){
  for(const s of [-1,1]){
    const c=cos(a),d=sin(a);
    for(let j=0;j<3;j++){
      const u=(.077+j*.077)*k*s;
      b.put(needles,'balsam',j%2?holly:0x286448,x+u*c,y+.078*k,z-u*d,.267*k,.201*k,.168*k,0,a,s*(.94-.424*j));
    }
    for(let i=0;i<3;i++){
      const u=(.069+.047*(i%2))*k*s;
      b.dot('enamel',i===1?0xff693c:berry,x+u*c+d*.051*k,y+k*(i*.049-.02),z-u*d+c*.051*k,.042*k,.042*k,.042*k);
    }
  }
}
