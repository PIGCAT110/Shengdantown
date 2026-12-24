import * as T from 'three';
import {workshop,group,turned,tau,pi} from './craft.js';
import {bells,swing,knot,snowFigure} from './score.js';
import {snowmanDetails} from '../advent/ornaments.js';
export {tracks} from './prints.js';

const amber=0xffbb57,umber=0x9b511c,bright=0xffde90;
function cord(){
  const saved=[];
  for(let j=0;j<3;j++){
    const path=Array.from({length:125},(_,k)=>{
      const a=tau*(j/3+k/11.5);
      return new T.Vector3(.0095*Math.cos(a),-.079-.659*k/124,.0095*Math.sin(a));
    });
    saved.push(new T.TubeGeometry(new T.CatmullRomCurve3(path),172,.0094,8,false));
  }
  return saved;
}
export function chimes(scene,kit){
  const rope=cord();
  // Turn the casting, rolled lip and pairs of bead mouldings in one
  // profile. Keep the narrow grooves in the silhouette during a swing.
  const shell=turned([[.201,-.427],[.209,-.432],[.216,-.433],[.223,-.43],[.227,-.424],[.227,-.418],
    [.223,-.412],[.201,-.397],[.19,-.384],[.179,-.366],[.17,-.346],
    [.169,-.341],[.173,-.338],[.173,-.335],[.171,-.332],[.165,-.331],[.163,-.329],[.162,-.322],
    [.165,-.32],[.164,-.317],[.16,-.315],[.15,-.266],[.144,-.216],[.138,-.161],
    [.137,-.152],[.14,-.149],[.14,-.145],[.135,-.142],[.132,-.135],[.124,-.121],
    [.112,-.11],[.096,-.1],[.078,-.093],[.061,-.09],[.046,-.088],[.036,-.083],
    [.034,-.069],[0,-.069]],104);
  const inside=turned([[0,-.124],[.092,-.134],[.116,-.17],[.135,-.299],[.15,-.35],[.165,-.38],[.186,-.405],[.208,-.431]],104);
  const shapes=bells.map(({x,y,z},i)=>{
    const body=group(scene,x,y,z),cup=group(scene,x,y+.447,z);
    const b=workshop(cup,kit,false,true);
    cup.scale.set(1.148,1.092,1.148);
    b.put(shell,'copper',amber,0,0,0,1,1,1);
    b.put(inside,'copper',0x68350e,0,0,0,1,1,1);
    for(const [h,r,w] of [[-.409,.199,.052],[-.091,.069,.061]]){
      b.put('ring','copper',bright,0,h,0,r,r,w,pi/2);
    }
    b.put('ring','copper',amber,0,-.048,0,.046,.052,.082,0,pi/2);
    b.put('pole','copper',amber,0,-.27,0,.019,.373,.019);
    b.finish();
    const cordEnd=workshop(body,kit,false,true);
    cordEnd.ball('copper',amber,0,-.048,0,.064,.068,.064);
    rope.forEach((g,j)=>cordEnd.put(g,'felt',[0xd6a769,0xffe6b7,0xffcd91][j],0,0,0,1,1,1));
    cordEnd.ball('knit',i%2?0x397344:0xe52628,0,-.8,0,.087,.087,.087);
    for(const y of [-.712,-.887]){
      cordEnd.put('pole','copper',bright,0,y,0,.04,.048,.04);
      cordEnd.put('ring','copper',amber,0,y+.018,0,.039,.039,.03,pi/2);
    }
    cordEnd.finish();
    const pulse=new T.Sprite(new T.SpriteMaterial({map:kit.radial,color:0xffb32d,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    pulse.scale.setScalar(.984);pulse.position.set(0,-.314,.23);cup.add(pulse);
    return {body,cup,pulse,age:10};
  });
  return {hit(i){shapes[i].age=0;},
    update(dt,reduced){
      for(const {body,cup,pulse,age} of shapes){
        body.rotation.x=-swing(age,reduced);cup.rotation.x=body.rotation.x*.32;
        pulse.visible=age<.48||age===10;
        pulse.material.opacity=Math.max(0,1-age/.48)*.84;
      }
      for(const s of shapes)s.age+=dt;
    },
    grip:i=>knot(i,shapes[i].body.rotation.x),
    target:i=>shapes[i].body.localToWorld(new T.Vector3(0,-.8,0))
  };
}
export {cat} from './tabby.js';
export function snowman(scene,kit,square=false){
  const node=square?group(scene,0,0,8,-.591):group(scene,snowFigure.x,0,snowFigure.z,.74);
  const b=workshop(node,kit,false,true);
  const hat=group(node,0,1.446,0),pot=workshop(hat,kit,false,true);
  for(const [y,r] of [[.344,.415],[.835,.316],[1.259,.274]])b.ball('snow',0xfffeee,0,y,0,r,r,r);
  for(const s of [-1,1]){
    b.ball('plain',0x372725,.101*s,1.283,.252,.024,.027,.021);
    b.stick('wood',umber,[s*.23,.819,0],[s*.58,1.116,.083],.027);
    b.stick('wood',umber,[s*.479,1.033,.04],[s*.491,1.154,.032],.019);
    b.stick('wood',umber,[s*.516,1.073,.08],[s*.647,1.062,.079],.015);
    pot.put('ring','enamel',0xb52722,.262*s,.095,0,.078,.047,.071);
  }
  for(let j=-2;j<=2;j++)b.dot('plain',0x443023,j*.053,1.14+j*j*.011,.245,.013,.016,.012);
  b.put('cone','plain',0xfd7422,0,1.239,.367,.044,.256,.046,pi/2);
  pot.put('pole','enamel',0xd52d20,0,.107,0,.226,.247,.226,0,0,.136);
  pot.put('ring','enamel',0x8a181b,-.018,.222,0,.205,.205,.153,pi/2,.136);
  pot.ball('snow',0xfffaff,-.026,.246,0,.233,.063,.221,0,0,.136);
  if(!kit.aura)b.put('ring','knit',0xffe9ba,0,1.016,0,.25,.25,.16,pi/2);
  pot.put('pole','plain',0xffebcc,.015,0,0,.254,.032,.254,0,0,.136);
  if(kit.aura)snowmanDetails(b,pot);
  pot.finish();
  b.put('ring','knit',0xd52724,0,1.029,0,.238,.238,.59,pi/2);
  b.box('knit',0xc62621,.14,.896,.274,.102,.392,.047,0,0,.34);
  for(const y of [.88,.755,.535])b.ball('plain',0x472736,0,y,y<.56?.37:.312,.033,.033,.031);
  if(!kit.aura)for(let j=0;j<6;j++)b.put('pole','felt',0xc32825,.148+.016*j,.685,.276,.008,.113,.01,0,0,.31);
  b.put('disk','shadow',0x372934,0,.063,0,1.37,1,1.22);
  b.finish();
  if(square){
    const stands=group(scene,0,0,8,.225),shelves=workshop(stands,kit,false,true);
    for(const s of [-1,1]){
      shelves.box('wood',0x854024,s*1.72,.342,0,.509,.536,.526);
      shelves.box('wood',0xa96636,s*1.72,.62,0,.571,.086,.58);
      shelves.box('snow',0xeeeeff,s*1.72,.701,0,.562,.091,.562);
      shelves.put('pole','post',0x9e582b,s*1.72,.922,0,.045,1.1,.045);
      shelves.ball('copper',0xffcc61,s*1.72,1.51,0,.073,.105,.073);
      for(const y of [.346,.514])shelves.box('copper',0xeeb267,s*1.72,y,0,.518,.026,.536);
      for(const x of [-.182,.182])shelves.ball('copper',0xf6c582,s*1.72+x,.514,.275,.022,.022,.012);
      shelves.put('ring','copper',0xffbc4f,s*1.72,1.371,0,.06,.053,.162,pi/2);
    }
    shelves.finish();
  }
  return {node,hat};
}
