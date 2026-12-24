import {randomBytes} from 'node:crypto';
import {token} from '../src/duet/rules.js';
import {shopOf,perch,lengths} from '../src/memories/rules.js';
import {finale,melody} from '../src/reveal/score.js';
import {openShop} from './festival.js';
export {reveal,ride,newEve,eve,newMemories,memories,newTown,newFestival,festival,yard} from './reveal.js';

export const version=8;
const key=()=>randomBytes(12).toString('hex');
const nameOf=value=>typeof value==='string'?value.trim().normalize('NFC'):'';
const empty=()=>[null,null];

// Only these fields are displayable. Album entries reference immutable shared
// photographs. No post objects, seat credentials or construction leases.
function portrait(s){
  const f=s.ride.frozen;
  return {
    schema:1,assets:1,...(f.completed&&{completed:f.completed,stamps:f.stamps}),version:f.version,items:f.items,hooks:f.hooks,points:f.points,pot:f.pot,perch:f.perch,
    players:s.players.map(({name,pose:{x,z,face,place}},i)=>({name,look:f.looks[i],pose:{x,z,face,place}})),
    notes:s.notes.map(({seq,seat,bell,gapMs,east,cat})=>({seq,seat,bell,gapMs,east,cat})),
    photos:s.memories.photos.map(({id,kind,anchor})=>({id,kind,anchor}))
  };
}

export function keepsake(room,save,announce,presence){
  const split=()=>!!room.peers[0]?.inTown!==!!room.peers[1]?.inTown;
  let proposal=null,snow=0,snowAt=-Infinity,musicAt=-Infinity;
  function capture(frozen){
    const s=room.data,active=s.town.items.filter(o=>!o.packed);
    if(s.festival.fair){frozen.completed=s.festival.completed;frozen.stamps=s.festival.stamps.slice();}
    frozen.version=s.town.version;
    frozen.items.forEach((o,i)=>{o.v=active[i].v;o.packed=false;});
    frozen.pot=s.memories.pot;
    frozen.perch=perch(active);
  }
  function project(state,i){
    const s=room.data;
    if(!s.reveal)return state;
    const first=s.firstNight,town=!!room.peers[i]?.inTown;
    const mate=room.peers[1-i];
    state.keepsake={saved:!!first,town,title:s.townTitle??'雪松镇',proposal,
      other:mate?.ready?(mate.inTown?'town':'globe'):'away',serial:s.titleVersion??0};
    if(split())state.players[1-i].live=false;
    if(town)return state;
    const f=first??portrait(s);
    state.town={items:f.items,version:f.version,sample:false,last:empty()};
    state.players=f.players.map((p,k)=>({...p,live:state.players[k].live}));
    state.notes=f.notes;
    state.drafts=empty();state.flags=empty();
    state.festival={...state.festival,...(f.completed&&{completed:f.completed,stamps:f.stamps}),route:f.hooks,active:null,offer:null};
    state.memories={photos:f.photos,pot:f.pot,perch:f.perch,invite:null,distance:lengths(f.points)};
    return state;
  }
  function block(p,c){
    if(!room.data.reveal||p.inTown||c.type==='sync'||c.type==='reveal')return false;
    if(c.type==='memories'){
      if(c.op==='tracks'){
        p.send({type:'memories',ack:c.id,points:(room.data.firstNight??room.data.ride.frozen).points});
        return true;
      }
      if(c.op==='read'||c.op==='photo')return false;
    }
    if(['motion','place','print'].includes(c.type))return true;
    if(['yard','festival','memories','ride','eve'].includes(c.type))
      p.send({type:c.type,ack:c.id,error:'先回到镇里再动手',...(c.type==='yard'?{drafts:empty(),flags:empty()}:{})});
    else p.send({type:'error',code:'paused',id:c.id});
    return true;
  }
  function leave(){proposal=null;}
  function act(p,c,now){
    const s=room.data,i=p.seat,op=c.op,ack={peer:p,id:c.id};
    const fail=error=>p.send({type:'keepsake',ack:c.id,error});
    if(!token(c.id)||s.reveal?.step!==finale)return fail('等两人看完这一夜');
    const receipt=i+c.id;
    if(s.keptReceipts?.includes(receipt))return announce(room,ack);
    function write(change){
      const next={...s,...change,revision:s.revision+1,keptReceipts:[...(s.keptReceipts??[]).slice(-63),receipt]};
      if(!save(room,next)){fail('没有存好，请重试');return false;}
      return true;
    }
    if(op==='seal'){
      if(!s.firstNight){
        const firstNight={id:key(),sealedAt:now,...structuredClone(portrait(s))};
        if(!write({firstNight}))return;
      }
      return announce(room,ack);
    }
    if(!s.firstNight)return fail('先把首夜留好');
    const drafts=room.yard.view().drafts;
    const occupied=()=>room.festival.locks()||room.festival.view().festival.offer||room.memories.view(i).memories.invite;
    if(op==='enter'||op==='return'){
      const town=op==='enter';
      if(!!p.inTown!==town){
        if(!town&&(occupied()||drafts[i]||drafts[1-i]?.offer))return fail('先收工，或回应同伴的邀请');
        leave();room.yard.leave(i);room.memories.leave(i);
        p.inTown=town;
        presence(room);
      }
      return p.send({type:'keepsake',ack:c.id});
    }
    if(op==='icing'&&p.inTown){
      const shop=shopOf(s.town.items);
      if(!shop||!shop.eyes||shop.v!==c.v||![0,1,2].includes(c.eye))return fail('店招变了，请重新选');
      if(occupied()||drafts.some(d=>d?.o.kind==='shop'))return fail('请先收工或结束邀请');
      const eyes=shop.eyes.slice();eyes[i]=c.eye;
      if(shop.eyes[i]!==c.eye&&!write({town:openShop(s.town,eyes)}))return;
      return announce(room,ack);
    }
    if(p.inTown)return fail('请先回到首夜留影');
    if(op==='snow'||op==='play'){
      if(op==='snow'){
        if(now-snowAt<950)return;
        snowAt=now;snow++;
      }else{
        if(now<musicAt)return;
        musicAt=now+melody(s.firstNight.notes).at(-1).at-23120+930;
      }
      for(const peer of room.peers)if(peer?.ready&&!peer.inTown)
        peer.send({type:'keepsake',op,seat:i,snow});
      return;
    }
    if(!room.pair||c.pair!==room.pair||split())return fail('请等两人一起看水晶球');
    if(c.serial!==(s.titleVersion??0)||c.key!==(proposal?.key??null))return fail('提议变了，请再看一眼');
    if(op==='propose'){
      const text=nameOf(c.text);
      if(!text||[...text].length>10||!/^[\p{L}\p{N} ·]+$/u.test(text))return fail('请用 1～10 个文字或数字');
      if(text===(s.townTitle??'雪松镇'))return fail('这已经是小镇的名字了');
      proposal={from:i,text,key:key()};
    }else if(op==='dismiss'&&proposal)leave();
    else if(op==='agree'&&proposal&&proposal.from!==i){
      if(!write({townTitle:proposal.text,titleVersion:c.serial+1}))return;
      leave();
    }else return fail('等另一位同意这个名字');
    announce(room,ack);
  }
  return {capture,project,block,act,leave,split};
}
