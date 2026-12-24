import * as T from 'three';
import {seeded} from '../corner/craft.js';
import {smooth} from '../eve/score.js';

// Rising flakes start on the actual platform. A wider scattering over the
// rooftops keeps the snow inside the glass as the camera recedes.
export function flurry({scene,kit}){
  const rng=seeded(16221);
  const clouds=[0,1].map(far=>{
    const n=far?3250:1270;
    const xyz=new Float32Array(n*3);
    const initial=Array.from({length:n},()=>{
      const r=far?Math.sqrt(rng())*131:rng()*13,angle=rng()*6.283;
      return [(far?0:22)+Math.cos(angle)*r,(far?0:124)+Math.sin(angle)*r,
        rng(),.33+rng()*.8];
    });
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
    const m=new T.PointsMaterial({map:kit.radial,blending:T.AdditiveBlending,
      size:far?1.71:.053,color:0xfff8f0,transparent:true,depthWrite:false});
    const points=new T.Points(g,m);
    points.frustumCulled=false;points.visible=false;scene.add(points);
    return (s,low,reduce)=>{
      const strength=far?smooth(s,11,16)*.72:1-smooth(s,11.1,15);
      points.visible=s>=0&&strength>.001;if(!points.visible)return;
      m.opacity=strength*.853;
      const count=low?Math.floor(n*.36):n;
      g.setDrawRange(0,count);
      for(let k=0;k<count;k++){
        const [x,z,h,speed]=initial[k],u=reduce?.32:Math.max(0,s-4.24);
        const drift=reduce?0:Math.sin(u*.7+k)*u*.048;
        xyz[3*k]=x+drift;
        xyz[3*k+2]=z+drift*.26;
        if(far)xyz[3*k+1]=(h*65+u*speed*2.1)%65+.2;
        else{
          const ground=k%3===0;
          const before=ground?.075:(h*12+(4.24-Math.min(s,4.24))*speed)%12;
          const height=ground?.077+h*.08+speed*.72*u*u/(u+1):.08+h*12+speed*u*.73;
          xyz[3*k+1]=reduce?height:s<=4.24?before:height;
        }
      }
      g.attributes.position.needsUpdate=true;
    };
  });
  return (s,low,reduce)=>{for(const update of clouds)update(s,low,reduce);};
}
