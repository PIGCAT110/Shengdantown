import {applySnow} from '../play/snow.js';
import {applyChat} from '../play/chat.js';
import {applyFetch} from '../play/fetch.js';
import {residents,pathAt} from '../advent/routes.js';
import {wildlife,wildlifePath} from '../advent/wildlife.js';
import {deer} from '../advent/turn.js';
import {children,kidsAt} from './kids.js';
import {streetAt,streetPeriod} from './street.js';
import {playmate,pupsAt} from './pups.js';
import {playTime,visiting,trip} from './visits.js';

export const cast=[...residents.map(r=>r.role==='child'?children[0]:r),...wildlife,deer,children[1],playmate];
export function conversation(t){
  const u=t%streetPeriod;
  return u>=13.4&&u<29.6?24:23;
}
export function schedule(){
  const trips=new Map();
  return (t,events)=>{
    const {spaniel,corgi}=events.visits??{};
    const street=streetAt(t),kids=kidsAt(t);
    const paused=visiting(spaniel,t)?Math.min(1,(t-spaniel.start)*5,(spaniel.end-t)*5):0;
    const dogs=pupsAt(playTime(spaniel,t),paused);
    const points={...street.points,...kids.points,...dogs.points};
    if(paused)dogs.stage='visit';
    for(const event of [spaniel,corgi]){
      if(event?.fetch||!visiting(event,t))continue;
      const r=event.role;
      if(trips.get(r)?.start!==event.start)trips.set(r,{...trip(event),start:event.start});
      const p=trips.get(r).sample(t,event);
      points[r]={...p,visit:true};
    }
    cast.forEach((r,i)=>{
      if(points[r.role])return;
      const at=(r.role==='corgi'?playTime(corgi,t):t)+i*23.174;
      points[r.role]=r===deer?{x:r.start[0],z:r.start[1],yaw:r.yaw,walk:0,distance:0}:
        r.height?wildlifePath(r,at):pathAt(r,at);
    });
    const frame={t,street,kids,dogs,points};
    if(events.play){
      applySnow(frame,events.play);
      applyFetch(frame,events.play);
      applyChat(frame,events.play);
    }
    return frame;
  };
}
