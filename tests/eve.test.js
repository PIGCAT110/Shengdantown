import assert from 'node:assert/strict';
import test from 'node:test';
import {createConnection} from 'node:net';
import {once} from 'node:events';
import {serve} from '../server/t04.js';
import {make,key} from './winter-room.js';
import * as extension from '../server/eve.js';
import {length,night,stairs,plaza} from '../src/eve/score.js';
import {collision} from '../src/corner/score.js';
import {obstacle} from '../src/world.js';

function winter(t,ready=true){
  const x=make(t,extension);
  if(ready){x.setup();x.wire();}
  let uid=8000;
  const state=(i=0)=>x.snap(i).eve;
  function action(i,op,params={}){
    const {play,turn,step}=state(i);
    return x.send(i,{type:'eve',op,pair:x.room().pair,turn,play,step,id:key(++uid),...params});
  }
  const both=op=>{for(const i of [0,1])assert.ok(!action(i,op).error);};
  function pass(){
    const {step,elapsed}=state();
    x.tick(length(step)-elapsed-100);
    both('seen');x.tick(100);
  }
  return {...x,stateOf:state,action,both,pass,begin(){both('up');both('pull');}};
}

test('Q18 · 空闲预连接不拖住停服与原端口复用',async t=>{
  const app=await serve({port:0,eve:true,path:':memory:'});
  const port=Number(new URL(app.url).port);
  const idle=createConnection({port,host:'127.0.0.1'});
  idle.on('error',()=>{});
  t.after(()=>idle.destroy());
  await once(idle,'connect');
  const started=Date.now(),release=setTimeout(()=>idle.destroy(),3000);
  try{await app.close();}finally{clearTimeout(release);}
  assert.ok(Date.now()-started<2500);
  const next=await serve({port,eve:true,path:':memory:'});
  await next.close();
});

