import * as T from 'three';
import {seeded} from '../corner/craft.js';
import {smooth} from '../eve/score.js';
import {local} from '../yard/sites.js';

// The tabletop and the brass key are fixed. Orbit the camera inside the
// globe about the actual town, with the same field of view as the pullback.
export function orbit(shot,angle,scene,shop,aspect,shake){
  const narrow=Math.min(1,aspect);
  let bearing=angle+shake;
  if(scene==='station'){
    shot.eye=[17.46,2.53,127.05];shot.at=[21.56,1.23,124.18];
    shot.fov=2*Math.atan(.522/narrow)*180/Math.PI;
  }else if(scene==='pot'){
    shot.eye=[-1.19,1.58,10.73];shot.at=[0,1.06,8];
    shot.fov=2*Math.atan(.493/narrow)*180/Math.PI;
    shot.key=[[-1.4,2,9.4,4.7],[.8,1.88,9.6,3.6]];
  }else if((scene==='stage'||scene==='cocoa')&&shop){
    const eye=local(shop,-.35,8.55),aim=local(shop,0,1);
    shot.eye=[eye.x,2.75,eye.z];shot.at=[aim.x,1.89,aim.z];
    shot.fov=2*Math.atan(.425/narrow)*180/Math.PI;
    shot.perch=true;
    shot.key=[-1,1].map(n=>{const p=local(shop,n*1.68,3.8);return [p.x,2.63,p.z,8];});
  }else if(scene==='shop'&&shop){
    const eye=local(shop,-2.4,12.8),aim=local(shop,0,1.9);
    shot.eye=[eye.x,6.1,eye.z];shot.at=[aim.x,2.7,aim.z];
    shot.fov=2*Math.atan(.531/narrow)*180/Math.PI;
    shot.key=[-1,1].map(n=>{const p=local(shop,2.9*n,4.4);return [p.x,3.2,p.z,13];});
    shot.perch=true;
  }
  if(scene!=='town'){
    shot.mist=.0051;shot.liftSnow=false;
    bearing=shake;
  }
  const [x,,z]=shot.eye,[cx,,cz]=shot.at,dx=x-cx,dz=z-cz;
  shot.eye[0]=cx+dx*Math.cos(bearing)+dz*Math.sin(bearing);
  shot.eye[2]=cz+dz*Math.cos(bearing)-dx*Math.sin(bearing);
}

export function snowfall(game){
  const {scene,kit,plazaSnow,view}=game;
  const rand=seeded(43219),count=2200;
  const seeds=Array.from({length:count},()=>{
    const a=rand()*Math.PI*2,r=Math.sqrt(rand())*1.3;
    return [Math.sin(a)*r,Math.cos(a)*r,rand(),.63+.48*rand(),rand()*Math.PI*2];
  });
  const g=new T.BufferGeometry(),xyz=new Float32Array(count*3);
  g.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
  const mat=new T.PointsMaterial({map:kit.radial,color:0xfffaff,size:2,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending});
  const cloud=new T.Points(g,mat);cloud.frustumCulled=cloud.visible=false;scene.add(cloud);
  const crumb=new T.Mesh(new T.SphereGeometry(.052,14,10),new T.MeshStandardMaterial({color:0xfffcff}));
  crumb.visible=false;plazaSnow.node.add(crumb);
  game.signal.addEventListener('abort',()=>{
    cloud.removeFromParent();crumb.removeFromParent();g.dispose();mat.dispose();crumb.material.dispose();crumb.geometry.dispose();
  });
  return (age,sceneName,second)=>{
    const visible=age>=0&&age<5.7;
    cloud.visible=visible;crumb.visible=visible&&second&&plazaSnow.hat.visible&&age>.46&&age<4.4;
    if(!visible)return;
    const gentle=view.reduce;
    if(crumb.visible){
      const t=gentle?1:Math.min(1,(age-.46)/.43),u=Math.max(0,age-.89);
      crumb.position.set(-.034*(1-t),1.299+.328*(1-t*t)+.061*Math.abs(Math.sin(u*13))*Math.exp(-5*u),.163+.238*t);
      crumb.scale.setScalar(1-smooth(age,3.5,4.4));
    }
    const base=sceneName==='town'?106:['shop','stage','cocoa'].includes(sceneName)?6.1:sceneName==='station'?2.38:1.45;
    const [x,y,z]=view.cinema.at;
    const t=gentle?1.15:age;
    mat.size=base*.034;
    mat.opacity=smooth(age,0,.24)*(1-smooth(age,3.12,5.64))*(gentle?.56:1);
    const n=base>10?count:800;
    g.setDrawRange(0,n);
    for(let k=0;k<n;k++){
      const [u,v,h,s,a]=seeds[k],dt=Math.max(0,t-h*.48);
      // Upward impulse, quadratic drag and a terminal downward drift.
      const rise=1.34*s*(1-Math.exp(-dt*2.6))-.425*s*dt;
      const spin=a+dt*1.67,drift=(1-Math.exp(-dt*1.57))*.166;
      xyz[3*k]=x+base*(u+Math.sin(spin)*drift);
      xyz[3*k+1]=y+base*(h*.88+rise-.53);
      xyz[3*k+2]=z+base*(v+Math.cos(spin)*drift);
    }
    g.attributes.position.needsUpdate=true;
  };
}
