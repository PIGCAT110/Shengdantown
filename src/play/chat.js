import {angle,pathAt,residents} from '../advent/routes.js';
import {streetAt,chatter} from '../life/street.js';
import {choices,person,sentence} from './chat-lines.js';
export {choices};

const child=role=>role==='child'||role==='pippin';
const residentMap=new Map(residents.map((r,i)=>[r.role,{r,phase:i*23.174}]));
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const envelope=(t,a,b,ramp)=>smooth((t-a)/ramp)*smooth((b-t)/ramp);
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const brake=.31;
const handTime=id=>id==='hello'?1.37:1.75;

// Release back onto the same measured path instead of taking a straight
// shortcut through street furniture. Never jump across a missed turn.
function resume(chat,t){
  if(!chat)return t;
  const age=t-chat.end,lag=chat.end-chat.hold+brake/2;
  if(age<brake)return chat.hold+age**2/(2*brake);
  return t-lag*(1-smooth((age-brake)/(lag*2)));
}
function pathTime(chat,t){
  if(t<chat.start)return resume(chat.before,t);
  if(t<chat.end)return chat.hold-Math.max(0,chat.start+brake-t)**2/(2*brake);
  return resume(chat,t);
}
function route(role,t){
  if(role==='post'||role==='lantern'||role==='baker')return streetAt(t).points[role];
  const {r,phase}=residentMap.get(role);
  return pathAt(r,t+phase);
}

export function planChat(play,ctx){
  const {role,seat,actor,choice,op,t}=ctx;
  if(typeof role!=='string'||!person(role)||!ctx.frame.points[role])return {error:'这位街坊不在这里。'};
  const old=play.chat?.[role],active=old&&t<old.end;
  const id=op==='hello'?'hello':choice;
  const simultaneous=active&&t<old.start+.18&&old.turns[0].id===id&&old.turns[0].seat!==seat;
  if(op!=='hello'&&(op!=='talk'||choice==='hello'||(!simultaneous&&!choices(role,play,t,seat).some(c=>c.id===choice)))){
    return {error:'换个话题试试吧。'};
  }
  const turns=active?old.turns.filter(turn=>turn.end>t):[];
  if(turns.length>1||turns.some(turn=>turn.seat===seat&&turn.start+handTime(turn.id)>ctx.start)){
    return {error:'先听听这句回话吧。'};
  }
  const start=Math.max(ctx.start,active?old.end:0);
  const end=start+(id==='hello'?3.6:4.55);
  const name=Array.from(String(ctx.name??'').trim()).slice(0,6).join('')||(seat?'旅客乙':'旅客甲');
  turns.push({id,seat,name,start,end,x:actor.x,z:actor.z});
  const chat={role,start:active?old.start:start,hold:active?old.hold:resume(old,start)+brake/2,end,turns};
  if(active&&old.before)chat.before=old.before;
  if(!active&&old&&resume(old,t)!==t)chat.before={end:old.end,hold:old.hold};
  play.chat={...play.chat,[role]:chat};
  return {start,duration:handTime(id),text:turns.length>1?'等这句说完就轮到你啦。':
    id==='hello'?'向'+person(role)[0]+'挥挥手。':'问问'+person(role)[0]+'吧。'};
}

function exchange(chat,t,turn){
  const {role,turns}=chat,{id,start,end,seat}=turn;
  const pivot=start+(id==='hello'?1.47:1.84);
  const reply=t>=pivot;
  const opacity=envelope(t,reply?pivot:start,reply?end:pivot,.18);
  const name=reply?person(role)[0]:turn.name;
  const speaker=reply?role:'player',text=sentence(role,id,reply);
  const line={speaker,name,text,opacity,seat};
  return {role,seat,start,end,choice:id,speaker,name,text,line,reply,
    participants:[...new Set(turns.map(q=>q.seat))],queued:turns.at(-1).start>t};
}

function face(point,chat,turn,c,t){
  const {start,end,role}=chat;
  const youth=child(role),weight=envelope(t,start,end,.48);
  const a=point.action??={},prior=chat.turns[0];
  const toward=q=>Math.atan2(q.x-point.x,q.z-point.z);
  let aim=toward(turn);
  if(prior!==turn)aim=toward(prior)+angle(toward(prior),aim)*smooth((t-turn.start)/.49);
  const look=angle(point.yaw,aim);
  if(!youth)point.yaw+=look*weight*.87;
  const u=t-turn.start;
  const wave=envelope(u,.25,turn.id==='hello'?2.04:1.31,.38);
  const listen=envelope(u,.91,1.61,.32);
  const blend=(key,value)=>a[key]=(a[key]||0)*(1-weight)+value*weight;
  blend('look',youth?Math.max(-.64,Math.min(.64,look)):look*.13);
  blend('talk',c.reply?c.line.opacity:0);
  blend('wave',wave*(turn.id==='hello'?1:.43));
  blend('nod',listen*.77+.54*envelope(t,turn.end-.97,turn.end-.32,.3));
  blend('lean',.28*Math.sin(3.8*u));
  point.action=a;
}

export function applyChat(frame,play){
  const {t,points,street}=frame;
  const chats=frame.chats=[];
  frame.chat=null;
  for(const chat of Object.values(play?.chat??{})){
    const {role,start,end,turns}=chat;
    if(!points[role])continue;
    const at=pathTime(chat,t);
    const adult=residentMap.get(role)?.r;
    const moving=!child(role)&&(adult?.end||adult?.circle)&&at!==t;
    const busy=t>=start&&t<end;
    let interrupted=busy;
    if(moving){
      const original=points[role];
      const p=points[role]=route(role,at);
      if(t>=start)p.walk*=Math.min(1,Math.max(0,1-(t-start)/brake,(t-end)/brake));
      // Catch-up may pass an empty corner. Don't replay a greeting from
      // the past or keep a resident chatting with a partner who has left.
      if(street.points[role]){
        interrupted||=distance(p,original)>.14;
        if(!interrupted)p.action=original.action;
        else if(!busy)p.action={street:true,look:0};
      }
    }
    if(street.points[role]){
      const [line]=street.lines;
      if(interrupted&&line&&(line.speaker===role||line.listener===role)){
        const partner=line.speaker===role?line.listener:line.speaker;
        points[partner].action.talk=0;
        street.lines=[];
      }
      street.points[role]=points[role];
    }
    if(!busy)continue;
    const turn=turns.find(q=>t<q.end);
    const c=exchange(chat,t,turn);
    face(points[role],chat,turn,c,t);
    chats.push(c);
    if(!frame.chat||c.start>frame.chat.start)frame.chat=c;
  }
  return frame;
}

// A first-person traveller cannot see their own head. Keep both halves
// of the exchange at the resident, with distinct name tags for each seat.
export function renderChat(scene,kit,view){
  const bubble=chatter(scene,kit,view);
  return (frame,visible,reduce,low)=>{
    const {points}=frame,camera=view.camera.position;
    const nearest=[...(frame.chats??[])].sort((a,b)=>distance(points[a.role],camera)-distance(points[b.role],camera));
    for(const c of nearest){
      const top=child(c.role)?1.41:c.role==='post'?1.48:1.72;
      const ink=c.reply?'#116054':c.seat?'#315986':'#983e43';
      const name=c.reply?c.name:(c.seat?'乙 · ':'甲 · ')+c.name;
      const line={...c.line,anchor:c.role,style:{name,ink,top}};
      if(bubble({lines:[line],points},visible,reduce,low)){
        frame.chatShown=c.role;return true;
      }
    }
    return bubble({lines:[],points},false,reduce,low);
  };
}
