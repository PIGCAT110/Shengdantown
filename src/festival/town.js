import * as T from 'three';
import {recital} from '../advent/enabled.js';
import {workshop,group} from '../corner/craft.js';
import {clips3D} from '../story/street-rules.js';
import {hooks,completed} from './rules.js';

// Use the same anchors in both directions. A line arriving from behind
// curves around the red-pot snowman instead of cutting across his chest.
export function segment(b,a,c,side,bulbs,anchors=hooks){
  const v=name=>new T.Vector3(...anchors[name].xyz);
  const from=v(a),to=v(c),pts=[from];
  if(a==='snow')pts.push(new T.Vector3((to.x||side)>0?.5:-.5,1,8.18));
  if(c==='snow')pts.push(new T.Vector3((from.x||side)>0?.5:-.5,1,8.18));
  pts.push(to);
  const path=new T.CatmullRomCurve3(pts);
  const length=path.getLength(),n=Math.max(4,Math.ceil(length*3.9));
  let prev=from;
  for(let i=1;i<=n;i++){
    const t=i/n,node=path.getPointAt(t);
    node.y-=Math.min(.45,.051*length)*4*t*(1-t);
    const {x,y,z}=node;
    b.stick('plain',0x214038,prev.toArray(),node.toArray(),.013);
    b.put('pole','copper',0xd28841,x,y-.033,z,.026,.072,.026);
    const tint=[0xffb845,0xf6683d,0xffcc65,0x80c9ac][i%4];
    if(bulbs)bulbs.push({x,y:y-.09,z,tint});
    else b.dot('glow',tint,x,y-.09,z,.044,.058,.044);
    prev=node;
  }
}
function shoeBox(scene,kit){
  const rack=group(scene,53,.07,-65.23),b=workshop(rack,kit);
  for(let j=0;j<4;j++)b.box('wood',0x984523,0,.1+j*.17,0,1.48,.165,.68);
  for(const s of [-1,1]){
    b.box('post',0x5c3923,.56*s,.4,.35,.1,.74,.075);
    b.box('leather',0xaf2223,.31*s,.986,0,.24,.438,.23);
    b.box('leather',0x9d201a,.31*s,.803,.106,.246,.175,.41);
    b.box('knit',0xffebca,.31*s,1.213,0,.276,.091,.271);
    b.box('copper',0xe2b974,.31*s,.716,.106,.035,.043,.501);
  }
  b.finish();rack.visible=false;return rack;
}
export function keepsakes(game){
  const {kit,scene,view,gameBoard}=game;
  gameBoard.hideSample=true;
  const rack=shoeBox(scene,kit),wires=group(scene);
  let sig='',fitting=false;
  function update(f){
    fitting=f.active?.street&&f.active.kind==='wire';
    rack.visible=completed(f,'sled');
    game.p.skates=game.other.skates=recital||rack.visible;
    const id=JSON.stringify(f.route);
    if(id===sig)return;
    sig=id;
    for(const m of wires.children)m.geometry.dispose();
    wires.clear();
    gameBoard.route=f.route.length>0;
    const bulbs=gameBoard.director?[[],[]]:null;
    if(bulbs)gameBoard.bulbs=bulbs;
    if(!gameBoard.route)return;
    const b=workshop(wires,kit),anchors=gameBoard.street?clips3D:hooks;
    for(const i of [0,1]){
      let last='root';
      for(const h of [...f.route.filter(o=>o.seat===i).map(o=>o.hook),'join']){
        segment(b,last,h,i?1:-1,bulbs?.[i],anchors);last=h;
      }
    }
    const [x,y,z]=anchors.join.xyz;
    b.stick('post',0x804423,[x,y,z],[x,2.71,z-.71],.046);
    b.box('copper',0xffce75,x,y,z,.24,.16,.18);
    b.finish();
  }
  function paint(){
    wires.visible=!fitting&&gameBoard.route&&(view.high||Math.hypot(view.focus.x,view.focus.z-6)<68);
  }
  return {update,paint};
}
