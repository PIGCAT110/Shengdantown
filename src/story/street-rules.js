import {hooks} from '../festival/rules.js';
import {tour} from '../yard/sites.js';

export const jobs=['bake','sled','wire','stage','cocoa'];
export const pinAt=(x,z)=>[x*.123,z*.092];
// The current 6.5 m gift fence extends past the old tabletop clips.
export const clips3D={...hooks,
  root:{...hooks.root,xyz:[0,3.58,5.46]},
  pine:{...hooks.pine,xyz:[-5.27,2.59,3.61]},
  cone:{...hooks.cone,xyz:[5.27,2.59,3.61]},
  join:{...hooks.join,xyz:[0,1.86,6.57]}
};
export const reach=(p,h)=>!!p&&Object.hasOwn(hooks,h)&&Math.hypot(p.x-clips3D[h].xyz[0],p.z-clips3D[h].xyz[2])<=1.49;
export const rolled=r=>r.roll?.every(v=>v>=2);
export function arrive(data,r){
  const items=data.town.items,shop=items.find(o=>o.kind===(r.kind==='bake'?'shop':r.kind)&&!o.packed);
  data.players=data.players.map((a,i)=>{
    const side=i?1:-1;
    const pose=r.kind==='wire'?{x:side*2.33,z:10.45,place:17,face:-side*.26}:
      r.kind==='sled'?{x:-46+side*1.21,z:-48.1,place:5,face:Math.PI}:
      tour(items,shop.id,i)||a.pose;
    return {...a,pose};
  });
}
// The two nozzles travel together. Each baker squeezes their own side.
// On a miss the pair keeps the same biscuit and the window widens slightly.
export function glazeAt(r,ms){
  const index=Math.min(...r.dots,2);
  const swing=Math.sin((ms-1220)/(450-index*43));
  const radius=Math.min(.76,.55-.065*index+.045*(r.spills||0));
  return {index,swing,radius,hit:ms>=720&&Math.abs(swing)<=radius};
}

