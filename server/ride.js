import {randomBytes} from 'node:crypto';
import {night} from '../src/eve/score.js';
import {token} from '../src/duet/rules.js';
import {nearPlatform} from '../src/corner/score.js';
import {spawn} from '../src/duet/positions.js';
import {duration,end,itinerary,landing} from '../src/ride/route.js';
import {advancePost} from './post.js';
export {newEve,eve,newMemories,memories,newTown,newFestival,festival,yard} from './eve.js';
export const version=6;
const key=()=>randomBytes(12).toString('hex');

export function ride(room,save,announce,clock){
  const trip=()=>room.data.ride;
  const active=()=>trip()&&trip().step<end;
  const checked=[false,false],choices=[null,null],ready=[false,false],seen=[false,false],turns=[key(),key()];
  const pointed=[0,0];
  let play=null,start=0,loading=null,issue=false,horn=-Infinity;
  function view(i){
    const r=trip();
    return {ride:{step:r?.step??-1,plan:r?.plan??null,rideId:r?.id??null,turn:turns[i],
      checked:[...checked],ready:[...ready],loading,play,elapsed:play?clock()-start:0,issue}};
  }
  function leave(){
    checked.fill(false);ready.fill(false);seen.fill(false);choices.fill(null);
    loading=play=null;turns[0]=key();turns[1]=key();
  }
  function block(p,c){
    if((!active()&&!checked.some(Boolean))||c.type==='ride'||c.type==='sync')return false;
    const busy=active()||checked[p.seat];
    if(['motion','place','print'].includes(c.type))return !!busy;
    if(c.type==='memories'&&['photo','tracks','read'].includes(c.op))return false;
    if(c.type==='memories'&&!busy&&['lead','guide'].includes(c.op))return false;
    const error=active()?'夜车已经出发，回站后可以继续':'请先收回车票，再改动小镇';
    if(['memories','festival','yard','eve'].includes(c.type))
      p.send({type:c.type,ack:c.id,error,...(c.type==='yard'?room.yard.view():{})});
    else p.send({type:'error',code:'paused',id:c.id});
    return true;
  }
  function commit(next){
    const s=room.data;
    let change={...s,revision:s.revision+1};
    if(!trip()){
      const plan=itinerary(s,choices);
      change=advancePost(change,'train');
      // Preserve the scene inputs independently of later town edits.
      const frozen={items:s.town.items.filter(o=>!o.packed).map(({id,x,z,r,kind,sign,eyes,opened,cups,score})=>
        ({id,x,z,r,kind,sign,...(eyes&&{eyes}),...(cups&&{cups}),...(score&&{score}),opened:!!opened})),
        looks:s.players.map(p=>p.look),hooks:s.festival.route.map(({seat,hook})=>({seat,hook})),points:s.memories.points};
      room.keepsake?.capture(frozen);
      change.ride={id:key(),step:0,plan,frozen:structuredClone(frozen)};
      change.players=s.players.map((p,i)=>({...p,pose:landing(i)}));
    }else{
      change.ride={...trip(),step:next};
      if(next===end)change.players=s.players.map((p,i)=>({...p,pose:spawn(i)}));
    }
    if(!save(room,change)){
      issue=true;leave();announce(room);return false;
    }
    issue=false;
    return true;
  }
  function act(p,c,now){
    const i=p.seat,s=room.data,r=trip(),op=c.op;
    const fail=error=>p.send({type:'ride',ack:c.id,error});
    const reply=()=>announce(room,{peer:p,id:c.id});
    if(!token(c.id)||s.eve.step!==night||s.notes.length!==6||s.festival.stamps.length!==3)
      return fail('先一起点亮树顶的星');
    if(r?.step===end)return fail('末班车已经回站');
    if(op==='away'){
      if(c.pair===room.pair&&(active()||checked[i])){leave();reply();}
      return;
    }
    if(!room.pair||c.pair!==room.pair||c.turn!==turns[i]){
      if(['seen','ready','point','horn'].includes(op))return;
      return fail('车票已变化，请和同伴重新确认');
    }
    if(op==='seen'){
      if(play&&c.play===play&&c.step===r.step&&now-start>=duration(r.step)-320)seen[i]=true;
      return;
    }
    if(op==='point'||op==='horn'){
      if(!play||c.play!==play||r.step!==c.step||now<start||r.step===0||r.step===end-1)return;
      if(op==='point'){
        if(![c.x,c.y,c.z].every(n=>Number.isFinite(n)&&Math.abs(n)<550)||now-pointed[i]<350)return;
        pointed[i]=now;
        room.peers[1-i]?.send({type:'ride',op,step:c.step,play,x:c.x,y:c.y,z:c.z});
      }else if(now-horn>=2600){
        horn=now;
        for(const peer of room.peers)peer?.send({type:'ride',op,play,step:r.step,seat:i});
      }
      return;
    }
    if(op==='ready'){
      if(!loading||c.loading!==loading||ready[i])return;
      ready[i]=true;
      if(ready.every(Boolean)){
        loading=null;play=key();start=now+700;seen.fill(false);
      }
      return reply();
    }
    if(play)return fail('请等夜车回站');
    if(op==='cancel'&&checked[i]){
      leave();return reply();
    }
    if(op!=='check'||checked[i]||c.step!==(r?.step??-1))return fail('请先确认当前车票');
    if(!r){
      if(!nearPlatform(s.players[i].pose))return fail('先到站台再检票');
      if(c.photo!==null&&!s.memories.photos.some(o=>o.id===c.photo))return fail('只能选择本局相片');
      if(c.revision!==s.revision)return fail('街景有变化，请再看一眼车票');
      if(room.festival.locks()||room.festival.view().festival.offer||room.memories.view(i).memories.invite||
        room.yard.view().drafts.some(Boolean))return fail('请先收工、结束挑战或回应邀请');
      choices[i]=c.photo;
    }
    turns[i]=key();checked[i]=true;
    if(checked.every(Boolean)){
      if(!r&&!commit(0))return;
      issue=false;loading=key();
    }
    reply();
  }
  function tick(now){
    if(!play||!room.pair)return;
    const {step}=trip(),late=now-start-duration(step);
    if(late<0)return;
    if(!seen.every(Boolean)){
      if(late>1800){leave();announce(room);}
      return;
    }
    if(!commit(step+1))return;
    if(step+1===end)leave();
    else{seen.fill(false);start=now;}
    announce(room);
  }
  return {view,act,block,leave,tick};
}
