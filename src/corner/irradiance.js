import * as T from 'three';
import {noel,solstice} from '../advent/enabled.js';
import {firLight,boughReturn,firSurface} from '../solstice/lamplight.js';
import {buildings,pines,wings} from '../world.js';
import {pavilion} from './score.js';
import {vergeFirs} from './vista.js';
import {ramp,slopeFirs,hill} from './locomotion.js';

const {min,max,hypot,abs,floor,ceil}=Math;
const W=256,D=272,H=12,Y=.72,layer=W*D;
const index=(x,y,z)=>x+z*W+y*layer;
const between=(v,hi)=>max(0,min(hi,v));

// The volume is aligned to the town, not to the camera. It stores the sky
// obscured by buildings and trees, plus integrated light from the actual
// window rectangles. The last two channels carry the horizontal first moment
// of that irradiance. Interpolating between layers keeps moving figures lit
// even when the source goes off screen.
function probes(scene){
  const N=layer*H,sky=new Float32Array(N),warm=new Float32Array(N);
  const ax=new Float32Array(N),az=new Float32Array(N);
  const clipX=x=>between(x,W),clipZ=z=>between(z,D);
  let emitters=0,obstacles=0;
  function box(x,z,w,d,h,factor,tree=false){
    const pad=tree?2.62:5.8;
    const u=x+127.5,v=z+131.5;
    const x0=clipX(floor(u-w-pad)),x1=clipX(ceil(u+w+pad));
    const z0=clipZ(floor(v-d-pad)),z1=clipZ(ceil(v+d+pad));
    obstacles++;
    for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){
      const dx=abs(i-u),dz=abs(j-v);
      const dist=tree?max(0,hypot(dx,dz)-w):hypot(max(dx-w,0),max(dz-d,0));
      if(dist>=pad)continue;
      const angle=(1-ramp(0,pad,dist))*(tree?.72:1);
      for(let k=0;k<H;k++){
        const e=index(i,k,j),height=h-Y*k;
        const amount=factor*angle*ramp(-.44,1.87+.68*dist,height);
        sky[e]=1-(1-sky[e])*(1-amount);
      }
    }
  }
  for(const {x,z,w,d,kind} of buildings)box(x,z,w*.5,d*.5,kind==='tower'?10:4.28,.59);
  for(const [x,z,w,d] of wings)box(x,z,w*.5,d*.5,6.1,.6);
  box(pavilion.x,pavilion.z,pavilion.w*.5,pavilion.d*.5,3.87,.67);
  for(const [x,z,h] of pines)box(x,z,h*.124,h*.124,h*.74,.53,true);
  for(const {x,z,h} of [...slopeFirs,...vergeFirs])box(x,z,h*.124,h*.124,hill(x,z)+h*.74,.55,true);
  box(0,0,3.3,3.3,14,.55,true);
  function source(x,y,z,rx,ry,rz,strength){
    if(abs(x)>126||z<-130||z>139||y>8.97)return;
    emitters++;
    const u=x+127.5,v=z+131.5;
    const limit=4.52,flatX=rx<rz;
    const i0=clipX(floor(u-rx-limit)),i1=clipX(ceil(u+rx+limit));
    const j0=clipZ(floor(v-rz-limit)),j1=clipZ(ceil(v+rz+limit));
    const k0=between(floor((y-ry-limit)/Y),H),k1=between(ceil((y+ry+limit)/Y),H);
    for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
      const dx=u-i,dz=v-j;
      const r2=max(abs(dx)-rx,0)**2+max(abs(dz)-rz,0)**2;
      if(r2>=limit**2)continue;
      const facing=.39+.61*(flatX?abs(dx):abs(dz))/(hypot(dx,dz)+.09);
      const scalar=strength*facing,stripe=1/(hypot(dx,dz)+.17);
      for(let k=k0;k<k1;k++){
        const d2=r2+max(abs(y-k*Y)-ry,0)**2;
        if(d2>=limit**2)continue;
        const irradiance=scalar*(1-d2/(limit**2))**2/(1+.385*d2);
        const n=index(i,k,j);
        warm[n]+=irradiance;ax[n]+=irradiance*stripe*dx;az[n]+=irradiance*stripe*dz;
      }
    }
  }
  scene.updateMatrixWorld(true);
  const m=new T.Matrix4(),bounds=new T.Box3(),c=new T.Vector3(),size=new T.Vector3();
  const panes=new Set(['parlour','display','glass','kerosene','bakeWindow','stationGold']);
  scene.traverse(o=>{
    if(!o.isInstancedMesh||!panes.has(o.name))return;
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);
      bounds.copy(o.geometry.boundingBox).applyMatrix4(m);
      bounds.getCenter(c);bounds.getSize(size).multiplyScalar(.5);
      const area=max(size.x,size.z)*size.y*4;
      source(c.x,c.y,c.z,size.x,size.y,size.z,o.name==='kerosene'?.43:min(.84,.13+area*.213));
    }
  });
  // Luminaires merged into static batches have no instance matrices.
  for(const [x,y,z,power] of [[21.5,2.51,121.2,.87],[24.17,2.32,125.62,.68],
    [6.25,2.447,109.3,.48],[-6.28,1.64,99.74,.97],[.39,1.21,8.9,.41],
    [-1.71,1.2,8.36,.63],[1.76,1.53,7.63,.71],[-8.38,2.33,-100.16,.81]]){
    source(x,y,z,.28,.37,.28,power);
  }
  if(solstice){
    // Door lamps and the three bright pastry cabinets light the recessed
    // timber, baker and the curved side of the snowman from different angles.
    source(-8.22,2.48,101.77,.23,.39,.23,1.46);
    source(-6.83,2.12,100.04,.21,.54,.67,.84);
    source(-7.02,1.54,101.79,.31,.46,.38,1.17);
    source(-.14,1.18,7.34,.81,.33,.12,1.05);
  }
  const bytes=new Uint8Array(N*4);
  for(let i=0;i<N;i++){
    const k=4*i;
    bytes[k]=min(255,sky[i]*255+.5);
    bytes[k+1]=255*warm[i]/(1.02+warm[i])+.5;
    const gain=127/(.32+warm[i]);
    bytes[k+2]=128.5+ax[i]*gain;bytes[k+3]=128.5+az[i]*gain;
  }
  const tex=new T.Data3DTexture(bytes,W,D,H);
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.format=T.RGBAFormat;
  tex.unpackAlignment=1;tex.needsUpdate=true;
  return {tex,emitters,obstacles,count:N};
}

