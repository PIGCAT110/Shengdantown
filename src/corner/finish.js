import * as T from 'three';
import {preparePrograms} from '../hearth/load.js';
import {advent,noel,solstice} from '../advent/enabled.js';

// Resolve the HDR scene once. Local transport uses half resolution, the
// wider glow uses quarter resolution, and the film pass runs at display size.
const vertexShader=`
  varying vec2 st;
  void main(){st=uv; gl_Position=vec4(position.xy,0.,1.);}
`;
const bright=`
  uniform sampler2D beauty;
  uniform vec2 pixel;
  varying vec2 st;
  vec3 sampleGlow(vec2 p){
    vec3 rgb=texture2D(beauty,p).rgb;
    float hi=max(max(rgb.r,rgb.g),rgb.b);
    return min(rgb,vec3(4.))*smoothstep(.86,1.65,hi);
  }
  void main(){
    vec2 d=pixel*1.14;
    gl_FragColor=vec4(.25*(sampleGlow(st+d)+sampleGlow(st-d)+
        sampleGlow(st+vec2(d.x,-d.y))+sampleGlow(st+vec2(-d.x,d.y))),1.);
  }`;
const blur=`
  uniform vec2 stepUV;
  uniform sampler2D source;
  varying vec2 st;
  void main(){
    vec3 c=texture2D(source,st).rgb*.19648255;
    for(int j=0;j<3;j++){
      float r=j==0?1.41176:j==1?3.29412:5.17647;
      float weight=j==0?.296907:j==1?.094470:.010381;
      vec2 b=stepUV*r;
      c+=(texture2D(source,st+b).rgb+texture2D(source,st-b).rgb)*weight;
    }
    gl_FragColor=vec4(c,1.);
  }`;
// Reconstruct geometric normals with the nearer of the two depth slopes.
// A deterministic spiral gathers obscurance and coloured diffuse return
// together. The limited world-space radius keeps distant surfaces separate.
const gather=`
  uniform sampler2D beauty,depth;
  uniform vec2 frustum,pixel,clip;
  // Half-res UV centres fall *on* full-res depth boundaries for even sizes.
  // Use integer fetches, then unproject the actual texel centres, including
  // the spiral. A fractional offset paired with rounded Z produces stripes.
  vec3 viewPoint(ivec2 at){
    float z=texelFetch(depth,at,0).x;
    float d=clip.x/(1.-z*clip.y);
    return vec3(((vec2(at)+.5)*pixel-.5)*d/frustum,-d);
  }
  vec3 localSlope(vec3 p,ivec2 center,ivec2 d,ivec2 last){
    ivec2 plus=min(center+d,last),minus=max(center-d,ivec2(0));
    vec3 a=viewPoint(plus)-p,b=p-viewPoint(minus);
    if(plus==center)return b;
    if(minus==center)return a;
    return abs(a.z)<abs(b.z)?a:b;
  }
  void main(){
    ivec2 last=textureSize(depth,0)-1;
    ivec2 center=min(ivec2(gl_FragCoord.xy)*2,last);
    vec3 p=viewPoint(center);
    float dist=-p.z;
    if(dist>39.||dist<.18){
      gl_FragColor=vec4(.5,.5,.5,min(1.,dist/40.));return;
    }
    vec3 dx=localSlope(p,center,ivec2(1,0),last);
    vec3 dy=localSlope(p,center,ivec2(0,1),last);
    vec3 n=normalize(cross(dx,dy));
    float range=min(.52,.153+.035*dist);
    float oc=0.;vec3 bounce=vec3(0.);
    vec2 dir=vec2(.91651514,.4);
    for(int i=0;i<28;i++){
      float f=(float(i)+.71)/28.;
      float radius=range*(.060+f*f*.96);
      ivec2 uv=clamp(center+ivec2(round(dir*frustum*(radius/dist)/pixel)),ivec2(0),last);
      vec3 delta=viewPoint(uv)-p;
      float l2=dot(delta,delta)+.000002;
      float cs=max(0.,(dot(n,delta)-.00155)*inversesqrt(l2)-.082);
      float visible=(1.-smoothstep(.04,1.36,l2/(range*range)));
      float contact=cs*visible;
      oc+=contact*(1.19-.32*f);
      vec3 seen=min(texelFetch(beauty,uv,0).rgb,vec3(2.15));
      bounce+=seen*contact*(.045+.083*f);
      dir=mat2(-.73736888,.67549029,-.67549029,-.73736888)*dir;
    }
    float fade=1.-smoothstep(19.,39.,dist);
    vec3 gain=vec3(1.)+fade*(min(vec3(.279),bounce*.286)-
      min(.523,oc*.074)*vec3(1.039,1.,.963));
    gl_FragColor=vec4(.5*gain,dist/40.);
  }`;

