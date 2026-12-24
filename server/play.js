import {token} from '../src/duet/rules.js';
import {cast} from '../src/life/schedule.js';
import {planSnow} from '../src/play/snow.js';
import {planChat} from '../src/play/chat.js';
import {planFetch} from '../src/play/fetch.js';

const players=new Map(cast.map(r=>[r.role,r]));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const kids=new Set(['child','pippin']);

// Each command belongs to a seat. The room supplies the player, the clock,
// and the targets. Lasting progress and its receipts stay out of this path.
export function playground(room,scene,actors,evaluate,seconds,publish){
  const history=[new Map(),new Map()];
  const play=scene.play={hands:[[],[]]};
  const unavailable=seat=>scene.pair?.start!=null||room.eve?.pose(seat)||room.yard?.view()?.drafts?.[seat]||room.festival?.locks();
  function launch(_,ctx){
    const result=planFetch(play,ctx);
    if(!result.error){
      const f=play.fetch,key=f.role==='corgi'?'corgi':'spaniel';
      scene.visits[key]={role:key,start:f.start,end:f.end,delay:f.delay,fetch:true};
    }
    return result;
  }
  // A queued throw is an invitation to take the next turn, never a second
  // dog chasing the first ball. Check the seat and route again at release.
  function tick(now){
    const next=play.relay;
    if(!next)return;
    const {seat,role}=next,peer=room.peers[seat],pair=actors(),actor=pair[seat],t=seconds(now);
    const left=!actor||distance(actor,next.origin)>1.35||unavailable(seat);
    if(!left&&play.fetch.end>t)return;
    delete play.relay;
    let result;
    if(!left&&distance(actor,evaluate(t,scene).points[role])<=11.6){
      const start=t+.12;
      result=launch(play,{role,actor,actors:pair,t,start,seat,events:scene});
      if(!result.error)play.hands[seat]=[{seat,op:'fetch',role,actor,start,end:start+result.duration}];
    }
    publish();
    if(peer?.ready&&(!result||result.error))
      peer.send({type:'interaction',text:result?.error||'这一棒先留到下次吧'});
  }
  function interact(peer,msg,now){
    const {role,op,id,choice=''}=msg;
    const {seat}=peer,receipts=history[seat];
    if(!token(id))return;
    if(receipts.has(id))return peer.send(receipts.get(id));
    function answer(text,ok=false){
      const ack={type:'interaction',id,text,ok};
      if(receipts.size>=64)receipts.delete(receipts.keys().next().value);
      receipts.set(id,ack);peer.send(ack);
    }
    const npc=players.get(role),pair=actors(),actor=pair[seat];
    if(!npc||typeof choice!=='string'||choice.length>20||!actor)return answer('先走到街坊身边吧');
    if(unavailable(seat))return answer('先结束手上的事吧');
    if(play.relay?.seat===seat){
      if(op!=='cancel')return answer('先取消接力，再试其他动作吧');
      delete play.relay;publish();return answer('已取消接力',true);
    }
    const t=seconds(now),start=t+.12;
    const frame=evaluate(t,scene),point=frame.points[role];
    if(!point||distance(actor,point)>11.6)return answer('靠近一点再试试');
    let plan;
    if((op==='build'||op==='throw')&&kids.has(role))plan=planSnow;
    if(op==='fetch'&&npc.dog)plan=launch;
    if((op==='hello'||op==='talk')&&!npc.dog&&!npc.height)plan=planChat;
    if(!plan)return answer('换一个动作试试');
    const hands=play.hands[seat].filter(h=>h.end>t);
    if(hands.some(h=>h.end>start))return answer('等手里的动作做完吧');
    if(op==='fetch'&&play.fetch?.seat!==seat&&play.fetch?.end>t){
      play.relay={seat,role,origin:actor};
      publish();return answer('下一棒交给你和'+npc.name+'！',true);
    }
    if(op==='fetch'&&play.relay)return answer('等同伴扔完这一棒吧');
    const result=plan(play,{op,role,choice,seat,actor,actors:pair,t,start,frame,events:scene,
      name:room.data.players[seat].name});
    if(result.error)return answer(result.error);
    const from=result.start??start;
    hands.push({seat,op,role,actor,start:from,end:from+(result.duration??1.12)});
    play.hands[seat]=hands;
    publish();answer(result.text,true);
  }
  return {interact,tick};
}