// The static grid cannot describe a sleeve approaching a coat or the head
// lowering over the scarf. Project small spheres at animated joints onto
// the receiving hemisphere. Only nearby fragments enter the expensive
// section. This diffuse term also works with an off-screen neighbour.
const movingLight=`
  uniform highp sampler3D winterProbe;
  ${solstice?'uniform highp sampler3D firRadiance;':''}
  uniform float evening,activeBodies;
  uniform vec2 treePreview;
  uniform vec4 jointShadow[23];
  uniform vec2 coatStyle;
  float coverage(vec3 p,vec3 n,vec4 sphere){
    vec3 v=sphere.xyz-p;
    float sq=dot(v,v)+.00001;
    float d=inversesqrt(sq);
    float cone=min(1.,sphere.w*d);
    float facing=clamp(dot(v,n)*d+.125*cone,0.,1.);
    return cone*cone*facing*(1.-smoothstep(.29,1.04,sq));
  }
  vec3 exchange(vec3 p,vec3 n){
    vec3 gain=vec3(1.);
    for(int character=0;character<2;character++){
      int first=character*10;
      vec3 delta=jointShadow[first].xyz-p;
      if(dot(delta,delta)>3.82)continue;
      float cap=coverage(p,n,jointShadow[first+1]);
      float cloth=coverage(p,n,jointShadow[first])+coverage(p,n,jointShadow[first+2]);
      float hands=coverage(p,n,jointShadow[first+3])+coverage(p,n,jointShadow[first+4]);
      float limbs=0.;
      for(int i=5;i<10;i++)limbs+=coverage(p,n,jointShadow[first+i]);
      vec3 dye=coatStyle[character]<.5?vec3(.57,.132,.057):vec3(.147,.366,.171);
      vec3 fleece=coatStyle[character]<.5?vec3(.684,.512,.423):vec3(.516,.267,.086);
      vec3 loss=(1.-dye)*(cap+hands)+(1.-fleece)*(cloth+limbs);
      gain*=max(vec3(.4),exp2(-.893*loss));
    }
    vec3 delta=jointShadow[20].xyz-p;
    if(dot(delta,delta)<2.14){
      float cat=coverage(p,n,jointShadow[20])+coverage(p,n,jointShadow[21])+coverage(p,n,jointShadow[22]);
      gain*=exp2(-cat*vec3(.395,.612,.768));
    }
    return gain;
  }`;

