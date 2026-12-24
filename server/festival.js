import {randomBytes} from 'node:crypto';
import {token} from '../src/duet/rules.js';
import {newTown as district} from './yard.js';
import {company,beatMs,shapes} from '../src/fair/rules.js';
import {newPerformance,perform} from './fair-play.js';
import {venueGame} from '../src/fair/challenge.js';
import {stall} from './stalls.js';
import {jobs,arrive,reach,rolled,clips3D,glazeAt} from '../src/story/street-rules.js';
import {length,span,passLine,gates,flagAt,advance,contact,hazards,penaltyMs} from '../src/story/descent.js';
import {prepareTrial,gateAt,inGate,nextHook,beatAt,stars} from '../src/story/trials.js';
import {round,projects,venue,stamped,sockets,own,shortBy,axisMatch,dough,bends,eyes,rockets,routes} from '../src/festival/rules.js';

export {yard} from './yard.js';
export const version=3;
export const newTown=()=>district(false);
export const newFestival=()=>({serial:0,stamps:[],balance:0,ledger:[],rounds:{},route:[],sparks:[],unlocks:[],receipts:[]});
const key=()=>randomBytes(16).toString('hex');
const choice=(list,i)=>Number.isInteger(i)&&i>=0&&i<list.length;
const findShop=(town,kind='shop')=>town.items.find(o=>o.kind===kind&&!o.packed);
const pair=[0,1];
export function openShop(town,eyes){
  const shop=findShop(town);
  const next={...shop,eyes,opened:true,stamp:'温暖',sign:eyes.includes(2)?'星糖姜饼':eyes.includes(1)?'眨眼姜饼':'圆圆姜饼',v:shop.v+1};
  // A construction undo only restores placement. Keep the new shop identity.
  const last=town.last.map(l=>l?.id===shop.id?{...l,v:next.v}:l);
  return {...town,version:town.version+1,last,items:town.items.map(o=>o===shop?next:o)};
}
function finish(data,r,byPass,id,choiceIndex){
  const f=data.festival,kind=r.kind;
  const first=!stamped(f,kind);
  if(f.completed&&!f.completed.includes(kind))f.completed=[...f.completed,kind];
  if(first){
    f.stamps.push(kind);
    if(f.stamps.length>=2)f.unlocks.push({type:f.stamps.length===2?'post':'tower',round:r.id});
  }
  const entry={id,round:r.id,kind,first,delta:byPass?-1:1};
  if(r.trial&&!byPass)entry.stars=r.wide&&r.outdoor?1:stars(r);
  if(r.outdoor&&!byPass)entry.chain=r.best;
  if(kind==='bake'){
    entry.eyes=r.eyes.map((v,i)=>v??i);
    if(!byPass&&r.perfect!=null)entry.perfect=r.perfect;
    entry.flour=!byPass&&r.flour;
    data.town=openShop(data.town,entry.eyes);
  }else if(kind==='cocoa'||kind==='stage'){
    const o=findShop(data.town,kind);
    const changes=kind==='cocoa'?{cups:entry.cups=r.order.slice()}:
      {score:entry.score=r.count?[r.first,r.beats.length===2?r.beats:[1,3]]:[r.beats.length===2?r.beats:[0,2],[1,3]]};
    const updated={...o,...changes,opened:true,stamp:projects[kind].stamp,v:o.v+1};
    const town=data.town;
    data.town={...town,version:town.version+1,items:town.items.map(a=>a===o?updated:a),
      last:town.last.map(l=>l?.id===o.id?{...l,v:updated.v}:l)};
  }else if(kind==='wire'){
    f.route=byPass?[{seat:0,hook:'pine'},{seat:1,hook:'cone'},
      ...(choiceIndex===1?[{seat:0,hook:'left'},{seat:0,hook:'snow'},{seat:1,hook:'right'}]:[])]:r.path;
    if(byPass&&choiceIndex===2)f.route.push({seat:1,hook:'band'});
    entry.route=f.route;
  }else{
    entry.crashes=r.crashes;
    if(!byPass&&r.slalom){entry.runMs=(r.runMs||0)+penaltyMs*r.crashes;entry.best=r.best||0;}
  }
  f.balance+=entry.delta;
  f.ledger.push({...entry,balance:f.balance});
  delete f.rounds[kind];
}
function cart(now){
  return {at:now,started:null,rollAt:[[],[]],lane:0,spin:0,stick:0,steerUntil:0,dist:0,speed:0,gasUntil:0,lastPush:0,hold:null,beats:[null,null],braked:false};
}

