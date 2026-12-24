import {children,kidsAt,throwing} from '../life/kids.js';
import {surface} from '../corner/locomotion.js';
import {step} from '../advent/tailor.js';
import {release} from './gesture.js';
export {renderSnow} from './snow-art.js';

const {sin,cos,hypot,atan2,min,max}=Math;
const stages=['roll','lift','dress','show'],cues=[0,4.53,7.28,11.74],spans=[0,3.72,2.62,3.68];
const mix=(a,b,k)=>a+(b-a)*k;
const angle=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k;
const clamp=u=>min(1,max(0,u));
const floor=surface(-5.7,15.6);
const waiting=kidsAt(13.24).points;

// Only author commands on the server. Each child can have one outstanding
// return. If both visitors aim at the same child, the friend takes a turn.
export function planSnow(play,{op,role,choice,seat,actor,t,start,frame}){
  if(!children.some(r=>r.role===role))return {error:'找小柚或冬豆一起玩吧。'};
  const old=play.snow||{};
  const build=old.build?.until>t?old.build:null;
  const rounds=(old.rounds||[]).filter(r=>r.end>t);
  // Preserve just the phase at which the children put their work down.
  // On returning they can pick up from that frame even after a reconnect.
  const at=(frame?.kids?.t??(t%32))+(start-t);
  // Put a loose snowball down before leaving it, including when the
  // invitation arrives in the middle of lifting or tumbling.
  const rest=at>4.53&&at<7.33?(at<5.68?4.53:7.33):at>24.69&&at<26.83?26.83:at;
  const pause=rounds.length?old.pause:{start,at,rest,choice:frame?.kids?.choice};
  const from=release(actor);
  const ok=text=>({text,duration:1.05});
  if(op==='build'){
    if(choice&&!['pine','berry'].includes(choice))return {error:'选一顶圣诞帽吧。'};
    if(rounds.length)return {error:'接住雪球再来堆吧！'};
    const user={seat,start,role,from};
    if(build&&t<build.end){
      if(build.users.some(u=>u.seat===seat))return {error:'你已经在帮忙啦，等这一团滚好。'};
      if(build.end-start<1.14)return {error:'就快好了，接着来下一步吧！'};
      // Keep the original time up to the second pair of hands joining.
      const end=start+max(1.13,(build.end-start)*.78);
      if(user.role===build.users[0].role)user.role=role==='child'?'pippin':'child';
      play.snow={...old,build:{...build,users:[...build.users,user],end,until:build.until-build.end+end}};
      return ok('两个人一起加把劲！');
    }
    const n=(build?.n||0)+1;
    if(n>3)return {error:'雪人堆好啦，来张合影吧！'};
    const end=start+spans[n],hat=n===3&&choice==='berry'?'berry':'pine';
    play.snow={pause,build:{n,start,end,choice:hat,users:[user],until:end+(n===3?45:300)}};
    return ok([null,'把雪团滚给小柚和冬豆！','一起托住，慢慢往上抬！',hat==='pine'?'给雪人戴上松绿礼帽！':'给雪人戴上红莓绒帽！'][n]);
  }
  if(op!=='throw')return {error:'请选择堆雪人或打雪仗。'};
  if(build?.end>t)return {error:'先把手里的雪团放好吧。'};
  if(rounds.some(r=>r.seat===seat))return {error:'等孩子们把雪球扔回来吧！'};
  const free=r=>!rounds.some(a=>a.role===r.role);
  const target=children.find(r=>r.role===role&&free(r))||children.find(free);
  if(!target)return {error:'快躲开，孩子们还在扔雪球！'};
  const dest=waiting[target.role],range=hypot(actor.x-dest.x,actor.z-dest.z);
  const flight=min(1.14,.47+.084*range);
  const hit=start+.55+flight,back=hit+1.46,end=back+flight+.71;
  rounds.push({start,seat,role:target.role,from,x:actor.x,z:actor.z,flight,hit,back,end});
  play.snow={pause,build:build&&{...build,until:max(build.until,end+1)},rounds};
  return ok(target.name+'接招！小心回敬的雪球！');
}

function arc(a,b,u,flight){
  return {x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)+4.905*flight**2*u*(1-u),z:mix(a.z,b.z,u),
    vx:(b.x-a.x)/flight,vy:(b.y-a.y)/flight+4.905*flight*(1-2*u),vz:(b.z-a.z)/flight};
}

function volley(t,r,q,shots){
  const {role,x,z,hit,back,seat,start,from,flight}=r;
  if(t<start||t>r.end)return;
  const i=role==='child'?0:1,s=i?1:-1,size=children[i].size,p=q.points[role];
  const yaw=atan2(x-p.x,z-p.z);
  const turn=step(start,start+.66,t)*(1-step(back+flight,r.end,t));
  p.yaw=angle(p.yaw,yaw,turn);
  const a=p.action={look:0};
  const dodge=step(hit-.41,hit-.06,t)*(1-step(hit+.038,hit+.32,t));
  if(t<hit+.32){
    a.crouch=.88*dodge;a.bow=.641*dodge;a.lean=s*.94*dodge;
    a.pitch=-.247*turn;a.talk=dodge;
    a.hands=[-1,1].map(h=>[h*.298,.641,.312,dodge]);
  }
  if(t>=start+.55&&t<hit+.61){
    const u=clamp(1+(t-hit)/flight);
    const aim={x:p.x+.207*s*cos(yaw),y:floor+.703,z:p.z-.207*s*sin(yaw)};
    shots.push({...arc(from,aim,u,flight),role,index:seat,seat,u,after:t-hit,back:false,radius:.086});
  }
  const age=1.68+(t-back)/.694;
  if(age>=0&&age<2.39)throwing(age,s,a);
  if(age<.396)return;
  const hand=throwing(min(age,1.68),s,{}),pack=step(.396,.639,age);
  const lateral=hand[0]*s*size,forward=(hand[2]+.142)*size-.061*(1-pack);
  const releasePoint={x:p.x+cos(yaw)*lateral+sin(yaw)*forward,
    y:floor+mix(.008,(hand[1]+.016)*size,pack),z:p.z-sin(yaw)*lateral+cos(yaw)*forward};
  const aim={x:x-.29*sin(yaw),z:z-.29*cos(yaw),y:surface(x,z)+.87};
  const u=clamp((t-back)/flight);
  shots.push({...arc(releasePoint,aim,u,flight),role,index:seat+2,seat,u,
    after:t-back-flight,back:true,radius:.083*pack});
}

