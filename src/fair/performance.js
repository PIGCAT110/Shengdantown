import {group,workshop,tau,pi} from '../corner/craft.js';
import {company} from './rules.js';
import {clay} from '../advent/enabled.js';
import {blink} from '../advent/tailor.js';

function tie(stage,lamp,wire,kit){
  const b=workshop(wire,kit);
  const angle=stage.r*pi/2,dx=lamp.x-stage.x,dz=lamp.z-stage.z;
  const u=dx*Math.cos(angle)-dz*Math.sin(angle),v=dz*Math.cos(angle)+dx*Math.sin(angle);
  const origin=[u<0?-2.18:2.18,2.62,1.84],n=Math.ceil(Math.hypot(u-origin[0],v-origin[2])*3);
  let prev=origin;
  for(let j=1;j<=n;j++){
    const k=j/n,p=[origin[0]+(u-origin[0])*k,2.62-.15*k-1.56*k*(1-k),origin[2]+(v-origin[2])*k];
    b.stick('plain',0x214237,prev,p,.014);prev=p;
    b.dot('glow',j%2?0xffc154:0xff6532,p[0],p[1]-.038,p[2],.052,.058,.052);
  }
  b.finish();
}
// The actors are attached to the signed transforms. The only geometry
// rebuilt after a move is the short lead to the neighbouring streetlamp.
export function performance(game,clayMode=clay){
  const {view,kit}=game;
  let actors,layout,lead,route=false,last=-1;
  function clear(){
    if(lead){
      lead.removeFromParent();for(const child of lead.children)child.geometry.dispose();lead=null;
    }
  }
  game.signal.addEventListener('abort',clear,{once:true});
  function bind(town,placed,f){
    route=f?.route.some(h=>h.hook==='band');
    if(!f?.fair||layout===town.version)return;
    layout=town.version;
    clear();
    const {stage,lamp,cocoa,fire}=company(town.items);
    const get=o=>placed.get(o?.id)?.node;
    const root=get(stage),booth=get(cocoa);
    if(root&&lamp){
      lead=group(root.getObjectByName('arch'));tie(stage,lamp,lead,kit);
    }
    actors={
      stage,lamp,root,drummer:root?.getObjectByName('drummer'),arch:root?.getObjectByName('arch'),
      eyes:root?.getObjectByName('bandEyes'),
      arms:[-1,1].map(s=>root?.getObjectByName('arm'+s)),
      crowd:Array.from({length:6},(_,i)=>root?.getObjectByName('dancer'+i)),
      steam:Array.from({length:6},(_,i)=>booth?.getObjectByName('steam'+i)),
      skewers:[...placed.values()].filter(a=>a.o.kind==='hearth').flatMap(a=>[-1,1].map(s=>({
        obj:a.node.getObjectByName('toast'+s),on:a.o.id===fire?.id})))
    };
  }
  function paint(now){
    if(!actors)return;
    const {stage,lamp,root,drummer,arch,arms,crowd,steam,skewers}=actors;
    let t=view.reduce?.28:now*.001;
    for(const {obj,on} of skewers){obj.visible=on;obj.rotation.x=.27*Math.sin(t*2);}
    for(const [i,p] of steam.entries())if(p){
      const u=(t*.59+i*.5)%1;p.position.y=1.86+.63*u;p.scale.setScalar(.1+Math.sin(u*pi));
      p.position.x=.95*(Math.floor(i/2)-1)+.067*Math.sin(u*6+i);
    }
    if(!drummer)return;
    if(clayMode&&!view.cinema&&Number.isFinite(game.gameBoard.townTime))t=game.gameBoard.townTime;
    if(actors.eyes)actors.eyes.scale.y=blink(t+.3);
    const night=game.gameBoard.director.warmth(stage)>.65;
    arch.visible=!!lamp&&route;
    const beat=Math.floor(t/.65),n=beat%4;
    const hit=stage.score[Math.floor(beat/4)%2].includes(n);
    const pulse=Math.sin(pi*Math.min(1,(t/.65%1)*2.36));
    const bow=view.cinema?.bow;
    const lean=bow==null||view.reduce?0:Math.sin(pi*Math.max(0,Math.min(1,(bow-.71)/.25)))**2;
    drummer.rotation.x=.42*lean;
    drummer.position.y=.52+(night&&hit?.032*pulse:0);
    for(const [j,a] of arms.entries())a.rotation.x=-.181+(night&&hit&&j===n%2?.768*pulse:.084*Math.sin(t*4+j))-.2*lean;
    for(const [j,p] of crowd.entries()){
      p.visible=!!lamp&&night;
      const angle=j*tau/6+t*.29;
      const side=Math.cos(angle),front=Math.sin(angle);
      p.position.set(1.64*side,.398+.085*Math.abs(Math.sin(t*pi/.65+j)),1.19*front);
      p.rotation.y=Math.atan2(-side,-front);p.rotation.z=.145*Math.sin(t*pi/.65+j*.63);
      p.scale.setScalar(.69);
    }
    if(beat!==last&&night&&hit&&!view.reduce&&(bow!=null||!view.cinema&&!view.high&&
      Math.hypot(view.focus.x-stage.x,view.focus.z-stage.z)<12)&&root.visible&&!document.hidden){
      game.sound.drum();
      if(n%2)game.sound.chime(n);
    }
    last=beat;
  }
  return {bind,paint};
}
