import {step} from '../advent/tailor.js';
export {snowPlay} from './kid-snow.js';

export const children=[
  {role:'child',name:'小柚',size:.791,radius:.314,line:'我滚了最大的雪球！冬豆，你来戴帽子！'},
  {role:'pippin',name:'冬豆',size:.819,radius:.318,line:'小柚，快躲到雪人后面去！'}
];
export const kidsView={x:-3.24,z:19.47,yaw:-.515,tilt:.101,friend:[-2.06,18.83]};
const {PI,sin,cos,log,sqrt}=Math;
const cx=-5.7,cz=15.6,run=1.84,lane=.986;
const mix=(a,b,t)=>a+(b-a)*t;
const beat=(a,b,c,d,t)=>step(a,b,t)*(1-step(c,d,t));
const jump=(a,t,duration=.472)=>{const u=Math.min(1,Math.max(0,(t-a)/duration));return u*(1-u)*4;};
const rounds=[
  {start:13.37,flight:.818},{start:16.26,flight:.887,miss:true},
  {start:19.17,flight:.768},{start:22.34,flight:.671,hitSnowman:true}
];
const release=1.68,fall=rounds.at(-1).start+release+rounds.at(-1).flight;

// Signed distance along the ground drives the rotation. With R increasing
// linearly along the track the angle is the integral of 1/R, not distance/R.
function lump(t,i){
  const side=i?1:-1,small=i?.143:.166,big=i?.236:.327;
  const initial=side*1.535,end=i?.614:0;
  const push=step(i?.29:0,i?4.38:4.03,t);
  const rise=i?step(4.58,5.74,t):0,place=i?step(5.58,6.96,t):0;
  const lower=i?step(6.47,7.33,t):0;
  const rollBack=step(fall+(i?.39:.06),i?28.16:27.8,t);
  const radius=mix(small,big,push*(1-rollBack));
  const x=mix(mix(initial,end,push)-end*place,initial,rollBack);
  const baseHeight=radius*.927;
  const y=i?mix(mix(baseHeight,.866,rise)-.138*lower,baseHeight,step(fall+.32,fall+1.14,t))
    +.102*jump(fall+1.14,t)+.032*jump(fall+1.61,t):baseHeight;
  const rotation=(end-initial)*log(radius/small)/(big-small);
  return {x:cx+x,z:cz,y,radius,rotation,rise,lower};
}

// Mould the head from opposite sides, step back, then celebrate. All targets
// are expressed relative to the child's soles, including during a crouch.
function build(t,i,ball){
  const {size}=children[i],s=i?1:-1;
  const r=ball.radius,offset=r+.277;
  const action={look:0};
  const assist=i?ball.rise:step(4.91,6.92,t);
  const reach=step(30.6,31.94,t)+1-step(9.14,9.69,t);
  const start=t>28;
  const ready=step(11.76,13.18,t)*(1-step(28.24,30.59,t));
  const depart=step(9.26,10.36,t),back=step(28.24,30.59,t);
  const launch=step(11.76,13.18,t);
  const home=1.535+offset;
  const beside=start?home:Math.abs(ball.x-cx)+offset;
  const brace=start?beside:mix(beside,.536,i?0:assist);
  const d=mix(mix(mix(brace,1.016,depart),run,launch),home,back);
  const z=lane*ready;
  const walk=Math.max(beat(i?.29:0,.87,3.46,i?4.38:4.03,t)*(i?.68:1),
    i?beat(5.58,5.94,6.66,6.96,t):.22*beat(4.91,5.46,6.46,6.92,t),
    beat(9.26,9.57,10.04,10.36,t),beat(11.76,12.16,12.87,13.18,t),beat(28.24,28.81,30.09,30.59,t));
  const yaw=-s*(PI/2-.92*beat(9.48,10.32,11.68,12.33,t)
    +.76*beat(11.86,12.49,12.74,13.19,t)+1.41*beat(27.89,28.61,30.22,30.82,t));
  if(reach>0){
    const lift=start?0:assist;
    action.crouch=(.772-2.29*(r-.151))*(1-lift)*reach;
    action.bow=(mix(.734-2.76*(r-.151),.075,lift)-.25*lift*(1-lift))*reach;
    action.pitch=mix(.056,-.182,lift)*reach;
    const spread=.094,dy=mix(.053,-.086,lift);
    const target=offset-sqrt((r+.037)**2-spread**2-dy**2);
    const tap=beat(7.32,7.65,8.96,9.44,t);
    action.hands=[-1,1].map(h=>{
      const pat=.5+.5*cos(10.5*t+h*1.51+s*1.32);
      const y=i?ball.y+dy:mix(ball.y+dy,.651,lift);
      return [h*spread/size,(y+tap*(.023+.101*pat))/size,
        (mix(target,.294,i?0:lift)-tap*.049*(1-pat))/size,reach];
    });
  }
  const yay=beat(10.08,10.53,11.45,11.98,t),delay=i?.194:0;
  if(yay>0){
    action.jump=.167*jump(10.41+delay,t)+.108*jump(11.01+delay,t);
    action.talk=yay;action.lean=s*.49*yay;
    action.hands=[-1,1].map(h=>[h*(.368+.062*sin(16*t)),1.036+action.jump,.156,yay]);
  }
  action.look=-s*(.59*yay+.49*beat(26.44,26.78,27.36,27.84,t));
  action.nod=beat(26.15,26.47,26.59,27.18,t);
  // Backpedalling reverses the phase of the legs. Yaw changes are made
  // while planted, rather than snapping the root around at each stop.
  return {x:cx+s*d,z:cz+z,yaw,walk,distance:home-d-z*.522,action};
}

