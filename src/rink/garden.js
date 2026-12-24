import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {frozenPond} from '../corner/alpine.js';
import {winterPalette,cabins} from '../frost/outdoors.js';
import {rx,rz} from './course.js';

const {PI,sin,cos}=Math,night=0x303452,snow=0xe6f3ff,amber=0xffce76;
const tau=PI*2;
function buildings(scene,kit,lamps){
  let seed=55;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const {fir,branch,wood:cloth,snow:powder,windows:light}=winterPalette(kit);
  const items={},dummy=new T.Object3D();
  const halo=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 p;
      void main(){
        vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        c.xy+=position.xy*length(instanceMatrix[0].xyz);
        c.z+=.06;p=uv-.5;gl_Position=projectionMatrix*c;
      }`,
    fragmentShader:`varying vec2 p;
      void main(){
        float d=length(p);
        gl_FragColor=vec4(1.,.55,.19,.29*pow(max(0.,1.-2.*d),2.4));
      }`});
  const types={base:[new T.BoxGeometry(),powder],box:[new T.BoxGeometry(),cloth],soft:[new RoundedBoxGeometry(1,1,1,2,.11),cloth],
    ball:[new T.SphereGeometry(1,12,8),powder],fir,branch,
    pane:[new T.BoxGeometry(),light],pearl:[new T.SphereGeometry(1,8,6),light],glow:[new T.PlaneGeometry(),halo],
  };
  function stamp(type,color,x,y,z,w,h=w,d=w,rot=0,yaw=0){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,yaw,rot,'YXZ');
    dummy.updateMatrix();(items[type]??=[]).push([dummy.matrix.clone(),new T.Color(color)]);
  }
  stamp('base',0xc4d6fb,0,-.38,0,213,.61,213);
  const shore=[];
  for(let j=0;j<13;j++){
    const a=tau*j/13;
    shore.push({x:sin(a)*(rx+10),z:-cos(a)*(rz+10),scale:j?.89+random()*.37:1.32,yaw:-a});
  }
  cabins(scene,kit,shore);
  for(let i=0;i<154;i++){
    const a=tau*(i+random())/154,r=4+random()*24;
    if(r<14&&Math.abs(sin(6.5*a))<.72)continue;
    const x=(rx+r)*sin(a),z=-(rz+r)*cos(a),h=4+random()*8;
    stamp('box',night,x,.87,z,.34,2,.34);
    for(let j=0;j<6;j++){
      const y=h*(.12+j*.146),w=h*(.257-.035*j),s=h*(j===5?.15:.233);
      stamp(r<14?'branch':'fir',j%2?0xf4f9ff:0xffffff,x,y+.46,z,w*1.13,s,w*1.13,0,a+j*2.4);
      if(i%5===0)for(let m=0;m<8;m++)stamp('pearl',amber,x+sin(m*PI/4)*w,y+.68,z+cos(m*PI/4)*w,.074);
    }
  }
  for(let j=0;j<150;j++){
    const a=tau*j/150,x=(rx+1.22)*sin(a),z=(rz+1.19)*cos(a);
    stamp('ball',snow,x,.09,z,1.71,.34+random()*.22,1.52);
  }
  for(let j=0;j<42;j++){
    const a=tau*j/42,x=(rx+.74)*sin(a),z=(rz+.8)*cos(a);
    const tall=j%3===0;
    stamp('box',0x603832,x,.87,z,.225,tall?3.7:2.24,.225);
    stamp('ball',snow,x,tall?3.74:2.085,z,.264,.15,.264);
    if(tall){
      lamps.push({x,y:3.2,z,k:1,power:13});
      stamp('soft',night,x,3.22,z,.77,1,.77);
      stamp('pane',amber,x,3.2,z,.799,.66,.799);
      stamp('glow',amber,x*.984,3.2,z*.984,5.81);
      stamp('ball',snow,x,3.83,z,.63,.28,.61);
    }
    const next=a+tau/42;
    for(let k=0;k<12;k++){
      const v=k/12,f=1-v;
      const u=x*f+v*(rx+.74)*sin(next),w=z*f+v*(rz+.8)*cos(next),y=1.94-2.16*v*f;
      stamp('box',0x704236,u,y,w,.53,.039,.041,0,Math.atan2(rz*sin(a),rx*cos(a)));
      if(k%2===0)stamp('pearl',k%4?0xffb845:0xfff0b5,u,y-.142,w,.119);
      if(k%2===0)stamp('glow',amber,u*.994,y-.142,w*.994,1.39);
    }
  }
  for(const [type,batch] of Object.entries(items)){
    const mesh=new T.InstancedMesh(...types[type],batch.length);
    for(const [i,[m,c]] of batch.entries()){mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);}
    if(type==='branch'||type==='fir')mesh.name='snow-fir';
    if(mesh.material===cloth)mesh.name='wood';
    if(mesh.material===powder)mesh.name='snow';
    mesh.castShadow=mesh.receiveShadow=['box','soft','ball','fir','branch'].includes(type);
    if(type==='base')mesh.receiveShadow=true;
    scene.add(mesh);
  }
}
export function garden(scene,renderer,kit){
  const lamps=[];
  buildings(scene,kit,lamps);
  const pond=frozenPond(scene,renderer,{rx,rz});
  return {lamps,pond,dispose:pond.dispose};
}
