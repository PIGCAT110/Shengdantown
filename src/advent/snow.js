import * as T from 'three';
import {noel,solstice} from './enabled.js';
import {seeded,tau} from '../corner/craft.js';

// A dendrite is built from bevelled prisms with a translucent hexagonal
// centre. Each side of a branch catches a different part of the sky.
export function dendrite(fern=true,macro=false){
  const pos=[],kind=[];
  function tri(a,b,c,k){
    for(const v of [a,b,c]){pos.push(...v);kind.push(k);}
  }
  for(let j=0;j<6;j++){
    const a=j*tau/6,sn=Math.sin(a),cs=Math.cos(a);
    const at=(x,y,z=0)=>[x*cs-y*sn,x*sn+y*cs,z];
    function shard(x,y,u,v,r,needle=false){
      const w=Math.hypot(u-x,v-y),dx=-(v-y)/w*r,dy=(u-x)/w*r;
      const start=at(x,y,.009),end=at(u,v,.009);
      const p=needle?.481:.177,q=needle?.481:.768;
      const ridge=at(x+(u-x)*.47,y+(v-y)*.47,r*.77);
      for(const side of [-1,1]){
        const b=at(x+(u-x)*p+dx*side,y+(v-y)*p+dy*side);
        const c=at(x+(u-x)*q+dx*side,y+(v-y)*q+dy*side);
        tri(start,b,ridge,.62);
        if(!needle)tri(b,c,ridge,.283);
        tri(ridge,c,end,.749);
        const l=at(x+(u-x)*p+dx*side*.75,y+(v-y)*p+dy*side*.75,r*.39);
        const h=at(x+(u-x)*q+dx*side*.75,y+(v-y)*q+dy*side*.75,r*.39);
        tri(start,l,b,1);
        tri(h,end,c,1);
        if(!needle){tri(l,h,c,.96);tri(c,b,l,1);}
      }
    }
    // A trapped hexagonal air pocket and small faceted buds are only
    // resolved by a crystal in the near focus plane.
    function bud(x,y,r){
      const crown=at(x,y,r*.91);
      for(let i=0;i<6;i++){
        const arc=k=>at(x+r*Math.cos(tau*k/6),y+r*Math.sin(tau*k/6),.006);
        tri(arc(i),arc(i+1),crown,[.17,.83,.51,1,.347,.712][i]);
      }
    }
    if(macro){
      tri(at(0,0,.046),at(.102,0,.023),at(.051,.0883,.023),.357);
      tri(at(.102,0,.023),at(.159,0,.06),at(.051,.0883,.023),.815);
      tri(at(.159,0,.06),at(.0795,.1377,.06),at(.051,.0883,.023),.198);
      shard(.162,0,.081,.14,.017);
      shard(.311,0,.496,.19,.018);
      shard(.311,0,.496,-.19,.018);
      for(const s of [-1,1]){
        for(const [x,y,r] of [[.656,.271,.037],[.76,.217,.03],[.824,.134,.026],[.514,.224,.019]])
          bud(x,y*s,r);
        shard(.802,.05*s,.949,0,.014);
      }
    }else tri(at(0,0,.041),at(.17,0),at(.085,.1472),.431);
    shard(.014,0,.83,0,.041);
    shard(.695,0,1,0,.068,true);
    shard(.179,0,.0895,.155,.027);
    shard(.318,0,.159,.2754,.023);
    shard(.179,0,.213,.123,.021);
    for(const side of [-1,1]){
      const s=side;
      shard(.393,0,.654,.273*s,.036);
      shard(.527,0,.759,.221*s,.029);
      shard(.661,0,.825,.134*s,.024);
      if(fern){
        shard(.491,.098*s,.514,.224*s,.019);
        shard(.583,.19*s,.604,.298*s,.025,true);
        shard(.637,.108*s,.74,.119*s,.018);
        shard(.201,0,.394,.168*s,.025);
      }else shard(.741,.207*s,.842,.288*s,.052,true);
    }
  }
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('cut',new T.Float32BufferAttribute(kind,1));
  g.computeVertexNormals();return g;
}

