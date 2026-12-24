import {schedule,cast} from '../src/life/schedule.js';
import {playground} from './play.js';
import {beginVisit} from '../src/life/visits.js';
import {together} from './together.js';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const roles=new Set(cast.map(r=>r.role));
export function neighbourhood(room,clock,interactive=false,companions=false,clay=false){
  // Exercise no authority over music, progression, saves or messages. Keep
  // only live, public gestures, never visitor-supplied points or dialogue.
  const scene={waves:{},visits:{},actors:[],cat:-100};
  const evaluate=schedule();
  let origin,last=0,changed=true;
  function seconds(now){
    origin??=now;
    return Math.max(0,now-origin)*.001;
  }
  function actors(){
    return room.peers.map((peer,i)=>{
      if(!peer?.ready||room.data.reveal&&!peer.inTown)return null;
      const {x,z,face}=room.data.players[i].pose;
      return {x,z,face};
    });
  }
  function publish(full=true){
    scene.actors=actors();changed=false;
    for(const peer of room.peers)if(peer?.ready)
      peer.send(full?{type:'neighbour',scene}:{type:'neighbour',actors:scene.actors});
  }
  function chime(peer,msg,now){
    if(!Number.isFinite(msg.sent))return;
    scene.actors=actors();
    peer.send({type:'chime',sent:msg.sent,at:seconds(now)*1000,scene});
  }
  function act(peer,{op,role},now){
    if(!peer.ready||now-(peer.calledAt??-Infinity)<150)return;
    const seat=peer.seat,players=actors(),visitor=players[seat];
    if(!visitor)return;
    const t=seconds(now),start=t+.085;
    if(role==='tabby'&&op==='play'){
      if(distance(visitor,{x:22.65,z:122.861})<.78&&start-scene.cat>8.6){
        scene.cat=start;publish();
      }
      return;
    }
    if(!roles.has(role)||!['wave','call','come'].includes(op))return;
    const dog=role==='corgi'||role==='spaniel';
    if(op!=='wave'&&!dog)return;
    const point=evaluate(t,scene).points[role];
    if(distance(point,visitor)>10.35)return;
    peer.calledAt=now;
    const current=scene.visits[role];
    const fetching=scene.play?.fetch;
    if(op!=='wave'&&fetching?.end>t&&((role==='corgi')===(fetching.role==='corgi'))){
      peer.send({type:'interaction',text:'它还在捡球，等它跑回来吧'});return;
    }
    if(op!=='wave'&&(!current||current.end<=t)){
      const visit=beginVisit(role,seat,visitor,players[1-seat],op==='call',start,current);
      if(visit)scene.visits[role]=visit;
    }else if(op==='call'&&current.seat===seat&&current.stay&&current.leave>start&&
        distance(current.target,visitor)<.15){
      current.leave=Math.max(current.leave,start+18);
      current.end=current.leave+current.arrive-current.start;
    }
    scene.waves[role]={start,seat,x:visitor.x,z:visitor.z};
    publish();
  }
  function tick(){
    if(duo)duo.tick(clock());
    if(scene.play?.relay)games.tick(clock());
    if(!changed||origin==null)return;
    const now=clock();
    if(now-last<80)return;
    last=now;
    const t=seconds(now),seats=actors();
    let ending=false;
    for(const v of Object.values(scene.visits)){
      if(v.fetch||v.leave<=t||!seats[v.seat]||distance(v.target,seats[v.seat])<=1.327)continue;
      // Once the visitor walks away, both seats see the dog turn back.
      v.leave=Math.min(v.leave,Math.max(t+.12,v.arrive+.32));
      v.end=v.leave+v.arrive-v.start;ending=true;
    }
    publish(ending);
  }
  const games=interactive?playground(room,scene,actors,evaluate,seconds,publish):null;
  const duo=companions?together(room,scene,seconds,actors,publish):null;
  const hearBell=clay?(note,now)=>{
    scene.catBell={start:seconds(now)+.085,side:note.bell<2?-1:1,east:!!note.east};
    publish();
  }:null;
  return {act,hearBell,interact:games?.interact,duo,chime,tick,seconds,get paired(){return !!scene.pair;},changed(){changed=true;}};
}
