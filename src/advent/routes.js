import {obstacle} from '../world.js';
import {collision} from '../corner/score.js';

const {PI,sin,cos,atan2,hypot}=Math;
const smooth=u=>u<0?0:u>1?1:u*u*(3-2*u);
export const angle=(a,b)=>atan2(sin(b-a),cos(b-a));

// Centre lines occupy public, level ground outside the building plots.
// Distances, including the slow parts of a turn, drive the gait phase.
export const residents=[
  {role:'station',name:'松木站长',start:[25.58,122.293],yaw:-1.058,size:1.024,
    line:'围巾收好啦，听听哪一只铃最清脆？'},
  {role:'corgi',name:'小栗',dog:true,start:[25.133,123.608],end:[27.844,124.838],speed:.787,wait:3.78,
    face:[-1.31,-1.768],size:1.02,line:'汪！小栗把脑袋歪到你手边。'},
  {role:'baker',name:'榛果师傅',start:[-6.264,100.28],yaw:1.076,size:.973,
    line:'刚出炉的姜饼，还能闻到肉桂香。'},
  {role:'post',name:'邮差冬青',start:[-3.54,112.14],end:[-2.47,96.72],speed:.791,wait:2.74,
    face:[.51,1.91],size:.969,line:'我的邮包里有一封给远方的信。'},
  {role:'lantern',name:'巡灯人阿澈',start:[2.53,97.28],end:[1.76,76.13],speed:.849,wait:3.264,
    face:[-.69,-1.32],size:1.014,line:'穿过松枝拱门，就能看见星光树。'},
  {role:'child',name:'小柚',start:[-4.29,15.61],end:[-3.54,20.07],speed:.704,wait:2.254,
    face:[.93,1.96],size:.791,line:'你也看见那只跑得飞快的小狗了吗？'},
  {role:'spaniel',name:'可可',dog:true,start:[-2.37,19.42],end:[2.95,16.71],speed:.936,wait:2.43,
    face:[.557,-.328],size:1.062,line:'可可的尾巴摇得像一把小扫帚。'},
  {role:'gift',name:'礼物铺的莓莓',start:[3.57,13.36],end:[4.614,18.84],speed:.712,wait:4.32,
    face:[-.64,-1.392],size:.94,line:'这根丝带要留长一点，才好打蝴蝶结。'},
  {role:'skate',name:'冰舞者露露',start:[58.68,-45.95],circle:5.24,speed:2.054,size:.948,
    line:'膝盖弯一点，顺着冰面慢慢滑。'},
  {role:'keeper',name:'守林人老柏',start:[-5.44,-101.56],yaw:-.421,size:1.024,
    line:'嘘，别惊动松树下的小家伙。'},
  {role:'bridge',name:'看桥人栗子',start:[82.798,85.61],yaw:-2.32,size:.958,
    line:'桥下的水还在流呢，听见了么？'}
];
for(const r of residents){
  r.radius=r.dog?.29:.34;
  if(r.circle)r.duration=2*PI*r.circle/r.speed;
  else if(r.end){
    r.length=hypot(r.end[0]-r.start[0],r.end[1]-r.start[1]);
    r.walk=r.length/r.speed+.42;
    r.duration=2*(r.walk+r.wait);
  }else r.duration=1;
}

// Integral of the velocity ramp. Zero speed on either end of each run.
function easeDistance(t,span){
  const a=.42;
  if(t<a)return .5*t*t/a;
  if(t>span-a)return span-a-.5*(span-t)**2/a;
  return t-a/2;
}
export function pathAt(r,time){
  const [x,z]=r.start;
  if(r.circle){
    const a=time/r.duration*2*PI;
    return {x:x+sin(a)*r.circle,z:z+cos(a)*r.circle,
      yaw:PI*.5+a,distance:r.speed*time,walk:1};
  }
  if(!r.end)return {x,z,yaw:r.yaw,distance:0,walk:0};
  const span=r.duration*.5,n=Math.floor(time/span),back=n%2!==0,t=time-n*span;
  const [dx,dz]=[r.end[0]-x,r.end[1]-z];
  const progress=t-r.wait;
  const dist=easeDistance(Math.max(0,progress),r.walk)*r.speed;
  const u=back?1-dist/r.length:dist/r.length;
  const moving=atan2(dx,dz)+(back?PI:0);
  const rest=r.face[back?1:0];
  const yaw=rest+angle(rest,moving-PI)*(1-smooth(t/.723))+
    angle(rest,moving)*smooth((progress+.698)/.698);
  return {x:x+dx*u,z:z+dz*u,yaw,distance:n*r.length+dist,
    walk:Math.max(0,Math.min(1,progress/.42,(r.walk-progress)/.42))};
}

// The player retains right of way. Do not add colliders, and never slide
// the bystander through a bench, bell rack or the railing of the bridge.
export function giveWay(r,point,visitor){
  const dx=point.x-visitor.x,dz=point.z-visitor.z,len=hypot(dx,dz);
  if(len>1.32)return;
  const side=Math.sign(dx*cos(point.yaw)-dz*sin(point.yaw))||1;
  const q=smooth((1.32-len)/1.15)*.752;
  for(const k of [1,.65,.35]){
    const x=point.x+side*k*q*cos(point.yaw),z=point.z-side*k*q*sin(point.yaw);
    if(!obstacle(x,z,r.radius,collision)){point.x=x;point.z=z;break;}
  }
}
