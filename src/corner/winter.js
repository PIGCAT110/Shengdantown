import * as T from 'three';
import {advent,noel,solstice} from '../advent/enabled.js';
import {driftingSky} from '../advent/sky.js';
import {snowGarden} from '../advent/snow.js';
import {group,seeded,v,paint} from './craft.js';
import {inside,cabin} from '../visit/layout.js';
import {clamp,roads} from '../world.js';
import {snowShadow} from './penumbra.js';

const skyTop=[0x648ef1,0x2946a3,0x031040],horizon=[0xffe2d3,0xffb6b7,0x2857bd];
const mist=[0xb3c6f2,0x8493d7,0x1a3680],key=[0xffc890,0xffadc1,0xaccfff];
const fill=[0xb5cdff,0xa2baff,0x829dff],shade=[0xf4e9f3,0xeccee8,0xa89edc];
if(noel){
  skyTop[0]=0x378fdc;horizon[0]=0xfff1db;mist[0]=0xc4e1ff;
  skyTop[2]=0x060d38;horizon[2]=0x514996;mist[2]=0x263c90;
  fill[0]=0xabcaff;shade[0]=0xffefef;fill[2]=0x788ffc;shade[2]=0xc1a1da;
}
if(solstice){
  skyTop[0]=0x329bcf;horizon[0]=0xffecd9;
  skyTop[2]=0x04062e;horizon[2]=0x4e3d94;mist[2]=0x182c7b;
  fill[2]=0x677fee;shade[2]=0xe3a1b0;
}
export const times=['16:35','17:20','19:40'];
export const labels=['暖阳','蓝调','雪夜'];
function skyDome(scene){
  const uniforms={topTint:{value:new T.Color()},haze:{value:new T.Color()},level:{value:0}};
  const mesh=new T.Mesh(new T.SphereGeometry(456,38,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,vertexShader:`
      varying vec3 sky;
      void main(){sky=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec3 sky;
      uniform vec3 topTint,haze;
      uniform float level;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.54);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(sky);
        vec2 p=d.xz/max(.09,d.y)*vec2(1.,4.)+3.;
        float clouds=noise(p)*.6+noise(p*2.)*.25+noise(p*4.)*.10+noise(p*8.)*.05;
        float sep=length(d-normalize(vec3(1.,.128-level*.283,-.126)));
        float light=exp(-sep*6.2);
        vec3 c=mix(haze,topTint,smoothstep(.005,.238+.227*level*(1.-level),d.y));
        float veil=smoothstep(.472,.863,clouds)*smoothstep(.008,.143,d.y);
        c+=veil*vec3(.144,.097,.096)*(1.-.96*level);
        float streak=noise(d.xz*vec2(2.,5.)+d.y*vec2(29.,57.));
        c+=smoothstep(.32,.83,streak)*(1.-smoothstep(.08,.23,d.y))*vec3(.098,.031,.015)*(1.-level);
        c+=light*mix(vec3(.672,.356,.108),vec3(.02,.013,.015),level);
        c+=vec3(4.2,3.85,2.74)*(1.-smoothstep(.012,.014,sep))*(1.-smoothstep(.15,.4,level));
        vec2 stars=d.xz/max(.1,d.y+.46)*162.;
        c+=step(.981,hash(floor(stars)))*(1.-smoothstep(.04,.27,length(fract(stars)-.5)))*level*smoothstep(.034,.28,d.y);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  mesh.renderOrder=-2;scene.add(mesh);
  return {mesh,uniforms};
}
function snowField(scene,kit){
  // Surveyed paths use one continuous snow crust. Narrow bands of packed
  // powder follow the original road widths. Green cuts out the stream so the
  // lowered water, its reflection and the deck remain independent surfaces.
  const survey=paint(1536,(ctx,n)=>{
    const m=n/300;
    ctx.fillStyle='#000';ctx.fillRect(0,0,n,n);
    ctx.translate(n/2,n/2);ctx.scale(m,m);ctx.lineCap=ctx.lineJoin='round';
    function path(points){
      ctx.beginPath();ctx.moveTo(...points[0]);
      for(const pt of points.slice(1))ctx.lineTo(...pt);
    }
    ctx.globalCompositeOperation='lighten';
    for(const [width,list] of roads){
      path(list);
      for(const [d,col] of [[1.86,'#260000'],[1.03,'#4d0000'],[.44,'#950000'],[-.36,'#bc0000'],[-1.25,'#ea0000']]){
        ctx.strokeStyle=col;ctx.lineWidth=width+d;ctx.stroke();
      }
    }
    path([[149,49],[125,50],[100,65],[80,84],[79,97],[111,150]]);
    ctx.strokeStyle='#00ff00';ctx.lineWidth=9.99;ctx.stroke();
  },false);
  survey.wrapS=survey.wrapT=T.ClampToEdgeWrapping;
  const map=kit.noise.clone();map.repeat.set(150,150);map.needsUpdate=true;
  const snow=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.00028,roughness:.86});
  snow.alphaMap=survey;
  snow.onBeforeCompile=s=>{
    snowShadow(s);
    s.fragmentShader=s.fragmentShader.replace('#include <alphamap_fragment>','')
      .replace('#include <map_fragment>',`
      vec2 p=vMapUv;
      vec2 w=(p-75.)*vec2(2.,-2.);
      vec2 pond=(w-vec2(60.,-48.))/vec2(25.,17.5);
      vec2 driftUV=vec2(sin(w.y*.78+sin(w.x)),cos(w.x*.51+w.y*.27))*.00138;
      vec4 course=texture2D(alphaMap,vAlphaMapUv);
      if(dot(pond,pond)<1.005 || dot(w,w)<529. || course.g>.52)discard;
      vec4 sheet=texture2D(alphaMap,vAlphaMapUv+driftUV);
      float powder=texture2D(map,p).r;
      float hollow=texture2D(map,p*.059).r;
      float drift=texture2D(map,p*.21).r;
      float trail=sheet.r*.68+texture2D(alphaMap,vAlphaMapUv+driftUV*.43).r*.32;
      vec3 pack=mix(vec3(.983,.987,1.),vec3(.749,.814,.938),trail);
      pack+=(powder-.91)*.19+(drift-.91)*.21+(hollow-.91)*.195;
      float bank=sin(p.x*1.83+sin(p.y))*sin(p.y*2.91+.45*sin(p.x*4.2));
      float wind=sin(1.15*p.x+4.32*p.y+.52*sin(2.1*p.x-2.2*p.y));
      pack+=.037*bank+.014*wind;
      diffuseColor.rgb*=pack;`).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      // Low relief left by the wind. The derivatives fade with distance so
      // the sky reflection rolls across the snow without sparkling pixels.
      vec2 s1=vec2(5.37,10.64),s2=vec2(-2.72,18.42),s3=vec2(18.42,-2.73);
      float t1=dot(p,s1)+bank*2.85,t2=dot(p,s2)+1.24*sin(t1*.489);
      float swale=sin(t1)*.48+sin(t2)*.28+.24*cos(dot(p,s3));
      float footprint=max(length(dFdx(p)),length(dFdy(p)));
      vec2 ripple=(s1*cos(t1)+.67*s2*cos(t2)-.56*s3*sin(dot(p,s3)))*.00117;
      ripple+=vec2(sin(86.*p.y+33.*p.x+1.5*swale),cos(112.*p.y+3.7*sin(25.*p.x)))
        *.009*(1.-smoothstep(.004,.019,footprint));
      normal=normalize(normal+(mat3(viewMatrix)*vec3(ripple.x,0.,-ripple.y))
        *(1.-smoothstep(.02,.089,footprint)));
      `).replace('#include <opaque_fragment>',`
      vec3 skyReturn=reflectedLight.indirectDiffuse;
      float sunlit=smoothstep(.12,.6,reflectedLight.directDiffuse.r);
      float twilight=1.-abs(2.*evening-1.);
      outgoingLight+=skyReturn*mix(vec3(-.364,-.133,.261),vec3(-.163,.059,.336),sunlit);
      outgoingLight+=reflectedLight.directDiffuse*vec3(-.057,.063,.213);
      outgoingLight+=skyReturn*vec3(-.018,.254,.737)*twilight;
      outgoingLight+=skyReturn*vec3(.047,.172,.558)*max(0.,evening*2.-1.);
      outgoingLight+=skyReturn*(.039*swale+.023*wind);
      outgoingLight+=mix(vec3(.057,.049,.042),vec3(.012,.019,.033),1.-sunlit)
        *(.59*bank+.42*wind)*clamp(outgoingLight.r*1.32,0.,1.);
      #include <opaque_fragment>`);
  };
  const field=new T.Mesh(new T.PlaneGeometry(300,300),snow);
  field.name="powder";field.rotation.x=-Math.PI/2;field.position.y=.052;field.receiveShadow=true;scene.add(field);
  return snow;
}
function snowflakes(scene,kit){
  const random=seeded(248);
  const g=new T.BufferGeometry(),p=new Float32Array(2520*3);
  for(let i=0;i<p.length;i++)p[i]=(random()-.5)*25;
  g.setAttribute('position',new T.BufferAttribute(p,3));
  const mat=new T.PointsMaterial({map:kit.radial,transparent:true,depthWrite:false,opacity:.66,color:0xfff6fc,size:.052});
  const body=new T.Points(g,mat);scene.add(body);
  return (low,view,t,dt)=>{
    body.visible=!view.cinema?.liftSnow&&view.frame.high<.57&&!inside(view.p.x,view.p.z)&&!(Math.abs(view.p.x)<4&&view.p.z>118&&view.p.z<127);
    if(!body.visible)return;
    g.setDrawRange(0,low?162:view.cinema?1240:678);
    body.position.copy(view.focus);
    if(view.cinema&&!view.cinema.deck)body.position.lerp(view.camera.position,.68);
    mat.size=view.cinema&&!view.cinema.deck?.084:.052;
    if(view.reduce)return;
    for(let i=0;i<p.length;i+=3){
      p[i]+=(.08+.095*Math.sin(t+i%13))*dt;p[i+1]-=(.3+i%19*.037)*dt;
      if(p[i+1]<-8)p[i+1]+=19;
      if(p[i]>12.5)p[i]-=25;
    }
    g.attributes.position.needsUpdate=true;
  };
}
export function winter(scene,renderer,kit,initialLow=false,air=null,terrain=scene){
  const dome=advent?driftingSky(scene):skyDome(scene),snow=snowField(terrain,kit);
  const flakes=advent?snowGarden(scene,dome,air):snowflakes(scene,kit);
  const hemisphere=new T.HemisphereLight(),sun=new T.DirectionalLight(),rim=new T.DirectionalLight(0xffc179,.94);
  rim.position.set(-.98,.91,-.86);
  const points=[new T.PointLight(0xffa942,6,6,2),new T.PointLight(0xffba68,5,7,2)];
  // The copper pendant is a real local key. Preserve the spill onto walls
  // separately so hands can shade the worktop without blacking out the room.
  const pendant=new T.SpotLight(0xffc78a,0,5.64,1.039,.61,2);
  pendant.position.set(cabin.x+.47,2.247,cabin.z);
  pendant.target.position.set(cabin.x+.47,.722,cabin.z);
  pendant.castShadow=true;
  pendant.shadow.mapSize.setScalar(1024);
  pendant.shadow.camera.near=.09;
  pendant.shadow.bias=-.00009;
  pendant.shadow.normalBias=.002;
  pendant.shadow.radius=0;
  pendant.shadow.intensity=.805;
  pendant.shadow.autoUpdate=false;pendant.shadow.needsUpdate=true;
  scene.add(hemisphere,sun,sun.target,rim,...points,pendant,pendant.target);
  points[0].position.set(6.4,2.82,109.36);
  points[1].position.set(-6.17,2.46,100.25);
  const fog=scene.fog=new T.FogExp2(mist[0],.005);
  scene.background=new T.Color();
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  let shadowSize;
  function quality(low){
    const next=Math.min(renderer.capabilities.maxTextureSize,low?1536:3072);
    if(next===shadowSize)return;
    // A resized light.mapSize alone leaves the old depth target allocated.
    shadowSize=next;
    sun.shadow.mapSize.setScalar(next);
    sun.shadow.map?.dispose();sun.shadow.map=null;
    renderer.shadowMap.needsUpdate=true;
  }
  sun.castShadow=true;quality(initialLow);
  sun.shadow.bias=-.000062;sun.shadow.normalBias=.007;
  Object.assign(sun.shadow.camera,{near:.5,far:165,left:-23,right:23,bottom:-23,top:23});
  const tint=new T.Color(),offset=solstice?v(-41,32,46):noel?v(42,37,52):v(60,31,26);
  const garlandLight=[v(.051,1.131,9.947),v(-1.962,1.037,9.599)];
  let blend=0,previous=-1,at=-1;
  function update(view,t,dt,mode,low){
    const m=view.frame.high;
    dome.mesh.visible=m<.96;dome.mesh.position.copy(view.camera.position);
    fog.density=view.cinema?.mist??(.0051*(1-m)+.038/(view.arm+12)*m);
    const x=Math.round(view.focus.x/9)*9,z=Math.round(view.focus.z/9)*9;
    const floor=view.floor??0;
    const ground=Math.round(floor/2)*2;
    const span=view.arm>32?Math.min(147,Math.ceil(view.arm*.56/18)*18):23;
    if(ground!==sun.target.position.y||previous!==span||x!==sun.target.position.x||z!==sun.target.position.z||t-at>(low?.097:.023)){
      if(previous!==span){
        Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span});
        sun.shadow.camera.updateProjectionMatrix();previous=span;
      }
      sun.target.position.set(x,ground,z);sun.position.copy(sun.target.position).add(offset);
      renderer.shadowMap.needsUpdate=true;at=t;
    }
    sun.shadow.intensity=low?.61:.936;
    sun.shadow.radius=low||span>23?0:shadowSize*.0178/(span*2);
    blend+=(mode-blend)*(view.reduce?1:1-Math.exp(-6.5*dt));
    if(Math.abs(mode-blend)<.002)blend=mode;
    const k=blend/2,j=Math.min(1,Math.floor(blend));
    const color=(target,set)=>target.set(set[j]).lerp(tint.set(set[j+1]),blend-j);
    color(dome.uniforms.haze.value,horizon);color(dome.uniforms.topTint.value,skyTop);
    dome.uniforms.level.value=k;scene.background.copy(color(fog.color,mist));
    color(hemisphere.color,fill);color(hemisphere.groundColor,shade);
    hemisphere.intensity=1.64-.74*k;
    sun.intensity=3.61-2.56*k;color(sun.color,key);
    rim.intensity=1.087-.67*k;
    if(advent){
      // Separate the warm key from the cool canopy. Retain a low rim on
      // the wool and a little blue light on the path after sunset.
      hemisphere.intensity=1.448-.819*k;
      sun.intensity=3.98-3.146*k;
      rim.color.set(0xffcf98).lerp(tint.set(0xaccaff),k);
      rim.intensity=1.044-.644*k;
      fog.density*=1.088+.208*k;
      sun.color.set(0xffc69d).lerp(tint.set(0xffa6a0),Math.min(1,2*k)).lerp(tint.set(0x91b8ff),Math.max(0,2*k-1));
    }
    if(noel){
      // Softer cream sunlight by day, a colder narrow rim against the
      // evening windows. Keep the dusk interpolation during the ceremony.
      sun.color.set(0xffe1b5).lerp(tint.set(0xffaba4),Math.min(1,2*k)).lerp(tint.set(0x85acff),Math.max(0,2*k-1));
      hemisphere.intensity=1.23-.658*k;
      sun.intensity=3.55-2.77*k;
      rim.color.set(0xffdfaa).lerp(tint.set(0xb2caff),k);
      rim.intensity=1.18-.51*k;
      sun.shadow.intensity=low?.75:.965;
      fog.density*=.911;
      if(solstice){
        sun.color.set(0xffd79f).lerp(tint.set(0xff9388),Math.min(1,2*k)).lerp(tint.set(0x88afff),Math.max(0,2*k-1));
        hemisphere.intensity=1.065-.55*k;
        sun.intensity=3.94-3.28*k;
        rim.intensity=1.26-.53*k;
        fog.density*=.89;
      }
      // The same panes reflect daylight first and glow through the frosting
      // as the sun goes down. Preserve the interior colour on the night train.
      const indoor=T.MathUtils.smoothstep(k,.025,.86);
      kit.mats.parlour?.color.setRGB(.97+.75*indoor,.91+.51*indoor,.89+.12*indoor);
      kit.mats.display?.color.setRGB(1.04+.913*indoor,.95+.62*indoor,.916+.314*indoor);
    }
    if(view.set){
      fog.density=view.mist;
      pendant.intensity=0;pendant.shadow.autoUpdate=false;
      for(const [i,lamp] of points.entries()){
        const key=view.keys[i];
        lamp.intensity=!key||low?0:key.power*(.26+.74*k);
        if(key)lamp.position.set(key.x,key.y,key.z);
      }
    }else lightStreet(view,low,blend,k,t);
    snow.bumpScale=low?0:.00041;
    if(advent){
      const sheltered=!view.set&&(inside(view.p.x,view.p.z)||(Math.abs(view.p.x)<4&&view.p.z>118&&view.p.z<127));
      const outdoors=!view.cinema?.liftSnow&&m<.52&&!view.inCoach&&(!sheltered||!!view.cinema);
      dome.update(view,dt,low,outdoors);
      flakes(low,view,outdoors);
    }else flakes(low,view,t,dt);
    return blend;
  }
  function lightStreet(view,low,blend,k,t){
    const platform=view.focus.x>14&&view.focus.z>112;
    const baking=inside(view.p.x,view.p.z);
    const forest=Math.abs(view.p.x+6.82)<8&&Math.abs(view.p.z+97.2)<8;
    if(view.p.lift){
      points[0].position.set(-12.35,view.p.lift+2.4,-38.72);
      points[1].position.set(-15.026,view.p.lift+1.884,-36.94);
    }else if(baking){
      points[0].position.set(cabin.x+.47,2.19,cabin.z);
      points[1].position.set(cabin.x+2.57,1.12,cabin.z-2.068);
    }else if(forest){
      const {x,z,face}=view.p;
      points[0].position.set(x+.59*Math.cos(face)+.08*Math.sin(face),.52,z+.59*Math.sin(face)-.08*Math.cos(face));
      points[1].position.set(-8.49,2.515,-99.882);
    }else if(platform){
      points[0].position.set(21.4,2.43,121.43);
      points[1].position.set(24.2,2.94,125.6);
    }else if(Math.abs(view.focus.x-81.5)<10&&Math.abs(view.focus.z-86)<12){
      points[0].position.set(77.85,1.99,84.27);
      points[1].position.set(82.8,2.12,86.35);
    }else if(Math.abs(view.p.x)<5&&Math.abs(view.p.z-11)<5){
      points[0].position.set(.9,1.77,9.961);
      points[1].position.set(-2.39,2.31,9.252);
    }else if(view.focus.z<74){
      points[0].position.set(view.p.x-1.8,2.7,view.p.z+1.5);
      points[1].position.set(8,2.42,16.6);
    }else{
      points[0].position.set(6.4,2.82,109.36);
      points[1].position.set(-6.17,2.46,100.25);
    }
    points[0].intensity=low?0:4.2+7.8*k;points[1].intensity=low?0:4.9+8.1*k;
    points[1].color.set(baking?0xff8c44:0xffba68);
    pendant.intensity=baking&&!low?6.72+blend*.68:0;
    pendant.shadow.autoUpdate=pendant.intensity>0;
    if(baking){
      points[0].intensity=low?6.047+blend*.76:1.149+.32*blend;
      points[1].intensity=5.45+(view.reduce||low?0:.176*Math.cos(11*t)+.178*Math.sin(17*t));
    }
    if(forest)points[0].intensity=low?.8:1.85;
    if(noel&&!baking&&!forest&&!platform&&!view.p.lift){
      const a=view.focus,plaza=Math.hypot(a.x,a.z)<29;
      const atBakery=Math.hypot(a.x+6.6,a.z-99.3)<12;
      if(atBakery||plaza){
        const cue=T.MathUtils.smoothstep(view.streetTime??-1,2.67,3.02);
        // Lights are fixed to the nearest real fixtures, never the viewer.
        // Halos, spot on the snow and the warm sides of the faces agree.
        if(atBakery){
          points[0].position.set(-6.31,2.43,98.92);
          points[1].position.set(-6.15,2.89,105.79);
          points[0].intensity=low?0:solstice?2.18+21.8*k:3.4+14.7*k;
          points[1].intensity=low?0:11.1*k*cue;
        }else{
          const side=a.x>0?1:-1,along=a.z<0?-17:18;
          const tree=Math.min(1,(view.tree?.tiers??0)/2);
          points[0].position.set(6.15*side,2.96,along);
          points[1].position.set(-1.7,2.83,7.06);
          points[0].intensity=low?0:13.7*cue;
          points[1].intensity=low?0:tree*(3.11+(solstice?19.2:9.1)*k);
        }
      }
    }
    if(advent&&view.p.crouch>.001){
      // Low bounce off the mittens close to the snow. The light stays
      // below a visitor's eyes and is restricted to the immediate area.
      const u=view.p.crouch,x=view.p.x,z=view.p.z,a=view.p.face;
      points[1].position.set(x+.51*Math.sin(a)-.462*Math.cos(a),1.174,z-.51*Math.cos(a)-.462*Math.sin(a));
      points[1].color.set(0xffc897);points[1].intensity=(.448+1.68*k)*u;
    }
    if(view.cinema?.key){
      const {key}=view.cinema;
      for(let i=0;i<2;i++){
        const [x,y,z,power]=key[i];
        points[i].position.set(x,y,z);points[i].intensity=low?0:power;
      }
    }
    if(view.p.holding>.0001){
      const weight=view.p.holding;
      for(let i=0;i<2;i++){
        const pulse=i?1.48+1.22*k:1.49+1.014*k;
        points[i].position.lerp(garlandLight[i],weight);
        points[i].intensity=T.MathUtils.lerp(points[i].intensity,low?0:pulse,weight);
      }
    }
  }
  if(advent){update.stats=flakes.stats;update.dispose=dome.dispose;}
  update.quality=quality;
  update.shadowSize=()=>shadowSize;
  return update;
}
