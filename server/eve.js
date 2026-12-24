import {randomBytes} from 'node:crypto';
import {stamped} from '../src/festival/rules.js';
import {token} from '../src/duet/rules.js';
import {balcony,stairs,plaza,length,night} from '../src/eve/score.js';
import {advancePost} from './post.js';
export {newMemories,memories,newTown,newFestival,festival,yard} from './memories.js';
export const version=5;
export const newEve=()=>({step:-1});
const key=()=>randomBytes(12).toString('hex');

export function eve(room,save,announce,clock){
  const data=()=>room.data,step=()=>data().eve.step;
  const locked=()=>step()>=0&&step()<night;
  const deck=[locked(),locked()],held=[false,false],seen=[false,false];
  // Each seat can only change its own latch. Releasing rotates that seat's
  // token, without invalidating a simultaneous pull from the other side.
  const turns=[key(),key()];
  let play=null,start=0,issue=false;
  function view(i){
    return {eve:{step:step(),deck:[...deck],held:[...held],turn:turns[i],play,
      elapsed:play?clock()-start:0,issue}};
  }
  function pause(){
    play=null;held.fill(false);seen.fill(false);
    turns[0]=key();turns[1]=key();
  }
  function leave(i){
    pause();
    if(!locked())deck[i]=false;
  }
  function block(peer,c){
    if(!deck.some(Boolean)||c.type==='eve'||c.type==='sync')return false;
    const busy=deck[peer.seat];
    if(c.type==='motion'||c.type==='place'||c.type==='print')return busy;
    const error='先从钟楼下来，再一起玩';
    if(c.type==='memories'&&['photo','tracks'].includes(c.op))return false;
    if(c.type==='yard'&&busy){
      peer.send({type:'yard',...room.yard.view(),ack:c.id,error});return true;
    }
    if(c.type==='festival'||c.type==='memories'&&(busy||['invite','pose'].includes(c.op))){
      peer.send({type:c.type,ack:c.id,error});return true;
    }
    if(c.type==='act'&&busy){peer.send({type:'error',id:c.id,code:'paused'});return true;}
    return false;
  }
  // There is no running timer in SQLite. On restart both travellers have
  // to confirm again, even if the last image was already on screen.
  function checkpoint(next){
    let change={...data(),eve:{step:next},revision:data().revision+1};
    if(next===night){
      change=advancePost(change,'night');
      change.players=change.players.map((p,i)=>({...p,pose:plaza(i)}));
    }
    if(!save(room,change)){
      issue=true;pause();announce(room);return false;
    }
    issue=false;
    if(next===night){pause();deck.fill(false);}
    return true;
  }
  function act(p,c,now){
    const i=p.seat,op=c.op;
    const fail=error=>p.send({type:'eve',ack:c.id,error});
    const echo=()=>announce(room,{peer:p,id:c.id});
    if(!token(c.id)||data().notes.length!==6||!['wire','bake','sled'].every(k=>stamped(data().festival,k)))
      return fail('集齐三枚不同的印章再来钟楼');
    if(step()===night)return fail('星星已经亮了，夜车会等你');
    if(c.pair!==room.pair||c.turn!==turns[i])return fail('钟绳已经变化，请重新确认');
    if(op==='seen'){
      if(play&&c.play===play&&c.step===step()&&now-start>=length(step())-350)seen[i]=true;
      return;
    }
    if(op==='away'){
      if(c.play!==play)return;
      pause();return echo();
    }
    if(play)return fail('先看完这一段灯光');
    if(op==='up'&&!locked()&&!deck[i]){
      if(room.festival.locks()||room.festival.view().festival.offer||room.memories.view(i).memories.invite)
        return fail('先结束挑战或回应邀请，再上钟楼');
      if(room.yard.view().drafts[i])return fail('收好木箱，再上钟楼');
      data().players[i].pose=stairs(i);room.dirty=true;
      room.memories.leave(i);
      deck[i]=true;
    }else if(op==='down'&&deck[i]&&!locked()){
      held[i]=deck[i]=false;
    }else if(op==='release'&&deck[i]&&held[i]){
      held[i]=false;
    }else if(op==='pull'&&deck[i]&&!held[i]){
      if(!room.pair)return fail('等同伴回镇，再拉绳');
      held[i]=true;
      if(held.every(Boolean)){
        if(!locked()&&!checkpoint(0))return;
        issue=false;play=key();start=now+850;seen.fill(false);
      }
    }else return fail('请先到自己的钟绳旁');
    turns[i]=key();echo();
  }
  function tick(now){
    if(!play||!room.pair||now-start<length(step()))return;
    // Never run past a stalled, suspended or disconnected companion.
    if(!seen.every(Boolean)){
      if(now-start>length(step())+1800){pause();announce(room);}
      return;
    }
    if(!checkpoint(step()+1))return;
    start=now;seen.fill(false);announce(room);
  }
  return {view,pose:i=>deck[i]?balcony(i):null,block,leave,act,tick};
}
