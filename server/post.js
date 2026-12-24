import {stops,messages} from '../src/memories/rules.js';
import {tour} from '../src/yard/sites.js';
import {spawn} from '../src/duet/positions.js';
const stamp='雪松镇邮差';
const ready=data=>data.festival.stamps.length>=2;
const available=data=>stops(data.town,data.festival,data.memories);
const address=(data,letter)=>available(data).find(a=>a.id===letter.target);
function destination(data,letter){
  if(data.memories.phase==='train')return {seat:1-letter.by,name:(letter.by?'甲':'乙')+'座'};
  const target=address(data,letter);
  if(target&&(target.place!=null||tour(data.town.items,target.id,1-letter.by)))return target;
  return {id:'mailbox',name:'站台邮筒',place:10};
}
function guide(stop){
  if(stop.seat!=null||stop.id==='mailbox')return {name:stop.name,seat:stop.seat};
  return {name:'邮差在前面招手，跟到附近再拆信。'};
}
// Only a server-side scene transition may release clues or send unopened
// envelopes to the carriage. Changing the local lighting never calls this.
export function advancePost(data,to){
  const m=data.memories;
  if(data.festival.stamps.length!==3||
      !(m.phase==='day'&&to==='night'||m.phase==='night'&&to==='train'))throw Error('邮局时段不匹配');
  return {...data,memories:{...m,phase:to}};
}
export function pocket(data,i){
  const {letters,phase}=data.memories;
  const own=letters[i],received=letters[1-i];
  const out=!own?null:own.skip?{status:'skip'}:own.open?{status:'read'}:
    {status:'sent',author:own.author,body:own.body,photo:own.photo,target:own.target,
      location:destination(data,own).name};
  let inbox=null;
  if(received&&!received.skip&&phase!=='day'){
    if(received.open)inbox={status:'read',author:received.author,body:received.body,photo:received.photo,place:received.place};
    else{
      const stop=destination(data,received);
      inbox={status:'sealed',hint:phase==='train'?'座椅上的信':stop.hint||'一只代收的邮筒',
        guide:received.guided||phase==='train'?guide(stop):undefined};
    }
  }
  return {out,inbox,phase};
}
export function handlePost(data,i,c){
  if(!ready(data))return {error:'集齐两枚不同的印章，邮差就来'};
  const {phase,letters,photos}=data.memories;
  const next=letters.slice(),own=letters[i],other=letters[1-i];
  if(c.op==='guide'||c.op==='lead'||c.op==='read'){
    if(phase==='day'||!other||other.skip)return {error:'等钟声响起再看看口袋'};
    if(other.open)return {same:true};
    const location=destination(data,other);
    if(c.op==='lead'){
      if(!other.guided||phase!=='night')return {error:'请先找邮差问路'};
      const pose=location.place!=null?spawn(i,location.place,false,true):tour(data.town.items,location.id,i);
      return {pose};
    }
    if(c.op==='guide')next[1-i]={...other,guided:true};
    else{
      const p=data.players[i].pose;
      const spot=location.place!=null?spawn(i,location.place,false,true):location;
      const near=phase==='train'||Math.hypot(p.x-spot.x,p.z-spot.z)<=10;
      if(phase!=='train'&&!near)return {error:'还没到藏信的地方，可以请邮差带路'};
      next[1-i]={...other,open:true,place:location.name};
    }
  }else{
    if(own?.id===c.id)return {same:true};
    if(phase!=='day'||own&&!own.skip)return {error:'信已经封好了'};
    if(c.op==='skip')next[i]={skip:true,id:c.id};
    else if(c.op==='delegate'){
      const photo=photos.at(-1);
      next[i]={id:c.id,by:i,author:stamp,target:available(data).some(s=>s.id===photo.anchor)?photo.anchor:'station',
        body:'替你们把今晚的雪留在这里。下一站，也要一起看呀。',photo:photo.id};
    }else{
      const dest=available(data).find(o=>o.id===c.target);
      if(!dest||dest.v!==c.v)return {error:'藏信处变了，重新选一个地方吧'};
      const body=typeof c.body==='string'?c.body.trim().normalize('NFC'):'';
      if(Array.from(body).length>80||/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(body))return {error:'请写 80 字以内的一句话'};
      if(c.photo!=null&&!photos.some(o=>o.id===c.photo))return {error:'请选择本局的照片'};
      if(!body&&!c.photo)return {error:'挑一张照片，或写一句话'};
      if(c.joke!=null&&(!Number.isInteger(c.joke)||messages[c.joke]!==body))return {error:'玩笑已变化，请再确认一次'};
      next[i]={id:c.id,by:i,target:dest.id,author:(i?'乙':'甲')+'座 · '+data.players[i].name,body,photo:c.photo??null};
    }
  }
  return {data:{...data,memories:{...data.memories,letters:next}}};
}
