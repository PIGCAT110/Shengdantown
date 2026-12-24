import * as T from 'three';
import {paper,wrap,baubles} from '../advent/parcels.js';
import {noel,solstice as solsticeRidge} from '../advent/enabled.js';
import {treeBase,treeStar,strandOnTree} from '../noel/spruce-trim.js';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {seeded,tau,workshop,group,turned,shape} from './craft.js';
import {pines,deck,bridgeX} from '../world.js';
import {barkAndBanks,fallenTree} from './forest-floor.js';
import {bough} from './grove.js';
import {snowShadow} from './penumbra.js';

const {smoothstep}=T.MathUtils;
const {sin,cos}=Math;
const point=(angle,height,radius)=>[sin(angle)*radius,height,-cos(angle)*radius];
const drift=new T.SphereGeometry(1,32,19);

// Sculpt a continuous ridge outside the playable railway. Three frequencies
// control primary peaks, glacial spurs and smaller facets independently.
function mountains(scene,level){
  const pos=[],indices=[];
  const wave=t=>2/Math.PI*Math.asin(Math.sin(t));
  const n=2304,m=52;
  for(let i=0;i<n;i++){
    const angle=tau*i/n;
    for(let j=0;j<=m;j++){
      const t=j/m,d=1-t;
      const a=angle+.044*sin(4*t+angle*6)+.013*wave(angle*10+2*t)+.007*sin(14*t+angle*37);
      // The low sunset is framed by the bell pavilion across this saddle.
      const sunPass=smoothstep(cos(a-1.83),.69,.976);
      const fang=(a,c,w)=>Math.max(0,1-Math.abs(Math.atan2(sin(a-c),cos(a-c)))/w);
      const crest=49*fang(a,-.108,.253)**1.66+28*fang(a,-.209,.141)
        +16*fang(a,.12,.153)+21*fang(a,2.377,.236)+12*fang(a,2.619,.17)
        +22*fang(a,-2.836,.239);
      const peak=56+crest+13*wave(a*6-1)+7*wave(a*16+.42)+4*wave(a*35)+2*wave(a*74+.2)+1.5*wave(a*127);
      const rim=wave(24*a+12*t)+.77*wave(38*a-8*t)+.484*wave(79*a+18*t)+.31*wave(173*a+17*t)
        +.153*wave(309*a-21*t)+.092*wave(412*a+28*t);
      const h=t*peak*(1-.67*sunPass)+8*(1.26-t*.74)*rim-27*d;
      const r=205+124*t+8*wave(13*a-2*t)+6*wave(6*angle+5*t);
      pos.push(...point(angle,h,r));
      if(j){
        const k=i*(m+1)+j,w=((i+1)%n)*(m+1)+j;
        indices.push(k-1,w-1,w,k-1,w,k);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);
  g.computeVertexNormals();
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{level},
    vertexShader:`
      varying vec3 slope, local;
      void main(){
        local=position;slope=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float level;
      varying vec3 slope, local;
      float grain(vec2 p){
        vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
        h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);
      }
      float rime(vec2 p){
        vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(grain(q),grain(q+vec2(1.,0.)),f.x),
          mix(grain(q+vec2(0.,1.)),grain(q+vec2(1.)),f.x),f.y);
      }
      void main(){
        vec3 tri=normalize(cross(dFdx(local),dFdy(local)));
        if(tri.y<0.)tri=-tri;
        vec3 n=normalize(mix(slope*sign(slope.y),tri,.173));
        // The wind streaks follow the rock beds. World units and a gradual
        // screen-footprint fade keep the fine veins still through an orbit.
        vec2 p=local.xz*vec2(.383,.431)+vec2(.074,-.097)*local.y;
        p+=.69*rime(p*.66);
        float footprint=length(fwidth(p));
        float rough=rime(p)*.55+rime(p*2.01)*.31+.14*rime(p*4.07);
        float cut=(rough-.485)*(1.-smoothstep(.38,1.,footprint));
        float glen=rime(local.xz*.055+.042*local.y)*.77+.23*rough;
        float sun=dot(n,normalize(vec3(.88,.245,.42)));
        float high=smoothstep(8.,79.,local.y);
        float ledge=smoothstep(.37,.77,n.y+high*.167+cut*.67+.236*(glen-.5));
        float light=smoothstep(.287,.638,sun+cut*.385)*smoothstep(18.,71.,local.y+.63*cut);
        light+=.36*smoothstep(.36,.85,n.y)*smoothstep(39.,91.,local.y)*(1.-light);
        float bright=smoothstep(-.4,1.,sun);
        vec3 shadow=mix(vec3(.127,.162,.373),vec3(.491,.577,.908),bright*.26+ledge*.74);
        vec3 day=mix(shadow,mix(vec3(.688,.311,.345),vec3(1.529,1.079,.926),ledge),light);
        vec3 dusk=mix(shadow*vec3(.71,.63,.864),mix(vec3(.531,.23,.37),vec3(1.52,.601,.596),ledge),light*.84);
        vec3 night=mix(vec3(.004,.015,.093),vec3(.156,.36,.955),
          (.296+.704*bright)*(.65*ledge+.47*high*high)+.153*high+.09*cut);
        vec3 c=mix(mix(day,dusk,clamp(level,0.,1.)),night,max(0.,level-1.));
        vec3 haze=mix(mix(vec3(.433,.51,.854),vec3(.36,.30,.62),min(1.,level)),vec3(.028,.075,.289),max(0.,level-1.));
        c*=.963+.076*glen+.19*cut;
        c=mix(c,haze,.057+.504*(1.-high));
        ${solsticeRidge?`
        float blueHour=smoothstep(.81,1.96,level);
        float edge=smoothstep(.43,.82,ledge)*smoothstep(.15,.61,high);
        vec3 crest=vec3(.273,.339,.615)*edge;
        vec3 indigo=c*vec3(.548,.516,.61)+crest*vec3(.61,.561,.46);
        c=mix(c*vec3(.92,.963,1.04),indigo,blueHour);
        `:''}
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  const peaks=new T.Mesh(g,mat);scene.add(peaks);
  // Two lower folded ridges with a serrated treeline, in front of the glacier.
  const rng=seeded(9183);
  const ranges=[];
  for(let i=0;i<2;i++){
    const xyz=[],tone=[],faces=[],steps=1184;
    const top=a=>8+8*i+2*cos(9*a+2*i)+3*sin(6*a+i)+1.85*wave(17*a+6*i)+1.2*wave(33*a)
      -7*smoothstep(cos(a-1.66),.7,.97);
    const vertex=(a,y,r,l)=>{xyz.push(...point(a,y,r));tone.push(l);};
    for(let j=0;j<steps;j++){
      const a=tau*j/steps,h=top(a),r=176+i*34;
      vertex(a,-18,r-19,.77);vertex(a,h,r,1.13+.03*rng());
      const k=2*j,w=2*((j+1)%steps);faces.push(k,w,w+1,k,w+1,k+1);
    }
    for(let j=0;j<steps;j++){
      const a=tau*(j+.44*rng())/steps,h=top(a),r=175+i*34;
      // A continuous set of staggered, drooping skirts at the skyline.
      // Keep their angular size large enough to survive a camera pan.
      const s=1.47+rng()*3.91,b=s*(.192+rng()*.068)/r;
      const l=.72+rng()*.32,lean=.083*b*(rng()-.5);
      for(let layer=0;layer<5;layer++){
        const f=1-layer*.187,y=h-.77+s*layer*.188,k=xyz.length/3;
        const ctr=a+lean*layer,reach=b*f,under=.047+.041*rng();
        const wide=.82+.33*rng(),top=y+s*(.277+.158*f);
        vertex(ctr-reach*wide,y-s*under,r-.17,l);
        vertex(ctr-.51*reach,y+s*.094,r-.28,l+.19);
        vertex(ctr,top,r-.37,l+.31);
        vertex(ctr+.54*reach,y+s*.085,r-.27,l+.18);
        vertex(ctr+reach*(1.88-wide),y-s*.049,r-.12,l);
        vertex(ctr,y,r-.431,l+.091);
        faces.push(k,k+1,k+5,k+1,k+2,k+5,k+2,k+3,k+5,k+3,k+4,k+5);
      }
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geom.setAttribute('tone',new T.Float32BufferAttribute(tone,1));geom.setIndex(faces);
    const sh=new T.ShaderMaterial({
      uniforms:{level,layer:{value:i}},side:T.DoubleSide,
      vertexShader:`
        attribute float tone;varying float tint;
        void main(){tint=tone;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`
        uniform float level,layer;varying float tint;
        void main(){
          vec3 day=mix(vec3(.133,.212,.39),vec3(.237,.312,.57),layer);
          vec3 night=mix(vec3(.007,.018,.089),vec3(.018,.049,.186),layer);
          gl_FragColor=vec4(mix(day,night,smoothstep(-.2,2.,level))*tint,1.);
          #include <colorspace_fragment>
        }`
    });
    const band=new T.Mesh(geom,sh);ranges.push(band);scene.add(band);
  }
  return view=>{
    const p=view.focus;
    const offset=view.set?p.z:0;
    const elevation=view.floor??0;
    peaks.position.set(p.x*.78,elevation,(p.z-offset)*.78+offset);
    peaks.visible=view.frame.high<.94;
    for(const band of ranges){
      band.position.set(p.x*.47,elevation,(p.z-offset)*.47+offset);
      band.visible=peaks.visible;
    }
  };
}

