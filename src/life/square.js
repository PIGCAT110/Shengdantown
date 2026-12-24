import {renderSnow} from '../play/snow.js';
import {renderChat} from '../play/chat.js';
import {renderFetch} from '../play/fetch.js';
import {schedule} from './schedule.js';
import {snowPlay} from './kids.js';
import {dogPlay} from './pups.js';
import {chatter} from './street.js';
const {hypot}=Math;

export function square(scene,kit,view,town,sound){
  const snow=snowPlay(scene,kit),spray=dogPlay(scene,kit),talk=chatter(scene,kit,view);
  const evaluate=schedule();
  const extra=town.playing?[renderSnow,renderFetch,renderChat].map(make=>make(scene,kit,view)):[];
  let frame,bubble;
  // Fire local sound only as the shared animation crosses a cue. Returning
  // to a tab or jumping between views must not replay missed impacts.
  function sounds(c,prev){
    if(!prev||frame.t-prev.t>.2||frame.t<=prev.t||document.hidden)return;
    const distance=p=>hypot(c.x-p.x,c.z-p.z);
    for(const [role,e] of Object.entries(town.events.waves??{})){
      if(prev.t<e.start&&frame.t>=e.start&&distance(frame.points[role])<10)sound.visitor(role);
    }
    const shot=frame.kids.shot,last=prev.kids.shot;
    if(shot&&shot.index===last?.index){
      if(last.u===0&&shot.u>0)sound.snowPlay('throw',distance(shot));
      if(last.after<0&&shot.after>=0)sound.snowPlay(shot.index===3?'tumble':'impact',distance(shot));
    }
    for(const q of frame.snow?.shots??[]){
      const before=prev.snow?.shots.find(s=>s.index===q.index&&s.role===q.role);
      if((!before||!before.u)&&q.u>0)sound.snowPlay('throw',distance(q));
      if(before?.after<0&&q.after>=0)sound.snowPlay('impact',distance(q));
    }
    const fetch=frame.fetch;
    if(fetch){
      for(const [at,kind] of [[fetch.release,'throw'],[fetch.land,'impact'],[fetch.drop,'paws']]){
        if(prev.t<at&&frame.t>=at)sound.snowPlay(kind,distance(fetch.ball));
      }
      if(prev.t<fetch.pick&&frame.t>=fetch.pick&&distance(fetch.ball)<11)sound.visitor(fetch.role);
    }
    const dog=frame.points.husky;
    if(dog.walk>.73&&Math.floor(dog.distance/.84)!==Math.floor(prev.points.husky.distance/.84))
      sound.snowPlay('paws',distance(dog));
  }
  return {
    update(t,outdoors,low){
      const prev=frame;
      frame=evaluate(t,town.events);
      const c=view.camera.position;
      if(outdoors&&sound&&town.synced)sounds(c,prev);
      const plaza=outdoors&&hypot(c.x+2,c.z-16)<(low?32:54);
      snow(frame.kids,plaza,view.reduce,low);
      spray(frame.dogs,plaza,view.reduce,low);
      bubble=talk(frame.street,outdoors,view.reduce,low);
      if(town.playing){
        for(const display of extra)display(frame,outdoors,view.reduce,low);
        town.frame=frame;
      }
      return frame.points;
    },
    stats(){
      if(!frame)return null;
      const {t,kids,dogs,street}=frame;
      return {t,synced:town.synced,play:town.events.play,snow:frame.snow,fetch:frame.fetch,chats:frame.chats,chatShown:frame.chatShown,
        street:street.stage,lines:street.lines,bubble,
        kids:kids.stage,shot:kids.shot,body:kids.body,head:kids.head,dogs:dogs.stage,
        dogTime:dogs.t,cat:town.events.cat,visits:town.events.visits,waves:town.events.waves};
    }
  };
}
