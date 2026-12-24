import {randomBytes} from 'node:crypto';
import {token} from '../src/duet/rules.js';
import {spawn} from '../src/duet/positions.js';
import {nearPlatform} from '../src/corner/score.js';
import {end} from '../src/ride/route.js';
import {catDelay,duration,finale} from '../src/reveal/score.js';
export {ride,newEve,eve,newMemories,memories,newTown,newFestival,festival,yard} from './ride.js';

export const version=7;
const key=()=>randomBytes(12).toString('hex');
const valid=n=>Number.isFinite(n)&&n>=0&&n<=1;

export function reveal(room,save,announce,clock){
  const state=()=>room.data.reveal,step=()=>state()?.step??-1;
  const ready=[false,false],seen=[false,false],turn=[key(),key()],last=[0,0];
  let play=null,start=0,issue=false;
  function view(i){
    return {reveal:{step:step(),source:state()?.source??null,ready:[...ready],turn:turn[i],
      play,elapsed:play?clock()-start:0,issue}};
  }
  function leave(){
    ready.fill(false);seen.fill(false);turn[0]=key();turn[1]=key();play=null;
  }
  function block(p,c){
    if(room.data.firstNight)return false;
    if(!state()&&!ready.some(Boolean)||['reveal','sync'].includes(c.type))return false;
    if(['place','print','motion'].includes(c.type))return !!state()||ready[p.seat];
    if(c.type==='memories'&&['photo','tracks','read'].includes(c.op))return false;
    // One traveller may finish placing an object while the other waits.
    if(!state()&&!ready[p.seat]&&['yard','act'].includes(c.type))return false;
    if(['yard','memories','festival','eve','ride'].includes(c.type))
      p.send({type:c.type,ack:c.id,error:'同伴在铃架下等你，先回站台吧',...(c.type==='yard'?room.yard.view():{})});
    else p.send({type:'error',code:'paused',id:c.id});
    return true;
  }
  function checkpoint(next,now,source=state()?.source){
    const s=room.data;
    const data={...s,revision:s.revision+1,reveal:{step:next,source}};
    if(!next)data.players=s.players.map((p,i)=>({...p,pose:spawn(i)}));
    if(!save(room,data)){issue=true;leave();announce(room);return;}
    issue=false;seen.fill(false);
    if(next===finale)leave();
    else start=now;
    announce(room);
  }
  function act(p,c,now){
    const s=room.data,i=p.seat,op=c.op;
    const fail=error=>p.send({type:'reveal',ack:c.id,error});
    const reply=()=>announce(room,{peer:p,id:c.id});
    if(!token(c.id)||s.ride?.step!==end||s.notes.length!==6||step()===finale)return fail('先坐末班车回到铃架');
    if(!room.pair||c.pair!==room.pair||c.turn!==turn[i]){
      if(op==='ready'||op==='cancel')fail('请等同伴一起回站');
      return;
    }
    if(op==='away'||op==='cancel'){
      if(ready[i]&&(op==='away'||!play||!state())){leave();reply();}
      return;
    }
    if(c.step!==step())return;
    if(op==='ready'){
      if(ready[i])return reply();
      if(!state()){
        if(!nearPlatform(s.players[i].pose))return fail('先回到铃架下');
        if(room.festival.locks()||room.festival.view().festival.offer||
          room.memories.view(i).memories.invite||room.yard.view().drafts.some(Boolean))
          return fail('请先收好木箱，结束挑战或回应邀请');
      }
      turn[i]=key();ready[i]=true;
      if(ready.every(Boolean)){
        issue=false;play=key();start=now+(state()?620:0);seen.fill(false);
      }
      return reply();
    }
    if(!play||c.play!==play||now<start)return;
    if(op==='touch'&&!state())return checkpoint(0,now,i);
    if(!state())return;
    if(op==='wipe'&&step()<2&&now-last[i]>=43&&valid(c.x)&&valid(c.y)){
      last[i]=now;
      room.peers[1-i].send({type:'reveal',op,play,step:c.step,x:c.x,y:c.y,down:c.down===true,ms:now-start});
    }
    if(op==='seen'&&now-start>=duration(step())-240)seen[i]=true;
  }
  function tick(now){
    if(!play||!room.pair)return;
    if(!state()){
      if(now-start>=catDelay)checkpoint(0,now,'cat');
      return;
    }
    const late=now-start-duration(step());
    if(late<0)return;
    if(seen.every(Boolean))checkpoint(step()+1,now);
    else if(late>1800){leave();announce(room);}
  }
  return {view,act,leave,block,tick};
}
