import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {paint,seeded,pi,tau,v} from '../corner/craft.js';
import {smooth} from '../eve/score.js';
import {pulse} from './score.js';

const walnut=()=>paint(768,(ctx,n)=>{
  const rand=seeded(900),data=ctx.createImageData(n,n),p=data.data;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=i*tau/n,y=j+3.1*Math.sin(a*2+j*.051)+1.87*Math.sin(a*6+j*.026)+.65*Math.sin(a*13);
    const d=4*Math.sin(y*.83)+9*Math.cos(y*.27)+6*Math.cos(a*4+y*.136)+13*Math.sin(.05*y)+rand()*21;
    const k=4*(j*n+i);
    p[k]=103+d*1.33;p[k+1]=46+d*.79;p[k+2]=25+d*.5;p[k+3]=255;
  }
  ctx.putImageData(data,0,0);
});
function mesh(group,g,m,x=0,y=0,z=0){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);group.add(o);return o;
}
function beadBand(group,metal,y,r,size,n){
  const beads=new T.InstancedMesh(new T.SphereGeometry(size,10,8),metal,n),m=new T.Matrix4();
  for(let k=0;k<n;k++){
    const a=k*tau/n;
    beads.setMatrixAt(k,m.makeTranslation(Math.sin(a)*r,y,Math.cos(a)*r));
  }
  group.add(beads);
}
function carving(scene,metal){
  const curves=[];
  function vine(points,r){
    const path=new T.CatmullRomCurve3(points.map(([x,y])=>{
      const a=x/.77,rad=.775+(y<-.95?.018:0);
      return v(rad*Math.sin(a),y,rad*Math.cos(a));
    }));
    curves.push(new T.TubeGeometry(path,points.length*5,r,6,false));
  }
  for(const sign of [-1,1]){
    const branch=(x,y,pts,size)=>vine(pts.map(([a,b])=>[sign*(x+a),y+b]),size);
    // A lyre, a pair of scrolling vines and tapered sprigs in relief.
    branch(0,-.887,[[0,-.076],[.062,-.021],[.051,.038],[.075,.075],[.09,.06],[.08,.05]],.008);
    branch(.45,-.887,[[0,-.045],[.131,-.027],[.201,.063],[.258,.062],[.274,.018],[.231,.002],[.227,.03]],.0075);
    branch(.46,-.887,[[0,.034],[.081,.061],[.126,.047],[.126,.012],[.096,.012]],.006);
    branch(.59,-.887,[[0,-.074],[.15,-.049],[.224,.035],[.258,.02],[.242,-.006]],.006);
    for(let j=0;j<6;j++){
      const a=.56+.056*j,b=-.955+.017*j;
      branch(a,b,[[0,0],[.018,.029],[.01,.063],[.034,.032],[0,0]],.0048);
      branch(a,b,[[0,0],[.042,-.017],[.067,-.011],[.039,-.004],[0,0]],.0048);
    }
  }
  vine([[-.064,-.847],[.064,-.847]],.006);
  for(let j=-2;j<=2;j++)vine([[j*.017,-.846],[j*.017,-.956+Math.abs(j)*.012]],.0029);
  mesh(scene,mergeGeometries(curves),metal);
  for(const g of curves)g.dispose();
}
function winding(scene,brass,bronze){
  const mount=new T.Group();
  mount.position.set(.744,-.888,.225);mount.rotation.y=-.55;
  scene.add(mount);
  for(const [x,r,w,m] of [[0,.097,.042,bronze],[.041,.077,.039,brass],[.069,.052,.042,bronze],[.14,.021,.158,brass],[.188,.028,.039,brass]]){
    mesh(mount,new T.CylinderGeometry(r,r,w,36),m,x).rotation.z=pi/2;
  }
  const key=new T.Group();key.position.x=.27;mount.add(key);
  const shape=new T.Shape();
  shape.moveTo(-.065,0);
  shape.bezierCurveTo(-.17,.21,.146,.212,.071,0);
  shape.bezierCurveTo(.146,-.212,-.17,-.21,-.065,0);
  for(const s of [-1,1]){
    const hole=new T.Path();hole.absarc(0,.086*s,.0445,0,tau,true);shape.holes.push(hole);
  }
  mesh(key,new T.ExtrudeGeometry(shape,{depth:.018,bevelThickness:.008,bevelSize:.008,bevelSegments:4,curveSegments:20}),brass,0,0,-.009);
  return key;
}
export function musicBox(scene,kit){
  const grain=walnut();grain.repeat.set(3,.37);
  const wood=new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.006,roughness:.38,
    envMap:kit.metalSky,envMapIntensity:.29});
  const alloy=(color,roughness,metalness)=>new T.MeshStandardMaterial({color,roughness,metalness,
    envMap:kit.metalSky,envMapIntensity:.88});
  const brass=alloy(0xdb893c,.223,.799),bronze=alloy(0x753818,.32,.72),gold=alloy(0xfab359,.239,.72);
  const turn=(pts,m)=>mesh(scene,new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),144),m);
  turn([[0,-1.122],[.84,-1.122],[.879,-1.096],[.878,-1.047],[.836,-1.026],
    [.816,-1.01],[.809,-.983],[.794,-.969],[.781,-.941],[.77,-.897],[.768,-.817],
    [.775,-.798],[.79,-.786],[.79,-.731],[.801,-.714],[.798,-.666],[.766,-.645],[0,-.645]],wood);
  for(const [y,r,d,m] of [[-.657,.776,.019,gold],[-.683,.8,.012,brass],[-.704,.814,.017,bronze],
    [-.75,.793,.009,gold],[-.78,.787,.01,brass],[-.981,.801,.01,brass],[-1.018,.832,.013,bronze],
    [-1.044,.877,.014,gold],[-1.093,.875,.012,bronze],[-1.114,.849,.009,brass]]){
    mesh(scene,new T.TorusGeometry(r,d,10,144),m,0,y).rotation.x=pi/2;
  }
  beadBand(scene,brass,-.731,.798,.016,152);
  beadBand(scene,brass,-1.067,.878,.0175,154);
  carving(scene,brass);
  for(const x of [-.56,.56])for(const z of [-.37,.37]){
    mesh(scene,new T.SphereGeometry(.123,32,18),wood,x,-1.159,z).scale.y=.56;
    mesh(scene,new T.CylinderGeometry(.099,.094,.012,32),bronze,x,-1.194,z);
  }
  const notes=[-.409,-.286,-.163,.163,.286,.409].map(a=>{
    const socket=new T.Group();scene.add(socket);
    socket.rotation.y=a;socket.position.set(.774*Math.sin(a),-.883,.774*Math.cos(a));
    mesh(socket,new T.TorusGeometry(.037,.009,12,32),gold,0,0,.007);
    const gem=mesh(socket,new T.SphereGeometry(.033,28,18),alloy(0x472317,.19,.25),0,0,.009);
    const halo=new T.Sprite(new T.SpriteMaterial({map:kit.radial,transparent:true,blending:T.AdditiveBlending,
      depthWrite:false,fog:false}));
    socket.add(halo);halo.position.z=.058;
    return {gem,halo};
  });
  const key=winding(scene,gold,bronze);
  return (time,song)=>{
    key.rotation.x=-.14+pi*smooth(time,23.12,24.47);
    for(const [k,{gem,halo}] of notes.entries()){
      const n=song[k],age=time*1000-n.at,p=pulse(time*1000,n.at);
      const tint=n.seat?0x81ffe1:0xffab5d;
      gem.material.color.set(age>=0?tint:0x442012);
      gem.material.emissive.set(tint).multiplyScalar(age<0?0:.29+5*p);
      halo.material.color.set(tint);halo.material.opacity=Math.min(1.6,p*2.4);
      halo.scale.setScalar(.31+p*.31);
    }
    return key.rotation.x;
  };
}
