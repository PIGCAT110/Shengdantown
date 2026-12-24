import {completed} from '../src/festival/rules.js';
import {recitalRun} from './recital.js';
import {iceDance} from './ice-dance.js';
import {downhill} from './downhill.js';
import {lakePeople} from '../src/rink/placement.js';
import {atCounter} from '../src/rink/bank.js';
import {spawn} from '../src/duet/positions.js';
import {field,venue,flags,heart,segmentDistance,crossing,flight,spinTime,finishZ,ringRadius} from '../src/frost/course.js';

const starts={
  yard:['take','undo','agree','visit'],memories:['invite','pose'],festival:['play','start','pass','swap','fire','yes'],
  ride:['check'],reveal:['ready'],eve:['up'],keepsake:['return','enter'],greeting:['ask','accept'],pair:['invite','accept']
};
const runner=()=>({index:0,hits:0,chain:0,max:0,points:0,marks:[],done:false,spins:0,perfect:0});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// One short-lived scorecard per solo or pair. Never trust a submitted hit,
// gate number, time, height or score. Only accepted room poses cross a gate.
export function winterSports(room,clock,ridge=false,rink=false,recital=false){
  const events=new WeakMap(),times=new Map();
  const seats=[null,null],tricks=[null,null],records=new Map(),rounds=new Map();
  let offer=null,serial=0;
  const send=(i,m)=>room.peers[i]?.ready&&room.peers[i].send({type:'sport',...m});
  const both=m=>{send(0,m);send(1,m);};
  const seconds=t=>room.life.seconds(t);
  const place=i=>room.data.players[i].pose;
  // The checkpoint lends skates for sport only. Memories still require the delivery.
  const shoes=()=>recital||!!room.data.festival&&completed(room.data.festival,'sled');
  const here=i=>field(place(i),shoes());
  const replay=[null,null];
  const desk=(i,kind,route,duo)=>recital&&kind==='ice'?
    atCounter(place(i))||here(i)==='ice'&&replay[i]?.duo===duo&&replay[i].route===route:
    here(i)===kind;
  function retire(r,i){
    seats[i]=null;tricks[i]=null;
    if(recital&&r.kind==='ice')replay[i]={duo:r.duo,route:!r.duo&&r.route==='recital'?'encore':r.route};
  }
  const key=r=>r.kind+(r.duo?'pair':r.ids[0]);
  const say=(i,text)=>send(i,{op:'notice',text});
  function usable(ids,soloIce=false){
    if(ids.some(i=>!room.peers[i]?.ready||room.eve?.pose(i)||room.data.reveal&&!room.peers[i].inTown))return false;
    // A live run checks occupancy at every tick and input. Do not serialize
    // the whole town, album, ice trails and private mailbox just to ask this.
    return !room.life.paired&&!room.greeting?.playing&&!room.festival?.locks()&&!room.festival?.hasOffer()&&
      !room.yard?.hasDraft(soloIce?ids[0]:null)&&!room.memories?.validInvite();
  }
  function publish(r,event){
    for(const i of r.ids)send(i,{op:'update',run:r,event});
  }
  function cancelOffer(text){
    if(offer){offer=null;both({op:'withdraw',text});}
  }
  function onLake(r,i,final){
    if(!recital||!r.route||r.kind!=='ice'||place(i).place!==11)return;
    const {x,z,face}=lakePeople(r)[i],pose={place:11,x,z,face:Math.atan2(Math.sin(face),Math.cos(face))};
    if(final){room.data.players[i].pose=pose;room.dirty=true;room.life.changed();}
    if((final||!r.duo)&&!room.keepsake?.split())room.peers[1-i]?.send({type:'motion',pose,jump:final});
    return pose;
  }
  function stop(r,text,departing){
    if(!r)return;
    for(const i of r.ids){seats[i]=null;tricks[i]=null;send(i,{op:'stop',text,pose:i===departing?undefined:onLake(r,i,true)});}
  }
  function arrive(i,kind){
    const pose=spawn(i,venue[kind],false,true,true,true);
    room.data.players[i].pose=pose;
    room.peers[i].budget=.65;room.peers[i].movedAt=clock();
    room.memories?.skate(i,pose,true);
    if(!room.keepsake?.split())room.peers[1-i]?.send({type:'motion',pose,jump:true});
    room.dirty=true;room.life.changed();
    return pose;
  }
  function start(kind,ids,t,route){
    const duo=ids.length===2;
    const r={id:++serial,kind,ids,duo,start:t+2.4,score:0,sync:0,mirrors:0,people:[runner(),runner()]};
    const k=key(r),count=rounds.get(k)||0;
    if(!route)rounds.set(k,count+1);
    r.variant=count%2;r.best=records.get(k)||0;
    r.limit=kind==='ski'?30:duo?48:60;
    r.total=kind==='ski'?5:heart(duo,0,r.variant).length;
    if(route){
      if(kind==='ice'){
        const key=duo?route:route+ids[0],round=rounds.get(key)||0;
        if(route==='recital'||route==='encore'){
          r.start=t+3.6;events.set(r,recitalRun(r,records,round%2));
        }else events.set(r,iceDance(r,route,records,round%2));
        rounds.set(key,round+1);
      }else{
        r.start=t+3.4;events.set(r,downhill(r,route,times));
      }
    }
    for(const i of ids){
      replay[i]=null;seats[i]=r;tricks[i]=null;
      if(recital&&kind==='ice'&&!duo)r.people[1-i]=null;
      arrive(i,kind);
    }
    for(const i of ids)send(i,{op:'start',run:r,pose:place(i)});
  }
  function finish(r,t){
    const all=r.ids.map(i=>r.people[i]);
    const complete=all.every(a=>a.done);
    r.elapsed=Math.round(clamp(t-r.start,0,r.limit)*100)/100;
    const clean=all.every(a=>a.hits===r.total);
    r.timeBonus=complete?Math.round(Math.max(0,(r.kind==='ski'?14:r.limit)-r.elapsed)*(r.kind==='ski'?30:6)):0;
    r.score+=r.timeBonus;
    const skill=r.duo?r.sync>=3:r.kind==='ski'?all[0].perfect>=1:r.elapsed<38;
    r.stars=!complete?0:clean&&skill?3:all.every(a=>a.hits>=r.total-1)?2:1;
    r.record=r.score>r.best&&complete;
    if(r.record)records.set(key(r),r.score);
    r.best=records.get(key(r))||0;
    for(const i of r.ids){retire(r,i);send(i,{op:'finish',run:r});}
  }
  function award(r,i,points){
    r.people[i].points+=points;r.score+=points;
  }
  function mark(r,i,t,lane,bonus,label,turn=0){
    const a=r.people[i],b=r.people[1-i],j=a.index++,ok=lane>=0;
    a.marks.push({lane,t,turn});
    a.chain=ok?a.chain+1:0;a.max=Math.max(a.chain,a.max);
    if(ok)a.hits++;
    const points=ok?100+25*(a.chain-1)+bonus:0;
    award(r,i,points);
    const peer=r.duo&&b.marks[j];
    const sync=!!(ok&&peer&&peer.lane>=0&&peer.lane!==lane&&Math.abs(t-peer.t)<=1.6);
    const mirror=!!(sync&&turn&&peer.turn===-turn&&Math.abs(t-peer.t)<=.75);
    if(sync){r.sync++;r.score+=240;}
    if(mirror){r.mirrors++;r.score+=160;}
    const event={i,j,label,points,sync,mirror};
    if(r.kind==='ice'&&a.index===r.total)a.done=true;
    publish(r,event);
    if(r.ids.every(k=>r.people[k].done))finish(r,t);
  }
  function ice(r,i,from,to,t,spin){
    const a=r.people[i];
    if(a.done||r.duo&&a.index>r.people[1-i].index)return;
    const q=heart(r.duo,i,r.variant)[a.index];
    const turning=tricks[i]?.kind==='ice'&&t-tricks[i].at<=.39;
    if((q.spin?!turning:spin)||segmentDistance(q,from,to)>ringRadius)return;
    if(q.spin)a.spins++;
    mark(r,i,t,i,q.spin?90:0,q.spin?'冰上旋转':'穿过星环',q.spin?tricks[i].turn:0);
  }
  function ski(r,i,from,to,t){
    const a=r.people[i],row=flags(r.variant)[a.index],jump=tricks[i];
    if(row){
      const lane=crossing(row,from,to);
      if(lane!==null){
        const age=jump?t-jump.at:Infinity;
        const air=age>=.055&&age<flight-.02&&jump?.kind==='ski';
        const gold=!r.duo&&lane===row.gold;
        if(air&&lane>=0){jump.scored=true;a.spins+=Number(!!jump.turn);}
        const clean=air&&lane>=0&&jump.clean;
        if(clean)a.perfect++;
        const points=(air?(row.jump?180:70)+(jump.turn?80:0):0)+(gold?55:0)+(clean?120:0);
        mark(r,i,t,lane,points,lane<0?'漏门':air?jump.turn?'转体 360°':'腾空过门':gold?'金旗过门':'穿过旗门',air?jump.turn:0);
      }
    }
    if(to.z>=finishZ&&!a.done){
      a.done=true;
      if(r.ids.every(k=>r.people[k].done))finish(r,t);
      else publish(r,{i,label:'冲线',points:0});
    }
  }
  function tick(now){
    if(!offer&&!seats[0]&&!seats[1])return;
    const t=seconds(now);
    if(offer&&t>=offer.until)cancelOffer('邀请已过期');
    for(const r of new Set(seats)){
      if(!r)continue;
      if(r.route){
        if(!usable(r.ids,recital&&r.kind==='ice'&&!r.duo)){stop(r,r.kind==='ice'?'已退出花滑场':'已退出长雪道');continue;}
        const op=events.get(r).update(t-r.start);
        if(op)for(const i of r.ids){
          const final=op==='finish';
          const pose=final||!r.duo?onLake(r,i,final):null;
          if(final)retire(r,i);
          send(i,{op,run:r,...(final&&pose?{pose}:{})});
        }
      }else if(t>=r.start+r.limit)finish(r,t);
      else if(!usable(r.ids,recital&&r.kind==='ice'&&!r.duo))stop(r,'已退出挑战');
    }
  }
  function move(i,from,to,now,jump){
    const r=seats[i],t=seconds(now);
    if(replay[i]&&(jump||from.x!==to.x||from.z!==to.z))replay[i]=null;
    if(jump||!here(i)&&r||offer?.lead===i&&!desk(i,offer.kind,offer.route,true)){
      leave(i,'已经离开赛道',jump);return;
    }
    if(!here(i))tricks[i]=null;
    if(!r||r.route||r.people[i].done||t<r.start)return;
    if(t>=r.start+r.limit)return finish(r,t);
    if(here(i)!==r.kind)return stop(r,'已退出挑战');
    if(r.kind==='ski')ski(r,i,from,to,t);
    else ice(r,i,from,to,t,false);
  }
  function trick(i,m,t){
    const r=seats[i],kind=here(i),old=tricks[i];
    if(!kind||room.life.paired||room.eve?.pose(i)||![-1,0,1].includes(m.turn)||kind==='ice'&&!m.turn)return;
    if((r?.id||0)!==m.round||r&&(t<r.start||r.people[i].done))return;
    const age=old?t-old.at:Infinity;
    if(m.op==='land'){
      if(kind!=='ski'||!old||old.used||age>flight+.08)return;
      old.used=true;
      const clean=old.clean=age>=.48;
      if(r&&old.scored&&clean){
        r.people[i].perfect++;award(r,i,120);publish(r,{i,label:'稳稳落地',points:120});
      }else if(!clean)say(i,'压板太早了，下次等金圈亮起');
      return;
    }
    if(age<(kind==='ski'?flight+.12:spinTime+.11))return;
    const q=tricks[i]={at:t,turn:m.turn,kind};
    if(!room.keepsake?.split())send(1-i,{op:'trick',seat:i,trick:q});
    if(kind==='ice'&&r)ice(r,i,place(i),place(i),t,true);
  }
  function act(peer,m,now){
    tick(now);
    const i=peer.seat,t=seconds(now),r=seats[i];
    if(m.op==='skiInput'||m.op==='iceInput'){
      if(r?.route&&m.op===(r.kind==='ice'?'iceInput':'skiInput'))events.get(r).input(i,m,t-r.start);
      return;
    }
    if(m.op==='trick'||m.op==='land')return !r?.route&&trick(i,m,t);
    if(m.op==='leave'&&r&&m.round===r.id)return stop(r,'已结束本轮，可以再来');
    if(m.op==='decline'&&offer&&m.ticket===offer.ticket)return cancelOffer('已收起邀请');
    if(m.op==='accept'&&offer&&m.ticket===offer.ticket&&i!==offer.lead){
      if(!room.pair||!usable([0,1])||!desk(offer.lead,offer.kind,offer.route,true)||seats[i]||seats[offer.lead])return cancelOffer('先回到场地，再发邀请');
      const {kind,route}=offer;offer=null;return start(kind,[0,1],t,route);
    }
    if(!['solo','invite'].includes(m.op))return;
    const single=m.op==='solo',kind=m.kind;
    if(!['ice','ski'].includes(kind)||!desk(i,kind,m.route,!single))
      return say(i,recital&&kind==='ice'?'请先走到冰湖检查站柜台':'先到雪坡，或送达冰鞋再上冰');
    if(offer||r||!usable([i],recital&&single&&kind==='ice'))return say(i,'请先结束当前活动或邀请');
    const route=m.route;
    if(recital&&single&&kind==='ice'&&route==='free'){
      replay[i]=tricks[i]=null;
      return send(i,{op:'skate',pose:arrive(i,kind)});
    }
    if(route!=null){
      if(kind==='ice'){
        const allowed=single?route==='practice'||recital&&['skill','encore'].includes(route):
          ['dance','suite'].includes(route)||recital&&route==='recital';
        if(!rink||!allowed)return;
      }else if(!ridge||!(single?route==='solo':['race','pair'].includes(route)))return;
    }
    if(m.op==='solo')return start(kind,[i],t,route);
    if(!room.pair||seats[1-i]||!usable([0,1]))return say(i,'等同伴空闲并回到镇上再邀请');
    offer={kind,lead:i,ticket:++serial,until:t+25,...(route?{route}:{})};both({op:'invite',offer});
  }
  function leave(i,text='同伴已离开，随时可以再约',jump=false){
    if(offer)cancelOffer(text);
    stop(seats[i],text,jump?i:undefined);tricks[i]=null;replay[i]=null;
  }
  function interrupt(i,msg){
    if(starts[msg.type]?.includes?.(msg.op)||msg.type==='act'&&['ring','cat'].includes(msg.kind))
      leave(i,'先忙手里的事，稍后再玩');
  }
  return {move,act,tick,leave,interrupt,hold(i,now,jump){
    const r=seats[i];
    return !!(!jump&&r&&(r.route||seconds(now)<r.start));
  }};
}