// Wrap at the edge of a cube in WORLD coordinates. The centre follows the
// lens, but each flake keeps its own course, including during camera pans.
const course=`
  uniform float seconds,level,groundHeight;
  attribute vec4 drift;
  vec3 path(vec3 start,float side){
    float t=seconds*drift.z;
    float phase=drift.x;
    vec3 wind=vec3(.171*seconds+.23*sin(phase+t*.91)+.037*sin(2.7*t+phase),
      -t+.027*sin(phase+2.6*t),.046*seconds+.155*cos(phase+t*1.32));
    return (fract((start+wind-cameraPosition)/side+.5)-.5)*side;
  }
  vec3 view(vec3 p){return mat3(viewMatrix)*p;}
  float volume(vec3 p,float edge){
    float r=length(p)/edge;
    float height=p.y+cameraPosition.y-groundHeight;
    return (1.-smoothstep(.74,1.,r))*smoothstep(.077,.22,height);
  }`;

const gemVertex=course+`
  attribute vec3 seed;
  attribute float cut;
  varying vec4 ice;
  mat2 spin(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
  void main(){
    vec3 rel=path(seed,7.2),cen=view(rel);
    float depth=-cen.z;
    float t=seconds*drift.z;
    float k=volume(rel,3.57)*smoothstep(.334,.82,depth);
    // Tilt each crystal gently. The primary six-fold silhouette is visible
    // a little longer than the narrow, edge-on phase.
    float angle=drift.x+t*(.483+.51*drift.y);
    mat2 roll=spin(angle),pitch=spin(.762*sin(t*1.68+drift.x)),yaw=spin(.614*cos(t*1.4+drift.x));
    vec3 p=position,n=normal;
    if(n.z<0.)n=-n;
    p.xy=roll*p.xy;p.zy=pitch*p.zy;p.xz=yaw*p.xz;
    n.xy=roll*n.xy;n.zy=pitch*n.zy;n.xz=yaw*n.xz;
    vec3 sun=normalize(view(vec3(.91,.42,-.26))+vec3(0.,.1,1.));
    float flash=pow(max(0.,dot(n,sun)),26.);
    float bevel=abs(dot(n,normalize(vec3(.74,.21,.62))));
    vec3 frosty=mix(vec3(.158,.409,.668),vec3(1.46,1.884,2.16),.66*cut+.34*bevel);
    vec3 tint=mix(vec3(1.08,.994,.947),vec3(.83,.959,1.08),level);
    ice=vec4(tint*frosty+3.45*flash,(.34+.61*cut+.21*flash)*k);
    vec3 world=cen+p*drift.w;
    gl_Position=projectionMatrix*vec4(world,1.);
  }`;
const gemPixel=`
  varying vec4 ice;
  void main(){
    gl_FragColor=ice;
    #include <colorspace_fragment>
  }`;

const powderVertex=course+`
  uniform float span;
  uniform vec4 lamp[5];
  varying vec4 pearl;
  varying float blur;
  attribute vec3 seed;
  varying vec2 st;
  void main(){
    vec3 rel=path(seed,span),center=view(rel);
    float z=-center.z;
    float wobble=.5+.5*cos(2.82*seconds*drift.z+drift.x);
    float bloom=pow(wobble,18.);
    float nearLens=1.-smoothstep(.14,1.38,z);
    float radius=drift.w*(1.+.63*bloom)+nearLens*.028;
    float k=volume(rel,span*.491)*smoothstep(.14,.67,z);
    float glaze=k*(.64+.36*wobble)*(.84-.66*nearLens);
    float haze=smoothstep(7.,16.,z);
    vec3 tint=mix(vec3(1.63,1.38,1.23),vec3(.81,1.18,1.68),level);
    float gold=0.;
    for(int i=0;i<5;i++){
      vec3 diff=rel+cameraPosition-lamp[i].xyz;
      float height=clamp(-diff.y,0.,3.);
      diff.xz/=(.54+height*.39);
      gold+=lamp[i].w*max(0.,1.-dot(diff,diff)*.128)*(1.-smoothstep(.33,1.11,diff.y));
    }
    tint=mix(tint,vec3(2.66,1.372,.342),clamp(gold*1.13,0.,1.));
    pearl=vec4(tint*(1.+bloom*1.41+gold),glaze*(.89-.41*haze));
    blur=nearLens;
    st=position.xy;
    gl_Position=projectionMatrix*vec4(center.xy+st*radius,center.z,1.);
  }`;
const powderPixel=`
  varying vec2 st;
  varying vec4 pearl;
  varying float blur;
  void main(){
    float r2=dot(st,st);
    float core=exp(-10.*r2)+.22*exp(-3.*r2);
    float disk=.76*(1.-smoothstep(.37,.98,r2))+.14*exp(-56.*(r2-.58)*(r2-.58));
    gl_FragColor=vec4(pearl.rgb,pearl.a*mix(core,disk,blur));
    #include <colorspace_fragment>
  }`;