test('Q13 · 六音和三枚不同印是硬门槛，不能发移动包跳上钟楼',t=>{
  const x=winter(t,false);
  for(const job of [x.music,x.wire,x.sled]){
    job();assert.match(x.action(0,'up').error,/三枚/);
  }
  x.send(1,{type:'place',place:16,x:0,z:0,face:0});
  assert.notEqual(x.snap(0).players[1].pose.place,16);
  x.bake();assert.ok(x.action(0,'up').state.eve.deck[0]);
  for(const p of [stairs(0),stairs(1),plaza(0),plaza(1)])assert.equal(obstacle(p.x,p.z,.32,collision),null);
});
test('Q13 · 可先拉、等候、撤销和下楼，旧准备不生效，另一人能补建',t=>{
  const x=winter(t);
  assert.match(x.action(1,'pull').error,/先到/);
  x.action(1,'up');const turn=x.stateOf(1).turn;
  x.action(1,'pull');x.tick(90000);
  assert.equal(x.stateOf().step,-1);
  assert.deepEqual(x.stateOf().held,[false,true]);
  x.put({kind:'lamp',x:-35,z:33,r:0});
  x.action(1,'release');x.action(0,'up');x.action(0,'pull');
  assert.ok(x.action(1,'pull',{turn}).error);
  x.action(0,'down');assert.deepEqual(x.stateOf().held,[false,false]);
  assert.deepEqual(x.snap(1).players[0].pose,stairs(0));
  x.action(0,'up');x.both('pull');
  assert.equal(x.stateOf().step,0);
  assert.ok(x.action(0,'down').error);
  assert.ok(x.cmd(0,'delegate').error);
  assert.ok(x.send(1,{type:'yard',op:'take',id:key(9901)}).error);
});
test('Q13 · 四段均要双方看过。末段后只投线索，拆信、重开和补建不检票',t=>{
  const x=winter(t),secret='雪地里的杏仁糖';
  x.cmd(0,'post',{target:'station',body:secret});x.cmd(1,'delegate');
  const before=x.state().festival;
  x.begin();
  for(let k=0;k<night;k++){
    assert.equal(x.stateOf().step,k);
    assert.equal(x.snap(1).pocket.inbox,null);
    assert.ok(!JSON.stringify(x.snap(1)).includes(secret));
    x.pass();
  }
  assert.equal(x.stateOf().step,night);
  assert.deepEqual(x.snap(0).players.map(p=>p.pose),[plaza(0),plaza(1)]);
  assert.equal(x.snap(1).pocket.inbox.status,'sealed');
  assert.ok(!JSON.stringify(x.snap(1)).includes(secret));
  assert.ok(x.cmd(1,'read').error);
  x.cmd(1,'guide');x.cmd(1,'lead');
  assert.equal(x.cmd(1,'read').pocket.inbox.body,secret);
  assert.equal(x.snap(0).pocket.out.status,'read');
  assert.ok(!JSON.stringify(x.snap(0)).includes(secret));
  x.put({kind:'lamp',x:-35,z:33,r:0});
  x.tick(3600000);x.start();
  assert.equal(x.mem().phase,'night');
  assert.equal(x.snap(0).pocket.inbox.status,'sealed');
  assert.equal(x.snap(1).pocket.inbox.body,secret);
  assert.deepEqual(x.state().festival,before);
  assert.ok(x.action(1,'up').error);
});
test('Q18 · 掉线、顶替或切后台清空拉绳，旧会合不能续签',t=>{
  const x=winter(t);x.both('up');
  const pair=x.room().pair;
  x.action(0,'pull');x.leave(1);
  assert.deepEqual(x.stateOf().held,[false,false]);
  x.join(1);assert.ok(x.action(0,'pull',{pair}).error);
  x.action(0,'pull');x.join(0);
  assert.deepEqual(x.stateOf().deck,[false,false]);
  x.both('up');x.action(1,'pull');x.action(1,'away');
  assert.deepEqual(x.stateOf().held,[false,false]);
});
for(const k of [0,1,2,3])test('Q18 · 段 '+k+' 断线和重启都退至本段，双方重新确认',t=>{
  const x=winter(t);x.begin();
  for(let n=0;n<k;n++)x.pass();
  const {play}=x.stateOf();
  x.tick(1500);x.leave(1);x.tick(50000);
  assert.equal(x.stateOf().play,null);
  x.join(1);assert.deepEqual(x.stateOf().held,[false,false]);
  x.start();assert.equal(x.stateOf().step,k);
  x.action(0,'pull');x.tick(30000);assert.equal(x.stateOf().play,null);
  x.action(1,'pull');assert.notEqual(x.stateOf().play,play);
  for(let n=k;n<night;n++)x.pass();
  assert.equal(x.mem().phase,'night');
});
test('Q18 · 未显示、过早回执、旧段回执不得推动演出',t=>{
  const x=winter(t);x.begin();x.both('seen');x.tick(3850);
  x.action(1,'seen');x.action(0,'seen',{step:1});x.tick(2100);
  assert.equal(x.stateOf().step,0);assert.equal(x.stateOf().play,null);
  x.both('pull');x.pass();assert.equal(x.stateOf().step,1);
  x.action(0,'away');x.tick(10000);
  assert.equal(x.stateOf().step,1);assert.equal(x.stateOf().play,null);
});
test('Q18 · 首次和最后写入失败都不报成功，不提前投递，重签可继续',t=>{
  const x=winter(t);x.cmd(0,'delegate');
  const save=x.db.save;
  const fault=()=>{x.db.save=()=>{throw Error('模拟只读');};};
  fault();x.begin();assert.equal(x.stateOf().step,-1);
  assert.ok(x.stateOf().issue);
  x.db.save=save;x.both('pull');for(let i=0;i<3;i++)x.pass();
  fault();x.pass();assert.ok(x.stateOf().issue);
  assert.equal(x.mem().phase,'day');assert.equal(x.snap(1).pocket.inbox,null);
  assert.equal(x.db.read(key(1)).eve.step,3);
  x.db.save=save;x.both('pull');x.pass();
  assert.equal(x.db.read(key(1)).memories.phase,'night');
});
