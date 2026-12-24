import {randomBytes} from 'node:crypto';
import {types,footings,at,same,valid,assess,tour} from '../src/yard/sites.js';
import {token} from '../src/duet/rules.js';

export const lifetime=45000;
const nonce=()=>randomBytes(12).toString('hex');
function base(kind,id,point){
  const t=types[kind];
  return {id,kind,...at(point),v:1,by:null,packed:false,
    sign:t.name,opened:false,stamp:null,events:[],gifts:[],
    hooks:[{u:-.32*t.w,y:t.h*.5,v:t.d*.43},{u:.32*t.w,y:t.h*.5,v:t.d*.43}]};
}
export function newTown(sample){
  const town={version:0,sample,items:[],last:[null,null],receipts:[]};
  if(sample){
    const shop=base('shop','home',{x:32,z:39,r:0});
    Object.assign(shop,{opened:true,sign:'糖霜小熊',stamp:'温暖',events:['开张照'],gifts:['sample-post']});
    town.items.push(shop);
    for(const [kind,x,z,r] of [['bench',25,42,0],['lamp',28,43,0],['lamp',36,43,0],['den',37.5,41,0],
      ['fir',25,38,0],['fir',39,37,0],['cabin',22,30,0],['stand',44,42,3],['gifts',38.5,44,0]]){
      town.items.push(base(kind,'example'+town.items.length,{x,z,r}));
    }
  }
  return town;
}
const publicItem=({gifts,events,...o})=>({...o,mail:gifts.length,mailbox:o.packed&&gifts.length>0,moments:events.length});
export function yard(room,save,announce){
  // Volatile edit leases and signatures are never restored from disk.
  const drafts=[null,null],flags=[null,null],expires=[0,0];
  const view=()=>({drafts,flags});
  function snapshot(){
    const town=room.data.town;
    return {town:{sample:town.sample,...(town.free&&{free:true}),version:town.version,items:town.items.map(publicItem),
      last:town.last.map(c=>c&&{id:c.id,v:c.v})},...view()};
  }
  function emit(peer,cmd,error,note){
    for(const p of room.peers)if(p){
      p.send({type:'yard',...view(),...(p===peer?{ack:cmd?.id,error}:{}),note});
    }
  }
  function leave(seat){
    drafts[seat]=flags[seat]=null;
    if(drafts[1-seat])drafts[1-seat].offer=null;
  }
  function expire(now){
    for(const seat of [0,1])if(drafts[seat]&&expires[seat]<=now){
      drafts[seat]=null;emit(null,null,null,(seat?'乙':'甲')+'座已松手，物件可重新选取');
    }
  }
  function solids(){return room.data.town.items.filter(o=>!o.packed).flatMap(footings);}
  function act(p,c,now){
    const {data}=room,{town}=data,{items}=town,i=p.seat,j=1-i;
    const fail=error=>p.send({type:'yard',...view(),ack:c.id,error});
    if(!token(c.id))return fail('请重新选择操作');
    if(town.receipts.includes(i+c.id))return announce(room,{peer:p,id:c.id});
    if(!room.decor&&!town.free&&!town.sample&&data.notes.length!==6)return fail('两人合奏六音后就能建造');
    expire(now);
    const find=id=>items.find(q=>q.id===id);
    const busy=id=>drafts.some(d=>d?.o.id===id);
    const people=data.players.map(a=>a?.pose);
    const check=d=>assess(items,d.o,people);
    const updated=()=>{expires[i]=now+lifetime;emit(p,c);};
    if(c.op==='flag'){
      if(!valid(c))return fail('请在镇内选择位置');
      flags[i]={...at(c),seat:i};emit(p,c);return;
    }
    if(c.op==='pull'){flags[i]=null;emit(p,c);return;}
    if(c.op==='visit'){
      const item=find(c.item);
      if(!item||item.v!==c.v||drafts[i])return fail('布置有变化，请重新选一次');
      const pose=tour(items,c.item,i);
      if(!pose)return fail('门前太窄，先从街区走过去');
      data.players[i].pose=pose;room.dirty=true;p.movedAt=now;p.budget=.65;
      p.send({type:'arrival',pose,ack:c.id,name:item.sign});
      room.peers[j]?.send({type:'motion',pose,jump:true});return;
    }
    if(c.op==='take'||c.op==='undo'){
      if(drafts[i])return fail('先放下手中的物件');
      const undo=c.op==='undo',last=town.last[i];
      if(undo&&(!last||last.id!==c.item||last.v!==c.v))return fail('只能撤回自己的上一步');
      const prev=find(c.item);
      let o;
      if(c.item!=null||undo){
        if(!prev||prev.v!==c.v)return fail('这件布置已被改过，请重新选择');
        if(busy(prev.id))return fail('同伴正在挪这件'+types[prev.kind].name);
        if(undo){
          if(prev.by!==i)return fail('同伴已经改过这件布置');
          o=last.before||{...prev,packed:true};
        }else o={...prev,packed:false};
      }else{
        if(!Object.hasOwn(types,c.kind)||typeof c.kind!=='string'||!valid(c))return fail('请选择木箱里的物件');
        const spec=types[c.kind],fair=data.festival?.fair;
        if(spec.decor&&!room.decor)return fail('请使用新版雪松镇');
        if(spec.fair&&!fair||spec.prize&&!town.free&&!fair?.prizes.includes(c.kind))return fail('请先到集市赢得这件装饰');
        if(spec.joint&&items.some(o=>o.kind===c.kind))return fail(spec.name+'已有店址，请从已摆物件里移动');
        if(items.length>=96)return fail('木箱已满，请先挪动已有物件');
        o=base(c.kind,nonce(),c);
      }
      if(types[o.kind].joint&&drafts[j]?.o.kind===o.kind)return fail('同伴正在为'+types[o.kind].name+'选址');
      drafts[i]={key:nonce(),seat:i,o:publicItem(o),source:prev?.v||0,undo,offer:null,step:0};
      updated();return;
    }
    const answering=c.op==='agree'||c.op==='decline';
    const owner=answering?j:i,d=drafts[owner];
    if(!d||d.key!==c.key)return fail('方案已变化或松手，请重新选择');
    if(c.op==='cancel'){drafts[i]=null;emit(p,c);return;}
    if(c.op==='move'||c.op==='pack'){
      if(d.undo||!valid(c))return fail('请撤销本次选择后重试');
      const pack=c.op==='pack';
      if(pack&&(!d.source||find(d.o.id)?.packed))return fail('这件物品已在木箱里');
      Object.assign(d.o,pack?at(find(d.o.id)):at(c),{packed:pack});
      d.step++;d.offer=null;updated();return;
    }
    if(answering){
      if(!room.pair||!d.offer||d.offer!==c.offer)return fail('对方改过方案，请重新查看');
      if(c.op==='decline'){
        d.offer=null;emit(p,c,null,'同伴想换个方案，可以继续挪动');return;
      }
    }else if(c.op!=='submit'||c.step!==d.step||!same(c,d.o)||c.pack!==d.o.packed)
      return fail('落点已变，请核对后再放');
    const before=find(d.o.id);
    if((before?.v||0)!==d.source)return fail('原物件已变，请重新选');
    if(!d.undo&&before&&before.packed===d.o.packed&&same(d.o,before))return fail('还在原处，挪一下或转个方向');
    if(!before&&items.length>=96)return fail('木箱已满，请移动已有物件');
    const invalid=check(d);
    if(invalid){d.offer=null;emit(p,c,invalid,invalid);return;}
    if(types[d.o.kind].joint&&!town.free){
      if(!room.pair)return fail('等同伴到站，一起确认店址');
      if(!answering){d.offer=nonce();updated();return;}
    }else if(answering)return fail('这件物品可以直接放置');
    // Merge only transform and storage status into the authoritative record.
    // Never trust a client to set the sign, earned stamp, mail or hooks.
    const item={...(before||base(d.o.kind,d.o.id,d.o)),...at(d.o),packed:d.o.packed,by:owner,v:d.source+1};
    const next=before?items.map(o=>o.id===item.id?item:o):items.concat(item);
    const last=town.last.slice();
    last[owner]=d.undo?null:{id:item.id,v:item.v,before:before||null};
    const updatedTown={...town,version:town.version+1,items:next,last,receipts:town.receipts.slice(-63).concat(i+c.id)};
    if(!save(room,{...data,revision:data.revision+1,town:updatedTown}))return fail('没有保存成功，请再试一次');
    drafts[owner]=null;
    for(const s of [0,1])if(flags[s]?.x===item.x&&flags[s].z===item.z)flags[s]=null;
    announce(room,{peer:p,id:c.id});
  }
  return {view:snapshot,act,leave,expire,solids,
    hasDraft:seat=>seat==null?!!(drafts[0]||drafts[1]):!!drafts[seat]};
}
