import {tickets} from '../duet/channel.js';
import {protocol} from '../duet/rules.js';
import {controller} from '../ridge/controls.js';
import {drive} from '../corner/locomotion.js';
import {flight,spinTime,trickPose} from './course.js';

// Only the disposable preview provides both seats. Reserve the vacant one
// without replacing a real window and drive it through normal room messages.
export function localPartner(game,seat,town,ask){
  const handle=document.querySelector('meta[name=t23-preview],meta[name=t24-preview],meta[name=t25-preview],meta[name=t26-preview]')?.dataset['seat'+(1-seat)];
  if(!handle)return null;
  const {signal,sound}=game;
  let ws,want='',ready=false,run,actor,action,boost=0,last=0,timeout;
  const held=new Set(),cam={mode:'follow',look:{},yaw:0};
  const racer=controller(m=>send({type:'sport',...m}));
  function close(reason){
    held.clear();racer.clear();clearTimeout(timeout);
    const old=ws;ws=null;ready=false;want='';run=actor=action=null;
    old?.close();
    if(typeof reason==='string')game.toast(reason);
  }
  function send(m){if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify(m));}
  function motion(){
    const {place,x,z,face,ski}=actor;
    send({type:'motion',place,x,z,face,ski});
  }
  function open(kind,route){
    if(ws)return;
    const ticket=tickets().find(t=>t.handle===handle&&t.seat===1-seat);
    if(!ticket)return game.toast('请重新打开临时车票');
    want=kind;const socket=ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/station');
    timeout=setTimeout(()=>close('没能开好同屏，稍后再试'),6000);
    socket.onopen=()=>{
      if(ws!==socket)return;
      const {room,seat,secret}=ticket;
      send({type:'board',protocol,room,seat,secret,vacantOnly:true});
    };
    socket.onmessage=e=>{
      if(socket!==ws)return;
      const m=JSON.parse(e.data);
      if(m.type==='error'||m.type==='replaced')return close('另一座已经有人，改用双人邀请吧');
      if(m.type==='boarded')send({type:'ready'});
      if(!ready&&m.type==='state'&&m.state.pair){
        ready=true;ask(want,route);
      }
      if(m.type==='correct'&&actor)Object.assign(actor,m.pose,{vx:0,vz:0});
      if(m.type!=='sport')return;
      if(m.op==='invite'&&m.offer.lead===seat&&m.offer.kind===want){
        send({type:'sport',op:'accept',ticket:m.offer.ticket});
      }
      if(m.op==='start'){
        clearTimeout(timeout);
        run=m.run;action=null;boost=last=0;held.clear();
        actor={...m.pose,race:run.kind,vx:0,vz:0,skates:true};
        cam.look.yaw=cam.yaw=actor.face;
      }
      if(m.op==='progress'&&run?.id===m.run.id)run=m.run;
      if(m.op==='update'){
        run=m.run;
        if(m.event.sync)boost=town.time()+.94;
      }
      if(m.op==='finish'){held.clear();run=actor=null;}
      if(m.op==='withdraw'||m.op==='stop')close();
    };
    socket.onclose=()=>{if(socket===ws)close('同屏已结束');};
  }
  const key=k=>Number(held.has(k));
  const edge=()=>key('ArrowRight')-key('ArrowLeft');
  function skill(t){
    if(t<run.start||run.people[1-seat].done)return;
    if(run.route)return gesture('tap');
    const ski=run.kind==='ski',turn=edge()||(ski?0:seat?-1:1);
    const age=action?t-action.at:Infinity;
    if(ski&&age<flight&&!action.used){
      action.used=true;send({type:'sport',op:'land',round:run.id,turn});
      if(age>=.48)boost=t+.86;
    }else if(age>=(ski?flight+.12:spinTime+.11)){
      motion();action={kind:run.kind,at:t,turn};sound.sport(ski?'jump':'turn');
      send({type:'sport',op:'trick',round:run.id,turn});
      if(!ski)boost=t+1.42;
    }
  }
  function gesture(action){
    racer.tap(action);
    if(run.route==='recital')racer.drive(run,town.time(),0,0);
  }
  function input(e){
    if(!run||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','NumpadEnter','ShiftRight',...(run.kind==='ice'&&run.route?run.route==='recital'?['KeyL']:['Slash']:[])].includes(e.code))return;
    if(e.type==='keyup')held.delete(e.code);
    if(document.querySelector('dialog[open]')||game.view.high||e.altKey||e.metaKey||e.ctrlKey)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.type==='keydown'&&!e.repeat){
      held.add(e.code);
      if(e.code.endsWith('Enter'))skill(town.time());
      if(run.kind==='ice'&&run.route){
        if(e.code==='ShiftRight')gesture('alt');
        if(e.code==='KeyL')gesture('turn');
        if(e.code==='Slash')racer.tap('release');
      }
    }
  }
  for(const name of ['keydown','keyup'])window.addEventListener(name,input,{signal,capture:true});
  window.addEventListener('blur',()=>held.clear(),{signal});
  signal.addEventListener('abort',close,{once:true});
  function step(t,dt){
    if(!run||t<run.start||run.people[1-seat].done)return;
    if(run.route==='recital')return;
    if(run.route)return racer.drive(run,t,key('ArrowUp')-key('ArrowDown'),edge());
    actor.trick=trickPose(action,t,false);actor.boost=t<boost;
    const k=actor.trick&&!actor.trick.ski?1-.94*actor.trick.weight:1;
    drive(actor,cam,(key('ArrowUp')-key('ArrowDown'))*k,edge()*k,key('ShiftRight'),dt,game.walls);
    if(t-last>.055){motion();last=t;}
  }
  return {open,close,step,get active(){return !!ws;},get pose(){return actor;}};
}
