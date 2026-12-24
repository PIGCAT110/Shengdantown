import assert from 'node:assert/strict';
import test from 'node:test';
import {archive,station} from '../server/rooms.js';
import * as polish from '../server/polish.js';
import {townClock} from '../src/life/clock.js';
import {togetherNight} from '../scripts/try-t18.js';
import {spawn} from '../src/duet/positions.js';
import {contact,posesAt,ballAt,gap,throwOrigin} from '../src/pair/path.js';
import {meetAt} from '../src/pair/path-fit.js';
import {obstacle} from '../src/world.js';

function sample(t,enabled=true){
  const db=archive(':memory:'),{seats,data}=togetherNight();
  t.after(()=>db.close());db.save(data);
  let ms=50000,i=0;
  const server=station(db,()=>ms,polish,true,true,true,enabled),peers=[];
  const next=()=>String(++i).padStart(32,'0');
  function send(seat,msg){server.message(peers[seat],msg);return peers[seat].last;}
  function join(seat){
    peers[seat]={log:[],send(msg){this.last=structuredClone(msg);this.log.push(this.last);},close(){}};
    send(seat,{...seats[seat],type:'board',protocol:1});send(seat,{type:'ready'});
  }
  const pair=(seat=0)=>send(seat,{type:'chime',sent:0}).scene.pair;
  const act=(seat,op,extra={})=>send(seat,{type:'pair',op,id:next(),...extra});
  const wait=n=>{ms+=n;server.tick();};
  const now=()=>(ms-50000)/1000;
  const until=t=>wait(Math.ceil((t-now())*1000));
  function begin(kind,lead=0){
    assert.equal(act(lead,'invite',{kind}).ok,true);
    const ticket=pair().ticket;
    assert.equal(act(1-lead,'accept',{ticket}).ok,true);
    return pair();
  }
  function drive(seat,vx,vz,count=1){
    for(let i=0;i<count;i++){
      send(seat,{type:'pair',op:'move',vx,vz});wait(40);
    }
  }
  join(0);join(1);pair();
  const room=peers[0].room,poses=()=>room.data.players.map(p=>p.pose);
  return {db,server,room,peers,poses,now,pair,send,next,join,wait,until,act,begin,drive};
}

test('T18 · 先到的结束包会立即撤下双人动作，下一帧不会重播落地声',()=>{
  const clock=townClock(()=>true,()=>2200);
  clock.receive({type:'neighbour',scene:{pair:{ticket:'walk',kind:'carry'},actors:[0,1]}});
  clock.receive({type:'pairEnd',ticket:'walk'});
  assert.equal(clock.events.pair,null);
  assert.deepEqual(clock.events.actors,[0,1]);
  clock.receive({type:'neighbour',pair:{ticket:'wave',kind:'five'}});
  clock.receive({type:'pairEnd',ticket:'walk'});
  assert.equal(clock.events.pair.kind,'five');
});

test('T18 · 邀请只由另一席确认，防重放、过期、婉拒、撤回，普通同步与已读不打断',t=>{
  const s=sample(t),{act,send,pair,wait,server,peers}=s;
  assert.equal(act(0,'invite',{kind:'__proto__'}).ok,false);
  assert.equal(act(0,'invite',{kind:'hold'}).ok,true);
  const {ticket}=pair();
  assert.equal(act(0,'accept',{ticket}).ok,false);
  assert.equal(act(1,'accept',{ticket:'wrong'}).ok,false);
  assert.equal(act(1,'invite',{kind:'carry'}).ok,false);
  send(0,{type:'sync'});send(1,{type:'memories',op:'tracks',id:s.next()});
  wait(21000);assert.equal(pair(1).ticket,ticket);
  const req={type:'pair',op:'decline',ticket,id:s.next()};
  const ack=send(1,req);assert.equal(ack.ok,true);
  assert.equal(pair(),null);
  act(1,'invite',{kind:'hug'});assert.deepEqual(send(1,req),ack);
  assert.equal(pair().lead,1);assert.equal(act(1,'stop').ok,true);
  assert.equal(pair(),null);
  act(0,'invite',{kind:'five'});wait(31000);assert.equal(pair(),null);
  const old=peers[1];s.join(1);
  server.message(old,{type:'pair',op:'invite',kind:'hold',id:s.next()});
  assert.equal(pair(),null);
});

test('T18 · 牵手和背人同向，以房间步长行走，跟随席不能独走、改坐标或穿墙',t=>{
  for(const [kind,width] of [['hold',.874],['carry',.425]]){
    const s=sample(t),{pair,act,send,drive,until,poses,room,wait}=s;
    const p=s.begin(kind);
    assert.ok(p.meet.every(q=>Math.cos(q.face)<-.94));
    until(p.start+contact[kind]+.04);
    const origin=structuredClone(poses());
    assert.ok(Math.abs(gap(...origin)-width)<1e-7);
    drive(1,1,0,8);assert.deepEqual(poses(),origin);
    send(0,{...origin[0],type:'motion',x:3,z:24});assert.deepEqual(poses(),origin);
    drive(0,NaN,1);assert.deepEqual(poses(),origin);
    room.walls=room.walls.concat({kind:'fixture',x:0,z:28.4,w:8,d:.42});
    drive(0,0,200,50);
    assert.ok(poses()[0].z>26.5);
    for(const point of [...poses(),...pair().landing]){
      assert.ok(point.z<27.88);assert.ok(!obstacle(point.x,point.z,.32,room.walls));
    }
    assert.ok(Math.abs(gap(...poses())-width)<1e-7);
    assert.deepEqual(pair(0),pair(1));assert.ok(pair().history.length<=5);
    const moving=pair(),at=moving.history[0].at;
    for(let sample=at;sample<moving.at;sample+=.016){
      const [a,b]=posesAt(moving,sample);
      assert.ok(Math.abs(gap(a,b)-width)<1e-6);
    }
    assert.ok(s.peers[0].log.some(m=>m.type==='neighbour'&&m.pair&&!m.scene));
    wait(420);
    if(kind==='hold'){
      assert.equal(act(1,'swap').ok,false);
      assert.equal(act(0,'swap').ok,true);assert.equal(pair().lead,1);
      drive(1,-1,0,26);assert.ok(poses()[0].x<-.6);
    }
    assert.equal(act(1,'stop').ok,true);
    until(pair().end+.02);assert.equal(pair(),null);
    assert.ok(gap(...poses())>.8);
  }
});

