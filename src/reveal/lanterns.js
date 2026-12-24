import * as T from 'three';
import {fixtures,buildings} from '../world.js';
import {shopPoint} from '../eve/camera.js';
import {smooth} from '../eve/score.js';

// Distant light sources become much smaller than a pixel. Draw the glow
// separately from each existing emitter and depth-test it against the town.
export function lanterns({scene,gameBoard,renderer}){
  const root=new T.Points();
  root.visible=false;root.frustumCulled=false;scene.add(root);
  const u={gain:{value:0},px:{value:1},note:{value:0},t:{value:0}};
  root.material.dispose();
  root.material=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,
    vertexShader:`
    uniform float px;
    attribute vec3 lamp;
    varying vec3 v;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*p;
      gl_PointSize=clamp(px*lamp.x*220./max(85.,-p.z),1.,194.);
      v=lamp;
    }`,
    fragmentShader:`
    uniform float gain,note,t;
    varying vec3 v;
    void main(){
      vec2 d=(gl_PointCoord-.5)*2.;float r=length(d);
      float base=exp(-r*r*7.8)*.14+exp(-r*19.)*3.;
      float star=exp(-min(abs(d.x),abs(d.y))*81.)*exp(-r*3.93);
      vec3 c=mix(vec3(1.,.328,.051),vec3(1.,.693,.27),smoothstep(.8,1.,v.z));
      float a=1.+.103*sin(t*1.94+v.y*17.);
      float bloom=v.z>.75?1.+1.54*note:1.;
      gl_FragColor=vec4(c*(base+star*v.z)*a*bloom*v.y*gain*(1.-smoothstep(.72,1.,r)),1.);
    }`
  });
  function set(items){
    const xyz=[],lights=[];
    const add=(x,y,z,size,power,gleam=0)=>{xyz.push(x,y,z);lights.push(size,power,gleam);};
    for(const o of fixtures)if(o.kind==='lamp')add(o.x,3.22,o.z,20,.87,.15);
    for(const b of buildings){
      if(b.kind==='tower')add(b.x,10.7,b.z+b.d/2+.68,45,1.06,.7);
      else for(const s of [-1,1])add(b.x+s*b.w*.234,1.91,b.z+b.d/2+.42,21,.84,.16);
    }
    for(const o of items.filter(o=>!o.packed)){
      if(o.kind==='shop'&&o.opened){
        add(o.x,6.24,o.z,47,1.88,.93);
        for(const s of [-1,1])add(...shopPoint(o,2.7*s,3.07,3.38),24,1.8,.63);
      }else if(o.kind==='lamp')add(o.x,2.32,o.z,24,1.63,.55);
      else if(o.kind==='bench'||o.kind==='den')add(o.x,1.12,o.z,17,1.17,.34);
    }
    for(const side of gameBoard.bulbs||[])for(const p of side)add(p.x,p.y,p.z,9,.86,.21);
    add(0,17.5,.59,78,2.51,1);
    for(let j=0;j<42;j++){
      const a=j*2.4,r=5.8-j*.106;
      add(r*Math.sin(a),2+j*.348,r*Math.cos(a),14,.91,.43);
    }
    for(let j=0;j<47;j++){
      const a=j*Math.PI*2/47;
      add(60+24*Math.sin(a),.39,-48+16.8*Math.cos(a),10,.58,.09);
    }
    root.geometry.dispose();root.geometry=new T.BufferGeometry();
    root.geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    root.geometry.setAttribute('lamp',new T.Float32BufferAttribute(lights,3));
  }
  return {set,draw(t,energy,reduce){
    root.visible=t>11.84;
    if(!root.visible)return;
    u.gain.value=smooth(t,11.84,15.37);
    u.px.value=renderer.domElement.height/601;u.note.value=energy;u.t.value=reduce?0:t;
  }};
}