const film=`
  varying vec2 st;
  uniform sampler2D beauty,depth,glow,indirectLight;
  uniform vec2 pixel,clip,frustum,ratio;
  uniform float amount;
  float linearZ(){
    ivec2 texel=ivec2(floor(gl_FragCoord.xy*ratio));
    float z=texelFetch(depth,texel,0).x;
    return clip.x/(1.-z*clip.y);
  }
  vec3 irradianceAt(float dist){
    if(dist>39.||dist<.18||amount<.01)return vec3(1.);
    // Bilateral upsampling rejects half-res samples across depth edges.
    ivec2 dim=textureSize(indirectLight,0);
    vec2 uv=(gl_FragCoord.xy*ratio+.5)*.5;
    vec3 sum=vec3(.022);float denom=.022;
    float depthK=1./(.012+.0082*dist);
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
      ivec2 at=clamp(ivec2(uv)+ivec2(x,y),ivec2(0),dim-ivec2(1));
      vec4 p=texelFetch(indirectLight,at,0);
      vec2 gap=uv-vec2(at)-.5;
      float dz=abs(dist-40.*p.a);
      float w=exp2(-.87*dot(gap,gap)-depthK*dz);
      sum+=2.*w*p.rgb;denom+=w;
    }
    return sum/denom;
  }
  vec3 printColor(vec3 c){
    // A continuous shoulder: keep the hue of soft snow shadows and
    // gradually desaturate highlights in high-energy windows and metal.
    float peak=max(max(c.r,c.g),c.b);
    #ifdef SOLSTICE
    if(peak>.63){
      float hi=1.-.1369/(peak-.26);
      c=mix(c*(hi/peak),vec3(hi),.432*(1.-exp(-.418*(peak-hi))));
    }
    #else
    if(peak>.71){
      float hi=1.-.29*.29/(peak-.42);
      c=mix(c*(hi/peak),vec3(hi),.52*(1.-exp(-.59*(peak-hi))));
    }
    #endif
    return c;
  }
  void main(){
    // Resolve the scene before the display transform. With two samples on
    // each axis the four taps land on the centres of the source pixels.
    vec3 raw;
    if(ratio.x>1.01){
      vec2 d=.5*pixel*(ratio-1.);
      raw=.25*(texture2D(beauty,st+d).rgb+texture2D(beauty,st-d).rgb
        +texture2D(beauty,st+vec2(d.x,-d.y)).rgb+texture2D(beauty,st+vec2(-d.x,d.y)).rgb);
    }else raw=texture2D(beauty,st).rgb;
    vec3 c=raw*irradianceAt(linearZ());
    c*=vec3(1.009,1.016,1.045)-.064*exp(-4.2*c);
    if(amount>.5)c+=texture2D(glow,st).rgb*.118;
    vec2 corner=(st-.5);
    c*=1.066-.112*dot(corner,corner);
    #ifdef ADVENT
      // Film toe, gentle local saturation and round highlight roll-off.
      float Y=dot(c,vec3(.2126,.7152,.0722));
      c=mix(vec3(Y),c,1.071);
      c*=mix(.864,1.049,smoothstep(.016,.448,Y));
      c+=vec3(.003,.003,.007)*exp(-9.*Y);
      c*=1.023-.34*dot(corner,corner);
    #endif
    #ifdef NOEL
      // Subtle local contrast at native resolution. Clamp highlights before
      // taking differences so the fairylights never acquire a black outline.
      vec3 left=texture2D(beauty,st-vec2(pixel.x,0.)).rgb;
      vec3 right=texture2D(beauty,st+vec2(pixel.x,0.)).rgb;
      vec3 up=texture2D(beauty,st-vec2(0.,pixel.y)).rgb;
      vec3 down=texture2D(beauty,st+vec2(0.,pixel.y)).rgb;
      vec3 detail=raw-(left+right+up+down)*.25;
      c+=.31*clamp(detail,-.16*raw,.24*raw);
      c*=mix(vec3(.923,.953,1.014),vec3(1.042,1.02,.974),smoothstep(.04,.59,Y));
      c+=vec3(.011,.006,.002)*smoothstep(.089,.47,Y);
      // Keep the middle range rich without burning the small brass details.
      float deep=1.-smoothstep(.012,.32,Y);
      c*=vec3(1.042)-vec3(.148,.158,.12)*deep;
      c+=vec3(.0018,.0011,.0023)*deep;
    #endif
    #ifdef SOLSTICE
      // Separate warm reflected light from cool penumbrae, reserving the
      // highlight shoulder for the hottest filaments and moon.
      float warmth=smoothstep(.038,.52,(c.r-c.b)*1.41);
      float ice=smoothstep(.03,.3,c.b-c.r);
      float energy=smoothstep(.18,1.19,Y);
      c=mix(c,c*vec3(1.106,.925,.827),warmth*.74);
      c=mix(c,c*vec3(.816,.875,1.085),ice*(1.-energy)*.83);
      c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.039);
      c*=1.012-.174*dot(corner,corner);
    #endif
    c=printColor(max(c,0.));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`;

