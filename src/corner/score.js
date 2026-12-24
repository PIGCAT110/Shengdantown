import {move,clamp} from '../world.js';
import {advent} from '../advent/enabled.js';
import {clearing,roadside} from '../advent/turn.js';
import {summit,catSpot,slopeFirs} from './locomotion.js';
import {vergeFirs,fenceLine} from './vista.js';
import {props,solids,spots} from '../visit/layout.js';
import {lookout,plaza} from './lookout.js';
import {bakeSolids,bakeSpot} from './bakery.js';
import {brookSolids} from './brook.js';

export const rack=props.find(p=>p.kind==='bells');
export const snowFigure={x:-7.08,z:102.25,w:.83,d:.83,kind:'snowman'};
export const platform={x:24.15,z:123.65,w:.6,d:3.6,kind:'platform-bells'};
export const pavilion={x:23.15,z:118.165,w:7.6,d:4.93,kind:'platform-room'};
export const collision=solids.concat(snowFigure,platform,pavilion,bakeSolids,brookSolids,slopeFirs,vergeFirs,fenceLine,{x:0,z:8,w:.78,d:.78,kind:'square-snowman'},
  ...[-1,1].map(s=>({x:s*1.677,z:8-.383*s,w:.51,d:.51,kind:'lightstand'})),
  {x:23.4,z:120.99,w:2.46,d:.68,kind:'platform-bench'},
  {x:21.6,z:121.01,w:1.05,d:.69,kind:'luggage'},advent?roadside:[]);
export const keys=['C','D','E','G'];
export const pitch=[523.25,587.33,659.25,783.99];
export const bells=keys.map((key,i)=>({key,x:rack.x+(i-1.5)*.754,y:2.04,z:rack.z+.16}));
export const platformBells=bells.map(({key,x,y,z})=>({key,x:platform.x-(z-rack.z),y,z:platform.z+x-rack.x}));
export const nearPlatform=p=>p.x>15&&p.x<33&&p.z>116;
export const places=[
  {...spots[0],name:'站前街',friend:[1.37,112.67]},
  {name:'四只铃',x:6.23,z:111.66,yaw:.138,tilt:.063,friend:[8.998,108.96]},
  {name:'面包房',x:-4.22,z:100.12,yaw:-1.14,tilt:-.06,friend:[-6.24,98.68]},
  {name:'车站门廊',x:1.45,z:110.5,yaw:Math.PI+.21,tilt:-.19,friend:[.14,114.25]},
  {name:'松下长椅',x:-2.18,z:108.7,yaw:-.82,tilt:.03,friend:[-4.92,106.19]},
  {...spots[1],name:'星光树',friend:[1.34,19.63]},
  {...spots[8],friend:[1.37,90.67]},
  {name:'蒸汽列车',x:21.96,z:126.08,yaw:1.98,tilt:-.12,friend:[24.89,125.98]},
  {name:'红锅雪人',x:-4.38,z:103.81,yaw:-1.153,tilt:.133,friend:[-6.19,102.12]},
  {name:'围巾与手套',x:-.27,z:115.15,yaw:.09,tilt:.11,friend:[.072,113.83]},
  {name:'雪松站台',x:20.35,z:124.35,yaw:Math.PI/2-.185,tilt:.039,friend:[23.39,125.74]},
  {name:'冰湖',x:60,z:-37,yaw:-.17,tilt:.064,friend:[61.46,-41.46]},
  {name:'北坡松林',x:-6.518,z:-97.39,yaw:-.149,tilt:.042,friend:[-7.903,-100.97]},
  {name:'钟楼下',x:-11.83,z:-23.6,yaw:-.083,tilt:-.317,friend:[-10.49,-29.08]},
  {name:'林间溪桥',x:80,z:84,yaw:2.62,tilt:.074,friend:[82.97,87.25]},
  bakeSpot,lookout,plaza,summit,catSpot,...(advent?[clearing]:[])
];
export const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export const handOffset=.215, contactS=.39, endS=.98;
export function stand(i,east=false){
  const {x,z}=(east?platformBells:bells)[i];
  return east?{x:x-.48,z:z-handOffset}:{x:x-handOffset,z:z+.48};
}
// Walk along the open south side. Never snap through a post or through the back of the rack.
export function route(p,i){
  const east=nearPlatform(p);
  if(!bells[i]||(east?p.x>platform.x-.619||p.z<121||p.z>127:p.z<rack.z+.619||p.z>118||p.x< -4||p.x>11))return null;
  const target=stand(i,east),probe={x:p.x,z:p.z};
  const path=east?(p.x<platform.x-1.3?[{x:platform.x-1.3,z:target.z},target]:[target]):
    (p.z>109.3?[{x:target.x,z:109.3},target]:[target]);
  for(const q of path)if(move(probe,q.x-probe.x,q.z-probe.z,false,collision))return null;
  return path;
}
export function swing(t,reduced=false){
  if(t<0||t>1.7)return 0;
  return (reduced?.036:.134)*Math.sin(t*13.4)*Math.exp(-t*2.8);
}
export function grasp(t){
  return ease(t/.345)*(1-ease((t-.56)/.39));
}
// The grip centre follows the same hinge as the copper shell.
export function knot(i,angle){
  const b=bells[i];
  return {x:b.x,y:b.y-.8*Math.cos(angle),z:b.z-.8*Math.sin(angle)};
}
export class Rehearsal {
  constructor(){this.strikes=0;this.cancel();}
  start(p,i){
    if(this.active)return false;
    const path=route(p,i);
    if(!path)return false;
    this.east=nearPlatform(p);this.path=path;this.i=i;this.elapsed=0;this.sounded=false;this.active=true;
    return true;
  }
  cancel(){this.path=[];this.active=false;this.elapsed=0;this.i=-1;}
  update(p,dt,hit){
    if(!this.active)return;
    p.moving=false;
    while(this.path.length){
      const q=this.path[0],dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
      if(d<1e-6){this.path.shift();continue;}
      const approach=1.39,step=Math.min(dt*approach,d);
      if(move(p,dx*step/d,dz*step/d,false,collision)){this.cancel();return;}
      p.face=Math.atan2(dx,-dz);p.moving=true;
      if(step<d)return;
      dt-=d/approach;this.path.shift();
    }
    p.face=this.east?Math.PI/2:0;
    // Keep one rendered grip frame even on a slow device. There is only one sound edge.
    this.elapsed+=dt;
    if(this.elapsed>=contactS&&!this.sounded){
      this.sounded=true;this.elapsed=contactS;this.strikes++;hit(this.i);
    }
    if(this.elapsed>=endS)this.cancel();
  }
}
