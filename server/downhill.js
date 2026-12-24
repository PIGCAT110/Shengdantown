import {length,limit,half,ramps,obstacles,pads,padX,padWidth,airAt,curvature,grade,clamp,rider} from '../src/ridge/track.js';

const step=1/60;
function cue(a,t,note,cue){
  a.note=note;a.at=t;a.cue=cue;a.serial++;
}
function steer(){
  return {gas:0,edge:0,last:-1,pressed:false,seq:-1,cool:-1,pad:0,obstacle:0,marks:[],primed:false};
}
function crash(a,t,label){
  a.slow=t+1.02;a.boost=0;a.v=Math.max(1.8,a.v*.32);
  a.hits++;cue(a,t,label,'miss');
}
function launch(a,t,c,h,power,fromRamp){
  const duration=(power+Math.sqrt(power*power+19.62*h))/9.81;
  a.flight={at:t,duration,h,turn:Math.abs(c.edge)>.15?Math.sign(c.edge):0,used:false,perfect:false};
  c.cool=t+duration+.33;
  if(fromRamp)a.jumps++;
  cue(a,t,fromRamp?(c.primed?'完美起跳':'飞跃跳台'):a.flight.turn?'转体 360°':'跃起','jump');
}
function boost(a,t,span){a.boost=Math.max(a.boost,t+span);}
function passPad(r,i,c,t,controls){
  const a=r.people[i],lane=Math.abs(Math.abs(a.x)-padX)<=padWidth?Math.sign(a.x):0;
  c.marks[c.pad]={lane,t};
  if(!lane)return;
  a.pads++;
  boost(a,t,1.65);
  cue(a,t,'加速带','pass');
  if(r.route!=='pair')return;
  const other=controls[1-i].marks[c.pad];
  if(other&&other.lane===-lane&&Math.abs(other.t-t)<=1.6){
    r.sync++;
    for(const k of r.ids){
      const q=r.people[k];boost(q,t,2.32);cue(q,t,'分道合拍 × '+r.sync,'sync');
    }
  }
}
function move(r,i,t,controls){
  const a=r.people[i],c=controls[i];
  if(a.done)return;
  if(t-c.last>.55)c.gas=c.edge=0;
  const f=a.flight;
  if(f&&t-f.at>=f.duration){
    if(f.perfect){a.clean++;boost(a,t,1.95);cue(a,t,'稳落加速','land');}
    a.flight=null;
  }
  const before=a.d;
  if(!a.flight&&a.ramp<0){
    a.ramp=ramps.findIndex(q=>a.d>=q.d-6&&a.d<q.d-.1&&Math.abs(q.x-a.x)<=q.w);
  }
  if(c.pressed){
    c.pressed=false;
    if(a.flight&&!a.flight.used){
      const u=(t-a.flight.at)/a.flight.duration;
      a.flight.used=true;a.flight.perfect=u>=.54;
      cue(a,t,u>=.54?'压板成功':'压板太早',u>=.54?'turn':'miss');
    }else if(!a.flight&&a.ramp>=0){
      c.primed=true;cue(a,t,'蓄力起跳','jump');
    }else if(!a.flight&&t>=c.cool)launch(a,t,c,0,4.65,false);
  }
  const bend=curvature(a.d),steer=c.edge;
  const fast=a.boost>t,slow=a.slow>t;
  const target=(8.35+12*(grade(a.d)-.149)+Math.max(c.gas,0)*3.7+(fast?3.25:0))*(slow?.42:1);
  const brake=Math.max(0,-c.gas);
  a.brake=brake;
  const turn=Math.abs(steer)*.57;
  const push=(target*(1-brake*.79)-a.v)*1.31-turn;
  a.v=clamp(a.v+clamp(push,-10,6.6)*step,0,16.5);
  // Camber and momentum carry a skier to the outside of each bend.
  const drift=-bend*a.v*a.v*.51;
  const side=steer*(5.65+Math.min(1,a.v/9)*1.05)+drift;
  a.side+=(side-a.side)*(1-Math.exp(-step*(a.flight?2.05:6.5)));
  a.edging+=(steer-a.edging)*.155;
  a.x+=a.side*step;
  if(a.ramp>=0){
    const q=ramps[a.ramp];
    a.x=clamp(a.x,q.x-q.w+.03,q.x+q.w-.03);
  }
  if(Math.abs(a.x)>half){
    const sign=Math.sign(a.x);
    a.x=sign*(half-.2);a.side=-sign*2.4;
    if(!slow)crash(a,t,'擦到雪堤');
  }
  const forward=Math.max(.1,a.v-Math.abs(a.side)*.127);
  a.d+=step*forward/clamp(1-bend*a.x,.77,1.23);
  if(a.ramp>=0&&a.d>=ramps[a.ramp].d){
    const q=ramps[a.ramp];a.ramp=-1;
    launch(a,t,c,q.h,4.52+q.h*.58+(c.primed?1.65:0),true);
    if(c.primed)boost(a,t,1.78);
    c.primed=false;
  }
  while(c.obstacle<obstacles.length&&a.d>=obstacles[c.obstacle].d){
    const q=obstacles[c.obstacle++];
    if(q.d<=before)continue;
    if(Math.abs(q.x-a.x)>q.w+.16)continue;
    if(q.type==='log'&&airAt(a,t)>.69){a.cleared++;cue(a,t,'越过横木','pass');continue;}
    crash(a,t,q.type==='log'?'碰到横木':'撞到雪岩');
    a.side=Math.sign(a.x-q.x||1)*3;
  }
  while(c.pad<pads.length&&a.d>=pads[c.pad]){
    if(pads[c.pad]>before)passPad(r,i,c,t,controls);
    c.pad++;
  }
  if(a.d>=length){
    a.time=Math.round(100*(t-step+step*(length-before)/(a.d-before)))/100;
    a.d=length;a.done=true;a.flight=null;a.side=a.v=a.edging=a.brake=0;
    cue(a,t,'冲线！','finish');
  }
}
// Room takes only steering and button edges. Integrate both seats on one clock,
// interpolating the finish within each fixed step rather than ranking packets.
export function downhill(r,route,records){
  r.route=route;r.people=[rider(0),rider(1)];r.limit=limit;r.total=length;r.sync=0;r.elapsed=0;
  const controls=[steer(),steer()];
  const key=route==='solo'?'solo'+r.ids[0]:route;
  r.best=records.get(key)??null;
  let frame=0,last=-1;
  function input(i,m,t){
    if(t<0||m.round!==r.id||!r.ids.includes(i)||!Number.isSafeInteger(m.seq))return;
    const c=controls[i];
    if(c.seq>=m.seq||![m.gas,m.edge].every(x=>Number.isFinite(x)&&Math.abs(x)<=1))return;
    c.gas=m.gas;c.edge=m.edge;c.seq=m.seq;c.last=t;c.pressed||=m.tap===true;
  }
  function update(t){
    if(t<0)return;
    const end=Math.floor(60*Math.min(t,limit));
    while(frame<end){
      r.elapsed=++frame/60;
      for(const i of r.ids)move(r,i,r.elapsed,controls);
      if(r.ids.every(i=>r.people[i].done))break;
    }
    const done=r.ids.every(i=>r.people[i].done);
    if(done||frame>=limit*60){
      const a=r.people[0].time,b=r.people[1].time;
      r.winner=route!=='race'||a===b?null:b==null||a!=null&&a<b?0:1;
      r.elapsed=done?Math.max(...r.ids.map(i=>r.people[i].time)):limit;
      const best=route==='race'?Math.min(a??Infinity,b??Infinity):done?r.elapsed:Infinity;
      r.record=best<(r.best??Infinity);
      if(r.record){records.set(key,best);r.best=best;}
      r.complete=done;
      r.stars=!done?0:route==='pair'?r.sync>=7?3:r.sync>=3?2:1:r.elapsed<42?3:r.elapsed<56?2:1;
      return 'finish';
    }
    if(frame-last>=2){last=frame;return 'progress';}
  }
  return {input,update};
}