export function finishPass(renderer,air=null){
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  const type=hdr?T.HalfFloatType:T.UnsignedByteType;
  const options={type,depthBuffer:false};
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const target=new T.WebGLRenderTarget(1,1,{type,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
  const indirect=new T.WebGLRenderTarget(1,1,options);
  const small=[0,1].map(()=>new T.WebGLRenderTarget(1,1,options));
  const pixel=new T.Vector2(),frustum=new T.Vector2(),clip=new T.Vector2(),size=new T.Vector2();
  const ratio=new T.Vector2(1,1);
  function material(fragmentShader,values){
    const uniforms=Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]));
    return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false});
  }
  const light=material(bright,{beauty:target.texture,pixel});
  const soften=material(blur,{source:null,stepUV:new T.Vector2()});
  const survey=material(gather,{pixel,clip,frustum,depth:target.depthTexture,beauty:target.texture});
  const grade=material(film,{pixel,clip,frustum,ratio,amount:1,indirectLight:indirect.texture,depth:target.depthTexture,beauty:target.texture,glow:small[0].texture});
  if(advent)grade.defines.ADVENT=1;
  if(noel)grade.defines.NOEL=1;
  if(solstice)grade.defines.SOLSTICE=1;
  air?.attach(grade);
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),grade);quad.frustumCulled=false;scene.add(quad);
  const pass=(mat,out)=>{quad.material=mat;renderer.setRenderTarget(out);renderer.render(scene,camera);};
  renderer.info.autoReset=false;
  let oldLow;
  const compile=(world,cam,signal)=>preparePrograms(renderer,world,cam,target,signal);
  function prepare(world,cam,upload,allTiers=false,compiled=false){
    // Compilation alone defers vertex buffers, textures, VAOs and shadow
    // variants to the first camera that sees them. Submit one primitive
    // per geometry into the initial 1px linear-light target. T21 also
    // prepares the hidden cast and scenery in standard and low quality.
    // Never advance a game clock, call a scene action or move the player.
    const previous=renderer.getRenderTarget(),hidden=[],culled=[],ranges=new Map();
    try{
      renderer.setRenderTarget(target);
      if(!compiled)renderer.compile(world,cam);
      if(!upload)return;
      world.traverse(o=>{
        // distanceDetails replaces these CPU templates with a near/far
        // pair. Upload the actual draws only. Don't add hidden lights.
        if(allTiers&&!o.visible&&(o.isLight||o.isInstancedMesh&&o.userData.distant))return;
        if(!o.visible){hidden.push(o);o.visible=true;}
        if(o.frustumCulled){culled.push(o);o.frustumCulled=false;}
        const g=o.geometry;
        if(g&&!ranges.has(g)){
          ranges.set(g,g.drawRange.count);
          g.drawRange.count=Math.min(g.drawRange.count,o.isPoints?1:o.isLine?2:3);
        }
      });
      renderer.render(world,cam);
    }finally{
      for(const o of hidden)o.visible=false;
      for(const o of culled)o.frustumCulled=true;
      for(const [g,count] of ranges)g.drawRange.count=count;
      renderer.shadowMap.needsUpdate=true;
      renderer.setRenderTarget(previous);
    }
  }
  let views=1,time=null;
  function draw(world,cam,low,fine,output=null,area=null,poseTime=null){
    views=area?2:1;time=poseTime;
    if(output)size.set(output.width,output.height);
    else renderer.getDrawingBufferSize(size);
    // Keep the exported PNG at the requested display dimensions. The
    // internal surface has a separate pixel budget, even on 4K screens.
    const limit=renderer.capabilities.maxTextureSize;
    const scale=low||!fine?1:Math.max(1,Math.min(2,limit/size.x,limit/size.y,
      Math.floor(8*Math.sqrt(4920000/(size.x*size.y)))/8));
    // Budget supersampling against the complete canvas. Reuse one half-sized
    // target even when an odd number of physical pixels separates the views.
    if(area)size.set(Math.ceil(size.x/area.cols),Math.ceil(size.y/area.rows));
    const w=Math.round(size.x*scale),h=Math.round(size.y*scale);
    ratio.set(w/size.x,h/size.y);
    if(w!==target.width||h!==target.height||low!==oldLow||
       small[0].width!==Math.ceil(size.x/4)||small[0].height!==Math.ceil(size.y/4)){
      const samples=low?0:Math.min(4,renderer.capabilities.maxSamples);
      if(target.samples!==samples){target.dispose();target.samples=samples;}
      target.setSize(w,h);
      indirect.setSize(Math.max(1,Math.ceil(w/2)),Math.max(1,Math.ceil(h/2)));
      for(const buf of small)buf.setSize(Math.max(1,Math.ceil(size.x/4)),Math.max(1,Math.ceil(size.y/4)));
      pixel.set(1/w,1/h);oldLow=low;
    }
    if(!area?.index)renderer.info.reset();
    renderer.setRenderTarget(target);renderer.render(world,cam);
    clip.set(cam.near,1-cam.near/cam.far);
    frustum.set(cam.projectionMatrix.elements[0]/2,cam.projectionMatrix.elements[5]/2);
    if(!low){
      pass(survey,indirect);
      pass(light,small[0]);
      const u=soften.uniforms;
      u.source.value=small[0].texture;u.stepUV.value.set(1.65/small[0].width,0);pass(soften,small[1]);
      u.source.value=small[1].texture;u.stepUV.value.set(0,1.65/small[0].height);pass(soften,small[0]);
    }
    grade.uniforms.amount.value=low?0:1;
    if(!low)air?.project(cam);
    if(!area)return pass(grade,output);
    renderer.getSize(size);
    renderer.setRenderTarget(null);
    const {x,y,width,height}=area;
    try{
      renderer.setViewport(x,y,width,height);
      renderer.setScissor(x,y,width,height);
      renderer.setScissorTest(true);
      pass(grade,null);
    }finally{
      renderer.setScissorTest(false);
      renderer.setViewport(0,0,size.x,size.y);
    }
  }
  function dispose(){for(const o of [target,...small,indirect,survey,light,soften,grade,quad.geometry])o.dispose();}
  const sampling=()=>({views,time,width:target.width,height:target.height,scale:ratio.x,msaa:target.samples,
    indirect:[indirect.width,indirect.height]});
  return {compile,prepare,draw,dispose,hdr,sampling};
}
