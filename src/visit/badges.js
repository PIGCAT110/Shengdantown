import {Vector3} from 'three';
import {clamp} from '../world.js';
import {floorAt} from './camera.js';
import {icon} from './icons.js';

export function badges(view,p,friend,peerName){
  const label=document.getElementById('friend'),span=label.firstElementChild;
  const pin=document.getElementById('self'),head=new Vector3();
  const at=(el,x,y)=>{
    el.style.left=Math.round(x)+'px';el.style.top=Math.round(y)+'px';
  };
  let last='';
  return (pending,mark)=>{
    const {x,z}=friend;
    const wide=innerWidth>700;
    const y=floorAt(x,z)+1.55;
    const point=view.project(x,y,z);
    const distance=Math.hypot(p.x-x,p.z-z);
    const from=view.camera.position;
    head.set(x,y-.21,z);
    const pad=wide?120:66,edge=wide?95:80;
    const here=view.project(p.x,floorAt(p.x,p.z)+1.55,p.z);
    let u=point.x,v=point.y-9;
    const near=point.inFront&&u>pad&&u<innerWidth-pad&&v>edge&&v<innerHeight-84;
    const visible=near&&(view.high||view.barriers.visible(from,head));
    if(!visible){
      const aim=view.high&&!view.whole?view.map:p;
      const bearing=Math.atan2(x-aim.x,aim.z-z)-view.frame.yaw;
      u=innerWidth/2+Math.sin(bearing)*Math.max(0,innerWidth/2-106);
      v=innerHeight/2-Math.cos(bearing)*Math.max(0,innerHeight/2-155);
      if(u<280&&v<180)v=184;
      if(!wide||innerHeight<500){
        u=innerWidth/2;v=innerHeight<500?64:134;
        if(!wide&&innerHeight>500)u=innerWidth-85;
      }
    }
    const metres=Math.round(distance)+' m';
    const text=(pending?'有邀约':peerName)+(visible?'':' · '+metres);
    if(last!==text){
      last=text;
      span.innerHTML=(visible?'':icon('arrow'))+text;
      label.classList.toggle('away',!visible);
      label.classList.toggle('wait',!!pending);
    }
    if(!visible){
      const aim=view.high&&!view.whole?view.map:p;
      span.firstElementChild.style.transform='rotate('+(Math.atan2(x-aim.x,aim.z-z)-view.frame.yaw)+'rad)';
    }
    pin.hidden=!view.high||!here.inFront||here.x<22||here.x>innerWidth-22||here.y<52||here.y>innerHeight-70;
    if(!pin.hidden){
      const together=visible&&Math.abs(here.x-u)<62&&Math.abs(here.y-v)<62;
      at(pin,here.x,together?here.y+56:here.y-7);
      pin.classList.toggle('below',together);
      if(together&&here.y+56>innerHeight-82)pin.hidden=true;
    }
    if(visible&&mark&&Math.abs(mark.x-u)<54&&Math.abs(mark.y-v+21)<55){
      u+=mark.x>u?-62:62;
    }
    at(label,u,v);
  };
}
