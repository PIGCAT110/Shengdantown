import {booth} from './bank.js';

// Stagger the skating lanes. Integrating the push and coast cycle keeps
// both clients in step, even if someone opens the town halfway through.
export const regulars=[
  ['桃桃','child',.78,11,8.7,33,1.8,'我刚学会单脚滑！'],
  ['阿澄','pippin',.83,11,8.7,33,2.17,'弯道上要把膝盖放松。'],
  ['燕子','gift',.96,15.4,10.8,41,-.45,'大圈滑完，我要去喝热可可。'],
  ['阿松','bridge',1.01,19.9,13.8,48,.31,'南岸木屋可以借冰鞋。'],
  ['小蓝','lantern',.91,19.9,13.8,48,3.47,'听，冰刀也有自己的节奏。'],
  ['值班员米洛','station',1,0,0,0,0,'木屋左手边就能上冰，想挑战的话点检查站吧。']
].map(([name,coat,size,rx,rz,period,offset,line],i)=>({
  name,coat,size,rx,rz,period,offset,line,role:'lake'+i,radius:.34,local:true,circle:rx
}));
export function localPoint(r,t){
  if(!r.circle)return {x:booth.x-.76,z:booth.z+.24,yaw:.15,lift:.245,walk:0,distance:0};
  const u=t*2*Math.PI/r.period+r.offset,beat=4*u,angle=u+.115*Math.sin(beat);
  const s=Math.sin(angle),c=Math.cos(angle);
  return {x:60+r.rx*s,z:-48+r.rz*c,yaw:Math.atan2(r.rx*c,-r.rz*s),
    walk:.77+.22*Math.cos(beat),distance:angle*(r.rx+r.rz)*.5};
}
