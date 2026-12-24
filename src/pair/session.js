import {Vector3} from 'three';
import {randomKey} from '../duet/channel.js';
import {surface} from '../corner/locomotion.js';
import {pairMenu} from './menu.js';
import {pairPose} from './pose.js';
import {pairEffects} from './spark.js';
import {posesAt,gap,angle,center} from './path.js';

const {abs,atan2,sin,cos,min,max,PI}=Math;
const positive=q=>q?.start!=null;
const walking=k=>k==='hold'||k==='carry';

// Room time drives both rigs, but orbiting the camera is a local choice.
export function partnership(game,seat,link,walk,town,online){
  const {p,other,view,gameBoard:board,signal,actors}=game;
  const players=seat?[other,p]:[p,other];
  const preview=!!document.querySelector('meta[name=t18-preview]');
  let posed=preview&&game.placeId()===5&&Math.abs(p.z-26)<.01;
  let started=null,state=null,records=null,t=0,waiting=null,lastMove=0,sent=false,free=false;
  let intent=null,original=null;
  const menu=pairMenu(game,seat,town,send),effects=pairEffects(game);
  if(posed){
    view.mode='follow';view.look.yaw=0;view.look.arm=3.02;view.look.follow=.103;
    view.jump=true;game.refresh();
  }
  const seatLive=()=>town.synced&&online();
  function send(op,kind){
    if(!town.synced||waiting)return;
    if(op==='decline'&&state?.lead===seat)op='stop';
    if(!positive(state)||op==='throw')walk.send(performance.now(),true);
    const id=randomKey();
    if(link.send({type:'pair',op,kind,id,ticket:state?.ticket}))waiting={id,at:performance.now()};
    else game.toast('等重新连上再试');
  }
  function reply(m){
    if(!m.id||m.id!==waiting?.id)return false;
    waiting=null;
    if(!m.ok&&m.text)game.toast(m.text);
    return true;
  }
  function begin(s){
    started=s.ticket;free=false;posed=false;
    game.cancel();walk.hold();board.clear();
    p.composition=0;p.puppy=null;p.watch=p.counter=p.holding=other.holding=p.vx=p.vz=0;
    original={look:{...view.look},mode:view.mode};
    if(view.mode==='first')game.change('follow');
    if(!view.high)view.ease(490);
    const [a,b]=s.meet;
    let yaw=atan2(b.z-a.z,b.x-a.x);
    if(s.kind==='carry')yaw=a.face+PI+.94;
    if(s.kind==='hold')yaw=a.face+PI-.21;
    if(s.kind==='hug')yaw-=.15;
    if(s.kind==='snow'&&gap(a,b)>5)yaw+=.65;
    if(s.kind==='five')yaw+=PI;
    if(s.kind!=='hug'&&s.kind!=='five'&&s.kind!=='carry'&&abs(angle(view.look.yaw,yaw))>PI*.62)yaw+=PI;
    view.look.yaw+=angle(view.look.yaw,yaw);
    view.look.follow=s.kind==='snow'?.16:.105;
    view.look.arm=s.kind==='carry'?3.53:s.kind==='hold'?3.13:2.94;
  }
  function stop(reset=true){
    if(started){
      if(reset&&preview&&original?.mode==='follow'&&game.placeId()===5&&gap(p,other)<2.5)posed=true;
      if(reset&&original&&!view.high){
        view.ease(460);
        if(original.mode==='first'){
          if(view.mode!=='first')game.change('first');
          Object.assign(view.look,original.look,{yaw:p.face});
        }else if(original.mode==='follow'&&view.mode==='follow'){
          view.look.arm=original.look.arm;view.look.follow=original.look.follow;
        }
      }
      board.clear();effects.clear();
    }
    view.pairShot=null;started=null;free=false;records=null;original=null;
    state=null;sent=false;intent=null;waiting=null;
    document.body.classList.remove('togetherNow');
  }
  function finish(m){
    if(started&&started!==m.ticket)return;
    const skip=m.jumpSeat===seat||game.placeId()!==m.poses[seat].place;
    if(!skip)Object.assign(p,m.poses[seat],{vx:0,vz:0});
    walk.partner({pose:m.poses[1-seat]});
    stop(!skip);
  }
  function drive(input,f,r){
    if(!started)return false;
    if(free)return !!state.shots?.some(q=>q.seat===seat&&t>=q.start&&t<q.release);
    const yaw=input.yaw;
    if(walking(state.kind)&&seat===state.lead&&state.release==null)
      intent={vx:sin(yaw)*f+cos(yaw)*r,vz:-cos(yaw)*f+sin(yaw)*r};
    return true;
  }
  function move(now,s){
    const walkingNow=intent&&Math.hypot(intent.vx,intent.vz)>.065;
    if(seat===s.lead&&walking(s.kind)&&((!!walkingNow!==sent)||walkingNow&&now-lastMove>60)){
      const v=walkingNow?intent:{vx:0,vz:0};
      link.send({type:'pair',op:'move',ticket:s.ticket,...v});
      sent=!!walkingNow;lastMove=now;
    }
    intent=null;
  }
  function camera(s,live){
    view.pairShot=null;
    if((!s&&!posed)||view.high||view.cinema||board.open||p.lift||view.mode==='first')return;
    const mate=live&&(s||gap(p,other)<=2.65);
    const q=mate?center(players):p;
    const a=view.camera.aspect,d=mate?gap(...players):0;
    const y=surface(q.x,q.z)+(s?.kind==='carry'?1.04:.817);
    const zoom=s?.kind==='carry'?1.3:1;
    const fov=a<.85?55:44;
    const need=(d+1.22)/(2*Math.tan(fov*PI/360)*a);
    const arm=max(view.look.arm,min(16,need),a<.83?2.24*zoom:2.49*zoom);
    view.pairShot={x:q.x,y,z:q.z,yaw:view.look.yaw,tilt:view.look.follow,arm,fov,high:0};
  }
  function update(now,dt,seconds){
    const live=seatLive(),s=live?town.events.pair:null;
    t=seconds;
    if(waiting&&now-waiting.at>2800)waiting=null;
    if(posed&&(Math.hypot(p.vx,p.vz)>.1||game.placeId()!==5||view.mode!=='follow'||game.song.active)){
      posed=false;view.ease(370);
    }
    if(started&&started!==s?.ticket)stop();
    state=s;
    menu.update(s,t,live,!!waiting);
    if(!positive(s)){camera(null,live);return false;}
    if(!started)begin(s);
    move(now,s);
    const independent=s.kind==='snow'&&t>=s.start&&s.release==null;
    if(!free&&independent){
      Object.assign(p,s.meet[seat]);walk.partner({pose:s.meet[1-seat],jump:true});
      p.vx=p.vz=0;
    }
    free=independent;
    if(free){
      walk.tick(now,dt);
      for(const shot of s.shots){
        if(t>=shot.start&&t<shot.release){
          const actor=players[shot.seat];actor.face=shot.actor.face;
          actor.x=shot.actor.x;actor.z=shot.actor.z;
        }
      }
    }else{
      // Ease into the interpolation delay without rewinding a step when
      // the first movement packets arrive after taking a partner's hand.
      const u=Math.max(0,Math.min(1,(t-s.start-.94)/.52));
      const sync=walking(s.kind)&&s.release==null?t-.102*u*u*(3-2*u):t;
      const next=posesAt(s,sync);
      p.moving=gap(p,next[seat])>.00005;
      for(let i=0;i<2;i++)Object.assign(players[i],next[i],{vx:0,vz:0});
    }
    records=pairPose(s,t,players);
    for(const entry of records){
      const a=entry.pose;
      a.lift=0;a.watch=a.holding=a.counter=a.pat=a.crouch=0;
      a.workshop=a.square=a.cat=a.ski=false;
    }
    camera(s,true);
    return true;
  }
  const v=new Vector3(),sample=i=>{
    const grip=records[i].hand;
    if(!grip)return null;
    return actors[i^seat].palms[grip.arm].getWorldPosition(v).toArray();
  };
  function after(){if(records)effects.update(state,t,records);}
  function choose(ray){
    if(!seatLive()||!walk.visible||started||board.open)return false;
    v.set(other.x,surface(other.x,other.z)+.94,other.z);
    if(ray.distanceToPoint(v)>.53)return false;
    menu.choose();return true;
  }
  document.addEventListener('keydown',e=>{
    if(e.repeat||!state||document.querySelector('dialog[open]')||e.target.closest('input,textarea'))return;
    if(e.code==='Space'&&state.kind==='snow'){
      e.preventDefault();menu.shortcut(t);
    }
  },{signal});
  function act(name){
    if(name==='escape'&&menu.expanded){menu.close();return true;}
    if(!started)return false;
    if(name==='view'&&view.mode==='follow'&&['hug','five','carry'].includes(state.kind)){
      game.toast('拖动画面就能换个角度看');return true;
    }
    return !['photo','map','view','gear','sound','plus','minus','turnRight','turnLeft','close'].includes(name);
  }
  function stats(){
    return {t,posed,active:!!started,state,free,
      points:players.map(q=>({x:q.x,z:q.z,face:q.face})),
      palms:records?[sample(0),sample(1)]:null,
      lift:records?.map(r=>r.pose.pair?.lift||0),arm:records?.map(r=>r.hand?.weight)};
  }
  return {update,drive,after,act,reply,finish,choose,stats,
    get active(){return !!started;},
    get expanded(){return menu.expanded;},get portrait(){return posed;},
    pose:i=>records?.[seat^i]?.pose,hand:i=>records?.[seat^i]?.hand,
    reset(){stop(false);posed=false;menu.hide();}
  };
}
