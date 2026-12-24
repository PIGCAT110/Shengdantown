import {randomBytes} from 'node:crypto';
import {token} from '../src/duet/rules.js';
import {obstacle,boxDistance} from '../src/world.js';
import {surface} from '../src/corner/locomotion.js';
import {contact,gap,posesAt,releaseSpan,throwOrigin,aim,ballAt} from '../src/pair/path.js';
import {meetAt,stride} from '../src/pair/path-fit.js';

const names=new Map([['hold','牵手'],['hug','拥抱'],['five','击掌'],['carry','背着逛'],['snow','打雪仗']]);
const mobile=kind=>kind==='hold'||kind==='carry';
const still={vx:0,vz:0,until:0};
const {min,max,hypot,atan2}=Math;
// Only explicit starts take over a shared action. Looking at a photograph,
// updating a coat or acknowledging a cinematic must not cancel an invitation.
const starts=new Map([
  ['yard',['take','undo','agree','visit']],['memories',['invite','pose']],
  ['festival',['play','start','pass','swap','fire','yes']],
  ['ride',['check']],['reveal',['ready']],['eve',['up']],
  ['keepsake',['return','enter']],['greeting',['ask','accept']]
]);

// A shared interaction is ephemeral. Only stable, legal player positions
// are checkpointed by the original room. The clock is the town clock.
export function together(room,scene,seconds,actors,publish){
  scene.pair=null;
  let intent=still,last=0,lastSend=0;
  const history=[new Map(),new Map()],checked=new WeakMap();
  const seats=()=>room.data.players.map(p=>({...p.pose}));
  const walls=()=>room.yard?room.walls.concat(room.yard.solids()):room.walls;
  const notify=msg=>{for(const peer of room.peers)if(peer?.ready)peer.send(msg);};
  const blocked=()=>!room.pair||room.peers.some(p=>!p?.ready)||actors().some(p=>!p);
  function busy(t){
    if(blocked())return '等两位旅客都到小镇再邀请吧';
    if(room.greeting?.playing||room.festival?.locks()||room.keepsake?.split()||room.yard?.view()?.drafts?.some(Boolean)||
      room.data.players.some((p,i)=>room.eve?.pose(i)||p.pose.ski)||
      scene.play?.hands.some(list=>list.some(h=>h.end>t))||
      Object.values(scene.play?.chat??{}).some(q=>q.end>t))
      return '先结束手上的动作再一起玩吧';
    if(gap(...seats())>12)return '离得有点远，先走到彼此 12 米以内吧';
  }
  function assign(poses){
    for(const [i,p] of poses.entries()){
      const old=room.data.players[i].pose;
      if(old.x===p.x&&old.z===p.z&&old.face===p.face)continue;
      room.data.players[i].pose={x:p.x,z:p.z,face:p.face,place:p.place};
      room.dirty=true;
    }
  }
  function finish(reason,jumpSeat){
    const pair=scene.pair;
    if(!pair)return;
    scene.pair=null;intent=still;
    if(pair.start!=null){
      if(pair.kind!=='snow'&&pair.at>=pair.start)assign(pair.landing);
      notify({type:'pairEnd',poses:seats(),ticket:pair.ticket,reason,jumpSeat});
    }
    publish();
  }
  function release(pair,t){
    if(pair.start==null||t<pair.start)return finish('stop');
    if(pair.release!=null&&pair.release<=t)return;
    const here=posesAt(pair,t);
    pair.release=t;
    pair.end=t+releaseSpan(pair.kind);
    if(pair.kind==='snow'){
      pair.poses=pair.landing=seats();
      for(const shot of pair.shots)if(shot.impact==null){
        shot.hit=false;shot.impact=t;shot.reason='stop';
      }
    }else if(t<pair.start+contact[pair.kind]){
      pair.poses=here;
    }
    pair.speed=0;intent=still;
    publish();
  }
  function accept(pair,t){
    const error=busy(t);
    if(error)return error;
    const {kind,lead}=pair,from=seats(),plan=meetAt(from,kind,lead,walls());
    if(!plan)return '中间有遮挡，走到同一片空地再试试吧';
    const {side,ready,meet,duration}=plan;
    const approach=t+.12,start=approach+duration;
    const release=kind==='five'?start+1.16:kind==='hug'?start+2.42:null;
    Object.assign(pair,{start,approach,from,side,ready,meet,release,
      end:release==null?null:release+releaseSpan(kind),poses:meet,landing:ready,
      at:t,speed:0,meters:[0,0],history:[]});
    last=lastSend=t;intent=still;
    publish();
  }
  function launch(pair,seat,t){
    if(t<pair.start)return '等两人站好再扔吧';
    if(pair.shots.some(s=>s.seat===seat&&t<s.start+1.46))return '再团一颗雪球吧';
    const poses=seats(),actor=poses[seat],other=poses[1-seat];
    if(gap(actor,other)>12||gap(actor,other)<1.2)return '请和同伴保持 1.2 到 12 米的距离';
    actor.face=atan2(other.x-actor.x,actor.z-other.z);
    const start=t+.12,shot={seat,start,release:start+.55,actor,from:throwOrigin(actor),hit:null,impact:null};
    aim(shot,other);
    pair.shots=[...pair.shots,shot].slice(-4);publish();
  }
  function act(peer,msg,now){
    const t=seconds(now),seat=peer.seat,{op,kind,id,ticket}=msg;
    const pair=scene.pair;
    if(op==='move'){
      if(!pair||pair.start==null||!mobile(pair.kind)||pair.lead!==seat||
        pair.release!=null||(ticket!=null&&ticket!==pair.ticket))return;
      const {vx,vz}=msg;
      if(!Number.isFinite(vx)||!Number.isFinite(vz))return;
      const n=max(1,hypot(vx,vz));
      intent={vx:vx/n,vz:vz/n,until:t+.3};return;
    }
    if(!token(id))return;
    const receipts=history[seat];
    if(receipts.has(id))return peer.send(receipts.get(id));
    function answer(text,ok=false){
      const ack={type:'interaction',id,ok,text};
      if(receipts.size>=64)receipts.delete(receipts.keys().next().value);
      receipts.set(id,ack);peer.send(ack);
    }
    if(op==='invite'){
      if(!names.has(kind))return answer('换个动作试试');
      if(pair)return answer('这次同行还没结束');
      const error=busy(t);
      if(error)return answer(error);
      room.greeting?.clear();
      scene.pair={kind,lead:seat,ticket:randomBytes(12).toString('hex'),expires:t+30,
        start:null,release:null,end:null,shots:[]};
      publish();return answer('已邀请同伴一起'+names.get(kind),true);
    }
    if(!pair||ticket!=null&&ticket!==pair.ticket)return answer('这次邀请已经结束');
    if(pair.start==null&&t>=pair.expires){finish('expired');return answer('邀请已过期');}
    if(op==='stop'||op==='decline'&&pair.start==null&&seat===pair.lead){
      release(pair,t);return answer('好，先停一下',true);
    }
    if(pair.start==null){
      if(seat===pair.lead||ticket!==pair.ticket)return answer('等同伴回应邀请吧');
      if(op==='decline'){
        finish('declined');
        room.peers[pair.lead]?.send({type:'interaction',text:'同伴想先逛一逛'});
        return answer('下次再一起玩吧',true);
      }
      if(op!=='accept')return answer('先回应邀请吧');
      const error=accept(pair,t);
      if(error){finish('blocked');return answer(error);}
      return answer('一起'+names.get(pair.kind)+'吧',true);
    }
    if(pair.release!=null)return answer('这个动作还没结束');
    if(op==='throw'&&pair.kind==='snow'){
      const error=launch(pair,seat,t);
      return answer(error??'雪球飞过去啦',!error);
    }
    if(op==='swap'&&pair.kind==='hold'){
      if(pair.lead!==seat)return answer('请让带路的同伴交接');
      if(t<pair.start+contact.hold||pair.speed>.025)return answer('停稳了再换人带路吧');
      pair.lead=1-pair.lead;pair.side*=-1;intent=still;
      publish();return answer(pair.lead===seat?'现在换你带路':'现在由同伴带路',true);
    }
    return answer('先结束这次同行吧');
  }

  function snow(pair,t){
    let changed=false;
    const poses=seats(),solids=walls();
    pair.poses=poses;
    for(const shot of pair.shots){
      if(t<shot.release||shot.impact!=null)continue;
      const other=poses[1-shot.seat];
      let begin=checked.get(shot);
      if(begin==null){
        aim(shot,other);
        begin=shot.release;changed=true;
      }
      const limit=min(t,shot.land),n=max(1,Math.ceil((limit-begin)/.009));
      for(let i=1;i<=n;i++){
        const at=begin+(limit-begin)*i/n,p=ballAt(shot,at);
        const floor=surface(p.x,p.z);
        const wall=obstacle(p.x,p.z,.10,solids);
        const over=wall&&solids.some(b=>b.kind===wall&&boxDistance(p.x,p.z,b)<.1&&b.h&&p.y>floor+b.h+.1);
        const hit=gap(other,p)<.396&&p.y>=floor+.14&&p.y<=floor+1.58;
        if(wall&&!over||hit||p.y<=floor+.1||at>=shot.land){
          shot.impact=at;shot.hit=!!(hit&&(!wall||over));
          shot.reason=shot.hit?'player':wall&&!over?'wall':'ground';
          changed=true;break;
        }
      }
      checked.set(shot,limit);
    }
    const kept=pair.shots.filter(s=>s.impact==null||t<s.impact+.78);
    if(kept.length!==pair.shots.length){pair.shots=kept;changed=true;}
    if(changed)publish();
  }
  function move(pair,t){
    const previous=pair.poses,was=pair.speed;
    const oldAt=pair.at;
    const dt=min(.16,max(0,t-max(last,pair.start+contact[pair.kind])));
    pair.speed=0;
    if(t<=intent.until&&dt>0){
      const n=Math.ceil(dt/.04),solids=walls();
      for(let i=0;i<n;i++){
        const step=stride(pair,intent,dt/n,solids);
        if(!step)break;
        step.dest.forEach((p,j)=>{pair.meters[j]+=gap(pair.poses[j],p);});
        pair.poses=step.dest;pair.landing=step.landing;
      }
      pair.speed=max(...previous.map((p,i)=>gap(p,pair.poses[i])))/dt;
    }
    pair.at=t;
    if(was||pair.speed){
      pair.history.push({at:oldAt,poses:previous});
      if(pair.history.length>5)pair.history.shift();
      assign(pair.poses);
      if(t-lastSend>=.075||!pair.speed||!was){
        lastSend=t;scene.actors=actors();
        notify({type:'neighbour',pair,actors:scene.actors});
      }
    }
  }
  function tick(now){
    const pair=scene.pair;
    if(!pair)return;
    const t=seconds(now);
    if(blocked())return finish('left');
    if(pair.start==null){if(t>=pair.expires)finish('expired');return;}
    if(pair.end!=null&&t>=pair.end){
      pair.at=t;return finish('done');
    }
    if(t<pair.start+contact[pair.kind]||pair.release!=null){
      pair.at=t;assign(posesAt(pair,t));
    }else{
      if(last<pair.start+contact[pair.kind])assign(pair.meet);
      if(mobile(pair.kind))move(pair,t);
      else{pair.at=t;snow(pair,t);}
    }
    last=t;
  }
  function block(peer,msg,now){
    const pair=scene.pair;
    if(!pair)return false;
    if(starts.get(msg.type)?.includes(msg.op)||msg.type==='act'&&['ring','cat'].includes(msg.kind)){
      finish('activity');return false;
    }
    if(pair.start==null)return false;
    if(msg.type==='motion'){
      const t=seconds(now);
      if(pair.kind!=='snow'||t<pair.start||pair.release!=null)return true;
      // Resolve releases before processing a dodge received between ticks.
      // Only the thrower's own wind-up temporarily plants their boots.
      if(pair.shots.some(s=>t>=s.release&&s.impact==null))snow(pair,t);
      return pair.shots.some(s=>s.seat===peer.seat&&t>=s.start&&t<s.release);
    }
    if(msg.type==='interact'||msg.type==='neighbour'){
      peer.send({type:'interaction',id:msg.id,ok:false,text:'先结束同行再找街坊吧'});return true;
    }
    return false;
  }
  function snapshot(data){
    const pair=scene.pair;
    if(!pair||pair.start==null||pair.at<pair.start||!['carry','hug'].includes(pair.kind))return data;
    return {...data,players:data.players.map((player,i)=>({...player,pose:pair.landing[i]}))};
  }
  return {act,tick,finish,block,snapshot};
}
