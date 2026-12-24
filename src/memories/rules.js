import {completed} from '../festival/rules.js';
import {bounds,local,plot,paths,assess,tour} from '../yard/sites.js';
import {boxDistance} from '../world.js';

export const captions={cocoa:'炉边碰杯',station:'第一趟车',opening:'开张大吉',cat:'中间留给小橘',snow:'锅盖镇长',ice:'两双冰刀'};
export const gestures=['微笑','挥挥手','捧脸'];
export const pots=['左歪一点','端端正正','右歪一点'];
export const messages=[
  '恭喜，你被选为锅盖镇长的第一任秘书。',
  '椅子摆得不错。本猫批准你明年继续摆。',
  '那两道歪歪的冰痕，我一眼就认出来了。'
];
export const limit=24;
export const shopOf=items=>items.find(o=>o.kind==='shop'&&o.opened&&!o.packed);
const beside=(shop,o)=>!o.packed&&plot(bounds(shop))===plot(bounds(o))&&boxDistance(o.x,o.z,bounds(shop))<=6;
export const closeTo=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<=6;
export function perch(items){
  const shop=shopOf(items);
  if(!shop)return null;
  const near=items.filter(o=>['den','bench'].includes(o.kind)&&beside(shop,o));
  for(const b of near){
    if(b.kind!=='bench')continue;
    const den=near.find(d=>d.kind==='den'&&closeTo(b,d));
    if(!den)continue;
    const step=local(b,0,1.65);
    if(tour(items,b.id,0)&&tour(items,b.id,1)&&!paths(items,[['seat',step.x,step.z]]).missing.length)
      return [shop.id,den.id,b.id];
  }
  return null;
}
// Only suggest a half-metre preview. The ordinary building lease and
// all placement checks still apply when the owner confirms it.
export function suggestion(items,people){
  const shop=shopOf(items);
  if(!shop)return null;
  const dens=items.filter(o=>o.kind==='den'&&beside(shop,o));
  const kind=dens.length?'bench':'den';
  for(const shift of [0,1,3,2]){
    const r=(shop.r+shift)%4;
    for(const gap of [2.5,3.5,2,4.5,5.5])for(const offset of (dens.length?[0,-2,2,-3,3,-4,4]:[-2.5,2.5,-3.5,3.5,-4.5,4.5])){
      const pos=local({...shop,r},offset,(shift%2?4:3)+gap);
      const o={...pos,r,kind,id:'preview'};
      if(!beside(shop,o)||dens.length&&!dens.some(d=>closeTo(d,o))||assess(items,o,people))continue;
      if(dens.length&&!perch(items.concat(o)))continue;
      return o;
    }
  }
  return null;
}
export function stops(town,f,m){
  const places=[{id:'station',name:'站台邮筒',hint:'一枚车票',place:10}];
  if(m.pot!==null)places.push({id:'snow',name:'红锅雪人',hint:'一口倒扣的锅',place:17});
  if(completed(f,'sled'))places.push({id:'ice',name:'冰湖岸边',hint:'一双冰刀',place:11});
  if(f.stamps.includes('wire'))places.push({id:'tree',name:'广场灯串',hint:'一截松枝',place:17});
  for(const o of town.items)if(!o.packed){
    const hint={stage:'一对鼓槌',cocoa:'一朵棉花糖',hearth:'一粒火星',lounger:'一条软毯',wreath:'一片冬青',fox:'一只尖耳朵',bench:'一枚猫爪',den:'一撮橘毛',shop:'一块姜饼',lamp:'一点暖光',fir:'一片松针',cabin:'一扇小窗',stand:'一杯热饮',gifts:'一个绳结'}[o.kind];
    places.push({id:o.id,name:o.sign+' · '+o.x+' / '+o.z,hint,x:o.x,z:o.z,v:o.v});
  }
  return places;
}
export function lengths(points){
  const prev=[],length=[0,0];
  for(const [i,x,z,cut] of points){
    if(!cut&&prev[i])length[i]+=Math.hypot(x-prev[i][0],z-prev[i][1]);
    prev[i]=[x,z];
  }
  return length;
}
