import {move,clamp,scale} from '../world.js';
import {solids} from './layout.js';
import {turn} from './camera.js';

export function controls({canvas,stick,view,player,dialog,action,place,preview,photo,refresh,signal,collision=solids,drive}){
  const keys=new Set(),touches=new Map();
  let sx=0,sz=0,thumb=null,drag=null,pinch=0,pinchSteps=0,pinchArm=0;
  const on=(el,name,fn)=>el.addEventListener(name,fn,{signal});
  function release(){
    thumb=null;sx=sz=0;
    stick.firstElementChild.style.transform='';
  }
  function clear(){
    keys.clear();release();drag=null;touches.clear();pinch=0;
  }
  on(window,'blur',clear);
  on(window,'resize',clear);
  on(document,'visibilitychange',clear);
  on(window,'keyup',e=>keys.delete(e.code));
  const hotkeys={KeyV:'view',KeyB:'build',KeyM:'location',KeyE:'friend',KeyR:'reset',
    Escape:'escape',Equal:'plus',Minus:'minus',NumpadAdd:'plus',NumpadSubtract:'minus',
    KeyQ:'turnLeft',KeyF:'turnRight',Enter:'confirm'};
  on(window,'keydown',e=>{
    if(dialog.open||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable]'))return;
    if(e.code==='Enter'&&e.target.closest('button'))return;
    if(hotkeys[e.code]){
      if(!e.repeat)action(hotkeys[e.code]);
      e.preventDefault();return;
    }
    if(e.code.startsWith('Arrow'))e.preventDefault();
    keys.add(e.code);
  });
  on(canvas,'contextmenu',e=>e.preventDefault());
  on(canvas,'wheel',e=>{
    if(dialog.open||photo())return;
    e.preventDefault();
    if(e.deltaY){view.zoom(Math.sign(e.deltaY));refresh();}
  });
  on(canvas,'pointerdown',e=>{
    if(dialog.open||touches.size>=2)return;
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size===2){
      const [a,b]=[...touches.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);
      pinchSteps=0;pinchArm=view.look.arm;drag=null;return;
    }
    if(touches.size>1)return;
    const x=e.clientX,y=e.clientY,mark=preview(x,y);
    drag={id:e.pointerId,x,y,startX:x,startY:y,moved:false,spin:e.button===2||e.shiftKey,
      ox:mark?.hit?mark.x-x:0,oy:mark?.hit?mark.y-y:0,
      mark:mark&&!view.whole&&(mark.hit||Math.hypot(mark.x-x,mark.y-y)<46)};
  });
  on(canvas,'pointermove',e=>{
    if(!touches.has(e.pointerId)||dialog.open)return;
    const x=e.clientX,y=e.clientY;
    touches.set(e.pointerId,{x,y});
    if(touches.size>1){
      const [a,b]=[...touches.values()],gap=Math.hypot(a.x-b.x,a.y-b.y);
      // The two fingers can arrive as separate moves in the same frame.
      // Quantize their net ratio, never the number of pointer events.
      const steps=Math.round(Math.log(Math.max(pinch,12)/Math.max(gap,12))/Math.log(1.55));
      if(steps!==pinchSteps){
        // Anchor to the starting distance, including when either end clamps.
        if(view.high){
          const before=view.map.level;
          view.zoom(steps-pinchSteps);
          pinchSteps+=view.map.level-before;
        }else{
          if(view.mode==='follow')view.look.arm=pinchArm;
          view.zoom(steps);pinchSteps=steps;
        }
        refresh();
      }
      return;
    }
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.moved&&Math.hypot(drag.startX-x,drag.startY-y)<4)return;
    drag.moved=true;
    const dx=x-drag.x,dy=y-drag.y;
    if(!view.high||drag.spin){
      const gain=e.pointerType==='touch'?.008:.005;
      view.rotate(dx*gain,dy*gain*.83);
    }else if(!view.whole&&!view.changing){
      if(drag.mark)place(x+drag.ox,y+drag.oy-(e.pointerType==='touch'?52:0));
      else {
        const a=view.groundPoint(drag.x,drag.y),b=view.groundPoint(x,y);
        if(a&&b)view.aim(view.map.x+a.x-b.x,view.map.z+a.z-b.z);
      }
    }
    drag.x=x;drag.y=y;
  });
  function lift(e){
    if(!touches.has(e.pointerId))return;
    if(e.type==='pointerup'&&drag?.id===e.pointerId&&!drag.moved&&!drag.spin&&view.high&&!view.changing)
      place(e.clientX,e.clientY);
    touches.delete(e.pointerId);drag=null;
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(canvas,type,lift);
  function steer(e){
    if(thumb!==e.pointerId)return;
    const rect=stick.getBoundingClientRect();
    const dx=e.clientX-rect.left-rect.width/2,dz=e.clientY-rect.top-rect.height/2;
    const r=Math.max(rect.width*.28,Math.hypot(dx,dz));
    sx=dx/r;sz=dz/r;
    stick.firstElementChild.style.transform='translate('+sx*24+'px,'+sz*24+'px)';
  }
  on(stick,'pointerdown',e=>{
    if(thumb!==null)return;
    thumb=e.pointerId;stick.setPointerCapture(thumb);steer(e);
  });
  on(stick,'pointermove',steer);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(stick,type,e=>{
    if(e.pointerId===thumb)release();
  });
  const down=(a,b)=>+(keys.has(a)||keys.has(b));
  function walk(dt){
    player.moving=false;
    if(dialog.open||photo())return;
    const f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')-sz;
    const r=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+sx;
    if(drive&&!view.high)return drive(player,view,f,r,down('ShiftLeft','ShiftRight'),dt,collision);
    if(Math.hypot(f,r)<.07)return;
    const v=dt/Math.max(1,Math.hypot(f,r));
    const dx=(Math.sin(view.yaw)*f+Math.cos(view.yaw)*r)*v;
    const dz=(-Math.cos(view.yaw)*f+Math.sin(view.yaw)*r)*v;
    if(view.high){
      if(!view.whole)view.aim(view.map.x+dx*view.width*.47,view.map.z+dz*view.width*.47);
      return;
    }
    const {x,z}=player,speed=down('ShiftLeft','ShiftRight')?4.5:scale.speed;
    move(player,dx*speed,dz*speed,true,collision);
    const moved=Math.hypot(player.x-x,player.z-z);
    player.moving=moved>.0001;
    player.step+=moved*6.1;
    if(player.moving)player.face=turn(player.face,Math.atan2(dx,-dz),clamp(1-Math.exp(-16*dt),0,1));
  }
  return {walk,clear};
}
