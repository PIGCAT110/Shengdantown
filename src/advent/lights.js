import * as T from 'three';
import {noel,solstice,hearth} from './enabled.js';

// The opaque glass bulbs belong to the objects. This small additive pass
// simulates diffusion in the air and a four-ray glint in the lens. Depth
// testing keeps the points behind opaque scenery. No full-screen flare.
export function lightBeads(scene,lights,tree){
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,2,3,0]);
  const coords=[],hues=[],params=[],tint=new T.Color();
  for(const [x,y,z,r,hex,cue=-1,amount=1,spokes=.0] of lights){
    coords.push(x,y,z);tint.set(hex).multiplyScalar(amount);
    hues.push(tint.r,tint.g,tint.b);params.push(r,cue,spokes,x*.78+y*4.2-z*2.69);
  }
  for(const [name,v,k] of [['bead',coords,3],['hue',hues,3],['params',params,4]])
    g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(v),k));
  g.instanceCount=lights.length;
  const uniforms={clock:{value:0},level:{value:0},cue:{value:-1},simple:{value:0},
    revealTier:{value:new Float32Array(6)},star:{value:0}};
  const m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float level,cue,clock,simple,revealTier[6],star;
      attribute vec3 bead,hue;
      attribute vec4 params;
      varying vec3 radiance;
      varying vec2 p;
      varying float glint;
      void main(){
        vec4 center=modelViewMatrix*vec4(bead,1.);
        float d=-center.z;
        float t=params.y;
        float strength=1.;
        if(t>=20.)strength=t>=26.?star:revealTier[int(t-20.)];
        else if(t>=0.)strength=smoothstep(t,t+.28,cue);
        else strength=.51+.68*level;
        strength*=1.-smoothstep(62.-22.*simple,123.-47.*simple,d);
        float twinkle=.5+.5*sin(clock*(1.45+.63*cos(params.w))+params.w);
        radiance=hue*strength*(.78+.21*twinkle);
        glint=params.z*(.275+1.25*pow(twinkle,4.));
        ${noel?`// Preserve individual filaments along overlapping low wires.
        float small=1.-smoothstep(.55,1.22,params.x);
        radiance*=mix(1.,.62+.23*smoothstep(2.,14.,d),small);
        glint*=1.+.35*small;`:''}
        ${solstice?`
        float lamp=step(.01,t)*(1.-step(20.,t));
        float strand=step(20.,t)*(1.-step(25.99,t));
        radiance*=mix(vec3(1.),vec3(1.18,.79,.46),lamp);
        radiance*=mix(vec3(1.),vec3(1.38,1.04,.71),strand);
        glint+=.44*strand+.29*lamp;
        // Retain the darker metal ribs around glass and the colour of bows.
        radiance*=mix(1.,.765,1.-step(.01,t));
        `:''}
        p=position.xy;
        // A slight bias towards the eye puts the halo on the outer glass
        // face, without pulling it through nearby buildings.
        center.xyz*=1.-min(.08,max(0.,params.x*.27/max(.01,d)));
        center.xy+=p*params.x;
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      varying vec3 radiance;
      varying vec2 p;
      varying float glint;
      void main(){
        float d=dot(p,p);
        float soft=(1.-smoothstep(.51,1.,d))*(.31*exp(-4.95*d)+.81*exp(-24.*d)+1.2*exp(-166.*d));
        vec2 a=abs(p);
        float crossRay=exp(-a.x*166.-a.y*5.2)+exp(-a.y*208.-a.x*4.65);
        vec2 b=abs(mat2(.707,-.707,.707,.707)*p);
        crossRay+=.36*(exp(-b.x*93.-b.y*8.9)+exp(-b.y*93.-b.x*8.9));
        gl_FragColor=vec4(radiance*(soft+glint*crossRay),1.);
        #include <colorspace_fragment>
      }`
  });
  const beads=new T.Mesh(g,m);beads.name='festive-lustre';beads.frustumCulled=false;beads.renderOrder=5;scene.add(beads);
  return (view,low,evening,clock,show)=>{
    uniforms.cue.value=view.streetTime??-1;
    uniforms.level.value=evening;uniforms.clock.value=clock;uniforms.simple.value=+low;
    const opacity=tree.geometry.attributes.localOpacity;
    for(let i=0;i<6;i++)uniforms.revealTier.value[i]=opacity.getX(i)*T.MathUtils.smoothstep((show?.tiers??0)-i,0,1);
    uniforms.star.value=(show?.star??0)*opacity.getX(5);
    beads.visible=view.arm<139;
  };
}

// Fixed cottages and movable houses share one instanced draw. Reserve the
// town's 96 slots plus both previews so moving a house never resizes a VBO.
const wisps=10,extraStacks=96+2;
export function builtChimneys(scene){
  const mesh=scene.getObjectByName('chimney-smoke');
  const g=mesh.geometry,attr=g.getAttribute('chimney'),fixed=g.instanceCount;
  let count=fixed,changed=false;
  return {
    begin(time){
      mesh.userData.townTime=time;
      count=fixed;
    },
    add(vent){
      if(!vent)return;
      const {x,y,z}=vent;
      if(attr.getX(count)!==x||attr.getY(count)!==y||attr.getZ(count)!==z){
        for(let j=0;j<wisps;j++)attr.setXYZW(count+j,x,y,z,j*.1);
        changed=true;
      }
      count+=wisps;
    },
    finish(){
      g.instanceCount=count;
      if(changed)attr.needsUpdate=true;
      changed=false;
    }
  };
}

// Heat in the chimney lifts the plume, the same prevailing wind as the
// cloud deck spreads it. The texture is sampled in the moving frame.
export function chimneys(scene,emitters){
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,2,3,0]);
  const pts=new T.InstancedBufferAttribute(new Float32Array((emitters.length+(hearth?extraStacks:0))*wisps*4),4);
  let count=0;
  for(const [x,y,z] of emitters)for(let n=0;n<wisps;n++)pts.setXYZW(count++,x,y,z,n*.1);
  g.setAttribute('chimney',pts);g.instanceCount=count;
  const uniforms={time:{value:0},night:{value:0}};
  const m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:`
    uniform float time,night;
    attribute vec4 chimney;
    varying vec3 tex;
    varying float k;
    void main(){
      float shift=chimney.x*1.39+chimney.z;
      float age=fract(chimney.w+shift+time*.138);
      float phase=shift+time*.94+chimney.w*6.283;
      vec3 center=chimney.xyz+vec3(.11*age+1.56*age*age+.141*age*sin(phase*2.),age*4.51,.379*age*cos(phase));
      vec4 clip=modelViewMatrix*vec4(center,1.);
      k=smoothstep(0.,.138,age)*(1.-smoothstep(.26,1.,age))*(1.-smoothstep(70.,138.,-clip.z));
      clip.xy+=(.347+age*1.57)*position.xy;
      tex=vec3(position.xy,phase);
      gl_Position=projectionMatrix*clip;
    }`,fragmentShader:`
    varying vec3 tex;
    varying float k;
    uniform float night;
    void main(){
      vec2 p=tex.xy;
      float edge=dot(p,p)+.127*sin(tex.z+7.1*p.x+sin(p.y*6.))+.084*cos(8.*p.y+tex.z);
      float alpha=.229*k*exp(-max(0.,edge)*3.91)*(1.-smoothstep(.54,1.,dot(p,p)));
      gl_FragColor=vec4(mix(vec3(1.41,1.19,1.05),vec3(.416,.42,.72),night),alpha);
      #include <colorspace_fragment>
    }`
  });
  const p=new T.Mesh(g,m);p.frustumCulled=false;p.name='chimney-smoke';scene.add(p);
  return (view,low,evening,clock)=>{
    if(!hearth||!view.reduce)uniforms.time.value=p.userData.townTime??clock;
    uniforms.night.value=evening;
    p.visible=(hearth||!low)&&view.arm<122;
  };
}
