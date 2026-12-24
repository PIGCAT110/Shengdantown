import * as T from 'three';
import {noel,solstice} from '../advent/enabled.js';
import {pi,tau} from './craft.js';
import {inside} from '../visit/layout.js';
import {surface,slope,iceAt} from './locomotion.js';

const {sin,cos,abs,sign}=Math;
function imprint(paw){
  const pos=[],color=[],ids=[],tread=[],c=new T.Color();
  const sample=(a,n)=>sign(a)*abs(a)**n;
  function hollow(x,z,w,d,scale,shape,segments){
    const offset=pos.length/3;
    // Soft compression at the edges, with a small, uneven ridge of powder
    // catching the low winter sun. The tread is part of the lit surface.
    const rings=solstice?
      [[.002,.001,0x899bc7,.86],[.36,.001,0x8094be,.88],[.679,.002,0x7488b7,.91],
      [.81,.004,0x687fa9,.93],[.876,.011,0x9bb0da,.85],[.947,.019,0xd5e1f9,.78],
      [1.023,.023,0xfffafd,.83],[1.127,.014,0xf4edfb,.49],[1.319,0,0xfefbff,0]]:
      [[.002,.001,0x8fa4cb,.69],[.36,.001,0x90a1c4,.73],[.679,.001,0x899bc5,.78],
      [.81,.002,0x7f95bf,.86],[.868,.005,0x9ab2dc,.84],[.94,.013,0xf0f6ff,.78],
      [1,.018,0xfffcfe,.89],[1.121,.011,0xfff8f1,.56],[1.299,0,0xfffcff,0]];
    for(const [j,[r,y,tint,o]] of rings.entries())for(let i=0;i<segments;i++){
      const angle=tau*i/segments;
      const rumple=.029*cos(angle*7.0)+.018*sin(angle*17.0)+.014*cos(angle*13.0);
      const rad=r*(1+rumple*r);
      const u=x+w*rad*sample(cos(angle),shape),v=z+d*rad*sample(sin(angle),shape);
      const bar=solstice?0:(.5+.5*cos(261*(v+.34*abs(u))))**3;
      if(solstice)tread.push(u,v,paw?0:j<4?1:0);
      pos.push(u,y*scale*(1+rumple*4),v);
      c.set(tint).multiplyScalar((1-.139*bar*(j<4&&!paw?1:0))*(1-.092*sin(angle)));
      color.push(c.r,c.g,c.b,o);
      const a=offset+j*segments+i,b=offset+j*segments+(i+1)%segments;
      if(j)ids.push(a-segments,b-segments,b,a-segments,b,a);
    }
  }
  if(paw){
    hollow(0,.01,.032,.026,.32,.82,22);
    for(let j=-1.5;j<=1.5;j++)
      hollow(.018*j,-.031+.008*abs(j),.0083,.011,.263,.98,13);
  }else{
    hollow(0,-.087,.09,.088,1,.786,42);hollow(0,.058,.081,.051,.81,.74,38);
  }
  const g=new T.BufferGeometry();g.setIndex(ids);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  if(solstice)g.setAttribute('tread',new T.Float32BufferAttribute(tread,3));
  g.setAttribute('color',new T.Float32BufferAttribute(color,4));g.computeVertexNormals();
  return g;
}
export function pool(scene,paw,count=paw?38:72){
  const g=imprint(paw);
  const fade=new T.InstancedBufferAttribute(new Float32Array(count),1).setUsage(T.DynamicDrawUsage);
  g.setAttribute('strength',fade);
  const m=new T.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false});
  m.onBeforeCompile=s=>{
    s.vertexShader='attribute float strength;\n'+s.vertexShader.replace('#include <color_vertex>',
      '#include <color_vertex>\nvColor.a*=strength;');
    if(solstice){
      // A shallow chevron cut into the compressed centre of the boot print.
      // Fade the pattern before two nearby bars share a screen pixel.
      s.vertexShader='attribute vec3 tread;varying vec3 soleCut;\n'+s.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\nsoleCut=tread;');
      s.fragmentShader='varying vec3 soleCut;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float cut=(soleCut.y+.42*abs(soleCut.x))*173.;
        float ridges=(1.-smoothstep(.86,3.1,fwidth(cut)))*soleCut.z;
        diffuseColor.rgb*=1.+.31*ridges*cos(cut);
      `);
    }
  };
  const all=new T.InstancedMesh(g,m,count),dummy=new T.Object3D();
  if(solstice)dummy.scale.set(paw?1.27:1.04,1,paw?1.27:1.08);
  all.name=paw?'爪印':'靴印';all.frustumCulled=false;all.receiveShadow=true;
  all.count=0;all.renderOrder=1;scene.add(all);
  const births=new Float64Array(count);
  let cursor=0;
  function add(x,z,yaw,t,side=0){
    if(inside(x,z)||iceAt(x,z)>.16)return;
    const u=x+side*.106*cos(yaw),v=z+side*.106*sin(yaw);
    dummy.position.set(u,surface(u,v)-.002,v);
    dummy.rotation.set(slope(u,v,yaw),-yaw+side*.061,0,'YXZ');
    dummy.updateMatrix();all.setMatrixAt(cursor,dummy.matrix);
    births[cursor]=t;cursor=(cursor+1)%count;
    all.count=Math.min(count,all.count+1);all.instanceMatrix.needsUpdate=true;
  }
  function update(t){
    for(let i=0;i<all.count;i++){
      const age=births[i]===0?0:t-births[i];
      fade.setX(i,(paw?.89:.83)*(1-T.MathUtils.smoothstep(age,paw?5:12,paw?10:18)));
    }
    fade.needsUpdate=true;
  }
  return {add,update,mesh:all};
}
export function tracks(scene){
  const boots=pool(scene,false,noel?133:72),paws=pool(scene,true,noel?86:38);
  if(noel){
    // Earlier footprints, part of the same instanced pools as live prints.
    // Stop before the snowman so new steps stay readable during play.
    for(let i=0;i<24;i++){
      const u=i/23,side=i%2?1:-1;
      const bend=solstice?.317:.55;
      const x=-3.5+bend*sin(4*u)+1.32*u*u,z=20.9-i*.498;
      boots.add(x,z,Math.atan2(4*bend*cos(4*u)+2.64*u,11.45),0,side);
      paws.add(-2.38+.43*sin(u*6)+1.32*u,19.8-i*.382,.15+.28*cos(u*6),0,side*.51);
    }
    for(let i=0;i<19;i++){
      const u=i/18;
      boots.add(-1.9-8.42*u,105.62-3.49*u+(solstice?-.37:.42)*sin(3.14*u),-1.18+.14*sin(u*4),0,i%2?1:-1);
    }
  }
  for(let i=0;i<14;i++)boots.add(1.36-.22*sin(i*.32),112.42+.48*i,.127,-2,i%2?1:-1);
  for(let j=0;j<11;j++){
    boots.add(20.15-.465*j,124.399+.083*j,pi/2-.185,0,j%2?1:-1);
    boots.add(23.98+.48*j,125.95-.049*j,pi*1.5-.105,0,j%2?1:-1);
  }
  // Earlier visitors passed under the outer side of the rack. Their
  // trail bends up to the chimes, then resumes beyond the timber base.
  for(let j=0;j<16;j++){
    const x=20.84+.473*j,z=124.03-.08*j-.19*sin(.44*j);
    if(x<23.53||x>24.74)boots.add(x,z,pi/2-.17-.151*cos(.44*j),0,j%2?1:-1);
  }
  return {print:boots.add,update(t,tabby){
    for(const mark of tabby.landings)paws.add(mark.x,mark.z,mark.yaw,t);
    boots.update(t);paws.update(t);
  }};
}