export function throwing(t,s,action){
  const scoop=beat(.02,.48,.65,1.18,t);
  const wind=beat(.98,1.45,1.48,release,t);
  const fling=beat(1.48,release,1.93,2.37,t);
  const reach=beat(0,.44,1.97,2.39,t);
  const up=step(.65,1.18,t),pass=step(release,1.96,t);
  action.crouch=scoop;
  action.bow=.978*scoop-.104*wind+.231*fling;
  action.lean=-s*(.314*wind-.404*fling);
  action.pitch=-.22*scoop-.162*fling;
  const hand=[.246+.157*wind-.072*pass,.094+.616*up+.217*wind+.242*fling-.34*pass,
    .323-.025*up-.439*wind+.052*fling,reach];
  // Interpolate from the wind-up to a high release beside the cheek,
  // not through the middle of the child's head.
  hand[0]+=wind*fling*.254;
  action.hands=[-1,1].map(h=>h===s?[s*hand[0],...hand.slice(1)]:
    [h*(.218+.18*fling),.321+.307*up,.304+.009*wind-.371*fling,reach]);
  return hand;
}

function fight(t,points,index){
  const round=rounds[index],age=t-round.start;
  const i=index%2,s=i?1:-1,size=children[i].size;
  const sender=points[children[i].role],receiver=points[children[1-i].role];
  const after=age-release-round.flight;
  if(round.hitSnowman)sender.yaw-=.595*beat(0,.463,2.48,3.047,age);
  if(age<2.4)throwing(age,s,sender.action);
  const reaction=Math.min(.54,(rounds[index+1]?.start??fall+1)-round.start-release-round.flight);
  const dodge=beat(-.37,-.033,.137,reaction,after);
  const laugh=beat(.023,.131,.17,reaction,after);
  receiver.action.pitch=-.364*beat(.011,.292,.461,round.flight,age-release);
  if(round.miss){
    receiver.action.crouch=.82*dodge;
    receiver.action.bow=.683*dodge;
    receiver.action.lean=s*.911*dodge;
  }
  if(dodge||laugh){
    const a=receiver.action;
    a.talk=laugh;a.jump=round.miss?0:(round.hitSnowman?.141:.071)*jump(.011,after,reaction-.011);
    a.hands=[-1,1].map(h=>[.31*h,.92-.461*(a.crouch||0),.237,Math.max(dodge,laugh)]);
  }
  if(age<.396||after>.806)return null;
  const hand=throwing(Math.min(age,release),s,{});
  const pack=step(.396,.639,age);
  const side=s*hand[0]*size,forward=(hand[2]+.142)*size-.061*(1-pack);
  const {yaw}=sender;
  const x=sender.x+cos(yaw)*side+sin(yaw)*forward;
  const y=mix(.008,(hand[1]+.016)*size,pack);
  const z=sender.z-sin(yaw)*side+cos(yaw)*forward;
  const u=Math.max(0,Math.min(1,(age-release)/round.flight));
  const tx=round.hitSnowman?cx+.099:receiver.x+s*(round.miss?-.419:.13);
  const ty=round.hitSnowman?.706:round.miss?.055:.64;
  const tz=round.hitSnowman?cz+.209:receiver.z+(round.miss?.402:.088);
  return {index,x:mix(x,tx,u),y:mix(y,ty,u)+4.905*round.flight**2*u*(1-u),
    z:mix(z,tz,u),radius:.081*pack,u,after,reaction,
    dx:tx-x,dy:ty-y+4.905*round.flight**2*(1-2*u),dz:tz-z};
}

// No per-browser timers or accumulated deltas. A spectator joining halfway
// through a throw reconstructs both poses, the projectile and its impact.
export function kidsAt(seconds){
  const t=seconds-32*Math.floor(seconds/32);
  const stage=t<4.58?'roll':t<7.33?'lift':t<10.08?'dress':t<13.37?'cheer':
    t<fall?'fight':t<28.24?'tumble':'reset';
  const body=lump(t,0),head=lump(t,1);
  const points={child:build(t,0,body),pippin:build(t,1,head)};
  const index=rounds.findLastIndex(r=>t>=r.start);
  const shot=index>=0&&t<fall+.83?fight(t,points,index):null;
  return {t,stage,points,body,head,shot,cx,cz,fall:t-fall};
}
