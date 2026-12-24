import {boxDistance} from '../world.js';
import {assess,bounds,local,paths,plot,tour} from '../yard/sites.js';

export const shapes=['莓红圆','松绿星','蜜金心'];
export const marks=['●','★','♥'];
export const tints=[0xb53633,0x217363,0xe7a32a];
export const treats=['铃','星','雪','松','莓','心'];
export const gaps=[2,3,1,3,2,1];
export const beatMs=wide=>wide?1200:650;
export const house=(items,k)=>items.find(o=>o.kind===k&&!o.packed&&o.opened);
const near=(center,o)=>!o.packed&&plot(bounds(center))===plot(bounds(o))&&boxDistance(o.x,o.z,bounds(center))<=6;
export function company(items){
  const stage=house(items,'stage'),cocoa=house(items,'cocoa');
  let lamp=null,fire=null,seat=null;
  if(stage&&tour(items,stage.id,0)&&tour(items,stage.id,1)){
    lamp=items.find(o=>o.kind==='lamp'&&near(stage,o))??null;
  }
  if(cocoa){
    const group=items.filter(o=>['hearth','lounger','bench'].includes(o.kind)&&near(cocoa,o));
    for(const chair of group){
      if(chair.kind==='hearth')continue;
      const warm=group.find(o=>o.kind==='hearth'&&Math.hypot(o.x-chair.x,o.z-chair.z)<=6);
      if(!warm)continue;
      const p=local(chair,0,2);
      if(!paths(items,[['seat',p.x,p.z]]).missing.length&&tour(items,chair.id,0)&&tour(items,chair.id,1)){
        fire=warm;seat=chair;break;
      }
    }
  }
  return {stage,cocoa,lamp,fire,seat};
}
// A preview never bypasses the lease, dual signatures or the placement check.
export function beside(items,people,kind){
  const base=house(items,kind==='lamp'?'stage':'cocoa');
  if(!base)return;
  const match=o=>!o.packed&&o.kind==='hearth'&&near(base,o);
  const wantSeat=kind==='lounger'||kind==='hearth'&&items.some(o=>['bench','lounger'].includes(o.kind)&&near(base,o));
  for(const side of (kind==='hearth'?[-1,1]:[1,-1]))for(const u of [4,4.5,5,5.5,6,3,2.5,0]){
    for(const v of (kind==='lounger'?[4,5,3.5,2,1,0,-1]:[1.5,2.5,3.5,4.5,5.5,0,-1,-2])){
      const o={...local(base,side*u,v),kind,id:'preview',r:kind==='lounger'?3:base.r};
      if(!near(base,o)||assess(items,o,people))continue;
      const group=company(items.concat(o));
      if(kind==='lamp'&&!group.lamp||wantSeat&&items.concat(o).some(match)&&!group.seat)continue;
      return o;
    }
  }
}
export const rewardName=k=>k==='wreath'?'冬青花环':'雪狐摆件';
// The outer ring is open. Search straight segments in order of bends.
export function linkPath(tiles,a,b){
  if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=tiles.length||b>=tiles.length||a===b||tiles[a]==null||tiles[a]!==tiles[b])return null;
  const cols=tiles.length===24?6:4,rows=tiles.length/cols;
  const grid=k=>[k%cols,Math.floor(k/cols)],queue=[[grid(a)]];
  for(const path of queue){
    const [x,y]=path.at(-1);
    for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
      if(path.length>1&&(path.at(-2)[0]===x?!dx:!dy))continue;
      let u=x+dx,v=y+dy;
      for(;u>=-1&&u<=cols&&v>=-1&&v<=rows;u+=dx,v+=dy){
        const next=[...path,[u,v]];
        if(u>=0&&u<cols&&v>=0&&v<rows){
          if(v*cols+u===b)return next;
          if(tiles[v*cols+u]!=null)break;
        }
        if(path.length<3)queue.push(next);
      }
    }
  }
  return null;
}
export function hint(tiles){
  for(let i=0;i<tiles.length;i++)for(let j=i+1;j<tiles.length;j++)if(linkPath(tiles,i,j))return [i,j];
}