const iceShader={
  uniforms:{
    textureMatrix:{value:null},color:{value:null},tDiffuse:{value:null},
    level:{value:0},reflection:{value:0}
  },
  vertexShader:`
    uniform mat4 textureMatrix;
    varying vec4 reflectUv;
    varying vec3 world;
    varying vec2 disk;
    void main(){
      disk=position.xy;world=(modelMatrix*vec4(position,1.)).xyz;
      reflectUv=textureMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform sampler2D tDiffuse;uniform float level,reflection;
    varying vec4 reflectUv;varying vec3 world;varying vec2 disk;
    float seed(vec2 p){
      vec3 h=fract(p.xyx*vec3(.149,.177,.132));
      h+=dot(h,h.yzx+19.31);
      return fract((h.x+h.z)*h.y);
    }
    float frost(vec2 p){
      vec2 q=floor(p),u=fract(p);u=u*u*(3.-2.*u);
      return mix(mix(seed(q),seed(q+vec2(1.,0.)),u.x),mix(seed(q+vec2(0.,1.)),seed(q+1.),u.x),u.y);
    }
    // The diffuse streaks sit under the clear top layer. The apparent
    // displacement changes with the viewer but the grooves stay on top.
    vec3 stratum(vec2 p,vec3 eye,float footprint){
      vec3 ray=refract(-eye,vec3(0.,1.,0.),.763);
      vec2 at=p+ray.xz*.137/max(.32,-ray.y);
      vec2 flow=mat2(.97,.242,-.242,.97)*at;
      float wide=frost(flow*vec2(.426,.946));
      vec2 w=flow*vec2(.882,5.75)+vec2(.242,.661)*wide;
      float bands=.55*frost(w)+.305*frost(w*2.12)+.145*frost(w*4.36);
      float detail=1.-smoothstep(.026,.174,footprint);
      float crystal=abs(.486-frost(flow*vec2(.838,1.62)+vec2(1.,wide*.319)));
      float stress=1.-smoothstep(.0,.009+.21*footprint,crystal);
      float mist=smoothstep(.58,.92,wide)*smoothstep(.37,.72,bands);
      float haze=.113*mist+.054*stress*mist*detail;
      return vec3(.056,.167,.115)*(wide-.57)
        +vec3(.21,.176,.156)*(bands-.49)*detail+vec3(.9,1.,1.)*haze;
    }
    float scratch(vec2 p,vec2 anchor,float r){
      float span=length(p-anchor);
      float w=max(fwidth(span),.005);
      return (1.-smoothstep(.004,.008+w,abs(span-r)))*min(1.,.018/w);
    }
    void main(){
      vec3 eye=normalize(cameraPosition-world);
      vec2 p=world.xz;
      float edge=length(disk);
      float oil=sin(p.y*3.+.6*sin(p.x*2.))+sin(p.y*1.7+p.x*.78)*.54;
      float creases=sin(p.y*19.+.43*sin(p.x*6.)+.7*oil);
      float glancing=pow(1.-abs(eye.y),2.);
      float footprint=max(length(dFdx(p)),length(dFdy(p)));
      vec3 blue=mix(vec3(.064,.491,.702),vec3(.013,.118,.285),level*.5);
      blue+=stratum(p,eye,footprint)*(.95-.36*level);
      vec3 tint=mix(blue,vec3(.41,.75,.98)*(.9-.33*level),glancing*.58+.21*edge+.056*oil);
      vec3 sky=mix(vec3(.95,.76,.86),vec3(.10,.12,.30),level*.5);
      tint=mix(tint,sky,(1.-reflection)*(.39*glancing+.18*edge+.034*oil));
      if(reflection>0.){
        vec2 uv=reflectUv.xy/reflectUv.w;
        vec2 f=vec2(.00079,.00266)*(1.+1.061*glancing);
        float melt=frost(p*vec2(2.02,5.32)+.22*oil)-.5;
        vec2 st=uv+f*vec2(.33*oil+melt,.58*oil+.43*creases+1.94*melt);
        vec3 r=texture2D(tDiffuse,st).rgb*.36;
        r+=.22*(texture2D(tDiffuse,st+f).rgb+texture2D(tDiffuse,st-f).rgb);
        r+=.10*(texture2D(tDiffuse,st+f*2.).rgb+texture2D(tDiffuse,st-f*2.).rgb);
        tint=mix(tint,min(vec3(2.2),r),reflection*(.21+.497*glancing));
        vec3 spill=texture2D(tDiffuse,st+vec2(0.,f.y*4.)).rgb+
                   texture2D(tDiffuse,st-vec2(0.,f.y*4.)).rgb;
        float amber=smoothstep(.39,1.48,spill.r-spill.b*.82);
        tint+=vec3(.193,.076,.009)*reflection*amber*(.46+.61*glancing);
      }
      float cut=scratch(p,vec2(53.,-43.),10.)+.45*scratch(p,vec2(53.,-43.),10.09);
      cut*=smoothstep(-.25,.8,sin(p.x*.41+p.y*.28));
      float rim=smoothstep(.929,1.,edge+.003*oil+.032*(frost(p*.98)-.43));
      tint=mix(tint,vec3(.728,.896,.986)*(1.-level*.33),.71*rim);
      tint+=(.002*creases+.164*cut)*(1.-level*.34);
      gl_FragColor=vec4(tint,1.);
      #include <colorspace_fragment>
    }`
};

