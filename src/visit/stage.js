import * as T from 'three';
import {makeTown} from '../town.js';
import {doll,brass,spruce,wood} from '../forms.js';
import {random} from '../world.js';
import {props,inside} from './layout.js';
import {room} from './room.js';
import {barriers} from './obstructions.js';
import {View,floorAt} from './camera.js';

function discTexture(){
  const c=document.createElement('canvas');c.width=c.height=96;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
  for(const [p,a] of [[0,1],[.21,.57],[.56,.18],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
  return new T.CanvasTexture(c);
}
function winter(scene){
  const sky=new T.Mesh(new T.SphereGeometry(440,36,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;
      void main(){
        vec3 d=normalize(dir);
        float t=smoothstep(.02,.5,d.y);
        float light=pow(max(dot(d,normalize(vec3(-.5,.13,-1.))),0.),18.);
        vec3 col=mix(vec3(1.,.67,.52),vec3(.36,.41,.76),t);
        col+=vec3(.4,.18,.055)*light;
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.renderOrder=-5;
  const base=new T.Mesh(new T.PlaneGeometry(2200,2200),new T.MeshLambertMaterial({color:0xe7eff7}));
  base.rotation.x=-Math.PI/2;base.position.y=-.8;
  scene.add(sky,base);
  const glow=discTexture();
  const amber=new T.SpriteMaterial({map:glow,color:0xffac50,depthWrite:false,transparent:true,
    opacity:.64,blending:T.AdditiveBlending});
  const pools=new T.MeshBasicMaterial({map:glow,color:0xffc572,depthWrite:false,transparent:true,opacity:.44});
  const circle=new T.PlaneGeometry(6,6);
  for(const {x,z,kind} of props){
    if(kind!=='lamp')continue;
    const light=new T.Sprite(amber);
    light.position.set(x,3.26,z);light.scale.setScalar(2.15);
    const pool=new T.Mesh(circle,pools);
    pool.rotation.x=-Math.PI/2;pool.position.set(x,.073,z);
    scene.add(light,pool);
  }
  const particles=new T.BufferGeometry(),data=new Float32Array(1080*3);
  for(let i=0;i<data.length;i++)data[i]=(random()-.5)*32;
  particles.setAttribute('position',new T.BufferAttribute(data,3));
  const flakes=new T.Points(particles,new T.PointsMaterial({size:.062,color:0xfffcf1,opacity:.9,
    transparent:true,map:glow,depthWrite:false}));
  scene.add(flakes);
  return (view,dt)=>{
    const u=view.frame.high;
    sky.position.copy(view.camera.position);sky.visible=u<.95;
    scene.fog.density=.0076*(1-u)+.065/(view.arm+16)*u;
    flakes.position.copy(view.focus);flakes.visible=u<.6&&!inside(view.p.x,view.p.z);
    if(view.reduce||!flakes.visible)return;
    for(let i=0;i<data.length;i+=3){
      data[i]+=dt*(.06+i%9*.019);
      data[i+1]-=dt*(.42+i%13*.049);
      if(data[i+1]<-8)data[i+1]+=24;
      if(data[i]>16)data[i]-=32;
    }
    particles.attributes.position.needsUpdate=true;
  };
}

// Separate foreground pass keeps the near plane out of the hat and sleeve.
function mittens(hat,coat){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.01,2);
  const key=new T.DirectionalLight(0xffdda1,2.5);key.position.set(-3,4,-3);
  scene.add(new T.HemisphereLight(0xdfe5ff,0x98798b,1.83),key);
  const ball=new T.SphereGeometry(1,26,18),cuff=new T.CylinderGeometry(1,1,1,32);
  const hands=[];
  for(const s of [-1,1]){
    const hand=new T.Group();
    function part(shape,c,x,y,z,a,b,d){
      const mesh=new T.Mesh(shape,new T.MeshStandardMaterial({color:c,roughness:.96}));
      mesh.position.set(x,y,z);mesh.scale.set(a,b,d);hand.add(mesh);return mesh;
    }
    part(ball,coat,0,-.183,.037,.092,.161,.086);
    part(cuff,wood,0,-.089,0,.078,.042,.08);
    part(cuff,hat,0,-.06,0,.079,.049,.08);
    part(ball,hat,0,.017,0,.079,.107,.074);
    part(ball,hat,-s*.071,.019,.016,.037,.058,.041).rotation.z=s*.49;
    for(let i=0;i<30;i++){
      const a=i*Math.PI/15;
      part(ball,hat,.079*Math.cos(a),-.061,.079*Math.sin(a),.006,.025,.006);
    }
    part(cuff,coat,0,-.089,0,.08,.011,.081);
    hand.rotation.set(-.39,0,s*.55);scene.add(hand);hands.push({hand,s});
  }
  return (renderer,view,step,walking)=>{
    const a=view.camera.aspect;
    camera.aspect=a;camera.updateProjectionMatrix();
    for(const {hand,s} of hands){
      const swing=walking&&!view.reduce?.013*Math.sin(step)*s:0;
      const scale=Math.min(.75,a*.61);
      hand.scale.setScalar(scale);
      hand.position.set(s*(a<.9?.153:.224)*a,(a<.9?-.31:-.337)+swing,-.68);
    }
    renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=true;
  };
}
function flag(scene){
  const group=new T.Group(),banner=new T.MeshStandardMaterial({color:0xc83525,side:T.DoubleSide});
  const add=(g,m,x,y,z)=>{
    const shape=new T.Mesh(g,m);shape.position.set(x,y,z);group.add(shape);return shape;
  };
  const metal=new T.MeshStandardMaterial({color:brass});
  add(new T.CylinderGeometry(.045,.062,2.15,12),metal,0,1.08,0);
  add(new T.SphereGeometry(.12),metal,0,2.22,0);
  const cloth=new T.Shape();cloth.moveTo(0,0);cloth.lineTo(1.38,-.37);cloth.lineTo(0,-.82);
  add(new T.ShapeGeometry(cloth),banner,0,2.14,0);
  const rim=new T.MeshBasicMaterial({color:0xffdd86,side:T.DoubleSide});
  add(new T.RingGeometry(.78,.92,44),rim,0,.053,0).rotation.x=-Math.PI/2;
  const cone=add(new T.ConeGeometry(.22,.52,4),rim,0,.092,-1.14);
  cone.rotation.x=-Math.PI/2;
  scene.add(group);
  return state=>{
    group.visible=!!state;
    if(!state)return;
    group.position.set(state.x,floorAt(state.x,state.z),state.z);
    group.rotation.y=-state.yaw;
    rim.color.set(state.error?0xcb3427:state.draft?0xffbf36:0x287861);
  };
}
export function stage(canvas,p,friend,second){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  const scene=new T.Scene();scene.background=new T.Color(0xc0cede);
  scene.fog=new T.FogExp2(0xe1d5e4,.0076);
  scene.add(new T.HemisphereLight(0xd2e0ff,0xb7afcf,1.69));
  const sun=new T.DirectionalLight(0xffd3a1,2.73);
  sun.position.set(-92,102,-78);
  Object.assign(sun.shadow.camera,{left:-161,right:161,top:161,bottom:-161,near:.5,far:355});
  sun.shadow.mapSize.setScalar(4096);sun.shadow.bias=-.00019;sun.shadow.normalBias=.036;
  sun.castShadow=true;scene.add(sun,sun.target);
  const {hero:red}=makeTown(scene,{props,room,minutes:16*60+35});
  const green=doll(spruce,0xbb8052);scene.add(green.group);
  const [me,other]=second?[green,red]:[red,green];
  for(const model of [me,other])model.group.traverse(o=>o.castShadow=false);
  const view=new View(p,barriers(scene));
  const weather=winter(scene),post=flag(scene);
  const drawHands=second?mittens(spruce,0xbb8052):mittens(0xb13329,0xf4d9ac);
  function resize(){
    // On rotation innerWidth can briefly include the previous badge position.
    // Use the actual CSS box, which also sets the perspective aspect ratio.
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
    renderer.setSize(width,height,false);
    view.camera.aspect=width/height;
  }
  resize();
  function pose(body,state){
    body.group.position.set(state.x,floorAt(state.x,state.z),state.z);
    body.group.rotation.y=-state.face;
    body.pose(state.step,state.moving?1:0);
  }
  function render(now,dt,mark){
    view.update(now,dt,mark);
    me.group.visible=view.showBody;
    pose(me,p);pose(other,friend);
    post(mark);
    weather(view,dt);
    renderer.render(scene,view.camera);
    if(view.showGloves)drawHands(renderer,view,p.step,p.moving);
  }
  return {render,resize,view,renderer,scene,me,other};
}
