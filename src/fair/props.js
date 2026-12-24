import * as T from 'three';
import {group,workshop,pi,tau,turned} from '../corner/craft.js';

export const red=0xb42432,green=0x145447,gold=0xffbb53,cream=0xffedcf,wood=0x773728,ink=0x412536;
export const sides=[-1,1];
export function part(parent,kit,draw,detail=false){
  const node=group(parent),b=workshop(node,kit,false,detail);
  draw(b,node);b.finish();return node;
}
function biscuit(points){
  const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  return new T.ExtrudeGeometry(path,{depth:.16,bevelThickness:.12,bevelSize:.07,bevelSegments:3});
}
const star=biscuit(Array.from({length:10},(_,i)=>{
  const a=i*pi/5,r=i%2?.48:.95;
  return [Math.sin(a)*r,Math.cos(a)*r];
}));
const heart=biscuit(Array.from({length:40},(_,i)=>{
  const a=i*tau/40;
  return [Math.sin(a)**3,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2)/16];
}));
export const bell=turned([[.01,-.58],[.73,-.58],[.82,-.53],[.83,-.44],[.69,-.33],[.58,-.1],[.51,.38],[.4,.55],[.22,.66],[0,.68]],32);
export function motif(b,k,c,x,y,z,s,mat='enamel',angle=0){
  if(!k)b.ball(mat,c,x,y,z,s*.88,s*.88,.24*s,angle);
  else b.put(k===1?star:heart,mat,c,x,y,z,s,s,s,angle);
}
export function pineTrim(b,width,y,z){
  let prev;
  for(let n=-16;n<=16;n++){
    const a=n/16,x=width*a/2,h=y+.26*a*a;
    if(prev)b.stick('leather',green,prev,[x,h,z],.019);
    prev=[x,h,z];
    b.dot('felt',n%2?green:0x347452,x,h,z,.105,.046,.063,0,0,.43*Math.cos(n*pi));
    if(n%2===0){
      b.dot('copper',gold,x,h-.043,z+.02,.027,.05,.031);
      b.dot('glow',[0xff9641,0xf52e16,0xffdd91,0x4bebae][(n+16)%8/2],x,h-.101,z+.017,.045,.067,.044);
    }
  }
}
export function counter(root,kit){
  part(root,kit,b=>{
    for(const s of sides){
      for(const z of [-.31,.31]){
        b.box('post',wood,s*1.18,.37,z,.14,.76,.143);
        b.box('copper',gold,s*1.18,.111,z,.174,.055,.165);
      }
      b.box('wood',0xaf5b2d,0,.771,s*.441,2.83,.124,.046);
      b.box('copper',gold,0,.82,s*.472,2.88,.023,.027);
    }
    b.box('wood',wood,0,.691,0,2.79,.22,.87);
    for(let i=-4;i<=4;i++)b.box('wood',i%2?0xb87842:0xc88951,i*.32,.835,0,.319,.097,.94);
    b.box('knit',green,0,.886,.002,2.61,.011,.818);
    b.box('knit',red,0,.562,.453,2.65,.39,.042);
    for(const s of sides)b.box('knit',cream,0,.562+s*.137,.477,2.62,.022,.013);
    for(let n=-10;n<=10;n++){
      b.box('felt',cream,n*.12,.564,.483,n%2?.042:.103,n%2?.042:.103,.018,0,0,pi/4);
      if(n%2===0)b.dot('felt',red,n*.12,.564,.501,.032,.032,.017);
    }
    b.put('disk','shadow',ink,0,.011,0,4,1,2);
  });
}
// Small collected sparks, reused on every hit.
export function sparks(parent,kit){
  const node=new T.InstancedMesh(new T.OctahedronGeometry(1),kit.mats.glow,26),dot=new T.Object3D();
  parent.add(node);node.frustumCulled=false;node.visible=false;
  for(let i=0;i<node.count;i++)node.setColorAt(i,new T.Color([gold,cream,0xff7321][i%3]));
  let time=-10;
  return {burst(t,x,y,z){time=t;node.position.set(x,y,z);},draw(t,reduce){
    const u=(t-time)/.68;
    if(!(node.visible=!reduce&&u>=0&&u<1))return;
    for(let j=0;j<node.count;j++){
      const a=j*2.4,r=(.3+.038*(j%8))*u;
      dot.position.set(r*Math.cos(a),u*(1.5+j%5*.32-2.42*u),r*Math.sin(a));
      dot.scale.set(.018,.049,.018).multiplyScalar(1-u);dot.rotation.z=a+u*4;dot.updateMatrix();
      node.setMatrixAt(j,dot.matrix);
    }
    node.instanceMatrix.needsUpdate=true;
  }};
}
