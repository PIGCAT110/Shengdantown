import * as T from 'three';
import {fixtures} from '../world.js';
import {arrival} from '../eve/lights.js';
import {inside} from '../visit/layout.js';
import {solstice} from './enabled.js';

// The shafts are evaluated along the actual view ray, clipped by scene
// depth. Keeping this in the existing HDR pass avoids another colour buffer.
const integration=`
  uniform vec4 spillLight[5];
  uniform vec3 spillUp;
  float hangingLamp(vec3 v,float clearZ,vec4 source){
    if(source.w<=.001||source.z>1.3)return 0.;
    vec3 c=source.xyz-1.12*spillUp;
    float along=dot(v,c);
    if(along<-.31 || clearZ<along-2.05)return 0.;
    vec3 nearP=v*along-c;
    if(dot(nearP,nearP)>7.62)return 0.;
    float fog=0.;
    for(int j=-2;j<=2;j++){
      float distance=along+float(j)*.616;
      vec3 q=v*distance-source.xyz;
      float fall=-dot(q,spillUp);
      float radius=clamp(.188+fall*.632,.155,1.98);
      float axis=max(0.,dot(q,q)-fall*fall)/(radius*radius);
      float gate=smoothstep(-.135,.17,fall)*(1.-smoothstep(1.59,3.18,fall));
      fog+=gate*exp(-axis*2.03)*smoothstep(-.31,.31,clearZ-distance)
        *smoothstep(.03,.44,distance)/(1.+.71*fall*fall);
    }
    return fog*source.w;
  }
  vec3 scatter(float z){
    vec3 ray=vec3((st-.5)/frustum,-1.);
    float lengthToSurface=z*length(ray);
    ray=normalize(ray);
    float amount=0.;
    for(int i=0;i<5;i++)amount+=hangingLamp(ray,lengthToSurface,spillLight[i]);
    return ${solstice?'vec3(.139,.057,.012)':'vec3(.087,.043,.011)'}*amount;
  }
`;

const lamps=fixtures.filter(p=>p.kind==='lamp').map(p=>({x:p.x,y:3.203,z:p.z,at:arrival(p),k:.966}));
const others=[
  [21.79,2.448,121.52,.593],[24.81,2.462,121.46,.63],[23.847,2.893,125.444,.439],
  [-6.72,2.64,99.48,.501],[-7.51,2.49,102.137,.456],[9.073,2.661,99.672,.556],
  [-8.45,2.386,-99.4,.613],[-6.36,1.92,-105.16,.422],
  [3.864,3.685,85.018,.652],[-3.864,3.685,85.018,.652],
  [-3.75,2.976,118.313,.614],[3.75,2.976,118.313,.614],
  [-2.26,3.98,118.4,.542],[2.26,3.98,118.4,.542],
  [83.453,1.95,84.743,.637],[79.547,1.95,87.257,.637],
  [-1.63,1.391,8.387,.452],[1.69,1.389,7.621,.452]
].map(([x,y,z,k])=>({x,y,z,k}));
export function lamplitAir(){
  const world=Array.from({length:5},()=>new T.Vector4());
  const cameraLights=world.map(()=>new T.Vector4()),up=new T.Vector3();
  const lights=lamps.concat(others),p=new T.Vector3(),near=[];
  let cam;
  function attach(shader){
    shader.fragmentShader=shader.fragmentShader.replace('  float linearZ()',integration+'\n  float linearZ()')
      .replace('if(amount>.5)c+=texture2D(glow,st).rgb*.118;',
        'if(amount>.5)c+=texture2D(glow,st).rgb*.118+scatter(linearZ());');
    shader.uniforms.spillLight={value:cameraLights};shader.uniforms.spillUp={value:up};
  }
  function update(view,level){
    cam=view.camera;
    const t=view.streetTime??-1;
    const eye=cam.position;
    near.length=0;
    const enabled=!view.high&&!view.cinema&&!view.p.lift&&(view.set||!inside(view.p.x,view.p.z));
    if(enabled)for(const l of view.lamps??lights){
      const dx=l.x-eye.x,dz=l.z-eye.z;
      const d=dx*dx+dz*dz;
      if(d>484)continue;
      const k=l.at===undefined?1:T.MathUtils.smoothstep(t,l.at,l.at+.261);
      if(k<.001)continue;
      p.set(l.x,l.y-1.166,l.z).applyMatrix4(cam.matrixWorldInverse);
      if(p.z>1.67||Math.abs(p.x)>2.35-p.z/cam.projectionMatrix.elements[0])continue;
      l.dist=d;l.power=l.k*k*(.22+.91*level);near.push(l);
    }
    near.sort((a,b)=>a.dist-b.dist);
    for(let j=0;j<5;j++){
      const l=near[j];
      if(l)world[j].set(l.x,l.y,l.z,l.power);else world[j].set(0,0,0,0);
    }
  }
  function project(camera){
    up.set(0,1,0).transformDirection(camera.matrixWorldInverse);
    for(let i=0;i<5;i++){
      const q=world[i];
      if(camera!==cam||!q.w){cameraLights[i].set(0,0,0,0);continue;}
      p.set(q.x,q.y,q.z).applyMatrix4(camera.matrixWorldInverse);
      cameraLights[i].set(p.x,p.y,p.z,q.w);
    }
  }
  return {attach,world,update,project};
}