// In-memory controls stop on disconnect. A previously accepted checkpoint
// contains neither consent nor an active vehicle, even on abrupt restart.
export function festival(room,save,announce){
  let active=null,offer=null,live=cart(0);
  const inputs=new Set();
  function remember(id){
    inputs.add(id);
    if(inputs.size>256)inputs.delete(inputs.values().next().value);
  }
  const data=()=>room.data.festival;
  const playing=()=>active&&data().rounds[active.kind];
  const elapsed=now=>playing().elapsed+Math.max(0,now-live.at);
  const pulse=now=>Math.floor((now-live.at)/beatMs(playing().wide))%4;
  const frame=now=>active?.street&&venueGame(active.kind)?{elapsed:Math.max(0,now-live.at)}:active?.kind==='stage'?{pulse:pulse(now)}:active?.kind==='bake'?{...(playing().dots&&{glaze:Math.max(0,now-live.at)}),elapsed:playing().count===3?playing().elapsed:elapsed(now),...(playing().trial?{beats:live.beats,tempo:beatAt(playing(),elapsed(now))}:{}),hold:live.hold!==null?now-live.hold:0}:
    active?.kind==='sled'?active.street?sledFrame(playing()):{dist:live.dist,speed:live.speed,braked:live.braked}:null;
  function view(){
    const {serial,stamps,balance,rounds,route,sparks,unlocks,ledger}=data();
    return {festival:{...(data().fair?{fair:data().fair,completed:data().completed}:{}),serial,stamps,balance,rounds,route,sparks,unlocks,book:ledger.length,ledger:ledger.slice(-24),active,offer}};
  }
  function warn(p,c,error){
    p.send({type:'festival',ack:c?.id,error});
  }
  function sendFrame(now){
    if(!active)return;
    const animation=frame(now);
    if(!animation)return;
    for(const p of room.peers)p?.send({type:'festival',key:active.key,animation});
    live.lastPush=now;
  }
  function reply(p,c){
    announce(room,{peer:p,id:c.id});
  }
  function copy(){
    const f=data();
    return {...room.data,revision:room.data.revision+1,festival:{...f,rounds:{...f.rounds},
      stamps:f.stamps.slice(),unlocks:f.unlocks.slice(),ledger:f.ledger.slice(),sparks:f.sparks.slice()}};
  }
  function persist(next,p,c){
    const f=next.festival;
    if(c)f.receipts=f.receipts.slice(-127).concat(p.seat+c.id);
    if(save(room,next))return true;
    if(p)warn(p,c,'没有保存成功，请再试一次');
    else{
      active=offer=null;
      announce(room);
      for(const peer of room.peers)if(peer)warn(peer,null,'保存失败，已停在上一个检查点，请重新邀请');
    }
    return false;
  }
  function update(next,p,c,now){
    if(!persist(next,p,c))return;
    const r=playing();
    if(!r){active=offer=null;}
    else if(r.kind==='bake'){
      if(!r.dots)live.at=now;
      if(!axisMatch(r)||active.street&&!rolled(r)){live.hold=null;live.beats=[null,null];}
      else if(live.hold===null&&!r.trial)live.hold=now;
    }
    announce(room,c?{peer:p,id:c.id}:undefined);
    sendFrame(now);
  }
  function sledPoint(r){
    return {...r,bank:live.lane,metres:live.m,runMs:live.runMs,lastHit:live.lastHit};
  }
  function sledFrame(r){
    return {step:r.count,metres:live.m,dist:live.m/span(r)-r.count,speed:live.speed,
      braked:live.brakeUntil>live.at,lane:live.lane,spin:live.spin,runMs:live.runMs,
      boost:live.boost>live.at,running:live.started!=null};
  }
  function descend(now){
    if(live.started==null&&live.at>=live.steerUntil&&Math.abs(live.spin)<.002){
      live.at=now;return;
    }
    while(live.at<now&&active){
      const r=playing();
      advance(live,r,Math.min(16,now-live.at));
      if(live.started==null)continue;
      const gate=r.lastFlag!==r.count&&live.m>=flagAt(r,r.count);
      const hit=r.trial&&hazards.find(o=>o.d!==live.lastHit&&contact(o,live.m,live.lane,live.runMs));
      const end=live.m>=length;
      if(!gate&&!hit&&!end)continue;
      const next=copy(),q=next.festival.rounds.sled=sledPoint(r);
      if(hit||gate&&live.lane*gates(r)[r.count]<passLine){
        q.reason=hit?hit.kind:'gate';
        if(hit)q.lastHit=live.lastHit=hit.d;
        q.crashes++;q.streak=0;
        live.boost=0;live.until=live.at+880;
      }else if(gate){
        q.streak=(r.streak||0)+1;
        q.best=Math.max(q.streak,q.best||0);
        live.boost=live.at+1350;
      }
      if(gate){
        q.lastFlag=r.count;
        if(q.count<gates(r).length-1)q.count++;
      }
      // Checkpoints persist the pose. Never replace the live cart or the
      // remaining part of this physics tick when crossing a flag.
      if(end){
        finish(next,q,false,live.driveId);
        next.players=next.players.map((p,i)=>({...p,pose:{x:-46+(i?1:-1)*1.21,z:-13.1,place:5,face:Math.PI}}));
      }
      update(next,null,null,live.at);
    }
    if(active&&now-live.lastPush>=40)sendFrame(now);
  }
  function leave(now){
    if(active?.street&&active.kind==='sled'){
      const next=copy();next.festival.rounds.sled=sledPoint(playing());
      if(!save(room,next))for(const p of room.peers)p&&warn(p,null,'未能保存位置，将从上一旗门继续');
    }
    if(active?.kind==='bake'&&playing().count<3){
      const next=copy();
      next.festival.rounds.bake={...playing(),elapsed:elapsed(now)};
      if(!save(room,next))for(const p of room.peers)if(p)warn(p,null,'计时未保存，已保留上一块姜饼');
    }
    active=offer=null;
  }
  function tick(now){
    if(!active)return;
    const r=playing();
    if(active.street&&venueGame(r.kind)){
      if(r.chord!=null&&r.trial&&!r.wide&&now-live.chordAt>590){
        const next=copy();
        next.festival.rounds.stage={...r,chord:null,miss:true,combo:0,misses:r.misses+1};
        return update(next,null,null,now);
      }
      if((r.kind==='stage'||r.sugar!=null)&&now-live.lastPush>=72)sendFrame(now);
    }else if(r.kind==='stage'&&now-live.lastPush>=100)sendFrame(now);
    if(active.street&&r.kind==='bake'&&r.count===3&&r.eyes.every(e=>e!=null)){
      if(r.dots&&Math.min(...r.dots)<3){
        if(now-live.lastPush>=50)sendFrame(now);
        return;
      }
      if(now-live.at>=(r.dots?900:1620)){
        const next=copy();
        finish(next,r,false,r.lastIcing);
        return update(next,null,null,now);
      }
      return;
    }
    if(r.kind==='bake'&&r.count<3){
      if(live.hold!==null&&now-live.hold>=500){
        const next=copy(),time=elapsed(live.hold+500);
        live.rollAt=[[],[]];
        next.festival.rounds.bake={...r,count:r.count+1,axis:[0,0],...(active.street&&{roll:[0,0],paired:0}),elapsed:time,flour:r.count===2&&time<=45000};
        return update(next,null,null,now);
      }
      if(r.trial&&live.hold===null&&live.beats.some(n=>n!==null&&n!==beatAt(r,elapsed(now)).cycle)){
        const next=copy();next.festival.rounds.bake={...r,elapsed:elapsed(now),misses:r.misses+1};
        live.beats=[null,null];return update(next,null,null,now);
      }
      if(now-live.lastPush>=(r.trial||live.hold?50:250))sendFrame(now);
    }else if(r.kind==='sled'){
      if(active.street)return descend(now);
      if(r.crashed)return;
      // Integrate in short time steps so the gate has the same deadline on
      // fast and slow displays. Gas is a short lease, never a sticky key.
      const moving=live.speed>0||live.gasUntil>live.at;
      if(!moving){live.at=now;return;}
      while(live.at<now){
        const ms=Math.min(25,now-live.at),dt=ms/1000;
        const top=r.slow?.23:.55;
        live.speed=Math.max(0,Math.min(top,live.speed+(live.at<live.gasUntil?.68:-.54)*dt));
        live.dist+=live.speed*dt;
        live.at+=ms;
        const missed=r.trial&&!live.braked&&live.dist>gateAt(r)[1];
        if(missed||live.dist>=1){
          const next=copy(),q=next.festival.rounds.sled={...r,turn:0,sign:false};
          const safe=(r.course||bends)[r.count];
          if(!missed&&r.turn===safe){
            if(++q.count===(r.course||bends).length)finish(next,q,false,live.driveId);
            else if(r.trial)q.switcher=1-r.switcher;
          }else{q.crashed=true;q.crashes++;if(r.trial)q.reason=missed?'brake':'turn';}
          live=cart(now);
          return update(next,null,null,now);
        }
        if(!live.speed){live.at=now;break;}
      }
      if(now-live.lastPush>=60||!live.speed)sendFrame(now);
    }
  }
  const locks=()=>!!active;
  function act(p,c,now){
    const i=p.seat,fail=s=>warn(p,c,s);
    if(!token(c.id))return fail('请重新选择');
    tick(now);
    const f=data(),op=c.op,r=playing();
    if(inputs.has(i+c.id)||f.receipts.includes(i+c.id)||f.ledger.some(e=>e.id===c.id||e.round===c.round&&c.round!=null))return reply(p,c);
    if(room.data.notes.length!==6)return fail('请先奏完六音');
    // Cosmetic preview only. The peer receives no local wall-clock value.
    if(op==='windup'&&f.fair){
      const roof=f.fair.roof;
      const ok=r?.kind==='cocoa'&&active.street&&r.id===c.round&&r.count===c.step&&r.count%2===i&&r.cup!=null&&r.level==null||
        !r&&roof&&roof.turn===i&&c.serialGame===roof.serial&&c.revision===roof.revision;
      if(ok&&room.pair&&c.pair===room.pair)room.peers[1-i]?.send({type:'festival',
        windup:{kind:r?'cocoa':'roof',id:r?.id??roof.serial,step:r?.count??roof.revision,on:c.on===true}});
      return;
    }
    if(f.fair&&['play','tile','jump','baton','shelter','pace'].includes(op)){
      if(r)return fail('先暂停挑战再来集市');
      const next=copy(),fair=next.festival.fair=structuredClone(f.fair);
      const error=stall(fair,i,c,now,!!room.pair);
      if(error)return fail(error);
      if(persist(next,p,c))reply(p,c);
      return;
    }
    if(!room.pair||c.pair!==room.pair)return fail('等同伴回来后重新邀请');
    if(c.key!==(active?.key??null)||c.round!==(r?.id??null))return fail('这一轮已经变化，请看最新车票');
    const busy=()=>room.yard.view().drafts.some(Boolean);
    const shop=k=>findShop(room.data.town,venue(k));
    if(op==='pause'&&r){
      const next=copy();
      if(active.street&&r.kind==='sled')next.festival.rounds.sled=sledPoint(r);
      if(r.kind==='bake'&&r.count<3)next.festival.rounds.bake={...r,elapsed:elapsed(now)};
      if(!persist(next,p,c))return;
      active=offer=null;return reply(p,c);
    }
    if(op==='cancel'||op==='yes'){
      if(!offer||offer.id!==c.offer)return fail('这份邀请已经撤回');
      if(op==='cancel'){offer=null;remember(i+c.id);return reply(p,c);}
      if(offer.from===i)return fail('请等同伴确认');
      const {kind,action,option}=offer;
      const next=copy(),d=next.festival;
      if(action==='start'){
        if(busy())return fail('请先放下木箱里的物件');
        if(venue(kind)&&(!shop(kind)||offer.shop!==shop(kind).v)){
          offer=null;announce(room);return fail('店址有变，请重新邀请');
        }
        const fresh=!d.rounds[kind];
        const task=d.rounds[kind]??=round(kind,++d.serial);
        if(fresh&&offer.trial)prepareTrial(task,now+task.id*1729);
        if(!fresh&&task.trial&&offer.relax){d.rounds[kind]={...task,trial:false,pattern:undefined,dots:undefined};}
        if(kind==='wire'&&f.fair){
          const band=!!company(next.town.items).lamp;
          const wire=d.rounds.wire=structuredClone(d.rounds.wire);
          wire.band=band;
          if(!band&&wire.path.some(h=>h.hook==='band')){
            wire.path=wire.path.filter(h=>h.hook!=='band');wire.plug=[false,false];
          }
          if(!band)wire.tips=wire.tips.map(t=>t==='band'?'root':t);
        }
        if(offer.street){
          const activeRound=d.rounds[kind]=structuredClone(d.rounds[kind]);
          if(venueGame(kind)){
            newPerformance(activeRound);
            if(kind==='stage')activeRound.chord=null;
            if(fresh)activeRound.trial=!!offer.trial;
          }
          if(kind==='bake')activeRound.roll??=[0,0];
          if(kind==='sled'){
            activeRound.slalom=true;
            activeRound.runMs??=0;
            activeRound.metres??=activeRound.count*span(activeRound);
            activeRound.crashed=false;delete activeRound.stop;
          }
          if(fresh&&activeRound.course){
            const c=activeRound.course;
            for(let j=2;j<c.length;j++)if(c[j]===c[j-1]&&c[j]===c[j-2])c[j]*=-1;
          }
          arrive(next,activeRound);
        }
        if(!persist(next,p,c))return;
        live=cart(now);live.lane=task.bank||0;active={kind,key:key(),...(offer.street&&{street:true})};offer=null;
        if(kind==='sled'&&active.street){
          const run=d.rounds.sled;
          Object.assign(live,{m:run.metres,runMs:run.runMs,lastHit:run.lastHit});
        }
        if(kind==='bake'&&!d.rounds[kind].trial&&(!active.street||rolled(d.rounds[kind]))&&axisMatch(task))live.hold=now;
        reply(p,c);sendFrame(now);return;
      }
      if(action==='swap'){
        d.rounds.sled={...(active.street?sledPoint(r):r),switcher:1-r.switcher,turn:0,sign:false,crashed:false};
        if(!persist(next,p,c))return;
        if(active.street){live.gasUntil=live.steerUntil=now;live.stick=0;}
        else live=cart(now);
        offer=null;reply(p,c);sendFrame(now);return;
      }
      if(d.balance<1)return fail('共享卡已经用完了');
      if(action==='fire'){
        d.sparks.push(option);
        d.ledger.push({kind:'fire',id:c.id,delta:-1,option,balance:--d.balance});
      }else finish(next,r,true,c.id,option);
      return update(next,p,c,now);
    }
    if(['start','pass','swap','fire'].includes(op)){
      if(offer)return fail('先答复当前提议');
      if(c.serial!==f.serial||c.book!==f.ledger.length)return fail('车票已更新，请重新邀请');
      if(op==='start'){
        if(r||typeof c.kind!=='string'||!Object.hasOwn(projects,c.kind))return fail('先回镇，再挑选一项');
        if(projects[c.kind].fair&&!f.fair)return fail('这张车票没有此项目');
        if(venue(c.kind)&&!shop(c.kind))return fail('先从木箱里放好'+({bake:'姜饼店',cocoa:'可可亭',stage:'乐台'})[c.kind]);
        if(busy())return fail('请先放下木箱里的物件');
      }else if(op==='swap'){
        if(r?.kind!=='sled')return fail('只有送鞋能换手');
      }else{
        if(f.balance<1)return fail('还没有 PASS，可以免费用辅助');
        if(op==='pass'&&(!r||r.kind==='wire'&&!(choice(routes,c.option)||r.band&&c.option===2)))return fail('请选定项目和线路');
        if(op==='fire'&&room.decor&&f.sparks.includes(c.option))return fail('烟花秀已有这种图案');
        if(op==='fire'&&(r||f.stamps.length!==3||!choice(rockets,c.option)))return fail('集齐三印再挑烟花');
      }
      remember(i+c.id);
      const hard=room.decor&&op==='start'&&(!f.rounds[c.kind]||f.rounds[c.kind].trial)&&(!venueGame(c.kind)||c.street===true)&&jobs.includes(c.kind)&&c.trial===true;
      const street=room.decor&&op==='start'&&jobs.includes(c.kind)&&c.street===true;
      offer={id:key(),from:i,action:op,...(street&&{street:true}),...(hard?{trial:true}:op==='start'&&f.rounds[c.kind]?.trial?{relax:true}:{}),kind:r?.kind??(op==='fire'?'fire':c.kind),
        option:op==='fire'||op==='pass'&&r?.kind==='wire'?c.option:undefined,
        shop:venue(c.kind)?shop(c.kind)?.v:undefined};
      return reply(p,c);
    }
    if(!r)return fail('请两人一起开始');
    // A release sent just before a gate can arrive just after the save.
    const current=c.step===r.count||active.street&&r.kind==='sled'&&c.step===r.count-1&&live.m-r.count*span(r)<6;
    if(active.street&&r.kind==='sled'&&op==='steer'){
      if(r.crashed||!current)return;
      if(i!==r.switcher||![-1,0,1].includes(c.value))return fail('请同伴掌舵');
      remember(i+c.id);live.steerUntil=now+380;live.stick=c.value;sendFrame(now);return;
    }
    if(r.kind==='sled'&&['go','coast','brake'].includes(op)){
      if(!current||r.crashed)return;
      if(i===r.switcher)return fail('请核对分工');
      remember(i+c.id);
      if(op==='go'){
        if(active.street)live.started??=now;
        live.gasUntil=now+(active.street?420:950);live.driveId=c.id;
      }else{
        if(active.street&&op==='brake'){
          live.brakeUntil=now+940;sendFrame(now);return;
        }
        live.gasUntil=now;if(op==='brake'){
          if(r.trial&&inGate(r,live.dist))live.braked=true;
          live.speed=0;
        }
      }
      sendFrame(now);return;
    }
    const next=copy(),q=next.festival.rounds[r.kind]=structuredClone(r);
    if(r.kind==='cocoa'||r.kind==='stage'){
      if(c.step!==q.count)return fail('已经换到下一步');
      if(offer)return fail('先回应这份提议');
      if(active.street){
        const error=perform(q,i,c,live,now,()=>finish(next,q,false,c.id));
        if(error)return fail(error);
        return update(next,p,c,now);
      }
      if(r.outdoor)return fail('请从新版小镇继续');
      if(r.kind==='cocoa'){
        if(op==='rotate'&&!q.count&&q.cup===null&&i===0)q.order.push(q.order.shift());
        else if(op==='cup'&&i===0&&choice(shapes,c.value)){
          q.cup=c.value===q.order[q.count]?c.value:null;q.miss=q.cup===null;
        }else if(op==='sweet'&&i===1&&q.cup!==null&&choice(shapes,c.value)){
          q.miss=c.value!==q.cup;
          if(!q.miss){
            q.cups.push(q.cup);q.cup=null;
            if(++q.count===3)finish(next,q,false,c.id);
          }
        }else return fail('甲座先排杯，乙座再接糖');
      }else if(op==='wide'){q.wide=true;q.miss=false;}
      else if(op==='beat'&&[0,1,2,3].includes(c.value)){
        if(i===q.count&&q.beats.length<2){
          if(q.beats.includes(c.value))return fail('换一个拍子');
          q.beats.push(c.value);q.beats.sort((a,b)=>a-b);
        }else if(i!==q.count&&q.beats.length===2){
          q.miss=q.beats[q.echo.length]!==c.value||!q.wide&&pulse(now)!==c.value;
          if(!q.miss){
            q.echo.push(c.value);
            if(q.echo.length===2){
              if(q.count===1)finish(next,q,false,c.id);
              else Object.assign(q,{count:1,first:q.beats,beats:[],echo:[]});
            }
          }
        }else return fail('先看本段分工');
      }else return fail('选一个拍子');
    }else if(r.kind==='bake'){
      if(c.step!==q.count)return fail('已换到下一块');
      if(q.count===3){
        if(active.street&&op==='squeeze'&&q.dots){
          const slot=glazeAt(q,now-live.at);
          if(q.dots[i]!==slot.index||c.cookie!==slot.index)return;
          if(!slot.hit){
            q.spills=(q.spills||0)+1;q.misses++;
            warn(p,c,'等裱花嘴对准金圈，再挤一下');
          }else{
            q.dots[i]++;q.lastIcing=c.id;
            if(q.dots[0]===q.dots[1])live.at=now;
          }
          return update(next,p,c,now);
        }
        if(op!=='eye'||!choice(eyes,c.option))return fail('选一只糖霜眼睛');
        if(active.street&&q.eyes[i]!=null)return;
        q.eyes[i]=c.option;
        if(q.eyes.every(n=>n!==null)){
          if(active.street){q.lastIcing=c.id;if(q.trial){q.dots=[0,0];live.at=now;}}
          else finish(next,q,false,c.id);
        }
      }else{
        q.elapsed=elapsed(now);
        if(active.street&&op==='roll'){
          if(q.roll[i]>=2)return fail('面团擀好了，等同伴擀好另一边');
          const stroke=q.roll[i]++;
          live.rollAt[i][stroke]=now;
          if(now-live.rollAt[1-i][stroke]<=400){
            q.paired=(q.paired||0)+1;
            q.perfect=(q.perfect||0)+1;
          }
          return update(next,p,c,now);
        }
        if(active.street&&!rolled(r))return fail('两人先各擀两下');
        if(r.trial&&op==='press'){
          if(!axisMatch(r))return fail('先把两根把手对准金星');
          if(live.hold!==null)return;
          const beat=beatAt(r,q.elapsed);
          if(live.beats[i]===beat.cycle)return;
          remember(i+c.id);
          if(beat.hit){
            live.beats[i]=beat.cycle;
            if(live.beats.every(n=>n===beat.cycle))live.hold=now;
            sendFrame(now);return;
          }
          live.beats=[null,null];q.misses++;
          warn(p,c,'偏了一点，再等下一圈金光');
          return update(next,p,c,now);
        }
        if(r.trial&&(c.snap||live.hold!==null))return fail('挑战模式请手动对位');
        if(op!=='aim'||!Number.isInteger(c.value)||Math.abs(c.value)>(i?2:3))return fail('请移动自己的把手');
        const target=(q.targets||dough)[q.count][i];
        q.axis[i]=c.snap===true||!r.trial&&q.elapsed>=45000&&Math.abs(c.value-target)<=1?target:c.value;
      }
    }else if(r.kind==='sled'){
      if(c.step!==q.count)return fail('已到下一个弯道');
      if(op==='retry'&&q.crashed){
        if(active.street&&now-live.at<900)return fail('扶稳雪橇再出发');
        q.crashed=false;q.turn=0;q.sign=false;
        if(active.street){delete q.stop;delete q.reason;}
      }
      else if(op==='slow'&&(!active.street||i!==q.switcher))q.slow=!q.slow;
      else if(op==='sign')q.sign=true;
      else if(!active.street&&op==='turn'&&i===q.switcher&&[-1,1].includes(c.value)&&!q.crashed)q.turn=c.value;
      else return fail(q.crashed?'请重试这一段':'请核对分工');
    }else{
      const pegs=sockets(q),held=own(q,i);
      if(active.street&&['hang','plug'].includes(op)){
        if(!reach(room.data.players[i].pose,c.hook))return fail('再走近一些，伸手才能够到');
        q.tips[i]=c.hook;
      }
      const at=q.tips[i];
      if((active.street||q.trial)&&op==='assist')return fail('按灯谱接力，或暂停后选悠闲模式');
      if(op==='undo'){
        if(q.trial&&q.path.at(-1)?.seat!==i)return fail('请最后挂灯的人先撤钩');
        if(!held.length)return fail('还没有挂点');
        q.path.splice(q.path.findLastIndex(h=>h.seat===i),1);
        q.tips[i]=held.at(-2)||'root';q.plug[i]=false;
      }else if(op==='slack'){
        q.cord[i]=Math.min(60,q.cord[i]+12);
      }else if(op==='walk'){
        if(!pegs.includes(c.hook)&&c.hook!=='join')return fail('请选亮起的挂钩');
        q.tips[i]=c.hook;q.plug[i]=false;
      }else if(op==='assist'){
        const h=pegs.find(h=>!q.path.some(a=>a.hook===h));
        if(!held.length&&!h)return fail('请同伴先留出一个挂钩');
        if(!held.length)q.path.push({seat:i,hook:h});
        q.cord[i]=60;q.tips[i]='join';
      }else if(op==='hang'||op==='plug'){
        if(c.hook!==at||shortBy(q,i,at,active.street?clips3D:undefined))return fail('先松线，再试一次');
        if(op==='hang'){
          if(!pegs.includes(at)||q.path.some(a=>a.hook===at))return fail('这里已经挂好了，换个挂钩吧');
          if(held.length===pegs.length-1)return fail('给同伴留一个挂钩');
          if(q.trial){
            const step=nextHook(q);
            if(!step||step[0]!==i||step[1]!==at){
              q.misses++;warn(p,c,'接错了，按灯谱重新找挂点');return update(next,p,c,now);
            }
          }
          q.path.push({seat:i,hook:at});
        }else{
          if(q.trial&&nextHook(q))return fail('点亮五个挂点再接合');
          if(!held.length||at!=='join')return fail('先挂一处，再到树前接合');
          q.plug[i]=true;
          if(q.plug.every(Boolean))finish(next,q,false,c.id);
        }
      }else return fail('选好挂点再牵线');
    }
    if(op==='retry')live=cart(now);
    update(next,p,c,now);
  }
  return {view,leave,tick,act,locks,hasOffer:()=>!!offer};
}