function figureVolumes(actors,tabby){
  const joints=[];
  function add(root,name,r,y=0,z=0){
    const bone=root.getObjectByName(name);
    if(!bone?.isBone)throw Error('Missing light anchor '+name);
    joints.push({bone,r,y,z,point:new T.Vector4(0,-48,0,r)});
  }
  for(const a of actors){
    const root=a.root;
    add(root,'Chest',.202,-.045);
    add(root,'Skull',.243,.081,.022);
    add(root,'Pelvis',.192,-.033);
    for(const s of ['L.','R.'])add(root,s+'Wrist',.079,-.037);
    for(const s of ['L.','R.'])add(root,s+'Elbow',.082);
    for(const s of ['L.','R.'])add(root,s+'Ankle',.094,-.014,-.044);
    add(root,'Neck',.189,-.071,-.019);
  }
  for(const [key,r] of [['Thorax',.117],['Skull',.146],['Sacrum',.136]])add(tabby.nodes.root,key,r);
  const scratch=new T.Vector3();
  return {coords:joints.map(j=>j.point),update(show){
    for(let i=0;i<joints.length;i++){
      const {bone,r,y,z,point}=joints[i];
      if((i<10&&!show)||(i>=10&&i<20&&!actors[1].root.visible)){point.y=-48;continue;}
      bone.updateWorldMatrix(true,false);
      scratch.set(0,y,z).applyMatrix4(bone.matrixWorld);
      point.set(scratch.x,scratch.y,scratch.z,r);
    }
  }};
}

const bounce=`
  #if defined(RE_IndirectDiffuse)
  {
    // Local incoming irradiance in the same linear units as Three's lights.
    vec3 snowN=inverseTransformDirection(normal,viewMatrix);
    vec3 snowP=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec3 boxP=vec3((snowP.x+128.)/256.,(snowP.z+132.)/272.,(max(snowP.y,0.)/.72+.5)/12.);
    vec4 probe=texture(winterProbe,boxP);
    float fade=1.-smoothstep(6.1,8.25,snowP.y);
    float cover=probe.r*fade;
    vec2 flux=(probe.ba-vec2(.50196))*2.;
    float facing=clamp(.67+.58*dot(flux,snowN.xz)+.17*snowN.y,.22,1.22);
    float day=1.-evening;
    float drift=clamp(.60-.46*snowN.y,0.,1.);
    float fromSnow=drift*(.69+.31*exp(-abs(snowP.y)*.28))*(1.-.47*cover);
    float fromWall=cover*(1.-.51*max(snowN.y,0.));
    irradiance*=1.-.52*cover;
    irradiance+=mix(vec3(.123,.16,.29),vec3(.78,.713,.729),day)*fromSnow;
    irradiance+=fromWall*mix(vec3(.108,.061,.065),vec3(.55,.257,.131),day);
    irradiance+=vec3(1.,.482,.179)*probe.g*fade*facing*(${solstice?'.756+1.546*evening':'.79+1.31*evening'});
    // Broad, low contrast sky response on the unlit sides of the set.
    irradiance+=vec3(.10,.147,.216)*(.48+.52*day)*(1.-cover);
    // Each tier and the crown have independent light envelopes.
    if(treePreview.x>0.&&dot(snowP.xz,snowP.xz)<225.){
      ${solstice?boughReturn:''}
      float radius=length(snowP.xz);
      float layer=clamp(floor((snowP.y-2.55)/2.066+.5),0.,5.);
      vec2 arc=vec2(radius-(5.68-.78*layer),snowP.y-(2.71+2.066*layer));
      float ring=1./(1.+dot(arc,arc)*1.43);
      float tip=1./(1.+radius*radius+.73*pow(abs(snowP.y-17.28),2.));
      float wash=1.-smoothstep(4.,13.,radius);
      float upward=max(0.,snowN.y);
      irradiance+=vec3(1.,.407,.093)*wash*(${solstice?'1.97':noel?'2.38':'1.57'}*ring*(.64+.36*upward)*smoothstep(0.,1.,treePreview.x-layer)
        +${noel?'7.19':'5.41'}*tip*(.45+.55*upward)*treePreview.y+.642*upward*exp(-abs(snowP.y))*min(1.,treePreview.x));
    }
    if(activeBodies>.001){
      vec3 visibility=mix(vec3(1.),exchange(snowP,snowN),activeBodies);
      irradiance*=visibility;
      reflectedLight.directDiffuse*=mix(vec3(1.),visibility,.176);
    }
  }
  #endif
  #include <lights_fragment_end>`;
