import * as T from 'three';
import {fixtures,buildings} from '../world.js';
import {seeded} from '../corner/craft.js';
import {noel,solstice} from './enabled.js';
import {iceMask,softCrust,iceLight} from '../solstice/powder.js';
import {casement,lanternSnow,lustre} from '../noel/radiance.js';
import {arrival} from '../eve/lights.js';

// A periodic height field plus a sparse ice mask. The gradient is stored
// in metres on the surface. Mips integrate the tiny grains on distant hills.
function crust(){
  const n=256,random=seeded(1304);
  const data=new Uint8Array(n*n*4),height=new Float32Array(n*n);
  const ease=t=>t*t*(3-2*t);
  for(let f=4;f<=128;f*=2){
    const knots=Float32Array.from({length:f*f},()=>random()-.5);
    const amp=.33*(4/f)**.66;
    for(let j=0;j<n;j++){
      const v=j*f/n,b=Math.floor(v),t=ease(v-b),a=b*f,c=(b+1)%f*f;
      for(let i=0;i<n;i++){
        const u=i*f/n,x=Math.floor(u),y=(x+1)%f,s=ease(u-x);
        height[i+j*n]+=amp*((1-t)*(knots[a+x]*(1-s)+knots[a+y]*s)+t*(knots[c+x]*(1-s)+knots[c+y]*s));
      }
    }
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=i+j*n,u=k*4;
    data[u]=T.MathUtils.clamp(128+(height[(i+1)%n+j*n]-height[(i+n-1)%n+j*n])*1522,0,255);
    data[u+1]=T.MathUtils.clamp(128+(height[(k+n)%height.length]-height[(k+height.length-n)%height.length])*1522,0,255);
    if(!solstice)data[u+2]=random()<.015?185+70*random():0;
    data[u+3]=T.MathUtils.clamp(128+height[k]*394,0,255);
  }
  if(solstice)iceMask(data,n);
  const map=new T.DataTexture(data,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.anisotropy=4;map.needsUpdate=true;return map;
}

// One static atlas for all snow receivers. R and G store lamp power and
// its cue, B stores baked window projections, A stores contact darkening.
// Align to world metres including when an emitter moves out of frame.
function pools(){
  const n=noel?1536:1024,texels=new Uint8Array(n*n*4);
  function dab(x,z,rx,rz,paint){
    const x0=Math.max(0,Math.floor((x-rx+150)*n/300)),x1=Math.min(n,Math.ceil((x+rx+150)*n/300));
    const z0=Math.max(0,Math.floor((z-rz+150)*n/300)),z1=Math.min(n,Math.ceil((z+rz+150)*n/300));
    for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){
      const dx=((i+.5)*300/n-150-x)/rx,dz=((j+.5)*300/n-150-z)/rz;
      const d=dx*dx+dz*dz;
      if(d<1)paint(4*(j*n+i),dx,dz,(1-d)**3/(1+3.6*d));
    }
  }
  function sill(x,z,rx,rz,strength,side){
    dab(x,z,rx,rz,(u,dx,dz,k)=>{
      const brace=(side?dz:dx)*3.85;
      const slot=.57+.43*Math.min(1,Math.abs(Math.sin(3.142*brace))*2.);
      texels[u+2]=Math.min(255,texels[u+2]+255*k*slot*strength);
    });
  }
  for(const l of fixtures.filter(l=>l.kind==='lamp')){
    const when=arrival(l);
    dab(l.x,l.z,6.1,6.1,(u,dx,dz,k)=>{
      if(k*255<=texels[u])return;
      texels[u]=255*k;texels[u+1]=Math.round(when*32);
    });
  }
  for(const b of buildings){
    for(const side of [-1,1])for(const q of [-1,1]){
      sill(b.x+q*b.w*.306,b.z+side*(b.d/2+.72),2.28,4.65,.89,false);
      sill(b.x+side*(b.w/2+.66),b.z+q*b.d*.222,4.12,2.56,.83,true);
    }
    dab(b.x,b.z,b.w*.93,b.d*.94,(u,dx,dz,k)=>texels[u+3]=Math.max(texels[u+3],Math.min(255,571*k)));
  }
  for(const x of [20.03,21.45,22.93,25.19,26.31])sill(x,121.18,2.32,3.9,.66,false);
  for(const z of [96.4,98,99.61])sill(-6.58,z,5.4,2.53,.87,true);
  const map=new T.DataTexture(texels,n,n);
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  return map;
}

