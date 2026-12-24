import {evening,rhythm,cups,tiles,roofs} from '../fair/boards.js';
import {brushes} from './paint.js';
import {baking,table} from './bakery.js';
import {downhill,ride,square,wiring,positions} from './snow.js';
import {trialOverlay} from '../story/overlay.js';
import {round} from './rules.js';

const art={stage:[evening,rhythm],cocoa:[evening,cups],match:[evening,tiles],roof:[evening,roofs],bake:[table,baking],sled:[downhill,ride],wire:[square,wiring]};
function illustration(kind,canvas){
  const g=canvas.getContext('2d'),b=brushes(g);
  g.setTransform(canvas.width/800,0,0,canvas.height/500,0,0);
  const back=document.createElement('canvas');
  back.width=canvas.width;back.height=canvas.height;
  const ink=back.getContext('2d');
  ink.setTransform(g.getTransform());
  let count=-1;
  const walk=[{x:322,y:298,t:-1},{x:478,y:298,t:-1}];
  let step,jumpAt;
  return (r,frame,t,i)=>{
    if(r.kind==='roof'&&step!==r.revision){
      jumpAt=step+1===r.revision&&r.attempt&&t>0?t:-5;step=r.revision;
    }
    if(((r.count??0)+':'+r.id+':'+!!r.trial)!==count){
      count=(r.count??0)+':'+r.id+':'+!!r.trial;
      art[kind][0](brushes(ink),r.count??0,r);
    }
    g.drawImage(back,0,0,800,500);
    art[kind][1](b,r,{...frame,walk,jumpAt},t,i);
    if(r.trial)trialOverlay(b,r,frame,i);
  };
}
export function boardView(){
  const cache=new Map();
  function draw(canvas,r,frame,t,i){
    if(!cache.has(r.kind))cache.set(r.kind,illustration(r.kind,canvas));
    cache.get(r.kind)(r,frame,t,i);
  }
  function cover(canvas,kind){
    const r=round(kind,0);
    if(kind==='stage')Object.assign(r,{beats:[0,2],echo:[0]});
    if(kind==='cocoa')Object.assign(r,{count:3});
    if(kind==='bake')Object.assign(r,{count:3,eyes:[0,1]});
    if(kind==='sled')r.turn=-1;
    if(kind==='wire')Object.assign(r,{path:[{hook:'left',seat:0},{hook:'right',seat:1}],tips:['snow','snow'],cord:[28,28]});
    illustration(kind,canvas)(r,{},0,0);
  }
  return {draw,cover};
}
export function touched(canvas,e,r,i){
  const rect=canvas.getBoundingClientRect();
  const x=800*(e.clientX-rect.left)/rect.width,y=500*(e.clientY-rect.top)/rect.height;
  if(r.kind==='stage'&&y>170){
    const value=Math.round((x-168)/155);
    if(value>=0&&value<4)return {op:'beat',value};
  }
  if(r.kind==='cocoa'&&y>180){
    const value=Math.round((x-222)/178);
    if(value>=0&&value<3)return {op:i?'sweet':'cup',value:r.order[value]};
  }
  if(r.kind==='bake'&&r.count<3){
    const n=i?2:3;
    return {op:'aim',value:Math.max(-n,Math.min(n,Math.round(i?(y-239)/68:(x-400)/72)))};
  }
  if(r.kind==='sled'&&r.switcher===i&&!r.crashed)return {op:'turn',value:x<400?-1:1};
  if(r.kind==='wire'){
    const hit=Object.entries(positions).filter(([name])=>name!=='root'&&(r.band||name!=='band'))
      .map(([hook,[u,v]])=>({hook,d:Math.hypot(u-x,v-y)})).sort((a,b)=>a.d-b.d)[0];
    if(hit?.d<66)return {op:'walk',hook:hit.hook};
  }
}
