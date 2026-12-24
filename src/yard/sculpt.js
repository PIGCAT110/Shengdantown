import * as T from 'three';
import {pi,tau} from '../corner/craft.js';
const {sin,cos}=Math;

// Closed rings use a duplicated UV seam, but share the normal at the seam.
export function surface(cols,rows,sample,wrap=true){
  const pos=[],uv=[],idx=[],stride=cols+1;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/rows,p=sample(u,v,j);
    pos.push(p[0],p[1],p[2]);uv.push(p[3]??u,p[4]??v);
    if(i&&j){
      const k=i+stride*j;
      idx.push(k-stride-1,k-stride,k,k-stride-1,k,k-1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  if(wrap){
    const n=g.attributes.normal,a=new T.Vector3(),b=a.clone();
    for(let i=0;i<=rows;i++){
      const k=i*stride;
      a.fromBufferAttribute(n,k).add(b.fromBufferAttribute(n,k+cols)).normalize();
      n.setXYZ(k,a.x,a.y,a.z);n.setXYZ(k+cols,a.x,a.y,a.z);
    }
  }
  return g;
}
export function curve(points){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  path.arcLengthDivisions=24;
  return t=>path.getPoint(t);
}
export function sweep(layer,mat,color,path,radius,rows=8,cols=8,warp=0,scale=1){
  const rings=[];let front,dist=0;
  for(let j=0;j<=rows;j++){
    const t=j/rows,center=path(t);
    const tangent=path(Math.min(1,t+.003)).sub(path(Math.max(0,t-.003))).normalize();
    front??=Math.abs(tangent.z)<.84?new T.Vector3(0,0,1):new T.Vector3(1,0,0);
    const side=new T.Vector3().crossVectors(tangent,front).normalize();
    front=new T.Vector3().crossVectors(side,tangent).normalize();
    if(j)dist+=center.distanceTo(rings[j-1].center);
    rings.push({center,side,front,dist,r:typeof radius==='function'?radius(t):radius});
  }
  const skin=surface(cols,rows,(u,t,j)=>{
    const {center,side,front,dist,r}=rings[j],a=u*tau;
    const rr=r*(1+warp*(.5*sin(a*3+t*7)+.3*sin(a*5-t*3)+.2*cos(a*8+t*9)));
    const p=center.clone().addScaledVector(side,rr*sin(a)).addScaledVector(front,rr*cos(a));
    return [p.x,p.y,p.z,u,dist*scale];
  });
  layer.put(skin,mat,color,0,0,0,1,1,1);
}
export function cord(b,mat,c,p,r,rows=9,cols=7){
  sweep(b,mat,c,curve(p),r,rows,cols);
}
// Snow settles along the upper face. The lower edge sags between supported clumps.
export function snowLine(b,path,width,height,seed,rows=16,cols=10,tint=0xfffcfb){
  const rings=[];
  for(let j=0;j<=rows;j++){
    const t=j/rows,p=path(t),d=path(Math.min(1,t+.01)).sub(path(Math.max(0,t-.01)));
    const a=Math.atan2(d.z,d.x),edge=.018+.982*sin(t*pi)**.38;
    const f=edge*(1+.113*sin(seed+17*t)+.105*cos(seed*.7+31*t));
    rings.push({p,a,f});
  }
  const g=surface(cols,rows,(u,t,j)=>{
    const {p,a,f}=rings[j],q=tau*u,span=f*width*sin(q)*(1+.15*sin(t*25+2*q+seed));
    const h=cos(q),droop=Math.max(0,sin(29*t+seed+sin(q)*1.7))**3;
    const y=f*height*(h*(h>0?1.25:.82)+.09*sin(t*22+q*3+seed)-.48*droop*(1-h)*.5);
    return [p.x-sin(a)*span,p.y+y,p.z+cos(a)*span];
  });
  b.put(g,'snow',tint,0,0,0,1,1,1);
}
export function drift(b,x,y,z,w,h,d,phase=0,segments=18){
  const geo=surface(segments,7,(u,t)=>{
    const a=u*tau,r=sin(pi*t)**.76*(1+.089*sin(3*a+phase)+.074*cos(5*a-.67*phase)+.048*sin(9*a+t*3));
    return [r*sin(a),-cos(t*pi)+r*.107*cos(4*a+phase),r*cos(a)];
  });
  b.put(geo,'snow',0xfffbfa,x,y,z,w,h,d);
}