export function frozenPond(scene,renderer,rink=null){
  const pond=new Reflector(new T.CircleGeometry(1,256),{
    textureWidth:1536,textureHeight:864,multisample:0,shader:iceShader
  });
  pond.scale.set(rink?.rx??25,rink?.rz??17.5,1);pond.rotation.x=-Math.PI/2;
  if(!rink)pond.position.set(60,.048,-48);
  const u=pond.material.uniforms,reflect=pond.onBeforeRender,tex=u.tDiffuse.value;
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  // The planar view is only submitted by the main camera's visible draw.
  // Reflector restores the previous render target and shadow flags afterwards.
  pond.onBeforeRender=function(...args){
    if(u.reflection.value>0)reflect.apply(this,args);
  };
  scene.add(pond);
  return {
    update(view,light,low){
      const strength=hdr&&!low&&view.frame.high<.55?1-smoothstep(rink?view.arm:view.camera.position.distanceTo(pond.position),28,38):0;
      u.reflection.value=strength;u.tDiffuse.value=strength>0?tex:null;u.level.value=light;
    },
    dispose(){pond.getRenderTarget().dispose();}
  };
}

// The flat southern entrance is the clear way onto the ice.
function banks(scene,kit){
  const rng=seeded(54),bed=group(scene),b=workshop(bed,kit,true);
  // Drift height and windward overhang vary together. Shade the underside
  // where the hard edge of the lake shows through the compressed powder.
  const pillow=bankPillow(39,24);
  function bankPillow(width,height){
    const pillow=new T.SphereGeometry(1,width,height);  
    const p=pillow.attributes.position,col=[];  
    for(let i=0;i<p.count;i++){  
      const x=p.getX(i),h=p.getY(i),z=p.getZ(i);  
      const wind=.5+.5*sin(4.81*x+.75*z+.64*sin(3.41*z));  
      const lip=h*(.807+.235*wind)+.074*(1-h*h)*sin(x*2.71+z*4.21);  
      p.setXYZ(i,x+.09*z*h,lip,z*(1+.147*wind)-.12*lip);  
      const t=.58+.42*smoothstep(lip,.279,.816);  
      col.push(t*.991,t,Math.min(1,t+.125));  
    }  
    pillow.computeVertexNormals();pillow.setAttribute('color',new T.Float32BufferAttribute(col,3));  
    return pillow;
  }
  kit.mats.shore=kit.mats.snow.clone();kit.mats.shore.vertexColors=true;
  for(let i=0;i<105;i++){
    const a=tau*i/105;
    if(cos(a)>.865)continue;
    const x=60+sin(a)*(25.86+.49*rng()),z=-48+cos(a)*(18.42+.48*rng());
    b.put(pillow,'shore',0xf9fbff,x,-.34,z,1.35+rng()*1.63,.68+rng()*.53,1+rng()*1.45,0,a);
    if(i%6===0){
      b.dot('plain',0x8290a5,x,-.08,z,1.6,.73,1.03,0,a);
      b.put(pillow,'shore',0xf4f9ff,x,.39,z,1.55,.61,1.1,0,a);
    }
  }
  b.finish();
  if(kit.aura)for(const m of bed.children){
    if(m.geometry===pillow)Object.assign(m.userData,{distant:bankPillow(15,10),range:35});
  }
}

