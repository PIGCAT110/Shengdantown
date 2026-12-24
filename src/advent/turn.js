// The entry street bends west past the chalet. Both the runners and the
// hooves stay outside its 10 m corridor and the western building plots.
export const deer={role:'deer',name:'驯鹿松果',start:[-13.82,60.27],yaw:.492,
  size:1,height:1.12,radius:.463,line:'它向你点点头，颈铃叮当响。'};
export const sleigh={x:-15.34,z:61.41,yaw:.788};
export const stopID=20;
export function deerSeat(seat,narrow){
  const angle=seat?1.165:.572;
  const depth=narrow?6.21:2.89;
  return {place:stopID,x:(narrow?-14.607:-14.514)+depth*Math.sin(angle),z:(narrow?61.016:60.923)+depth*Math.cos(angle),face:-angle};
}
const a=deerSeat(0,false),b=deerSeat(1,false);
export const clearing={name:'驯鹿与雪橇',x:a.x,z:a.z,yaw:a.face,tilt:.148,friend:[b.x,b.z]};
export const roadside=[
  {kind:'antlers',x:deer.start[0],z:deer.start[1],w:.73,d:1.063},
  {kind:'sleigh',x:sleigh.x,z:sleigh.z,w:1.19,d:1.18},
  ...[-1,1].map(s=>({kind:'runner',x:sleigh.x+.515*s,z:sleigh.z-.515*s,w:.641,d:.662}))
];
