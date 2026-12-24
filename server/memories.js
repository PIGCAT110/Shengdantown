import {randomBytes} from 'node:crypto';
import {token} from '../src/duet/rules.js';
import {iceAt} from '../src/corner/locomotion.js';
import {company} from '../src/fair/rules.js';
import {completed} from '../src/festival/rules.js';
import {perch,lengths,limit,shopOf} from '../src/memories/rules.js';
import {handlePost,pocket} from './post.js';
export {newTown,newFestival,festival,yard} from './festival.js';
export const version=4;
export const newMemories=()=>({photos:[],pot:null,phase:'day',letters:[null,null],points:[],receipts:[]});
const nonce=()=>randomBytes(12).toString('hex');
const visibleItem=({id,kind,x,z,r,sign,eyes,cups,score})=>({id,kind,x,z,r,sign,...(eyes&&{eyes}),...(cups&&{cups}),...(score&&{score})});
function picture(data,kind,poses,ids){
  const m=data.memories,items=data.town.items;
  const o=kind==='cocoa'?company(items).cocoa:kind==='cat'?items.find(a=>a.id===ids[2]):kind==='opening'?shopOf(items):null;
  const nearby=o?items.filter(a=>!a.packed&&(ids?.includes(a.id)||a.kind==='shop'||Math.hypot(o.x-a.x,o.z-a.z)<12))
    .map(visibleItem):[];
  return {id:nonce(),kind,anchor:o?.id||kind,poses,looks:data.players.map(p=>p.look),items:nearby,
    ...(kind==='snow'&&{pot:m.pot,route:data.festival.route.map(({seat,hook})=>({seat,hook}))}),
    ...(kind==='ice'&&{points:m.points.slice(),feet:data.players.map(({pose:{x,z,face}})=>({x,z,face}))})};
}
export function memories(room,save,announce){
  let proposal=null,combo=null,version=-1;
  const prev=[null,null],seen=new Set();
  const data=()=>room.data,m=()=>data().memories;
  function pairOfItems(){
    if(version!==data().town.version){
      version=data().town.version;
      combo=perch(data().town.items);
    }
    return combo;
  }
  function prepare(next){
    if(next.notes.length!==6)return next;
    const photos=next.memories.photos;
    const kind=!photos.length?'station':shopOf(next.town.items)&&!photos.some(q=>q.kind==='opening')?'opening':null;
    if(!kind)return next;
    return {...next,memories:{...next.memories,photos:photos.concat(picture(next,kind,[0,1]))}};
  }
  function validInvite(){
    if(!proposal)return false;
    const {town,festival}=data();
    if(!room.pair||room.festival.locks()||proposal.layout!==town.version||proposal.book!==festival.ledger.length||
       proposal.pot!==m().pot||proposal.looks.some((look,i)=>data().players[i].look!==look)){
      proposal=null;return false;
    }
    return true;
  }
  function view(i){
    validInvite();
    return {memories:{pot:m().pot,perch:pairOfItems(),invite:proposal,
      photos:m().photos.map(({id,kind,anchor})=>({id,kind,anchor})),distance:lengths(m().points)},
      pocket:pocket(data(),i)};
  }
  function leave(i){proposal=null;prev[i]=null;}
  function skate(i,p,jump){
    if(proposal?.kind==='ice'&&(jump||iceAt(p.x,p.z)<.58)){
      proposal=null;announce(room);
    }
    if(!completed(data().festival,'sled')||iceAt(p.x,p.z)<.58){prev[i]=null;return;}
    if(jump)prev[i]=null;
    const last=prev[i],x=+p.x.toFixed(2),z=+p.z.toFixed(2);
    const span=last?Math.hypot(x-last.x,z-last.z):Infinity;
    if(span<.28)return;
    prev[i]={x,z};
    const a=m().points;
    a.push([i,x,z,+(span>2.1)]);
    if(a.length>512)a.shift();
    if(proposal?.kind==='ice'){proposal=null;announce(room);}
    for(const peer of room.peers)peer?.send({type:'memories',point:a.at(-1)});
  }
  function act(p,c,now){
    const i=p.seat,send=body=>p.send({type:'memories',ack:c.id,...body});
    const fail=error=>send({error});
    if(!token(c.id)||data().notes.length!==6)return fail('先在站台奏完六音');
    if(c.op==='photo'){
      const photo=m().photos.find(o=>o.id===c.photo);
      return photo?send({photo}):fail('相册里没有这张照片');
    }
    if(c.op==='tracks')return send({points:m().points});
    if(['post','skip','delegate','guide','lead','read'].includes(c.op)){
      const result=handlePost(data(),i,c);
      if(result.error)return fail(result.error);
      if(result.pose){
        const pose=result.pose;
        data().players[i].pose=pose;room.dirty=true;p.budget=.65;p.movedAt=now;
        skate(i,pose,true);
        room.peers[1-i]?.send({type:'motion',pose,jump:true});
        return send({arrival:pose});
      }
      if(!result.same&&!save(room,result.data))return fail('邮局未能存档，请再试一次');
      // Neither a public revision nor a per-object count reveals the choice.
      if(c.op==='read')room.peers[1-i]?.send({type:'memories',pocket:pocket(data(),1-i)});
      return send({pocket:pocket(data(),i)});
    }
    if(room.festival.locks())return fail('回镇后再来拍照');
    const key=i+c.id;
    if(seen.has(key)||m().receipts.includes(key))return send({ok:true});
    const commit=change=>{
      const next={...data(),revision:data().revision+1,memories:{...m(),...change,receipts:m().receipts.slice(-95).concat(key)}};
      if(!save(room,next)){fail('没能保存，请重试');return false;}
      if(change.photos||change.pot!=null&&proposal?.kind==='snow'||change.points&&proposal?.kind==='ice')proposal=null;
      announce(room,{peer:p,id:c.id});
      return true;
    };
    if(c.op==='pot'){
      if(![0,1,2].includes(c.choice)||c.previous!==m().pot)return fail('红锅的位置变了，重新挑一边吧');
      return commit({pot:c.choice});
    }
    if(c.op==='clear'){
      const points=m().points.filter(a=>a[0]!==i);
      if(!commit({points}))return;
      prev[i]=null;
      for(const peer of room.peers)peer?.send({type:'memories',points:m().points});
      return;
    }
    if(!room.pair||room.pair!==c.pair)return fail('等同伴回镇再邀请');
    validInvite();
    if(c.op==='cancel'&&proposal&&proposal.key===c.key){
      proposal=null;return announce(room,{peer:p,id:c.id});
    }
    if(room.yard.view().drafts.some(Boolean)||room.festival.view().festival.offer)return fail('先放下木箱里的东西，答复筹备邀请');
    if(![0,1,2].includes(c.pose))return fail('选一个合影动作吧');
    if(m().photos.filter(o=>o.kind!=='opening'&&o.kind!=='station').length>=limit)return fail('相册已经装满了');
    if(c.op==='invite'){
      if(proposal)return fail('先回应这张拍照邀请');
      const kind=c.kind;
      if(kind==='cocoa'){
        if(!data().festival.fair||!company(data().town.items).seat)return fail('在开张的可可亭旁摆好壁炉和座位');
      }else if(!['cat','snow','ice'].includes(kind))return fail('选一个地方吧');
      if(kind==='cat'&&!pairOfItems())return fail('把猫窝和长椅摆在开张的姜饼店旁');
      if(kind==='snow'&&m().pot===null)return fail('先给雪人戴上红锅');
      if(kind==='ice'&&(!completed(data().festival,'sled')||lengths(m().points).some(n=>n<1.5)||
          !data().players.every(a=>iceAt(a.pose.x,a.pose.z)>=.58)))return fail('两人都要在冰面上，各滑出至少 1.5 米');
      seen.add(key);if(seen.size>96)seen.delete(seen.values().next().value);
      proposal={key:nonce(),from:i,kind,pose:c.pose,layout:data().town.version,book:data().festival.ledger.length,
        pot:m().pot,looks:data().players.map(p=>p.look)};
      return announce(room,{peer:p,id:c.id});
    }
    if(c.op!=='pose'||!proposal||proposal.key!==c.key||i===proposal.from)return fail('邀请已失效，请重新合影');
    const {kind,pose}=proposal;
    if(kind==='ice'&&!data().players.every(a=>iceAt(a.pose.x,a.pose.z)>=.58))return fail('两人都回到冰湖后再拍');
    const photo=picture(data(),kind,i?[pose,c.pose]:[c.pose,pose],kind==='cat'?pairOfItems():null);
    commit({photos:m().photos.concat(photo)});
  }
  return {prepare,view,act,leave,skate,validInvite};
}