function undergrowth(scene,kit){
  // Keep the old drift centre and scale. The silhouette is now smoothly shaded.
  for(const m of scene.children){
    if(!m.isInstancedMesh||m.geometry.type!=='DodecahedronGeometry')continue;
    const g=new T.SphereGeometry(1,20,13);
    g.setAttribute('localOpacity',m.geometry.getAttribute('localOpacity'));
    m.geometry.dispose();m.geometry=g;m.material.flatShading=false;
    if(kit.aura)Object.assign(m.userData,{distant:new T.SphereGeometry(1,10,6),range:21});
  }
  const root=group(scene),b=workshop(root,kit,true);
  barkAndBanks(b,kit);
  b.finish();
  if(kit.aura)for(const m of root.children){
    if(m.name==='bark'&&m.count===25){
      // Preserve the root flare and taper of the original lobed trunk.
      const shape=new T.LatheGeometry([0,.025,.072,.148,.27,.62,1].map(v=>
        new T.Vector2(1.04+.43*Math.exp(-14*v),v)),24);
      Object.assign(m.userData,{distant:shape,range:19});
    }
    if(m.name==='snow'&&m.geometry.type==='SphereGeometry'&&m.count>88)
      Object.assign(m.userData,{distant:new T.SphereGeometry(1,13,8),range:17});
  }
}

