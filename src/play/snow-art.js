import * as T from 'three';
import {shape} from '../corner/craft.js';
import {surface} from '../corner/locomotion.js';
import {step} from '../advent/tailor.js';

const {cos,sin,max,min,atan2,hypot}=Math;

// The actor and prop change ownership precisely at release. All flurries
// are reconstructed by age, so a backgrounded tab never emits old hits.
export function renderSnow(scene,kit){
  const group=new T.Group();
  group.name='一起玩雪';scene.add(group);
  const dummy=new T.Object3D(),tint=new T.Color();
  function batch(geo,material,capacity){
    const mesh=new T.InstancedMesh(geo,material,capacity);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;mesh.count=0;
    group.add(mesh);
    return (x,y,z,w,h=w,d=w,yaw=0,pitch=0,color=0xffffff)=>{
      dummy.position.set(x,y,z);dummy.rotation.set(pitch,yaw,0,'YXZ');
      dummy.scale.set(w,h,d);dummy.updateMatrix();
      mesh.setMatrixAt(mesh.count,dummy.matrix);mesh.setColorAt(mesh.count++,tint.set(color));
    };
  }
  const shadow=kit.mats.shadow.clone();
  shadow.opacity=.61;shadow.polygonOffset=true;shadow.polygonOffsetFactor=-1;
  shadow.polygonOffsetUnits=-1;
  const ball=batch(shape.sphere,kit.mats.snow,6);
  const dust=batch(shape.puff,kit.mats.snow,240);
  const shade=batch(shape.disk,shadow,48);
  const ribbon=batch(shape.ring,kit.mats.knit,12);
  const shine=batch(shape.berry,kit.mats.glow,32);
  return (frame,visible,reduce,low)=>{
    const info=frame.snow;
    group.visible=!!(visible&&info?.shots.length);
    if(!group.visible)return;
    for(const mesh of group.children)mesh.count=0;
    for(const shot of info.shots){
      const {x,y,z,vx,vy,vz,u,after,radius:r,index,build}=shot;
      const floor=surface(x,z),yaw=atan2(vx,vz),spin=u*(build===1?29:11);
      const color=info.choice==='berry'?0xff5f48:0x23685b;
      if(after<0&&r>.002){
        ball(x,y,z,r,r*.984,r,yaw,spin);
        if(build===3)for(const a of [0,Math.PI/2])ribbon(x,y,z,r*1.01,r*1.01,r,yaw,spin+a,color);
        if(y-floor<.58)shade(x,floor+.007,z,r*3.74,1,r*3.74,0,0,0x473b65);
        // Frost caught in the side of the ball gives the rotation a scale.
        if(!low)for(let i=0;i<9;i++){
          const a=i*2.41+spin,b=.76*sin(5.07*i),d=.95*r*Math.sqrt(1-b*b);
          dust(x+cos(yaw)*r*b+sin(yaw)*d*sin(a),y+d*cos(a),
            z-sin(yaw)*r*b+cos(yaw)*d*sin(a),r*.165);
        }
      }
      if(reduce)continue;
      if(after>=0){
        for(let i=0;i<(low?13:41);i++){
          const life=.364+.207*sin(i*31.72),a=2.4*i+index;
          if(after>=life)continue;
          const d=(.059+after*(1.13+.66*sin(i*6.77)));
          const h=y+after*(1.18+1.68*cos(i*41)-4.905*after);
          const size=(.039+.019*cos(i*17))*(1-step(.044,life,after));
          const xx=x+d*sin(a),yy=max(h,floor+size*.4),zz=z+d*cos(a);
          if(build&&i%4===0)shine(xx,yy,zz,size*.31,size*.71,size*.31,0,a,0xffcb63);
          else dust(xx,yy,zz,size,size*.871,size,0,a);
        }
      }else if(build===1&&y<floor+r+.105){
        // Fine twin ridges run up the edges of the compressed track.
        const speed=hypot(vx,vz);
        for(let i=1;i<=(low?5:17);i++){
          const d=min(speed*.33,1.16)*i/17;
          const xx=x-sin(yaw)*d,zz=z-cos(yaw)*d;
          const size=(1-i/19)*r;
          shade(xx,floor+.006,zz,size*2.8,1,.21,yaw,0,0x8794b2);
          for(const s of [-1,1])dust(xx+s*cos(yaw)*r*.74,floor+.012,
            zz-s*sin(yaw)*r*.74,size*.27,size*.155,size*.33,yaw);
        }
      }else if(u>0){
        for(let i=1;i<=(low?4:10);i++){
          const d=.012*i;
          if(d>u*.54)continue;
          const size=.038-.0033*i;
          dust(x-vx*d,y-vy*d+.022*cos(i+u*91),z-vz*d,size);
        }
      }
    }
    for(const mesh of group.children){
      mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
  };
}
