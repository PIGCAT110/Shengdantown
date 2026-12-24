import * as T from 'three';
import {smooth} from '../eve/score.js';
import {musicBox} from './music-box.js';
import {displayFrame} from './camera.js';
import {parlour} from './parlour.js';
import {lettering} from './lettering.js';

const glassVertex=`
  varying vec3 local;
  void main(){
    local=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
// Sample the live town resolve through a curved viewing surface. Keep the
// central projection single-valued so the tiny figures do not double.
const glassFragment=`
  varying vec3 local;
  uniform sampler2D town;
  uniform vec2 size;
  uniform float invRadius,raise,phase,seconds,energy,detail,sourceAspect;
  float hash(vec2 u){vec3 p=fract(u.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
  float band(float x,float w){return exp(-abs(x)/w);}
  float glow(vec2 p,vec2 center,vec2 scale){vec2 d=(p-center)/scale;return exp(-dot(d,d));}
  float fleck(vec2 uv,float seed){
    vec2 grid=floor(uv);float h=hash(grid+seed);
    vec2 d=fract(uv)-.5+.44*(vec2(h,hash(grid+8.42))-.5);
    float spot=max(.0015,dot(d,d));
    return smoothstep(.76,1.,h)*.0036/spot*(.66+.31*sin(3.2*seconds+h*55.+grid.y*2.));
  }
  void main(){
    if(local.y<-.65)discard;
    vec2 st=gl_FragCoord.xy/size,ratio=vec2(size.x/size.y,1.);
    vec2 q=(st-vec2(.5,.5+raise))*ratio*invRadius;
    float r=length(q),z=sqrt(max(0.,1.-r*r));
    float edge=1.-z;
    vec2 ray=q*(1.+(.096+.052*detail)*edge*edge);
    vec2 small=vec2(.5)+ray*.5*min(1.,sourceAspect)/vec2(sourceAspect,1.);
    // The film gate changes continuously as the camera crosses the surface.
    vec2 uv=mix(st,small,phase);
    vec3 c=texture2D(town,uv).rgb;
    float lower=1.-smoothstep(-.66,-.32,q.y);
    float veil=smoothstep(.28,.87,q.y);
    vec3 tint=mix(vec3(.045,.095,.26),vec3(.007,.015,.061),veil);
    vec3 blue=mix(pow(c,vec3(1.19,1.21,1.17))*vec3(1.16,1.09,.95),tint,veil*.84);
    blue=mix(blue,vec3(.28,.38,.64),lower*lower*.39);
    blue+=vec3(.04,.095,.18)*pow(edge,2.);
    float dust=fleck(q*46.+vec2(2.,-.83*seconds),4.4)+.6*fleck(q*79.+vec2(.41*seconds,-.55*seconds),1.21);
    blue+=dust*vec3(1.,.836,.56)*(.148+.86*veil+.13*edge);
    c=mix(c,blue,phase);
    float arcs=.30+.57*pow(abs(q.y*.91-q.x*.62),4.);
    float rim=band(1.-r,.008)+.54*band(.976-r,.003)+.23*band(.941-r,.004);
    vec3 reflected=mix(vec3(.27,.515,1.),vec3(1.,.52,.174),smoothstep(.06,.82,abs(q.x-.3)));
    float fresnel=.51*pow(edge,2.8)+.16*band(.965-r,.029);
    vec3 glint=reflected*arcs*(rim+fresnel);
    float spin=.033*cos(seconds*.44);
    vec2 a=mat2(.79,-.61,.61,.79)*q;
    float panel=glow(a,vec2(-.106+spin,.941),vec2(.113,.016))+
      .36*glow(a,vec2(.069+spin,.947),vec2(.026,.006));
    panel+=.63*glow(a,vec2(-.392+spin,.815),vec2(.039,.021));
    glint+=vec3(3.1,2.,.88)*panel;
    glint+=vec3(.26,.45,.96)*glow(q,vec2(.396,.789),vec2(.18,.056))*.43;
    glint+=vec3(.87,.47,.197)*band(r-.885,.011)*band(q.y+.24,.273)*smoothstep(.43,.88,abs(q.x));
    glint+=vec3(.17,.36,.73)*glow(q,vec2(-.831,.04),vec2(.059,.22))*.33;
    glint+=vec3(1.,.58,.18)*glow(q,vec2(.884,.25+spin),vec2(.019,.056));
    glint+=vec3(.84,.38,.121)*band(local.y+.621,.016);
    // A broken window reflection and a warm fire glint around the rim.
    glint+=vec3(.37,.65,1.)*glow(q,vec2(-.62+spin,.56),vec2(.135,.21))*.47*
      smoothstep(.006,.018,abs(q.x+.62-spin+.23*(q.y-.56)))*smoothstep(.006,.02,abs(q.y-.56-.24*(q.x+.62)));
    glint+=vec3(1.,.39,.09)*(.48+.07*sin(seconds*3.3))*glow(q,vec2(.82,.01),vec2(.086,.32));
    glint+=vec3(1.,.51,.147)*energy*(.17*band(r-.968,.041)+.36*lower*lower);
    c+=glint*smoothstep(.0,.73,phase);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`;

export function lookingGlass(game){
  const {renderer,world:scene=game.scene,view,kit}=game;
  const room=new T.Scene(),eye=new T.PerspectiveCamera(30,1,.015,35);
  const size=new T.Vector2(),target=new T.WebGLRenderTarget(1,1,{depthBuffer:false,colorSpace:T.SRGBColorSpace});
  const uniforms=Object.fromEntries(Object.entries({town:target.texture,size,invRadius:.4,raise:0,phase:0,seconds:0,energy:0,detail:1,sourceAspect:1})
    .map(([k,value])=>[k,{value}]));
  const glass=new T.Mesh(new T.SphereGeometry(1,160,112),
    new T.ShaderMaterial({uniforms,vertexShader:glassVertex,fragmentShader:glassFragment}));
  room.add(glass);
  const light=parlour(room,kit),wind=musicBox(room,kit);
  const letters=lettering(renderer);
  const sample={angle:0,radius:0,raise:0,phase:0};
  let print=null;
  function focus(aspect,k,raise,dolly){
    const d=Math.sqrt(1+(k/(2*Math.tan(Math.PI/12)))**2);
    const angle=.088+.027*(1-dolly);
    eye.aspect=aspect;eye.position.set(0,Math.sin(angle)*d,Math.cos(angle)*d);
    eye.lookAt(0,0,0);eye.updateProjectionMatrix();eye.projectionMatrix.elements[9]=-2*raise;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    uniforms.invRadius.value=k;uniforms.raise.value=raise;
  }
  // Resolve the unlettered globe alone with room for the entire key, even
  // on portrait screens. Never read the page, a dialog or the title layer.
  function develop(seconds){
    const {resolve,reject}=print;print=null;
    const w=1500,h=1000,out=new T.WebGLRenderTarget(w,h,{colorSpace:T.SRGBColorSpace});
    try{
      size.set(w,h);focus(w/h,2.55,.058,1);light(w/h,seconds);
      renderer.setRenderTarget(out);renderer.render(room,eye);
      const bytes=new Uint8Array(w*h*4);
      renderer.readRenderTargetPixels(out,0,0,w,h,bytes);
      const page=document.createElement('canvas');page.width=w;page.height=h;
      const ctx=page.getContext('2d'),pixels=ctx.createImageData(w,h);
      for(let row=0;row<h;row++)
        pixels.data.set(bytes.subarray(row*w*4,(row+1)*w*4),(h-1-row)*w*4);
      ctx.putImageData(pixels,0,0);resolve(page);
    }catch(e){reject(e);}
    finally{renderer.setRenderTarget(null);out.dispose();renderer.getDrawingBufferSize(size);}
  }
  function frame(finish,low,fine,state){
    const {time,shot,song,energy}=state;
    const t=shot.t,seconds=view.reduce?0:time;
    renderer.getDrawingBufferSize(size);
    const aspect=size.x/size.y;
    const outer=t>=15.7;
    if(outer){
      target.setSize(size.x,size.y);
      finish.draw(scene,view.camera,low,fine,target);
      const {r,up}=state.inspect??displayFrame(aspect,time,view.reduce);
      const dolly=smooth(t,15.7,25.03);
      const k=.42+(1/r-.42)*dolly;
      const phase=smooth(t,15.7,21.48);
      const raise=up*dolly;
      const values={phase,energy,seconds,detail:+!low,sourceAspect:aspect};
      for(const key in values)uniforms[key].value=values[key];
      Object.assign(sample,{angle:wind(state.inspect?.music??time,song),radius:1/k,raise,phase});
      if(print&&state.inspect)develop(seconds);
      focus(aspect,k,raise,dolly);
      light(aspect,seconds);
      renderer.setRenderTarget(null);
      renderer.render(room,eye);
    }else{
      finish.draw(scene,view.camera,low,fine);
      sample.phase=sample.radius=sample.angle=0;
    }
    if(!state.inspect)letters.draw(state,size,sample,view.reduce);
  }
  function prepare(finish,low,fine){
    // The display shader variants differ from those used for an offscreen
    // texture. Prime both during loading. Clip the display pass to one
    // pixel and clear it before the browser can present anything.
    const old=renderer.getRenderTarget(),clip=renderer.getScissor(new T.Vector4());
    const test=renderer.getScissorTest();
    renderer.getDrawingBufferSize(size);target.setSize(size.x,size.y);
    try{
      finish.draw(scene,view.camera,low,fine,target);
      eye.position.set(0,.53,5);eye.lookAt(0,0,0);
      renderer.setRenderTarget(null);
      renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);
      renderer.render(room,eye);
      letters.prime(size);
      renderer.clear();
    }finally{
      renderer.setScissor(clip);renderer.setScissorTest(test);
      renderer.setRenderTarget(old);
    }
  }
  function dispose(){
    const own=new Set([target,room.background]);
    room.traverse(o=>{
      if(o.geometry)own.add(o.geometry);
      if(o.isInstancedMesh)own.add(o);
      if(o.material){own.add(o.material);if(o.material.map&&o.material.map!==kit.radial)own.add(o.material.map);}
    });
    for(const a of own)a.dispose();letters.dispose();
  }
  game.signal.addEventListener('abort',dispose,{once:true});
  return {frame,prepare,sample,stroke:letters.stroke,reset:letters.reset,
    cover:()=>new Promise((resolve,reject)=>{print?.reject();print={resolve,reject};})};
}