function northPass(scene,kit){
  const groupNorth=group(scene),b=workshop(groupNorth,kit,true,true),rng=seeded(7);
  const snow=0xf4f8ff;
  // Keep the surveyed walkway at its original height and feather the verge
  // into low banks along its diagonal.
  const path=new T.Mesh(new T.PlaneGeometry(14,28.8),
    new T.MeshLambertMaterial({color:0xeaf3ff}));
  path.position.set(-4,.037,-93.5);path.rotation.order='YXZ';
  path.rotation.x=-Math.PI/2;path.rotation.y=Math.atan2(8,29);
  path.receiveShadow=true;groupNorth.add(path);
  for(let j=0;j<28;j++)for(const side of [-1,1]){
    const z=-81-j,x=(z+79)*8/29+side*(4.67+rng()*1.44+(side<0&&j>=16&&j<=22?.79:0));
    b.put(drift,'plain',snow,x,-.55,z,2.1+rng(),.88+rng()*.68,2.16+rng(),0,.275);
    if(j%4===0){
      const r=.51+.44*rng();
      b.put(drift,'plain',0x6a7991,x-side*1.34,.19,z,r*1.1,r,r);
      b.put(drift,'plain',snow,x-side*1.34,.77*r,z,1.17*r,.67*r,r);
    }
  }
  const slope=bridgeX(-108)-bridgeX(-130),yaw=Math.atan2(slope,22);
  const pitch=Math.atan2(deck(-130),Math.hypot(22,slope));
  for(let i=0;i<52;i++){
    const z=-108-(i+.5)*22/52;
    b.cube('wood',i%3?0xb47249:0xa76644,bridgeX(z),deck(z)+.012,z,
      4.16,.052,.447,pitch,yaw);
  }
  for(const z of [-108,-114,-120,-126,-134,-144])for(const side of [-1,1]){
    const x=bridgeX(z)+side*2,y=deck(z);
    b.put('pole','post',0x71402a,x,y+.64,z,.135,1.28,.135);
    b.put('pole','copper',0xcda256,x,y+1.31,z,.181,.1,.181);
    b.put('pole','glow',0xffce71,x,y+1.55,z,.15,.43,.15);
    for(let i=0;i<4;i++){
      const a=i*tau/4+.29;
      b.put('pole','plain',0x4a3a37,x+.153*sin(a),y+1.56,z+.153*cos(a),.022,.44,.022);
    }
    b.put('cone','plain',0x3a3e3c,x,y+1.9,z,.262,.272,.262);
    b.put(drift,'plain',snow,x,y+1.943,z,.235,.158,.235);
  }
  // Fallen branch and one small hare off the left shoulder of the trail.
  fallenTree(b);
  if(!kit.aura){
  const animal=group(groupNorth,-8.78,.051,-99.72,.85);
  const a=workshop(animal,kit,false,true);
  a.ball('felt',snow,0,.186,0,.178,.207,.247);
  a.ball('felt',snow,0,.407,.145,.175,.153,.158);
  a.ball('felt',snow,0,.18,-.213,.096,.098,.094);
  a.dot('felt',0xa96259,0,.382,.307,.033,.021,.027);
  for(const s of [-1,1]){
    a.ball('felt',snow,s*.132,.113,-.056,.09,.126,.137);
    a.ball('felt',snow,s*.087,.033,.132,.057,.047,.118);
    a.ball('felt',snow,s*.082,.642,.091,.048,.178,.056,-.43,0,-s*.19);
    a.ball('felt',0xe9b3ae,s*.083,.645,.131,.029,.139,.028,-.43,0,-s*.19);
    a.ball('plain',0x54443d,s*.113,.438,.259,.026,.028,.022);
    a.dot('glow',0xeef2ee,s*.122,.447,.277,.007,.007,.007);
  }
  a.finish();
  b.put('disk','shadow',0x342c41,-8.78,.055,-99.72,.92,1,.8);
  }
  for(let j=0;j<5;j++)for(const side of [-1,1]){
    b.put('disk','shadow',0x334879,-8.78+side*.06+.059*j,.056,-99.31+j*.343,.107,1,.21,0,.21);
  }
  b.finish();
  return view=>{groupNorth.visible=view.focus.z<13||view.frame.high>.05;};
}

