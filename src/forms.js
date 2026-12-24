import * as T from 'three';
import {textureContext} from './advent/enabled.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const pi=Math.PI, tau=pi*2;
export const snow=0xfffaf0, spruce=0x28514d, wood=0x885d48, dark=0x403f42, brass=0xe3a54c;
function gable(){
  const p=new T.Shape();p.moveTo(-.5,0);p.lineTo(0,1);p.lineTo(.5,0);
  return new T.ExtrudeGeometry(p,{depth:1,bevelEnabled:false}).translate(0,0,-.5);
}
function star(){
  const p=new T.Shape();
  for(let i=0;i<10;i++){
    const r=i%2?.225:.5;
    p[i?'lineTo':'moveTo'](Math.sin(i*pi/5)*r,Math.cos(i*pi/5)*r);
  }
  return new T.ExtrudeGeometry(p,{depth:.13,bevelEnabled:false}).translate(0,0,-.065);
}
function bough(){
  const positions=[], idx=[];
  for(const [j,[rad,y]] of [[1,0],[.92,.17],[.58,.45],[.05,1]].entries()){
    for(let i=0;i<16;i++){
      const a=tau*i/16;
      const scallop=i%2?-.12:.035;
      const r=rad*(1+scallop*.7);
      positions.push(Math.sin(a)*r,y-scallop*.48*rad,Math.cos(a)*r);
      if(j){
        const n=j*16+i,k=j*16+(i+1)%16;
        idx.push(n-16,k-16,k,n-16,k,n);
      }
    }
  }
  for(let i=2;i<16;i++)idx.push(0,i,i-1);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setIndex(idx);const flat=geo.toNonIndexed();flat.computeVertexNormals();return flat;
}
const geometries={
  box:new T.BoxGeometry(), soft:new RoundedBoxGeometry(1,1,1,2,.16),
  ball:new T.SphereGeometry(1,18,12), pebble:new T.DodecahedronGeometry(1),
  pole:new T.CylinderGeometry(1,1,1,10),cap:new T.ConeGeometry(1,1,10),
  fir:bough(), gable:gable(),star:star(),ring:new T.TorusGeometry(1,.12,7,24),
  bell:new T.CylinderGeometry(.48,1,1,16),
  plane:new T.PlaneGeometry(1,1).rotateX(-pi/2)
};
const mat=new T.MeshStandardMaterial({roughness:.86});
const diffuse=new T.MeshLambertMaterial({flatShading:true});
const light=new T.MeshBasicMaterial({toneMapped:false});
function canvasMap(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  paint(textureContext(c),w,h);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;return tex;
}
const ao=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasMap(128,128,ctx=>{
  const grad=ctx.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'rgba(25,35,53,.43)');grad.addColorStop(.36,'rgba(47,49,68,.23)');
  grad.addColorStop(1,'rgba(40,59,78,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
})});
export function forms(scene){
  const batches=new Map(), temp=new T.Object3D();
  function emit(type,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,material=diffuse){
    if(!Number.isFinite(color)||![x,y,z,w,h,d].every(Number.isFinite)||Math.max(w,h,d)>300)
      throw Error('Invalid metre-scale shape '+type+' at '+[x,y,z]);
    const key=type+material.id;
    if(!batches.has(key))batches.set(key,{g:geometries[type],material,items:[]});
    temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz,'YXZ');
    temp.scale.set(w,h,d);temp.updateMatrix();
    batches.get(key).items.push([temp.matrix.clone(),new T.Color(color)]);
  }
  const box=(x,y,z,w,h,d,c,yaw=0,pitch=0,roll=0)=>emit('box',c,x,y,z,w,h,d,pitch,yaw,roll);
  const bulb=(x,y,z,w,h,d,c)=>emit('box',c,x,y,z,w,h,d,0,0,0,light);
  const pole=(x,y,z,r,h,c)=>emit('pole',c,x,y,z,r,h,r);
  const ball=(x,y,z,r,c)=>emit('ball',c,x,y,z,r,r,r,0,0,0,mat);
  const shade=(x,z,w,d,y=.059)=>emit('plane',0xffffff,x,y,z,w,1,d,0,0,0,ao);
  function beam([x,y,z],[u,v,q],width,height,c){
    const dx=u-x,dy=v-y,dz=q-z;
    box((x+u)/2,(y+v)/2,(z+q)/2,width,height,Math.hypot(dx,dy,dz),c,Math.atan2(dx,dz),-Math.atan2(dy,Math.hypot(dx,dz)));
  }
  function sign(x,y,z,w,h,yaw,paint){
    const img=canvasMap(768,Math.round(768*h/w),paint);
    const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:img,transparent:true}));
    board.position.set(x,y,z);board.rotation.y=yaw;scene.add(board);
    return board;
  }
  function finish(){
    for(const {g,items,material} of batches.values()){
      const m=new T.InstancedMesh(g,material,items.length);
      m.castShadow=material!==ao&&material!==light;
      m.receiveShadow=m.castShadow;
      items.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color);});
      m.computeBoundingSphere();scene.add(m);
    }
    batches.clear();
  }
  return {emit,box,ball,bulb,shade,pole,beam,finish,sign};
}

