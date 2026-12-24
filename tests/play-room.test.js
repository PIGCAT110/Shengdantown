import assert from 'node:assert/strict';
import test from 'node:test';
import {schedule} from '../src/life/schedule.js';
import {spawn} from '../src/duet/positions.js';
import {archive,station} from '../server/rooms.js';
import {snowDay} from '../scripts/try-t17.js';
import * as polish from '../server/polish.js';

function sample(t){
  const store=archive(':memory:'),{seats,data}=snowDay();
  store.save(data);t.after(()=>store.close());
  let at=50000;
  const server=station(store,()=>at,polish,true,true,true);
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
  const act=(i,n,op,role='child',extra={})=>send(i,{type:'interact',id:n.toString(16).padStart(32,'0'),op,role,...extra});
  return {act,users,send,jump,join,wait,read,leave,server,store,data};
}


test('T17 only the connected seat can act at an approved location, once per receipt',t=>{
  const {read,send,users,server,act,join,jump,wait}=sample(t);
  const stale=users[0];join(0);join(1);
  server.message(stale,{type:'interact',id:'a'.repeat(32),op:'throw',role:'child'});
  send(0,{type:'interact',id:'wrong',op:'throw',role:'child'});
  assert.equal(act(0,1,'hello','baker',{x:-5,z:102}).ok,false);
  assert.equal(act(0,2,'hello','__proto__').ok,false);
  assert.equal(act(0,3,'fetch').ok,false);
  assert.deepEqual(read(0).scene.play,{hands:[[],[]]});
  const res=act(0,4,'throw','child',{seat:1,actor:{x:-400,z:0},start:1000});
  assert.equal(res.ok,true);assert.equal(act(0,5,'throw').ok,false);
  assert.equal(act(1,4,'throw').ok,true);
  const before=read(0).scene.play;
  assert.equal(before.snow.rounds.length,2);
  assert.deepEqual(before.snow.rounds.map(r=>r.role),['child','pippin']);
  assert.equal(before.hands[0][0].actor.x,spawn(0,21).x);
  wait(7000);jump(0,24);assert.deepEqual(act(0,4,'build'),res);
  assert.deepEqual(read(1).scene.play,before);
});

test('T17 shared build advances once per step, survives a reconnect, never saved as progression',t=>{
  const {act,wait,read,join,leave,server,store,data}=sample(t);join(1);
  assert.ok(act(0,1,'build').ok);
  const end=read(1).scene.play.snow.build.end;
  wait(1350);assert.equal(act(0,2,'build').ok,false);assert.ok(act(1,1,'build').ok);
  const b=read(1).scene.play.snow.build;
  assert.ok(b.end<end);assert.equal(b.users.length,2);wait(3000);
  assert.ok(act(1,2,'build').ok);wait(3000);
  assert.ok(!act(0,3,'build','child',{choice:'custom'}).ok);
  assert.ok(act(0,4,'build','child',{choice:'berry'}).ok);
  leave(0);leave(1);wait(1200);server.flush();join(1,true);join(0);
  const v=read(0);assert.deepEqual(v,read(1));
  const frame=schedule()(v.at/1000,v.scene);
  assert.equal(frame.snow.step,3);assert.equal(frame.snow.choice,'berry');
  wait(51000);assert.ok(act(1,3,'build').ok);
  assert.equal(read(0).scene.play.snow.build.n,1);
  server.flush();const saved=store.read(data.id);
  assert.equal(saved.revision,data.revision);assert.deepEqual(saved.notes,data.notes);
  assert.ok(!saved.life&&!saved.play);
});

test('T17 only the next thrower can cancel a relay, walking away or disconnecting before release drops it',t=>{
  const {jump,wait,read,join,act,leave,send}=sample(t);join(1);jump(0,22);jump(1,22);
  wait(900);assert.ok(act(0,1,'fetch','spaniel').ok);
  const before=read(1).scene.play.fetch;
  send(1,{type:'neighbour',op:'call',role:'spaniel'});
  assert.ok(read(0).scene.visits.spaniel.fetch);
  assert.ok(act(1,1,'fetch','husky').ok);assert.ok(!act(0,2,'cancel','spaniel').ok);
  assert.ok(act(1,2,'cancel','husky').ok);assert.equal(read(1).scene.play.relay,undefined);
  assert.ok(act(1,3,'fetch','husky').ok);jump(1,24);wait(200);
  assert.equal(read(0).scene.play.relay,undefined);
  jump(1,22);assert.ok(act(1,4,'fetch','husky').ok);leave(1);wait(100);
  assert.equal(read(0).scene.play.relay,undefined);assert.deepEqual(before,read(0).scene.play.fetch);
  join(1);jump(1,22);
  assert.ok(act(1,5,'fetch','husky').ok);wait(Math.ceil(before.end*1000)-1200+30);
  const {scene}=read(0);
  assert.equal(scene.play.relay,undefined);assert.equal(scene.play.fetch.seat,1);
  assert.equal(scene.play.fetch.role,'husky');assert.ok(scene.play.fetch.start>before.end);
  assert.deepEqual(scene,read(1).scene);
});

test('T17 a dog visiting a traveller cannot run for a second command',t=>{
  const {jump,wait,join,act,send,read}=sample(t);join(1);jump(0,5);jump(1,5);wait(8150);
  send(0,{type:'neighbour',op:'call',role:'spaniel'});
  assert.ok(read(1).scene.visits.spaniel.stay);
  assert.ok(!act(1,1,'fetch','husky').ok);assert.ok(!read(1).scene.play.fetch);
});

test('T17 the second seat can continue a public exchange, invented lines are rejected',t=>{
  const {jump,wait,join,act,read}=sample(t);join(1);jump(0,24);jump(1,24);
  assert.ok(!act(0,1,'talk','baker',{choice:'ignore',text:'bad'}).ok);
  assert.ok(!act(1,1,'talk','baker',{choice:'a1'}).ok);
  assert.ok(act(0,2,'talk','baker',{choice:'a',name:'invented'}).ok);
  assert.ok(act(1,2,'talk','baker',{choice:'a1'}).ok);
  assert.ok(!act(1,3,'hello','baker').ok);
  assert.deepEqual(read(1),read(0));wait(7000);
  const message=read(0),frame=schedule()(message.at/1000,message.scene);
  assert.equal(frame.chat.seat,1);assert.equal(frame.chat.text,'小心，糖霜还烫呢。');
  assert.ok(!JSON.stringify(message).includes('invented'));
});
