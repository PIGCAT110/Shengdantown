import {turn} from '../visit/camera.js';
import {collision,nearPlatform} from '../corner/score.js';
import {surface} from '../corner/locomotion.js';
import {move} from '../world.js';
import {spawn,listening} from './positions.js';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function walking(game,seat,link){
  const {p,other,view,song}=game,tag=document.getElementById('partner');
  let target=null,lastMotion=0,previous='',arm=null,back=0,entering=false,stampCount=0,partnerSteps=0;
  let aim=null;
  Object.assign(other,{...spawn(1-seat),epoch:1});
  const trail={};
  let watch=0;
  function partner(msg){
    const {pose:q}=msg;
    if(!q){target=null;arm=null;tag.hidden=true;return;}
    if(!target||msg.jump||dist(q,other)>2.5){
      Object.assign(other,q,{epoch:other.epoch+1,watch:0,playAt:-100});arm=null;
      watch=0;Object.assign(trail,q);
    }
    target=q;
    if(msg.type==='motion'){
      watch=msg.watch||0;
      arm=msg.bell!=null?{bell:msg.bell,t:msg.t}:null;
    }
    other.ski=!!q.ski;
    other.cat=target.place===19;
  }
  function send(now,force=false,jump=false){
    if(p.lift)return;
    if(now-lastMotion<55&&!force)return;
    lastMotion=now;
    const msg={type:jump?'place':'motion',place:game.placeId(),x:p.x,z:p.z,face:wrap(p.face),ski:p.ski};
    if(jump)msg.narrow=innerWidth<innerHeight*.9;
    if(p.cat)msg.watch=p.watch;
    if(song.active&&!song.path.length){msg.t=song.elapsed;msg.bell=song.i;}
    const sig=JSON.stringify(msg);
    if((force||sig!==previous)&&link.send(msg))previous=sig;
  }
  // After playing, clear the rope so both mittens never share the same grip.
  // Manual movement, changing location, or a lost connection cancels the retreat.
  function stepBack(dt){
    if(p.moving){back=0;entering=false;return;}
    if(entering){
      if(song.active||view.high||document.getElementById('panel').open||Math.abs(view.look.yaw+.696)>.05){entering=false;return;}
      const goal=spawn(1),d=dist(p,goal),t=Math.min(1,dt*1.18/Math.max(.001,d));
      if(move(p,(goal.x-p.x)*t,(goal.z-p.z)*t,false,collision)||t===1)entering=false;
      return;
    }
    if(!back||song.active)return;
    const east=nearPlatform(p),goal=listening(seat,east),ratio=Math.min(1,dt/back);
    // Ease out of the close grip. A manual orbit takes precedence.
    if(aim===null)aim=view.look.yaw;
    if(!view.high&&!view.reduce&&Math.abs(aim-view.look.yaw)<.0001){
      const yaw=east?Math.atan2(23.99-p.x,p.z-123.65):Math.atan2(6.85-p.x,p.z-108.16);
      aim=view.look.yaw=turn(aim,yaw,1-Math.exp(-dt*3));
    }
    if(move(p,(goal.x-p.x)*ratio,(goal.z-p.z)*ratio,false,collision))back=0;
    else back=Math.max(0,back-dt);
  }
  function tick(now,dt){
    stepBack(dt);send(now);
    if(!target)return;
    // Two successive filters smooth the velocity spikes between motion
    // packets. A bell strike, teleport or scripted handoff owns its pose.
    const k=view.reduce||arm?1:1-Math.exp(-dt*21);
    if(trail.lastX!==other.x||trail.lastZ!==other.z){
      trail.x=other.x;trail.z=other.z;trail.face=other.face;
    }
    trail.x+=(target.x-trail.x)*k;trail.z+=(target.z-trail.z)*k;
    trail.face=turn(trail.face,target.face,k);
    other.x+=(trail.x-other.x)*k;other.z+=(trail.z-other.z)*k;
    other.face=turn(other.face,trail.face,k);
    other.watch+=(watch-other.watch)*k;
    trail.lastX=other.x;trail.lastZ=other.z;
    if(arm&&(arm.t+=dt)>1)arm=null;
    const q=view.project(other.x,surface(other.x,other.z)+(other.lift||0)+1.666,other.z);
    const onscreen=q.inFront&&q.x>62&&q.x<innerWidth-62&&q.y>60&&q.y<innerHeight-90;
    const anchorX=onscreen?q.x:innerWidth-89;
    const anchorY=onscreen?q.y:(innerWidth<700?233:145);
    if(!onscreen){
      const theta=wrap(Math.atan2(other.x-p.x,p.z-other.z)-view.yaw);
      const mark=Math.round(dist(p,other))+' m '+(theta<-.23?'↶':theta>.23?'↷':'↑');
      if(tag.textContent!==mark)tag.textContent=mark;
    }else if(tag.textContent!==tag.dataset.name)tag.textContent=tag.dataset.name;
    tag.hidden=(onscreen&&(q.y<(innerWidth<700?182:133)||q.y>innerHeight-116))||dist(p,other)<.44;
    tag.style.left=anchorX+'px';tag.style.top=anchorY+'px';
  }
  return {
    partner,tick,send,
    label(player){
      if(!player?.live)return;
      tag.dataset.name=player.name;tag.dataset.look=player.look;
      tag.setAttribute('aria-label','看向 '+player.name);
    },
    focus(){
      if(!target)return;
      if(view.high){view.aim(other.x,other.z);return;}
      view.look.yaw=Math.atan2(other.x-p.x,p.z-other.z);view.look.first=.03;
      p.composition=0;
    },
    restore(pose,first=false){
      back=0;entering=false;previous='';game.place(pose.place,pose);
      if(first&&seat&&!view.reduce&&pose.x>23)entering=true;
    },
    jump(){back=0;entering=false;send(performance.now(),true,true);},
    retreat(){back=1.9;aim=null;},
    hold(){back=0;entering=false;},
    print(stamp){
      stampCount++;
      link.send({type:'print',x:stamp.x,z:stamp.z,yaw:stamp.yaw});
    },
    receive(m){partnerSteps++;game.print(m.mark,m.age||0);},
    get footprints(){return [stampCount,partnerSteps];},
    get hand(){return arm;},
    get visible(){
      const cam=view.camera.position;
      return !!target&&dist(cam,other)>.37&&dist(p,other)>.4;
    }
  };
}