// The barefoot origin is shared by the stand-in and the walking doll.
export function doll(hat=0xb13329,coat=0xf4d9ac){
  const group=new T.Group(), materials=new Map();
  function part(parent,type,c,x,y,z,a,b,d){
    if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.93}));
    const m=new T.Mesh(geometries[type],materials.get(c));
    m.position.set(x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;
    parent.add(m);return m;
  }
  const ball=(c,x,y,z,rx,ry,rz)=>part(group,'ball',c,x,y,z,rx,ry,rz);
  const soft=(c,x,y,z,w,h,d)=>part(group,'soft',c,x,y,z,w,h,d);
  const limbs=[];
  for(const s of [-1,1]){
    const leg=new T.Group();leg.position.set(s*.118,.51,0);group.add(leg);
    part(leg,'pole',0x614741,0,-.145,0,.083,.29,.083);
    part(leg,'pole',0x8d5134,0,-.344,0,.095,.245,.095);
    part(leg,'soft',0x523934,0,-.439,-.024,.19,.142,.273);
    part(leg,'pole',snow,0,-.225,0,.101,.059,.101);
    const arm=new T.Group();arm.position.set(s*.185,.867,0);group.add(arm);
    arm.rotation.z=s*.22;
    part(arm,'ball',coat,s*.04,-.134,0,.108,.223,.106);
    part(arm,'pole',wood,s*.04,-.30,0,.10,.032,.10);
    part(arm,'ball',hat,s*.045,-.368,-.015,.088,.095,.088);
    limbs.push({leg,arm,s});
  }
  part(group,'bell',coat,0,.656,0,.303,.504,.223);
  part(group,'pole',0xba8150,0,.419,0,.303,.033,.224);
  ball(coat,0,.82,0,.25,.156,.177);
  ball(0xf7c79d,0,1.126,0,.239,.209,.218);
  ball(0x53382c,0,1.12,.083,.249,.207,.191);
  for(const s of [-1,1]){
    ball(0x322927,s*.084,1.122,-.21,.016,.024,.014);
    ball(0xef997c,s*.132,1.074,-.171,.039,.022,.016);
    ball(0x5d4034,s*.193,1.074,-.09,.052,.094,.055);
    soft(wood,s*.136,.765,.142,.054,.265,.118).rotation.z=-s*.12;
  }
  ball(0xf0ac84,0,1.084,-.22,.025,.019,.022);
  ball(hat,0,1.277,0,.267,.167,.265);
  part(group,'pole',hat,0,1.236,0,.279,.109,.28);
  for(let i=0;i<36;i++){
    const a=i*tau/36;
    ball(hat,Math.sin(a)*.274,1.235,Math.cos(a)*.274,.015,.054,.015);
  }
  ball(hat,0,1.472,0,.079,.078,.079);
  ball(hat,0,.956,0,.269,.093,.225);
  const scarf=soft(hat,.218,.81,.199,.101,.333,.054);scarf.rotation.z=.27;
  soft(0x7c472f,0,.687,.198,.322,.327,.162);
  soft(0xab6841,0,.775,.252,.33,.153,.103);
  for(const s of [-1,1]){
    soft(0x67402e,s*.085,.689,.306,.039,.194,.018);
    soft(brass,s*.085,.684,.32,.052,.039,.012);
  }
  const shadow=part(group,'plane',0xffffff,0,.008,0,1.36,1,1.17);
  shadow.material=ao;shadow.castShadow=false;
  return {group,pose(step,weight){
    for(const {leg,arm,s} of limbs){
      leg.rotation.x=Math.sin(step)*.62*s*weight;
      arm.rotation.x=-Math.sin(step)*.49*s*weight;
    }
    scarf.rotation.z=.29+Math.cos(step)*.07*weight;
  }};
}