test('T18 · 拥抱和击掌靠近、触碰、分开的时间一致，任一席可提前结束',t=>{
  for(const kind of ['hug','five'])for(const early of [false,true]){
    const {pair,act,until,begin,poses}=sample(t);
    const p=begin(kind,1),when=p.start+contact[kind];
    assert.deepEqual(posesAt(p,p.approach),p.from);
    assert.ok(Math.abs(gap(...posesAt(p,when))-(kind==='hug'?.502:.832))<1e-6);
    until(early?p.start+.34:when+.015);
    if(early){
      const at=poses();
      assert.equal(act(0,'stop').ok,true);
      assert.ok(pair().end<p.end);
      assert.ok(posesAt(pair(),pair().release).every((a,i)=>gap(a,at[i])<.001));
    }
    until(pair().end+.01);assert.equal(pair(),null);
    assert.ok(gap(...poses())>.8);
  }
});

test('T18 · 双人同时抛球可命中，出手后挪开能躲，墙先挡住时不会穿过去',t=>{
  for(const mode of ['hit','dodge','wall']){
    const s=sample(t),{act,pair,room,poses,send,wait,until}=s;
    const p=s.begin('snow');
    assert.equal(act(0,'throw').ok,false);
    until(p.start+.07);
    if(mode==='wall')room.walls=room.walls.concat({kind:'test',x:0,z:26,w:.5,d:5,h:3});
    assert.equal(act(0,'throw',{seat:1,x:400,z:0}).ok,true);
    assert.equal(act(0,'throw').ok,false);
    if(mode==='hit')assert.equal(act(1,'throw').ok,true);
    const shot=pair().shots[0];
    assert.equal(shot.seat,0);assert.deepEqual(shot.from,throwOrigin(shot.actor));
    assert.deepEqual(ballAt(shot,shot.release),shot.from);
    until(shot.start+.16);
    const thrower=poses()[0];
    send(0,{...thrower,type:'motion',z:thrower.z+.6});
    assert.deepEqual(poses()[0],thrower);
    until(shot.release+.04);
    if(mode==='dodge'){
      const target=poses()[1];
      send(1,{...target,type:'motion',z:target.z+1.04});
    }
    for(let i=0;i<22;i++)wait(40);
    const settled=pair().shots;
    assert.equal(settled.length,mode==='hit'?2:1);
    for(const q of settled){
      assert.equal(q.hit,mode==='hit');
      assert.equal(q.reason,mode==='hit'?'player':mode==='wall'?'wall':'ground');
      assert.ok(q.impact>=q.release&&q.impact<=q.land);
      assert.deepEqual(ballAt(q,100),ballAt(q,q.impact));
    }
    assert.deepEqual(pair(1).shots,settled);
    wait(960);assert.equal(pair().shots.length,0);
  }
});

test('T18 · 放人前确认落脚，不跨障碍靠近。断线和换场后安全解开，存档不保留邀请',t=>{
  const from=[{x:-2,z:26,face:0,place:5},{x:2,z:26,face:0,place:5}];
  const wall={kind:'test',x:0,z:26,w:.42,d:7};
  assert.equal(meetAt(from,'hold',0,[wall]),undefined);
  for(const leave of [false,true]){
    const s=sample(t),p=s.begin('carry',1);
    s.until(p.start+1.2);s.drive(1,0,1,12);
    const safe=s.pair().landing;
    s.server.flush();const saved=s.db.read(s.room.data.id);
    assert.deepEqual(saved.players.map(p=>p.pose),safe);assert.equal(saved.pair,undefined);
    if(leave){s.server.leave(s.peers[0]);s.join(0);assert.deepEqual(s.poses(),safe);}
    else{
      const pose=spawn(0,22);
      s.send(0,{type:'place',...pose});
      assert.deepEqual(s.poses()[0],pose);assert.deepEqual(s.poses()[1],safe[1]);
    }
    assert.equal(s.pair(),null);
    assert.ok(s.peers[1].log.some(x=>x.type==='pairEnd'));
  }
});

test('T18 · 两席任一在问候街坊时不能确认，牵手期间无法抢用手部动作。旧版无同行入口',t=>{
  const old=sample(t,false);
  assert.equal(old.pair(),undefined);
  assert.equal(old.act(0,'invite',{kind:'hug'}).type,'error');
  const s=sample(t);
  s.send(1,{type:'interact',op:'hello',role:'gift',id:s.next()});
  assert.equal(s.peers[1].last.ok,true);
  assert.equal(s.act(0,'invite',{kind:'five'}).ok,false);
  s.wait(4000);s.begin('hold');
  const ack=s.send(1,{type:'interact',op:'hello',role:'gift',id:s.next()});
  assert.equal(ack.ok,false);assert.equal(s.pair().kind,'hold');
  assert.equal(s.act(0,'stop').ok,true);assert.equal(s.pair(),null);
});