// Occasional larger plate in the near focal plane. The camera supplies a
// spawning volume only. From that instant even a rapid pan leaves the flake
// where it was, with a slow precession and a little lateral drift.
function flyby(parent,seconds,level){
  const rng=seeded(17267),group=new T.Group(),g=dendrite(true,true);
  parent.add(group);group.visible=false;group.name='one-near-crystal';
  g.instanceCount=1;
  const alpha={value:0},pulse={value:0};
  const shell=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    uniforms:{alpha,level,pulse},
    vertexShader:`
      attribute float cut;
      uniform float alpha,level,pulse;
      varying vec4 jewel;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        vec3 n=normalize(normalMatrix*normal);
        if(n.z<0.)n=-n;
        float rim=smoothstep(.72,.99,cut);
        float sun=pow(max(0.,dot(n,normalize(vec3(-.52,.53,.63)))),19.);
        float q=dot(n,vec3(.39,-.72,.58));
        float spec=pow(.5+.5*cos(q*15.+position.x*3.+pulse),9.);
        float cleft=.394+.382*q;
        vec3 blue=vec3(.014,.052,.129);
        vec3 face=mix(blue,vec3(.41,.82,1.38),cleft*cut+.267*spec);
        face=mix(face,vec3(1.93,2.25,2.81),rim*.96);
        face+=vec3(1.,1.04,1.17)*(3.72*sun+1.06*spec);
        jewel=vec4(face*mix(vec3(1.055,.994,.944),vec3(1.),level),
          alpha*(.713+.197*rim+.089*spec));
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec4 jewel;
      void main(){gl_FragColor=jewel;
        #include <colorspace_fragment>
      }`
  });
  const flake=new T.Mesh(g,shell);group.add(flake);flake.renderOrder=8;
  const spark=[],angle=[];
  for(let j=0;j<6;j++)for(const d of [.335,.674,.94]){
    const a=j*tau/6;
    spark.push(d*Math.cos(a),d*Math.sin(a),.02);angle.push(j*2.5+d*17);
  }
  const dots=new T.BufferGeometry();
  dots.setAttribute('position',new T.Float32BufferAttribute(spark,3));
  dots.setAttribute('phase',new T.Float32BufferAttribute(angle,1));
  const glints=new T.Points(dots,new T.ShaderMaterial({
    uniforms:{alpha,pulse},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute float phase;
      uniform float alpha,pulse;
      varying float luma;
      void main(){
        float f=pow(.5+.5*sin(2.43*pulse+phase),14.);
        luma=f*alpha;
        gl_PointSize=2.+18.*f;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying float luma;
      void main(){
        vec2 p=abs(gl_PointCoord-.5);
        float glint=1.3*exp(-length(p)*22.)+exp(-50.*p.x-8.*p.y)+exp(-50.*p.y-8.*p.x);
        gl_FragColor=vec4(vec3(2.74,3.04,3.71)*glint*luma,1.);
        #include <colorspace_fragment>
      }`
  }));
  glints.renderOrder=9;group.add(glints);
  const start=new T.Vector3(),cameraAt=new T.Vector3(),lateral=new T.Vector3(),forward=new T.Vector3();
  const facing=new T.Quaternion(),turn=new T.Euler(),spin=new T.Quaternion(),temp=new T.Vector3();
  let epoch=-1,lens,born=-10,spawn=.48,span=3.1,size=.09,drop=.4,side=1,angle0=0;
  const visible=()=>{
    if(!group.visible)return null;
    const ndc=temp.copy(group.position).project(lens);
    return {age:(seconds.value-born)/span,point:group.position.toArray(),radius:size,alpha:alpha.value,
      ndc:ndc.toArray(),inFrame:Math.max(Math.abs(ndc.x),Math.abs(ndc.y),Math.abs(ndc.z))<=1};
  };
  function update(view,outdoor,low){
    const cam=view.camera,t=seconds.value;
    if(!outdoor||view.cinema||view.reduce||view.high||view.changing){
      group.visible=false;spawn=t+.56;born=t-20;return;
    }
    lens=cam;
    if(epoch!==view.p.epoch||cam.position.distanceToSquared(cameraAt)>5.76){
      epoch=view.p.epoch;
      group.visible=false;born=t-20;spawn=t+.56;cameraAt.copy(cam.position);
    }
    if(t>=spawn){
      born=t;span=2.87+1.46*rng();
      spawn=t+span+(low?4.84:1.47)+rng()*2.41;
      side=-side;
      angle0=rng()*tau;
      const depth=.846+.242*rng();
      const halfHeight=depth*Math.tan(cam.fov*Math.PI/360),halfWidth=halfHeight*cam.aspect;
      size=Math.min(halfHeight,halfWidth)*(solstice?.05+.047*rng():noel?.081+.052*rng():.156+.081*rng());
      const u=side*(.552+.172*rng());
      facing.copy(cam.quaternion);cameraAt.copy(cam.position);
      lateral.set(1,0,0).applyQuaternion(facing);
      forward.set(0,0,-1).applyQuaternion(facing);
      start.set(halfWidth*u,1.163*halfHeight,-depth).applyQuaternion(facing).add(cameraAt);
      drop=halfHeight*2.38;
    }
    const u=(t-born)/span;
    group.visible=u>=0&&u<1;
    if(!group.visible)return;
    group.position.copy(start).addScaledVector(lateral,.072*Math.sin(tau*u+angle0)-.087*side*u)
      .addScaledVector(forward,.07*Math.cos(3.1*u)-.048*u);
    group.position.y-=drop*(u+.021*Math.sin(2*tau*u));
    temp.copy(group.position).sub(cam.position);
    const depth=temp.dot(forward);
    const smooth=T.MathUtils.smoothstep;
    alpha.value=smooth(u,.018,.176)*(1-smooth(u,.847,1))*
      smooth(depth,.55,.79)*(1-smooth(depth,1.33,2.25))*smooth(group.position.y,.105,.32);
    pulse.value=3.43*(t-born);
    turn.set(.467*Math.cos(tau*u+angle0),.489*Math.sin(5.83*u),angle0+1.38*u*side);
    group.quaternion.copy(facing).multiply(spin.setFromEuler(turn));
    group.scale.setScalar(size);
    group.visible=alpha.value>.005;
  }
  update.stats=visible;return update;
}

export function snowGarden(scene,dome,air){
  const rng=seeded(12190),root=new T.Group(),batches=[];
  root.name='dendrites-and-powder';scene.add(root);
  const {seconds,level}=dome.uniforms,groundHeight={value:0};
  function layer(span,count,lean,r0,r1,gem=false,fern=false){
    const seeds=[],drift=[];
    for(let j=0;j<count;j++){
      seeds.push(rng()*span,rng()*span,rng()*span);
      drift.push(tau*rng(),rng()*2-1,(gem?.214:.356)+rng()*(gem?.35:.54),r0+(r1-r0)*rng()**1.7);
    }
    const g=gem?dendrite(fern):new T.InstancedBufferGeometry();
    if(!gem){
      g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
      g.setIndex([0,1,2,2,3,0]);
    }
    g.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seeds),3));
    g.setAttribute('drift',new T.InstancedBufferAttribute(new Float32Array(drift),4));
    g.instanceCount=count;
    const m=new T.ShaderMaterial({
      depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true,
      uniforms:{seconds,level,groundHeight,span:{value:span},lamp:{value:air.world}},
      vertexShader:gem?gemVertex:powderVertex,fragmentShader:gem?gemPixel:powderPixel
    });
    const o=new T.Mesh(g,m);root.add(o);o.name=gem?'faceted-snow':'powder';
    o.frustumCulled=false;o.renderOrder=gem?8:7;
    batches.push({o,count,lean,gem});
  }
  layer(36,3290,1130,.015,.046);
  layer(12.6,830,339,.01,.032);
  layer(7.2,65,26,.023,solstice?.052:.073,true,true);
  layer(7.2,68,27,.018,solstice?.039:.048,true);
  const close=flyby(root,seconds,level);
  function update(low,view,outdoor){
    groundHeight.value=view.floor??0;
    close(view,outdoor,low);
    root.visible=outdoor;
    for(const {o,count,lean,gem} of batches){
      o.visible=!(gem&&(view.reduce||view.cinema));
      o.geometry.instanceCount=low?lean:count;
    }
  }
  update.stats=()=>({outdoor:root.visible,flakes:root.visible?batches.map(({o})=>o.visible?o.geometry.instanceCount:0):[],
    crystal:close.stats(),wind:seconds.value,meteor:dome.uniforms.age.value,bearing:dome.uniforms.origin.value.toArray()});
  return update;
}
