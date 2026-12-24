import * as T from 'three';

// Bake small, stable contact shadows in garment space. The incident light
// volume in the scene handles large shapes, and the screen pass handles
// contact between moving objects. Neither resolves a 4 mm seam reliably.
// Only direct children with their part transforms already in the vertices
// share this field. No texture, CPU grid or extra draw remains after fitting.
const {max,min,ceil,sqrt,floor}=Math;
function deposit(g,a,n,step,ox,oy,oz){
  const ix=g.index?.array,p=g.attributes.position.array;
  const last=ix?ix.length:p.length/3,n2=n*n;
  for(let i=0;i<last;i+=3){
    const h=(ix?ix[i]:i)*3,j=(ix?ix[i+1]:i+1)*3,k=(ix?ix[i+2]:i+2)*3;
    const x=p[h]*step+ox,y=p[h+1]*step+oy,z=p[h+2]*step+oz;
    const u=(p[j]-p[h])*step,v=(p[j+1]-p[h+1])*step,w=(p[j+2]-p[h+2])*step;
    const r=(p[k]-p[h])*step,s=(p[k+1]-p[h+1])*step,t=(p[k+2]-p[h+2])*step;
    const nx=v*t-w*s,ny=w*r-u*t,nz=u*s-v*r;
    const area=.5*sqrt(nx*nx+ny*ny+nz*nz);
    if(area<.00001)continue;
    const m=min(32,ceil(max(.58*sqrt(area),.24*sqrt(max(u*u+v*v+w*w,r*r+s*s+t*t)))));
    const q=area/(m*m);
    // Equal-area barycentric subdivision; the two sub-triangles of each
    // rhombus have distinct centroids. Thin decorative cord stays thin.
    for(let row=0;row<m;row++)for(let col=0;col<m-row;col++){
      const f=(row+1/3)/m,b=(col+1/3)/m,d=1/(3*m);
      const X=x+u*f+r*b,Y=y+v*f+s*b,Z=z+w*f+t*b;
      a[floor(X+.5)+n*floor(Y+.5)+n2*floor(Z+.5)]+=q;
      if(col+row<m-1)
        a[floor(X+(u+r)*d+.5)+n*floor(Y+(v+s)*d+.5)+n2*floor(Z+(w+t)*d+.5)]+=q;
    }
  }
}
function blur(a,b,step){
  // Empty margin is wider than the combined radii of both kernels.
  const r=step*2;
  for(let i=r;i<a.length-r;i++)
    b[i]=(a[i-r]+a[i+r]+4*(a[i-step]+a[i+step])+6*a[i])*.0625;
}
function at(a,n,x,y,z){
  const i=floor(x),j=floor(y),k=floor(z);
  const dx=x-i,dy=y-j,dz=z-k,h=i+n*(j+n*k),r=h+n*n;
  return (1-dz)*((1-dy)*((1-dx)*a[h]+dx*a[h+1])+dy*((1-dx)*a[h+n]+dx*a[h+n+1]))
       +dz*((1-dy)*((1-dx)*a[r]+dx*a[r+1])+dy*((1-dx)*a[r+n]+dx*a[r+n+1]));
}
export function cavity(node,n,strength=1){
  const meshes=node.children.filter(m=>m.isMesh&&!m.isSkinnedMesh&&m.geometry.attributes.color);
  if(!meshes.length)return;
  const box=new T.Box3();
  for(const m of meshes){
    const g=m.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    box.union(g.boundingBox);
  }
  const size=box.getSize(new T.Vector3()),mid=box.getCenter(new T.Vector3());
  const step=(n-20)/max(size.x,size.y,size.z);
  const ox=n/2-mid.x*step,oy=n/2-mid.y*step,oz=n/2-mid.z*step;
  const field=new Float32Array(n**3),near=new Float32Array(field.length),far=new Float32Array(field.length);
  for(const m of meshes){
    if(m.name==='down')continue;
    deposit(m.geometry,field,n,step,ox,oy,oz);
  }
  for(let i=0;i<field.length;i++)field[i]=min(1.42,field[i]);
  blur(field,near,1);blur(near,field,n);blur(field,near,n*n);
  blur(near,far,2);blur(far,field,2*n);blur(field,far,2*n*n);
  for(const mesh of meshes){
    const {position:p,normal:r,color:c}=mesh.geometry.attributes;
    const gain=strength*(mesh.name==='copper'?.49:mesh.name==='peach'?.69:1);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)*step+ox,y=p.getY(i)*step+oy,z=p.getZ(i)*step+oz;
      const a=r.getX(i),b=r.getY(i),d=r.getZ(i);
      const fine=at(near,n,x+2.7*a,y+2.7*b,z+2.7*d);
      const broad=at(far,n,x+5.47*a,y+5.47*b,z+5.47*d);
      const oc=min(.57,gain*(.906*max(0,fine-.034)+1.23*max(0,broad-.018)));
      c.setXYZ(i,c.getX(i)*(1-oc*.954),c.getY(i)*(1-oc),c.getZ(i)*(1-oc*1.027));
    }
  }
}
