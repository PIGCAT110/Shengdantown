import {types,lands,plot,bounds,crosses,snap,local,assess} from './sites.js';
import {collision} from '../corner/score.js';
export const radius=7;
export const families={
  灯饰:['avenue','festoon','rainbow','lantern','starTree','lamp'],
  花木:['roses','snowdrop','planter','holly','birch','fir'],
  玩雪:['snowman','bunny','sled','igloo','fox','gifts'],
  街具:['bench','mailbox','fence','signpost','birdhouse','den','lounger','hearth','wreath'],
  建筑:['shop','stage','cocoa','stand','cabin']
};
const garden=['roses','snowdrop','planter'],lamps=['avenue','lamp'],tree=['fir','birch','starTree'];
export const scenes=[
  {anchor:'snowman',name:'给雪人绕灯',reward:'雪人披上彩灯',needs:[['festoon','rainbow'],garden]},
  {anchor:'bench',name:'小橘的午觉',reward:'一只橘猫来打盹',needs:[garden,lamps]},
  {anchor:'birdhouse',name:'枝头的客人',reward:'红胸鸟落在屋顶',needs:[tree,['holly']]},
  {anchor:'mailbox',name:'圣诞邮路',reward:'邮筒前冒出一叠贺卡',needs:[['signpost'],lamps]},
  {anchor:'starTree',name:'许愿树',reward:'树梢升起小星星',needs:[['gifts'],['bunny','fox']]},
  {anchor:'sled',name:'雪橇出发',reward:'小熊带着礼物上车',needs:[['igloo'],['lantern']]}
];
export const district=o=>plot(bounds(o));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function outlook(items,index){
  const active=items.filter(o=>!o.packed&&district(o)===index);
  return scenes.map(s=>{
    let best=null;
    const matches=[];
    for(const center of active){
      if(center.kind!==s.anchor)continue;
      const found=s.needs.map(group=>active.find(o=>group.includes(o.kind)&&distance(o,center)<=radius));
      const count=1+found.filter(Boolean).length;
      if(count===3)matches.push(center);
      if(!best||best.count<count)best={center,count,found};
    }
    return {...s,...best,count:best?.count||0,found:best?.found||[],matches,done:matches.length>0};
  });
}
export function overview(items){
  const areas=[0,1,2].map(i=>outlook(items,i));
  const completed=areas.map(row=>row.filter(s=>s.done).length);
  return {areas,completed,total:completed.reduce((a,b)=>a+b,0)};
}
export function preview(items,o,index){
  const proposed=items.filter(q=>q.id!==o.id);
  if(!o.packed)proposed.push(o);
  const before=outlook(items,index),after=outlook(proposed,index);
  const added=after.find((s,i)=>s.matches.length>before[i].matches.length);
  const removed=before.find((s,i)=>s.matches.length>after[i].matches.length);
  if(added)return {text:'放好后，'+added.reward,center:added.matches.find(q=>!before[after.indexOf(added)].matches.some(b=>b.id===q.id))||added.center,done:true};
  if(removed)return {text:'这会移走「'+removed.name+'」的布置',center:removed.center,removed:true};
  if(o.packed||district(o)!==index)return null;
  // When placing a second copy, give the new anchor its own circle.
  const candidates=after.filter(s=>s.center&&(s.anchor===o.kind||s.needs.some(g=>g.includes(o.kind))))
    .sort((a,b)=>Number(b.anchor===o.kind)-Number(a.anchor===o.kind)||distance(o,a.center)-distance(o,b.center));
  let s=candidates[0];
  if(!s)return null;
  if(s.anchor===o.kind&&s.center!==o)
    s=outlook(proposed.filter(q=>q===o||q.kind!==o.kind),index).find(r=>r.anchor===o.kind);
  if(distance(o,s.center)>radius)return {text:'靠近'+types[s.anchor].name+'，放进 7 米圈内',center:s.center};
  const missing=s.needs.filter((g,k)=>!s.found[k]).map(g=>types[g[0]].name);
  return {text:s.name+' · '+(missing.length?'还差'+missing.join('、'):'已搭好'),center:s.center,done:s.done};
}
// A post can carry at most two spans. Nearest clear routes win, so both
// clients derive identical paths from the same committed object order.
export function lampLinks(items){
  const posts=items.filter(o=>!o.packed&&lamps.includes(o.kind)),candidates=[],degree=new Map();
  const obstacles=collision.concat(items.filter(o=>!o.packed&&types[o.kind].h>1.97).map(o=>({...bounds(o),id:o.id})));
  for(let i=0;i<posts.length;i++)for(let j=i+1;j<posts.length;j++){
    const a=posts[i],b=posts[j],d=distance(a,b);
    if(d>=3&&d<=8&&district(a)===district(b))candidates.push({a,b,d});
  }
  const links=[];
  for(const pair of candidates.sort((x,y)=>x.d-y.d)){
    const {a,b}=pair;
    if(degree.get(a)===2||degree.get(b)===2)continue;
    const path=[[a.x,a.z],[b.x,b.z]];
    if(obstacles.some(o=>o.id!==a.id&&o.id!==b.id&&crosses(o,path,.24)))continue;
    for(const p of [a,b])degree.set(p,(degree.get(p)||0)+1);
    links.push(pair);
  }
  return links;
}
export function repeatAt(items,o,people){
  const step=lamps.includes(o.kind)?5:Math.ceil((types[o.kind].w+.42)*2)/2;
  const point=local(o,step,0);
  const next={kind:o.kind,x:snap(point.x),z:snap(point.z),r:o.r};
  return assess(items,next,people)?null:next;
}
export function suggestedSpot(items,kind,anchor,people){
  // Spread the six starting points out, single file beside the ski slope.
  const index=scenes.findIndex(s=>s.anchor===kind);
  const lot=lands.indexOf(anchor);
  const origin=lot<0||index<0?anchor:lot===1?{x:-28.5,z:[-47,-17,-35,-29,-23,-41][index]}:
    {x:anchor.x+[0,-8,8,-8,8,0][index],z:anchor.z+(index>=3?-8:0)};
  const center={kind,x:origin.x,z:origin.z,r:0};
  if(lot<0){
    const offsets=district(anchor)===1&&anchor.r===0?
      (kind==='festoon'?[[1.5,-2.5]]:[[3.5,-1],[3.5,1.5],[3,-1],[3,1.5],[3,-3.5],[3,0]]):
      kind==='festoon'?[[0,-2.5]]:kind==='roses'?[[-2.5,0],[2.5,0]]:
      [[2.5,-1],[-2.5,-1],[0,-3]];
    for(const [u,v] of offsets){
      const point={...center,...local(anchor,u,v),r:anchor.r};
      if(!assess(items,point,people))return point;
    }
  }
  for(const rad of [0,3.5,4.5,5.5,6.5,2,1.5,6])for(const j of [0,6,9,3,11,7,1,5,10,8,2,4]){
    if(!rad&&j)continue;
    const a=j*Math.PI/6,x=snap(origin.x+Math.cos(a)*rad),z=snap(origin.z+Math.sin(a)*rad);
    const point={...center,x,z};
    if(distance(origin,point)<=radius&&!assess(items,point,people))return point;
  }
}
