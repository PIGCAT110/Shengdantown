import {brass,wood,snow,spruce} from '../forms.js';
import {cabin as lot,walls} from './layout.js';

function draw({box,emit,bulb,pole,shade,sign}){
  const {x,z,w,d}=lot,front=z+d/2;
  const h=4.94, rise=w*.39, timber=0x754632;
  for(const b of walls){
    box(b.x,h/2,b.z,b.w,h,b.d,0xd39e73);
    box(b.x,.24,b.z,b.w+.05,.48,b.d+.05,wood);
  }
  box(x,(h+2.25)/2,front-.12,1.84,h-2.25,.24,0xd39e73);
  box(x,.018,z,w,.045,d,0xb8865e);
  for(let i=-8;i<=8;i++)box(x+i/2,.041,z,.01,.004,d,timber);
  box(x,.047,z,4,.01,3.8,0xa13829);
  for(const s of [-1,1]){
    box(x+1.87*s,.053,z,.06,.004,3.6,brass);
    box(x,.053,z+1.77*s,3.8,.004,.06,brass);
    box(x+s*.92,1.15,front-.09,.12,2.30,.38,spruce);
    for(const k of [-1,1]){
      box(x+s*(w/2-.12),h/2,z+k*(d/2-.14),.34,h,.33,timber);
      const a=x+s*2.57,v=z+k*(d/2-.12);
      box(a,1.63,v,1.67,1.85,.3,timber);
      bulb(a,1.63,v,1.44,1.60,.32,0xffd48c);
      box(a,1.63,v,1.5,.10,.355,wood);
      box(a,1.63,v,.1,1.62,.355,wood);
      box(a,.7,v,1.86,.14,.5,wood);
    }
    const a=Math.atan2(rise,w/2);
    for(const [dy,color] of [[0,spruce],[.19,snow]]){
      box(x+s*(w/4+.28),h+rise/2-.28*Math.tan(a)+dy,z,(w/2+.58)/Math.cos(a)+.15,.24,d+1.1,color,0,0,-s*a);
    }
  }
  box(x,h-.04,z,w,.23,d,timber);
  emit('gable',wood,x,h,z,w,rise,d);
  box(x,2.37,front-.09,2.23,.27,.42,spruce);
  box(x,2.54,front-.02,2.4,.11,.55,snow);
  for(const dz of [-1.7,1.7])box(x,4.63,z+dz,w,.34,.27,wood);
  pole(x,4,z,.045,1.54,timber);
  emit('cap',spruce,x,3.33,z,.51,.42,.51);
  bulb(x,3.06,z,.36,.25,.36,0xffdb87);
  shade(x,z,14,11,.012);
  for(const [v,label] of [[front+.045,'花 园 小 屋'],[z-d/2+.28,'雪 松 镇']]){
    box(x,3.18,v,2.53,.79,.09,spruce);
    sign(x,3.18,v+.05,2.4,.68,0,(ctx,w,h)=>{
      ctx.strokeStyle=ctx.fillStyle='#ffedc6';ctx.lineWidth=4;ctx.strokeRect(4,4,w-8,h-8);
      ctx.font='bold 104px Microsoft YaHei';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(label,w/2,h/2);
    });
  }
}
export const room={lot,draw};
