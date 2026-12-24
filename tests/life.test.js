import assert from 'node:assert/strict';
import test from 'node:test';
import {townClock} from '../src/life/clock.js';
import {schedule,cast,conversation} from '../src/life/schedule.js';
import {spawn} from '../src/duet/positions.js';
import {archive,station} from '../server/rooms.js';
import {snowDay} from '../scripts/try-t16.js';
import * as polish from '../server/polish.js';

function sample(t){
  const store=archive(':memory:'),{seats,data}=snowDay();
  store.save(data);t.after(()=>store.close());
  let at=50000;
  const server=station(store,()=>at,polish,true,true);
  const users=[];
  function send(i,msg){server.message(users[i],msg);return users[i].last;}
  function join(i,narrow=false){
    users[i]={send(msg){this.last=structuredClone(msg);},close(){}};
    send(i,{...seats[i],type:'board',protocol:1,narrow});send(i,{type:'ready'});
  }
  const read=i=>send(i,{type:'chime',sent:401});
  const jump=(i,place,narrow=false)=>send(i,{type:'place',narrow,...spawn(i,place,narrow,true)});
  const wait=dt=>{at+=dt;server.tick();};
  const leave=i=>server.leave(users[i]);
  join(0);read(0);
  return {users,send,jump,join,wait,read,leave,server,store,data};
}

test('T16 time uses elapsed RTT, discards slower samples and recalibrates after sleep',()=>{
  const sent=[];
  let c=182;
  const time=townClock(msg=>sent.push(msg),()=>c);
  time.reset(1);assert.equal(time.time(),0);
  function reply(delay,at){
    c+=delay;time.receive({...sent.at(-1),at,scene:{actors:[]}});
  }
  reply(20,2010);assert.equal(time.time(),2.02);
  c+=500;time.time();reply(1000,2540);assert.equal(time.time(),3.52);
  c+=750;time.wake();reply(12,45006);assert.equal(time.time(),45.012);
  assert.ok(time.synced);assert.equal(time.seat,1);
});

test('late seat, both offline and rejoin see the same flight, visits remain transient',t=>{
  const {wait,read,join,leave,server,store,data,users}=sample(t);
  wait(15400);join(1,true);
  assert.deepEqual(users[1].room.data.players[1].pose,spawn(1,21,true));
  const a=read(0),b=read(1);
  assert.deepEqual(a,b);assert.equal(b.at,15400);
  const f=schedule(),g=schedule();
  const frame=f(a.at*.001,a.scene);
  assert.equal(frame.kids.stage,'fight');assert.ok(frame.kids.shot.u>0&&frame.kids.shot.u<1);
  assert.deepEqual(frame,g(b.at*.001,b.scene));
  leave(0);leave(1);wait(14213);server.flush();join(1,true);join(0);
  assert.equal(read(0).at,29613);assert.equal(read(1).at,29613);
  assert.deepEqual(store.read(data.id).notes,data.notes);
  assert.equal(store.read(data.id).revision,data.revision);assert.ok(!store.read(data.id).life);
});

test('server chooses the first caller and accepted pose, late viewer reconstructs identical path',t=>{
  const {wait,read,join,leave,jump,send,users}=sample(t);
  join(1);jump(0,5);jump(1,5);wait(8150);
  const call={type:'neighbour',op:'call',role:'spaniel',x:-991,z:32,seat:1,start:0};
  send(0,call);send(1,call);
  const active=read(0).scene.visits.spaniel;
  assert.equal(active.seat,0);assert.deepEqual({...active.target,place:5},spawn(0,5));assert.ok(active.start>8);
  const client=schedule();leave(1);wait(520);join(1);
  const a=read(0),b=read(1);assert.deepEqual(a,b);
  const p=client(a.at/1000,a.scene),q=schedule()(b.at/1000,b.scene);
  assert.ok(p.points.spaniel.visit);assert.deepEqual(p,q);
  wait(5200);assert.ok(client(read(0).at/1000,read(0).scene).points.spaniel.rest);
  jump(0,10);wait(100);const change=read(0);
  assert.ok(change.scene.visits.spaniel.end<active.end);
  assert.deepEqual(change,read(1));wait(7200);
  const end=read(0);assert.equal(client(end.at/1000,end.scene).points.spaniel.visit,undefined);
  const bad=users[1].room.data.players[1].pose;
  send(1,{type:'place',place:25,x:3,z:4,face:0});
  assert.deepEqual(bad,users[1].room.data.players[1].pose);
  send(1,{...call,role:'__proto__'});send(1,{...call,role:'corgi'});
  assert.deepEqual(Object.keys(read(1).scene.visits),['spaniel']);
});

test('T16 four viewing positions and the station puppy use validated room coordinates',t=>{
  const {wait,join,jump,send,read,users}=sample(t);join(1);
  for(const narrow of [true,false])for(const id of [21,22,23,24,10])for(const seat of [0,1]){
    jump(seat,id,narrow);
    assert.deepEqual(users[seat].room.data.players[seat].pose,spawn(seat,id,narrow,true));
  }
  wait(3214);send(1,{type:'neighbour',op:'call',role:'corgi'});
  const v=read(0).scene.visits.corgi;assert.ok(v.stay&&v.seat===1);
  assert.deepEqual(read(1).scene.visits.corgi,v);
  assert.equal(cast.length,19);assert.equal(conversation(49),23);assert.equal(conversation(66),24);
});

test('an old socket cannot wave or call after being replaced',t=>{
  const {users,send,read,join,server,wait}=sample(t);
  const old=users[0];join(0);wait(3000);
  const tap={type:'neighbour',op:'wave',role:'pippin'};
  server.message(old,tap);assert.deepEqual(read(0).scene.waves,{});
  send(0,tap);assert.equal(read(0).scene.waves.pippin.seat,0);
});
