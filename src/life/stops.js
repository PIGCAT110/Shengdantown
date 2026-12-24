import {kidsView} from './kids.js';
import {puppyView} from './pups.js';
import {chatView,bakeryView} from './street.js';

export const stops=[
  {...kidsView,name:'孩子们的雪人'},
  {...puppyView,name:'雪地追逐'},
  {...chatView,name:'街角相遇'},
  {...bakeryView,name:'面包房闲谈'}
];
export function spectator(seat,place,narrow){
  // Separate sightlines around the lamp, even for a desktop visitor
  // standing beside someone using the tall, narrower camera.
  if(narrow&&place===21)return seat?{place,x:.29,z:20.64,face:-.88}:{place,x:-11.8,z:19.41,face:1.02};
  if(narrow&&place===22)return seat?{place,x:3.51,z:24.81,face:-.33}:{place,x:-2.37,z:25.09,face:.30};
  const a=stops[place-21];
  let [x,z]=seat?a.friend:[a.x,a.z];
  const depth=place===21?4.52:place===22?4.65:4;
  const dx=a.x+Math.sin(a.yaw)*depth-x,dz=z-a.z+Math.cos(a.yaw)*depth;
  const face=Math.atan2(dx,dz);
  if(narrow){
    const extra=1.6;
    x-=Math.sin(face)*extra;z+=Math.cos(face)*extra;
  }
  return {place,x,z,face};
}