const snowBase=`
  vec3 frostedP=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
  vec2 snowUV=frostedP.xz+vec2(.46,.73)*frostedP.y;
  float snowD=length(vViewPosition);
  vec4 powderDrift=texture2D(snowRelief,snowUV*.224);
  vec4 powderFine=texture2D(snowRelief,snowUV*.657+powderDrift.rg*.003);
  float bed=.64*powderDrift.a+.36*powderFine.a;
  float powderK=1.-smoothstep(6.,24.,snowD);
  vec2 undulation=powderDrift.rg-.502+(powderFine.rg-.502)*.68*powderK;
  normal=normalize(normal+mat3(viewMatrix)*vec3(undulation.x,.0,undulation.y)*.198);
  diffuseColor.rgb*=mix(vec3(.78,.831,.921),vec3(1.16,1.139,1.08),bed);
`;
const sparkle=`
  float viewD=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
  float dotMask=texture2D(snowRelief,snowUV*.238+vec2(.13,.18)).b;
  float glint=pow(clamp(dotMask*1.44,0.,1.),2.41)*powderK;
  float ray=sin(snowTime*1.782+powderDrift.a*79.+1.2*powderFine.r+dot(normal,normalize(vViewPosition))*14.);
  glint*=.044+.392*pow(.5+.5*ray,4.);
  outgoingLight+=vec3(.84,.944,1.07)*glint*(.68+.32*evening);
  outgoingLight+=vec3(.047,.071,.124)*viewD*(.59+.44*(1.-evening));
`;
const groundLight=`
  vec4 floorLight=texture2D(snowLamps,frostedP.xz/300.+.5);
  float start=floorLight.g*(255./32.);
  float live=smoothstep(start,start+.21,streetTime);
  float lightAtFoot=.692*live*floorLight.r+${noel?'(.11+.137*evening)':'(.37+.224*evening)'}*floorLight.b;
  outgoingLight*=vec3(1.)-vec3(.44,.398,.312)*floorLight.a;
  outgoingLight+=lightAtFoot*vec3(1.17,.481,.113)*(.727+.534*bed);
  // Cool sky reflected from the tips of wind-swept ridges.
  float frost=sin(snowUV.x*.826+sin(snowUV.y*1.56)+snowUV.y*.967)*.5+.5;
  outgoingLight*=1.+(.063+.071*evening)*(bed+frost*.462-.73);
  outgoingLight+=vec3(1.,.72,.37)*glint*lightAtFoot*1.5;
`;
const wood=`
  vec3 woodP=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
  float timberD=length(vViewPosition);
  vec2 rings=WOOD_AXES;
  float groove=sin(2.71*rings.x+6.28*rings.y)+.42*sin(4.51*rings.x-.62*rings.y);
  float seam=rings.y*119.+2.16*groove+.69*sin(8.*rings.x+rings.y*25.);
  float softWood=1.-smoothstep(.43,3.52,fwidth(seam));
  float annual=pow(.5+.5*cos(seam),3.)+.36*sin(.478*seam)+.23*cos(3.*seam+1.);
  diffuseColor.rgb*=1.-vec3(.105,.204,.26)*softWood*(annual-.046);
  diffuseColor.rgb*=.924+.058*sin(groove*2.+rings.y*19.)+.034*cos(rings.y*34.+groove);
`;

const textile=`
  float velvet=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.15);
  float weave=pow(1.-clamp(dot(normal,normalize(mat3(viewMatrix)*vec3(1.,.48,.13))),0.,1.),2.);
  vec3 fuzz=vec3(.174,.142,.113)+sqrt(max(vec3(0.),diffuseColor.rgb))*.16;
  outgoingLight+=evening*sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.038,.022,.016);
  outgoingLight+=fuzz*velvet*(1.05-.416*weave)*(.96-.347*evening);
`;

// Only surfaces with the same shader body and declarations can share a
// program. Keep per-material texture and wood direction values separate.
const programClass=new Map([
  ['wood','grain'],['post','grain'],['siding','grain'],
  ['powder','ground'],['square','ground'],['snow','snow'],['shore','snow'],
  ['felt','cloth'],['knit','cloth'],['leather','cloth']
]);
export function finishing(){
  const grain={value:crust()},lamps={value:pools()},time={value:0},street={value:-1};
  if(noel)for(const id of ['copper','enamel'])programClass.set(id,'lustre');
  function fit(name,s){
    if(noel&&(name==='copper'||name==='enamel')){
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',lustre+'\n#include <opaque_fragment>');
      return;
    }
    if(name==='wood'||name==='post'||name==='siding'){
      s.uniforms.grainAxis={value:name==='post'?1:0};
      s.fragmentShader='uniform float grainAxis;\n'+s.fragmentShader;
      const axes='mix(vec2(woodP.x+woodP.z,woodP.y+.14*(woodP.x-woodP.z)),vec2(woodP.y,woodP.x+woodP.z),grainAxis)';
      s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',
        '#include <color_fragment>\n'+wood.replace('WOOD_AXES',axes));
      if(noel)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
        diffuseColor.rgb*=1.+.09*softWood*(.43-annual);
        #include <normal_fragment_maps>
        float scratchMask=softWood*(1.-smoothstep(4.,19.,timberD));
        float nick=.57*cos(seam)+.34*sin(2.2*seam+.64*groove);
        vec3 crossGrain=mix(vec3(.11,1.,.08),vec3(.88,.05,.94),grainAxis);
        normal=normalize(normal+mat3(viewMatrix)*crossGrain*(.067*nick*scratchMask));
      `);
    }else if(name==='snow'||name==='powder'||name==='square'||name==='shore'){
      s.uniforms.snowRelief=grain;s.uniforms.snowTime=time;s.uniforms.streetTime=street;
      const ground=name==='powder'||name==='square';
      if(ground){
        s.uniforms.snowLamps=lamps;
        if(noel)s.fragmentShader=casement+s.fragmentShader;
      }
      s.fragmentShader='uniform sampler2D snowRelief,snowLamps;uniform float snowTime,streetTime;\n'+s.fragmentShader
        .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(solstice?softCrust:snowBase))
        .replace('#include <opaque_fragment>',(solstice?iceLight:sparkle)+(ground?groundLight+(noel?lanternSnow:''):'')+'\n#include <opaque_fragment>');
    }else if(['felt','knit','leather'].includes(name)){
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',textile+'\n#include <opaque_fragment>');
    }
  }
  return {fit,key:name=>programClass.get(name)??'',update(dt,view){
    street.value=view.streetTime??-1;
    if(!view.reduce)time.value+=dt;
  },dispose(){grain.value.dispose();lamps.value.dispose();}};
}