function plazaSnow(scene,kit){
  // Shade the two existing surveyed disks directly. This preserves their
  // contact with the snowman's feet and avoids a new coplanar decal.
  for(const m of scene.children){
    if(m.geometry?.type!=='CylinderGeometry'||m.position.x||m.position.z)continue;
    if(m.scale.x===23)m.material.color.setHex(0xd3dce2);
    if(m.scale.x!==22.58)continue;
    m.name='square';
    m.material.color.setHex(0xffffff);
    m.material.map=kit.noise;
    m.material.onBeforeCompile=shader=>{
        snowShadow(shader);
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 p=(vMapUv-.5)*45.16;
        float r=length(p);
        float grains=texture2D(map,p*.51).r;
        float pack=texture2D(map,p*.041).r;
        float drift=sin(.54*p.x+.33*p.y+cos(p.y))*.28+.17*sin(.83*p.y+.59*p.x);
        float path=1.-smoothstep(1.,4.,abs(r-13.6+1.7*drift));
        vec3 snow=mix(vec3(.927,.953,.998),vec3(.758,.818,.935),path);
        snow+=(grains-.91)*.17+(pack-.91)*.32+drift*.051;
        // A pair of inset stone rings showing through patches of trodden snow.
        float band=min(abs(r-8.38),abs(r-20.76));
        float ww=max(fwidth(r),.008);
        float edge=1.-smoothstep(.32,.32+ww,band);
        float arc=atan(p.y,p.x)*(r<11.?12.732395:30.557749);
        float joint=1.-smoothstep(.011,.011+ww,.66*abs(fract(arc)-.5));
        vec3 tile=mix(vec3(.638,.606,.593),vec3(.88,.793,.677),.5+.5*cos(floor(arc+.5)*2.6));
        tile-=.16*joint;
        diffuseColor.rgb*=mix(snow,tile,edge*smoothstep(-.35,.27,drift+(pack-.84)*1.17));`);
    };
  }
}

function plaza(scene,kit){
  plazaSnow(scene,kit);
  if(kit.aura)paper(kit);
  const ornament=kit.aura?baubles(kit):null;
  const base=group(scene),b=workshop(base,kit,true),rng=seeded(379);
  const red=0xd3312a,gold=0xffb841,green=0x176149;
  const trim=noel?treeBase(b,kit):null;
  // Timber edging, brass studs and the parcel ribbon are below the first bough.
  for(let j=0;!noel&&j<24;j++){
    const a=tau*j/24,x=sin(a),z=cos(a);
    b.box('wood',0xab6338,x*6.3,.282,z*6.3,1.61,.492,.303,0,a);
    b.put(drift,'plain',0xf7fbff,x*6.3,.502,z*6.3,.91,.132+rng()*.07,.237,0,a);
    for(const u of [-.619,.619]){
      b.dot('copper',gold,x*6.453+z*u,.31,z*6.453-x*u,.046,.046,.029,0,a);
    }
    b.put(drift,'plain',0xf7fbff,x*5.52,.06,z*5.52,1.18,.51+.14*rng(),.979,0,a);
    if(j%3===1)continue;
    const w=.47+rng()*.61,h=.37+rng()*.85,r=5.34+rng()*.37;
    const ribbon=j%2?gold:0xffe7ba,c=[red,0xd89941,green,0xa52a2e][j%4];
    const y=.401+.5*h;
    if(kit.aura){wrap(b,j,a,y,w,h,r,c,ribbon);continue;}
    b.box('plain',c,x*r,y,z*r,w,h,w,0,a);
    b.box('plain',c,x*r,y+h*.42,z*r,1.06*w,h*.17,w*1.06,0,a);
    b.cube('plain',ribbon,x*r,y,z*r,.13,h*1.04,1.081*w,0,a);
    b.cube('plain',ribbon,x*r,y,z*r,w*1.081,h*1.039,.13,0,a);
    for(const side of [-1,1]){
      b.dot('plain',ribbon,x*r+side*z*.105,y+h*.53+.046,z*r-side*x*.105,.149,.066,.086,0,a,side*.43);
    }
  }
  b.finish();
  const pine=scene.getObjectByName('plaza-star-fir');
  const star=scene.children.find(o=>o.isInstancedMesh&&o.geometry.type==='ExtrudeGeometry'&&o.count===1
    &&Math.abs(o.instanceMatrix.array[13]-17.28)<.01);
  const lit=kit.mats.enamel.clone();
  const lightPoints=new T.PointsMaterial({color:kit.aura?0xffaf39:0xffa72e,map:kit.aura??kit.radial,size:kit.aura?2.37:1.81,opacity:.87,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const crownHalo=new T.Sprite(new T.SpriteMaterial({color:0xffb33d,map:kit.aura??kit.radial,
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,opacity:.82}));
  crownHalo.position.set(0,17.28,0);crownHalo.scale.setScalar(kit.aura?6:4.13);scene.add(crownHalo);
  if(star)star.material=lit;
  const matrix=new T.Matrix4(),layers=[],bulbs=[],sparks=[];
  for(let j=0;j<pine.count;j++){
    pine.getMatrixAt(j,matrix);
    const lights=group(scene),p=workshop(lights,kit,true),centers=[],cord=[];
    if(noel)strandOnTree(p,pine,j,matrix,ornament,centers,trim);
    else{
    const e=matrix.elements,r=Math.hypot(e[0],e[2]),h=e[5],scale=.57+.083*r;
    for(let i=0;i<9;i++){
      const a=tau*i/9,{spread,sag}=bough(a);
      const v=new T.Vector3(1.025*spread*sin(a),sag,1.025*spread*cos(a)).applyMatrix4(matrix);
      const size=(.185+.058*rng())*scale,length=.3*scale+.022*h;
      const {x,y,z}=v;
      p.put('pole','plain',gold,x,y+.072*scale,z,.016,length+.32*scale,.016);
      if(ornament)ornament(p,i,j,x,y-.5*length,z,size,length,a);
      else{
        p.put('pole','plain',gold,x,y-.5*length,z,size*.41,size*.57,size*.41);
        p.put(drift,'enamel',(i+j)%2?red:gold,x,y-.5*length-size,z,size,size,size);
      }
      // Suspend a continuous strand between branch tips. Let the cable
      // sag in the gaps instead of disappearing into the snowy skirt.
      const span=tau/9,end=bough(a+span),segments=j>3?5:7;
      for(let k=0;k<segments;k++){
        const t=k/segments,u=a+span*t;
        const d=1.065*T.MathUtils.lerp(spread,end.spread,t);
        const z0=T.MathUtils.lerp(sag,end.sag,t)+.029-.049*4*t*(1-t);
        const w=new T.Vector3(d*sin(u),z0,d*cos(u)).applyMatrix4(matrix);
        cord.push(w.clone());
        if(k===0)continue;
        const radius=(k%3?.078:.103)*scale;
        w.y-=radius;
        p.dot('plain',0xffde8e,w.x,w.y,w.z,radius,radius*1.13,radius);
        centers.push(w);
      }
    }
    const wire=new T.TubeGeometry(new T.CatmullRomCurve3(cord,true),cord.length*2,.014,6,true);
    p.put(wire,'plain',0x375445,0,0,0,1,1,1);
    }
    p.finish();layers.push(lights);
    const material=lit.clone(),glow=lightPoints.clone();
    bulbs.push(material);sparks.push(glow);
    for(const m of lights.children)if(m.geometry===shape.berry&&m.name==='plain')m.material=material;
    lights.add(new T.Points(new T.BufferGeometry().setFromPoints(centers),glow));
  }
  if(noel&&star)treeStar(star,lit);
  return show=>{
    const level=typeof show==='object'?show.tiers:show?6:0;
    const starLit=typeof show==='object'?show.star:+show;
    const opacity=pine.geometry.attributes.localOpacity;
    lit.emissive.setRGB(6*starLit,3.1*starLit,.69*starLit);
    for(let i=0;i<layers.length;i++){
      const k=T.MathUtils.smoothstep(level-i,0,1);
      bulbs[i].emissive.setRGB(6*k,3.1*k,.69*k);
      sparks[i].visible=k>0;sparks[i].opacity=k*(kit.aura?.67:.87);
      layers[i].visible=opacity.getX(i)>.55;
    }
    if(star)star.visible=layers[layers.length-1].visible;
    crownHalo.material.opacity=(kit.aura?.491:.82)*starLit;
    crownHalo.visible=starLit>0&&layers[layers.length-1].visible;
  };
}

export function alpine(scene,kit,renderer,world=scene){
  const level={value:0},far=mountains(world,level),lake=frozenPond(scene,renderer);
  banks(scene,kit);undergrowth(scene,kit);
  const north=northPass(scene,kit),tree=plaza(scene,kit);
  function update(view,t,light,low,starLit=false){
    level.value=light;far(view);lake.update(view,light,low);north(view);tree(starLit);
  }
  update.horizon=(v,light)=>{level.value=light;far(v);};
  update.dispose=lake.dispose;
  return update;
}