export function indirect(scene,actors,tabby,finish=null){
  const {tex,emitters,obstacles,count}=probes(scene);
  const canopy=solstice?{value:firLight(scene.getObjectByName('plaza-star-fir').userData.candles)}:null;
  let volumes=figureVolumes(actors,tabby);
  const bodies={value:volumes.coords},weight={value:1};
  const coatStyle={value:new T.Vector2(actors[0].look,actors[1].look)};
  // Locations outside the streets must not sample the bakery or tree at
  // the same local coordinates. They share the sky, snow bounce and rigs.
  const open=new T.Data3DTexture(new Uint8Array([0,0,128,128]),1,1,1);
  open.format=T.RGBAFormat;open.needsUpdate=true;
  const map={value:tex},evening={value:0},preview={value:new T.Vector2()},materials=new Set();
  function installMaterials(root){root.traverse(o=>{
    const m=o.material;
    if(!m||materials.has(m)||!(m.isMeshLambertMaterial||m.isMeshStandardMaterial))return;
    materials.add(m);
    const skin=o.name,program=finish?.key(skin)??'';
    const fir=solstice&&(skin==='plaza-star-fir'||skin==='snow-fir');
    const install=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.onBeforeCompile=function(shader,renderer){
      install.call(this,shader,renderer);
      if(program)finish.fit(skin,shader);
      if(canopy)shader.uniforms.firRadiance=canopy;
      if(fir)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',firSurface+'\n#include <opaque_fragment>');
      shader.uniforms.winterProbe=map;shader.uniforms.evening=evening;
      shader.uniforms.treePreview=preview;
      shader.uniforms.jointShadow=bodies;shader.uniforms.activeBodies=weight;
      shader.uniforms.coatStyle=coatStyle;
      shader.fragmentShader=movingLight+'\n'+shader.fragmentShader
        .replace('#include <lights_fragment_end>',bounce);
    };
    m.customProgramCacheKey=()=>key+program+(fir?'-fir':'')+'-winter-irradiance-3';
  });}
  installMaterials(scene);
  return {fit:installMaterials,stats:{emitters,obstacles,count,materials:materials.size,bytes:tex.image.data.length+(canopy?.value.image.data.length??0),moving:bodies.value.length},
    refit(){
      coatStyle.value.set(actors[0].look,actors[1].look);
      for(const actor of actors)installMaterials(actor.root);
      installMaterials(scene.getObjectByProperty('isCamera',true));
      volumes=figureVolumes(actors,tabby);bodies.value=volumes.coords;
    },
    update(k,low,view){
      map.value=view.set?open:tex;evening.value=k;
      preview.value.set(view.tree?.tiers??(view.p.lift?6:0),view.tree?.star??(view.p.lift?1:0));
      weight.value=low?0:1-ramp(9,21,view.arm);
      if(weight.value>0)volumes.update(actors[0].core.visible);
    },dispose(){open.dispose();tex.dispose();canopy?.value.dispose();}};
}
