import * as T from 'three';
import {shape} from '../corner/craft.js';
import {surface} from '../corner/locomotion.js';
import {runner,flight} from './fetch.js';

export function renderFetch(scene,kit,view){
  const group=new T.Group();group.name='雪球接力';scene.add(group);group.visible=false;
  const orb=new T.Mesh(shape.sphere,kit.mats.snow);
  const powder=new T.InstancedMesh(shape.berry,kit.mats.snow,72);
  powder.instanceMatrix.setUsage(T.DynamicDrawUsage);powder.frustumCulled=false;
  const shade=new T.Mesh(shape.disk,kit.mats.shadow);
  group.add(orb,powder,shade);
  const pebble=new T.Object3D();
  function puff(x,y,z,r){
    pebble.position.set(x,y,z);pebble.scale.setScalar(r);pebble.updateMatrix();
    powder.setMatrixAt(powder.count++,pebble.matrix);
  }
  function scatter(x,z,age,n,k,strength){
    if(age<0||age>.54)return;
    const ground=surface(x,z);
    for(let j=0;j<n;j++){
      const a=k+j*2.4,r=.04+age*(.83+.47*Math.sin(a*4.3));
      const h=age*(strength+.6*Math.cos(a*6.1)-4.905*age);
      if(h>0)puff(x+r*Math.sin(a),ground+h,z+r*Math.cos(a),(.026+.012*Math.sin(a*3))*(1-age));
    }
  }
  return (frame,visible,reduce,low)=>{
    const f=frame.fetch,t=frame.t;
    group.visible=!!(visible&&f&&f.ball.radius>0);
    if(!group.visible)return;
    const {ball:b,route}=f;
    orb.position.set(b.x,b.y,b.z);orb.scale.setScalar(b.radius);
    const floor=surface(b.x,b.z);
    shade.position.set(b.x,floor+.008,b.z);
    shade.scale.setScalar(Math.max(0,4.56*b.radius*(1-(b.y-floor)/1.28)));
    powder.count=0;
    if(!reduce){
      if(t<f.land)for(let j=1;j<=(low?4:9)&&t-f.release>j*.013;j++){
        const p=flight(route,t-j*.013);
        puff(p.x,p.y,p.z+.011*Math.sin(j*2.4),.044-.004*j);
      }
      scatter(b.x,b.z,t-f.land,low?10:22,1.83,1.94);
      scatter(b.x,b.z,t-f.drop,low?7:15,3.73,1.17);
      const tick=Math.floor((t-f.release)*6);
      for(let i=tick-2;i<=tick;i++){
        const when=f.release+i/6,p=runner(route,when);
        if(p.walk<.62)continue;
        const s=i%2?.077:-.077;
        scatter(p.x-.16*Math.sin(p.yaw)+s*Math.cos(p.yaw),p.z-.16*Math.cos(p.yaw)-s*Math.sin(p.yaw),
          t-when,low?4:8,i*.87,1.43);
      }
    }
    powder.visible=powder.count>0;
    if(powder.visible)powder.instanceMatrix.needsUpdate=true;
  };
}
