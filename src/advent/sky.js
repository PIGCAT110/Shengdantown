import * as T from 'three';
import {noel,solstice} from './enabled.js';
import {seeded} from '../corner/craft.js';

// Seamless, stationary value noise. The wind advects the two layers at
// different speeds. Mipmaps keep the distant edge soft on small screens.
function vapour(){
  const n=256,rng=seeded(337),texels=new Uint8Array(n*n);
  for(let i=0;i<n*n;i++)texels[i]=Math.round(255*rng());
  const map=new T.DataTexture(texels,n,n,T.RedFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  return map;
}

const sky=`
  varying vec3 sight;
  uniform vec3 topTint,haze,origin,along,sweep;
  uniform float level,age,travel,seconds,detail;
  uniform sampler2D vapour;
  float value(vec2 p){
    vec2 f=fract(p);
    vec2 uv=(floor(p)+f*f*(3.-2.*f)+.5)/256.;
    return texture2D(vapour,uv,-.75).r;
  }
  float cloud(vec2 p){
    mat2 octave=mat2(1.68,-1.17,1.17,1.68);
    float a=.51*value(p);p=octave*p+12.91;
    a+=.257*value(p);p=octave*p-14.3;
    a+=.134*value(p);p=octave*p+17.15;
    a+=.066*value(p);
    if(detail>.5)a+=.033*value(octave*p);
    else a+=.016;
    return a;
  }
  float h21(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float sq(float x){return x*x;}
  vec3 stars(vec2 p,float density,float limit){
    vec2 cell=floor(p),v=fract(p)-.5;
    float h=h21(cell);
    vec2 a=vec2(h21(cell+27.),h21(cell-13.6));
    float r=length(v-.54*(a-.5));
    float radius=.023+.063*pow(a.x,6.);
    float px=clamp(length(fwidth(p))*.38,.006,.16);
    float softness=max(px,radius);
    float core=exp(-sq(r/softness))*min(1.,radius/softness);
    float fade=smoothstep(limit,1.,h)*density;
    float flicker=.83+.17*sin(seconds*(1.4+2.1*a.y)+a.x*124.);
    vec3 tint=mix(vec3(.56,.79,1.),vec3(1.,.83,.59),a.y);
    return tint*flicker*fade*(core+.062*exp(-sq(r/.146)));
  }
  vec3 meteor(vec3 ray){
    if(age<0. || age>=1.)return vec3(0.);
    // Gnomonic projection fixes the trail to one great circle. Turning a
    // head after ignition cannot pull the star around the screen.
    float w=dot(ray,origin);
    if(w<.4)return vec3(0.);
    float x=dot(ray,along)/w,y=dot(ray,sweep)/w;
    float head=travel*(1.-sq(1.-min(age*1.36,1.)));
    float u=head-x;
    if(u<-.075||u>.65||abs(y)>.08)return vec3(0.);
    float blaze=smoothstep(0.,.062,age)*(1.-smoothstep(.54,.81,age));
    float tail=smoothstep(.015,.23,age)*(1.-smoothstep(.59,1.,age));
    float band=.00135+u*.003;
    float wake=exp(-abs(u)*6.5)*smoothstep(-.004,.008,u)*smoothstep(-.035,.06,x);
    wake*=1.-smoothstep(.28,.57,u);
    vec3 light=vec3(.38,.7,1.)*(.15*exp(-sq(y/.008))+1.76*exp(-sq(y/band)))*wake*tail;
    float ice=h21(vec2(floor(x*410.),1.));
    light+=vec3(.89,.93,1.)*wake*tail*smoothstep(.62,1.,ice)
      *exp(-sq((y-.038*u*(ice-.81))/.0011))*2.;
    float d=length(vec2(u,y));
    light+=blaze*vec3(.58,.79,1.)*(.32*exp(-d*58.)+1.78*exp(-d*118.));
    light+=vec3(3.3,3.17,3.)*exp(-sq(d/.0058))*blaze;
    light+=vec3(.81,.89,1.)*blaze*(exp(-abs(y)*1100.-abs(u)*44.)+exp(-abs(u)*900.-abs(y)*56.));
    return light;
  }
  void main(){
    vec3 d=normalize(sight);
    float height=max(d.y,0.);
    float night=smoothstep(.52,1.,level),dusk=1.-abs(2.*level-1.);
    vec3 sun=normalize(vec3(1.,.132-level*.264,-.126));
    if(${noel})sun=normalize(mix(vec3(${solstice?'-41.,32.,46.':'42.,37.,52.'}),vec3(62.,-9.,-12.),smoothstep(.05,.89,level)));
    float sep=length(d-sun);
    vec3 lower=mix(haze,vec3(1.42,.55,.42),.15*dusk);
    vec3 c=mix(lower,topTint,smoothstep(.027,.46+.079*dusk,height));
    c=mix(c,topTint*vec3(.25,.35,.57),smoothstep(.44,1.1,height)*.74);
    c+=vec3(1.,.47,.216)*exp(-sep*3.18)*(.84+.39*dusk)*(1.-night);
    c+=vec3(.045,.13,.245)*night*exp(-length(d-vec3(-.14,.23,-.93))*2.95);
    vec2 xy=d.xz/(1.14+height);
    float horizon=smoothstep(.075,.235,height);
    c+=(stars(xy*63.,1.76,.854)+stars(xy*114.,.69,.84))*horizon*level*level;
    // A cool moon above the north-east ridge. The lit rim and faint
    // earthshine sit behind both moving cloud decks.
    vec3 luna=normalize(vec3(${noel?'.693,.588,-1.':'.574,.536,-1.'}));
    float moonD=length(luna-d);
    if(night>.0){
      float glow=exp(-moonD*11.);
      float disk=1.-smoothstep(.0285,.03,moonD);
      float shadow=1.-smoothstep(.0292,.0307,length(d-normalize(luna+vec3(.014,.017,.008))));
      c+=night*vec3(.146,.231,.395)*(.617*glow+.697*exp(-moonD*25.));
      c=mix(c,vec3(.083,.147,.269),night*disk*shadow*.84);
      c+=night*disk*(1.-shadow)*vec3(2.77,2.56,2.14);
      ${noel?`float ocean=cloud((d.xy-luna.xy)*103.);
      c=mix(c,vec3(1.07,1.21,1.52)*(.72+.45*ocean),night*disk);`:''}
    }
    ${solstice?`
    // Violet only at the horizon, with a cool wash across the high sky.
    c*=mix(vec3(1.),vec3(.466,.47,.71),night*smoothstep(.16,.67,height));
    c+=night*vec3(.033,.004,.086)*exp(-sq((height-.213)*10.7));
    c+=(stars(xy*85.,1.38,.753)+stars(xy*167.,.64,.72))*horizon*night*.95;
    `:''}
    c+=meteor(d)*night;
    float sunDisk=(1.-smoothstep(.012,.0148,sep))*(1.-smoothstep(.13,.42,level));
    c+=(vec3(3.7,3.1,2.35)*sunDisk+vec3(1.1,.63,.29)*exp(-sep*17.)*(1.-night));

    // Two shallow cloud decks, warm forward scattering and a silver lining.
    vec2 air=d.xz/(height+.155);
    vec2 wind=seconds*vec2(.072,.023);
    vec2 p=air*vec2(2.24,2.91)+vec2(8.65,14.32)-wind;
    float billow=cloud(p);
    float upper=cloud(air*vec2(1.86,4.77)+61.-wind*.48);
    float mass=smoothstep(${noel?'.507,.774':'.38,.75'},billow)*smoothstep(.027,.186,height);
    float wisps=smoothstep(${noel?'.565,.875':'.45,.82'},upper)*smoothstep(.057,.28,height);
    float curl=cloud(p+vec2(.13,.09));
    float ridge=clamp(.52+3.7*(billow-curl)-.61*(billow-.51),0.,1.);
    float rim=exp(-sq((billow-.468)*12.));
    vec3 blue=mix(vec3(.472,.538,.793),vec3(.154,.135,.362),dusk);
    vec3 warm=mix(vec3(1.44,1.078,.969),vec3(1.38,.551,.533),dusk);
    vec3 vap=mix(blue,warm,clamp(.19+ridge*.7+.23*exp(-sep*4.)-.29*height,0.,1.));
    vap=mix(vap,mix(vec3(.017,.032,.112),vec3(.078,.125,.271),ridge),night);
    vap+=rim*mix(vec3(.45,.302,.197),vec3(.035,.061,.121),night)*(.23+.77*exp(-sep));
    vap+=night*vec3(.168,.22,.337)*exp(-moonD*6.57)*(.218+.73*rim);
    c=mix(c,vap,wisps*(.315-.161*night));
    c=mix(c,vap,mass*(.875-.318*night)*(1.-.46*sunDisk));
    ${noel?`float blueAir=(1.-smoothstep(.12,.50,level))*(1.-mass);
    c=mix(c,vec3(.053,.464,.987),blueAir*.339*smoothstep(.08,.64,height));
    c+=vec3(.133,.06,.024)*mass*(1.-level)*smoothstep(.51,.65,billow);
    c+=vec3(.019,.007,.061)*night*exp(-sq((height-.222)*7.3));`:''}
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`;

// Strike only when freely looking around outside. Pick an altitude and
// initial bearing once per meteor. Travel is angular, independent of FPS.
export function shower(){
  const rng=seeded(68178);
  let elapsed=0,next=1.15,duration=1,count=0;
  return (uniforms,dt,enabled,camera)=>{
    if(!enabled){elapsed=0;next=1.15;uniforms.age.value=-1;return;}
    elapsed+=dt;
    if(elapsed>=next){
      count++;
      const v=new T.Vector3();
      camera.getWorldDirection(v);
      const dir=count%3===0?-1:1;
      const fov=Math.tan(camera.fov*Math.PI/360);
      const run=Math.min(1.02,.96*fov*camera.aspect);
      const yaw=Math.atan2(v.x,-v.z)-dir*run*(.57+.18*rng());
      const elevation=T.MathUtils.clamp(Math.asin(v.y)+Math.atan(fov)*(.69+rng()*.139),.338,.99);
      const sn=Math.sin(yaw),cs=Math.cos(yaw);
      const h=Math.sin(elevation),r=Math.cos(elevation);
      const origin=uniforms.origin.value.set(sn*r,h,-cs*r);
      const down=.156+rng()*.126;
      const along=uniforms.along.value.set(dir*cs+down*sn*h,-r*down,dir*sn-down*cs*h).normalize();
      uniforms.sweep.value.crossVectors(origin,along);
      uniforms.travel.value=run;
      duration=1.08+rng()*.46;
      elapsed=0;
      next=count%4===2?1.89:6.4+rng()*5.17;
    }
    uniforms.age.value=count&&elapsed<duration&&next>1.15?elapsed/duration:-1;
  };
}

export function driftingSky(scene){
  const map=vapour(),strike=shower();
  const uniforms={topTint:{value:new T.Color()},haze:{value:new T.Color()},level:{value:0},
    seconds:{value:0},age:{value:-1},origin:{value:new T.Vector3()},along:{value:new T.Vector3()},
    sweep:{value:new T.Vector3()},travel:{value:1},vapour:{value:map},detail:{value:1}};
  const mesh=new T.Mesh(new T.SphereGeometry(456,40,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,vertexShader:`
      varying vec3 sight;
      void main(){sight=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:sky
  }));
  // Render last among opaque surfaces, letting roofs and hills reject the
  // expensive sky pixels before fragment shading.
  mesh.renderOrder=40;mesh.name='winter-stratus';scene.add(mesh);
  return {uniforms,mesh,update(view,dt,low,outdoor){
    if(!view.reduce)uniforms.seconds.value+=dt;
    uniforms.detail.value=low?0:1;
    strike(uniforms,dt,outdoor&&!view.cinema&&!view.reduce&&uniforms.level.value>.96,view.camera);
  },dispose:()=>map.dispose()};
}