function clock(b,t){
  const {n,users,end,start}=b;
  const join=users[1]?.start??end;
  const local=t<join?t:mix(join,start+spans[n],clamp((t-join)/(end-join||1)));
  const lead=n===1?.54:0;
  return mix(cues[n-1],cues[n],clamp((local-start-lead)/(spans[n]-lead)));
}

function contribution(b,user,t,q,shots){
  const {from,start,seat,role}=user;
  const flight=min(b.n===1?1.71:1.08,b.end-start-.55);
  const age=t-start-.55;
  if(age<0||age>flight+.43)return;
  const u=clamp(age/flight),ball=b.n===1&&role==='child'?q.body:q.head;
  const aim={x:ball.x,y:floor+ball.y+(b.n===3?.196:0),z:ball.z};
  const part=arc(from,aim,u,flight);
  const roll=b.n===1;
  const radius=roll?.104+.063*u:.097;
  if(roll){
    const drop=clamp(age/.45);
    part.y=mix(from.y,floor+radius,drop*drop)+.083*sin(Math.PI*step(.45,.76,age));
    part.vy=0;
  }
  shots.push({...part,seat,role,index:seat+4,build:b.n,back:false,u,after:age-flight,radius});
}

function blendPoints(q,from,k){
  if(k>=1)return;
  for(const {role} of children){
    const p=q.points[role],a=from[role];
    p.x=mix(a.x,p.x,k);p.z=mix(a.z,p.z,k);p.yaw=angle(a.yaw,p.yaw,k);
    p.walk=min(1,mix(a.walk,p.walk,k)+4*k*(1-k)*.57);
    p.distance=mix(a.distance,p.distance,k);
    for(const key of ['crouch','bow','pitch','look','nod','lean','jump','talk'])
      p.action[key]=mix(a.action[key]||0,p.action[key]||0,k);
    const before=a.action.hands,after=p.action.hands;
    if(before||after)p.action.hands=[0,1].map(i=>{
      const u=before?.[i],v=after?.[i];
      if(!u||!v)return [...(u||v).slice(0,3),(u||v)[3]*(v?k:1-k)];
      return u.map((value,j)=>mix(value,v[j],k));
    });
  }
}

function resume(frame,state){
  const {t}=frame,{build:b,pause}=state;
  const at=b?cues[b.n]+(t-b.until):t<pause.start?pause.at+(t-pause.start):
    pause.rest+max(0,t-max(...state.rounds.map(r=>r.end)));
  frame.kids=kidsAt(at);
  if(at<32)frame.kids.choice=b?.choice??state.pause.choice;
  Object.assign(frame.points,frame.kids.points);
}

export function applySnow(frame,play){
  const {t}=frame,state=play?.snow;
  const b=state?.build?.until>t?state.build:null;
  const rounds=(state?.rounds||[]).filter(r=>r.end>t&&r.start<=t);
  const shots=[],n=b?.n||0;
  const info=frame.snow={step:n,stage:stages[n],choice:b?.choice||'pine',until:b?.until||0,
    busyUntil:b?.end||0,seats:b?.users.map(u=>u.seat)||[],shots};
  if(!b&&!rounds.length){
    if(state?.pause)resume(frame,state);
    return info;
  }
  const {pause}=state;
  const q=b?kidsAt(clock(b,t)):kidsAt(mix(pause.at,pause.rest,step(pause.start,pause.start+.75,t)));
  q.choice=b?info.choice:state.pause.choice;
  if(b){
    if(b.n===1&&t<b.start+.54){
      const k=step(b.start,b.start+.54,t);
      const before=kidsAt(state.pause.at+min(0,t-b.start));
      blendPoints(q,before.points,k);
      for(const id of ['head','body'])for(const key of ['x','radius','rotation','y']){
        q[id][key]=mix(before[id][key],q[id][key],k);
      }
      q.t=before.t;q.fall=before.fall;q.rewind=1-k;q.choice=state.pause.choice;
    }
    for(const user of b.users)contribution(b,user,t,q,shots);
    if(t>b.end){
      for(const [i,{role}] of children.entries()){
        const a=q.points[role].action;
        a.look=.344*sin(1.87*t+i);a.nod=.31*max(0,sin(2.67*t+i))**5;
      }
    }
  }
  if(rounds.length){
    const strength=max(...rounds.map(r=>step(r.start,r.start+.83,t)*(1-step(r.end-.63,r.end,t))));
    const base=q.points;
    q.points=kidsAt(13.24).points;
    for(const r of rounds)volley(t,r,q,shots);
    blendPoints(q,base,strength);
    if(q.shot)q.shot.radius*=1-strength;
  }
  frame.kids=q;Object.assign(frame.points,q.points);
  return info;
}
