import {QuadraticBezierCurve,Vector2} from 'three';
import {angle,residents} from '../advent/routes.js';
import {clamp} from '../world.js';
export {chatter} from './chat-balloon.js';
export {chatView,bakeryView} from './chat-seat.js';

export const streetPeriod=42;

const {atan2,cos,sin}=Math;
const turn=(a,b,t)=>a+angle(a,b)*t;
function ease(a,b,t){
  const u=clamp((t-a)/(b-a),0,1);
  return u*u*(3-2*u);
}
const cue=(t,inAt,peak,release,outAt)=>ease(inAt,peak,t)*(1-ease(release,outAt,t));
const nod=(t,start)=>cue(t,start,start+.24,start+.28,start+.63);
const baker=residents.find(r=>r.role==='baker');

// Each stop specifies arrival, departure, facing during the pause, then
// the bend to the next stop. The west bend skirts the bench by the shop.
const post=[
  {x:-2.05,z:99.13,in:3.72,out:14.55,yaw:1.31,bend:[-3.09,100.46]},
  {x:-4.77,z:101.66,in:18.95,out:29.58,yaw:-2.08,bend:[-2.79,103.56]},
  {x:-3.26,z:106.83,in:35.52,out:37.93,yaw:-1.42,bend:[-3.18,103.62]}
];
const lantern=[
  {x:-.51,z:99.22,in:4.1,out:14.23,yaw:-1.44,bend:[3.19,94.38]},
  {x:2.57,z:86.43,in:28.76,out:31.38,yaw:1.48,bend:[3.56,94.51]}
];

// Cache each arc-length table once. A frame samples room time directly,
// including a late arrival or a tab resuming in the middle of a line.
function circuit(stops){
  let length=0;
  const arms=stops.map((a,i)=>{
    const b=stops[i+1]||stops[0];
    const curve=new QuadraticBezierCurve(new Vector2(a.x,a.z),new Vector2(...a.bend),new Vector2(b.x,b.z));
    const offset=length,meters=curve.getLength();
    length+=meters;
    return {curve,offset,meters,span:b.in+(b===stops[0]?streetPeriod:0)-a.out,
      start:atan2(a.bend[0]-a.x,a.bend[1]-a.z),end:atan2(b.x-a.bend[0],b.z-a.bend[1])};
  });
  const pos=new Vector2();
  return time=>{
    const lap=Math.floor((time-stops[0].in)/streetPeriod),t=time-lap*streetPeriod;
    let i=stops.length-1;
    while(i>0&&t<stops[i].in)i--;
    const {curve,meters,offset,span,start}=arms[i],a=stops[i];
    const base=(lap+1)*length+offset;
    if(t<a.out){
      const from=arms[(i+arms.length-1)%arms.length].end;
      const rest=turn(from,a.yaw,ease(a.in,a.in+.84,t));
      const yaw=turn(rest,start,ease(a.out-1.18,a.out,t));
      return {x:a.x,z:a.z,walk:0,distance:base,yaw};
    }
    // Integrating a trapezoidal velocity ramp keeps the boots moving
    // at the right rate through the slowing and accelerating steps.
    const s=t-a.out,ramp=.48;
    const traveled=s<ramp?s*s/(2*ramp):s>span-ramp?span-ramp-(span-s)**2/(2*ramp):s-ramp/2;
    const u=clamp(traveled/(span-ramp),0,1);
    const {x,y:z}=curve.getPointAt(u,pos);
    curve.getTangentAt(u,pos);
    return {x,z,yaw:atan2(pos.x,pos.y),walk:clamp(Math.min(s,span-s)/ramp,0,1),distance:base+u*meters};
  };
}
const walkPost=circuit(post),walkLantern=circuit(lantern);

// Three linked exchanges. The first conversation explains what the
// post carrier asks the baker for a few metres farther up the street.
const conversations=[
  ['阿澈，闻见了吗？','肉桂！姜饼出炉啦。','我去给你留一块！',
    '冬青，要哪一块？','阿澈喜欢星星的。','那就给你俩留两颗！'],
  ['阿澈，手冷不冷？','手还好，鼻子冻红啦。','跟你的围巾一样红！',
    '冬青，鼻尖都红啦！','阿澈的比我还红呢。','快叫他来烤烤火！'],
  ['阿澈，看那只小鸟！','它一路跟着我呢。','也许饿啦，等我！',
    '冬青，来找面包屑？','嗯，红胸鸟又来啦。','窗台上给它留着呢！']
];
const dialogue=[
  [4.06,6.82,'post','lantern'],[7.01,9.97,'lantern','post'],[10.18,13.12,'post','lantern'],
  [19.16,22.04,'baker','post'],[22.24,25.19,'post','baker'],[25.4,28.24,'baker','post']
];

function attend(who,other,t,amount){
  const heading=atan2(other.x-who.x,other.z-who.z);
  const a=who.action;
  a.look+=amount*(clamp(angle(who.yaw,heading),-.74,.74)+.038*sin(3.14*t)-a.look);
}

export function streetAt(seconds){
  const lap=Math.floor(seconds/streetPeriod),t=seconds-lap*streetPeriod;
  const script=conversations[(lap%conversations.length+conversations.length)%conversations.length];
  const counter=cue(t,15.82,18.88,29.51,31.7);
  const chef={x:baker.start[0],z:baker.start[1],walk:0,distance:0,yaw:turn(baker.yaw,.935,counter)};
  const courier=walkPost(seconds),lighter=walkLantern(seconds);
  const points={post:courier,lantern:lighter,baker:chef};
  for(const [index,point] of [courier,lighter,chef].entries()){
    point.action={street:true,wave:0,nod:0,talk:0,lean:0,look:.114*sin(t*Math.PI/3+index*2)};
  }
  const onStreet=cue(t,1.5,3.76,13.71,14.89),atShop=cue(t,16.2,18.52,29.12,30.33);
  attend(courier,lighter,t,onStreet);
  attend(lighter,courier,t,onStreet);
  attend(courier,chef,t,atShop);
  attend(chef,courier,t,counter);
  courier.action.wave=cue(t,3.23,3.97,5.2,5.77)+cue(t,12.65,13.03,13.37,13.92)+
    .65*cue(t,18.44,18.97,19.45,20.05);
  lighter.action.wave=cue(t,4.39,4.98,6.02,6.56)+.81*cue(t,12.88,13.33,13.7,14.25);
  chef.action.wave=.68*cue(t,18.2,18.84,19.36,20.18);
  courier.action.nod=.82*nod(t,28.23);
  chef.action.nod=.63*nod(t,29.13);
  const lines=[];
  for(let i=0;i<dialogue.length;i++){
    const [a,b,speaker,listener]=dialogue[i];
    if(t<a||t>=b)continue;
    const opacity=cue(t,a,a+.24,b-.29,b);
    const speak=points[speaker].action,listen=points[listener].action;
    speak.talk=opacity;
    speak.lean=.47*opacity*cos(i*Math.PI);
    listen.nod=.7*nod(t,b-1.04)+.36*nod(t,a+.86);
    listen.lean=-.27*opacity*cos(i*Math.PI);
    lines.push({speaker,listener,text:script[i],opacity});
    break;
  }
  const stage=t>=2&&t<6.96?'greeting':t>=6.96&&t<14?'chat':t>=17.6&&t<29.47?'bakery':'walk';
  return {points,stage,lines};
}
