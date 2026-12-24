import assert from 'node:assert/strict';
import test from 'node:test';
import {home} from './reveal-room.js';
import {key} from './winter-room.js';
import {finale,melody} from '../src/reveal/score.js';
import * as module from '../server/keepsake.js';
import * as old from '../server/reveal.js';

function journey(t,early=false,west=false){
  const x=home(t,west,module);
  let n=10030;
  function act(i,op,args={}){
    const s=x.snap(i);
    return x.send(i,{type:'keepsake',id:key(++n),op,pair:s.pair,serial:s.keepsake?.serial,key:s.keepsake?.proposal?.key??null,...args});
  }
  function finish(){
    x.both('ready');x.act(0,'touch');
    for(let k=0;k<finale;k++)x.pass();
  }
  if(!early){finish();act(0,'seal');}
  return {...x,touch:()=>x.act(1,'touch'),act,finish};
}
const copy=x=>JSON.stringify(x.db.read(key(1)).firstNight);
const reject=(...messages)=>messages.forEach(m=>assert.ok(m.error));
test('首夜 · 共同回执前不能取景、封存、命名或独自跳过',t=>{
  const x=journey(t,true);
  reject(...['enter','propose','seal','snow','play'].map(op=>x.act(0,op)));
  x.both('ready');x.touch();x.pass();
  x.leave(0);reject(x.act(1,'seal'));x.join(0);x.both('ready');
  for(let step=1;step<finale;step++)x.pass();
  assert.equal(x.r().step,finale);
  assert.equal(x.snap(1).keepsake.saved,false);
  reject(x.act(0,'enter'),x.act(1,'play'));
  assert.ok(!x.state().firstNight);
});
test('首夜 · 保存失败不报成功，重启后单座可重试，双方并发与丢回执不重存',t=>{
  const x=journey(t,true,true);x.finish();
  const v=x.state().revision,save=x.db.save;
  x.db.save=()=>{throw Error('test');};
  reject(x.act(0,'seal'));
  assert.equal(x.snap(0).keepsake.saved,false);assert.equal(x.snap(1).keepsake.saved,false);
  assert.equal(x.state().revision,v);assert.equal(copy(x),undefined);
  x.db.save=save;x.start();x.leave(1);
  x.act(0,'seal',{id:key(871)});const first=copy(x);
  assert.ok(first);assert.equal(x.state().revision,v+1);
  x.start();x.act(0,'seal',{id:key(871)});x.act(1,'seal');
  assert.equal(copy(x),first);assert.equal(x.state().revision,v+1);
  assert.equal(x.snap(0).keepsake.saved,true);
});
test('首夜 · 已写盘但两个座位都没收到回执，重连重发后只留下同一份',t=>{
  const x=journey(t,true);x.finish();
  const rev=x.state().revision,lost=[];
  const packet={type:'keepsake',op:'seal',id:key(897)};
  for(const [seat,peer] of x.people.entries())peer.send=m=>{
    if(m.state?.keepsake?.saved)lost.push(seat);
  };
  x.send(1,packet);
  const first=copy(x);
  assert.ok(first);assert.deepEqual(lost.sort(),[0,1]);
  x.leave(0);x.leave(1);x.start();
  assert.ok(x.snap(0).keepsake.saved&&x.snap(1).keepsake.saved);
  x.send(1,packet);x.act(0,'seal');
  assert.equal(x.state().revision,rev+1);assert.equal(copy(x),first);
});
test('首夜 · 只存检票街景、两人、原音序、允许的相片引用。回站先搬店不改变检票景',t=>{
  const x=journey(t,true);
  const s=x.state(),before=structuredClone(s.ride.frozen);
  x.put(s.town.items[0],{x:-35,z:33,r:1});
  x.state().players[0].look=1;
  x.finish();x.act(1,'seal');
  const f=x.state().firstNight;
  assert.equal(f.schema,1);assert.equal(f.assets,1);
  assert.deepEqual(f.items,before.items);assert.deepEqual(f.hooks,before.hooks);
  assert.deepEqual(f.players.map(p=>p.look),before.looks);
  assert.deepEqual(f.photos.map(p=>p.id),s.memories.photos.map(p=>p.id));
  assert.deepEqual(melody(f.notes),melody(s.notes));
  assert.doesNotMatch(copy(x),/"(hash|secret|letters|body|pocket|gifts|receipts|invite|pair|room|proposal|last|plan)"/);
  for(const p of s.players)assert.ok(!copy(x).includes(p.hash));
  assert.equal(x.snap(0).town.items[0].x,32);
  x.act(0,'enter');assert.equal(x.snap(0).town.items[0].x,-35);
});
test('首夜 · 单座改自己一只眼、加树、换装，重开旧景原样，活镇继承新版',t=>{
  const x=journey(t),f=copy(x),o=x.snap(0).town.items[0];
  x.leave(1);x.act(0,'enter');
  const revision=x.state().revision;
  x.act(0,'icing',{eye:0,v:o.v,id:key(973)});
  x.act(0,'icing',{eye:0,v:o.v,id:key(973)});
  assert.equal(x.state().revision,revision+1);
  reject(x.act(0,'icing',{eye:1,v:o.v}),x.act(0,'icing',{v:o.v+1,eye:9}));
  x.put({kind:'fir',x:25,z:38,r:0});
  x.send(0,{type:'act',kind:'dress',look:1,id:key(400),name:'测试0'});
  assert.deepEqual(x.state().town.items[0].eyes,[0,2]);assert.equal(x.state().town.items.length,4);
  x.act(0,'return');
  assert.deepEqual(x.snap(0).town.items[0],o);assert.equal(x.snap(0).town.items.length,3);
  assert.equal(x.snap(0).players[0].look,0);
  x.start();x.leave(0);
  assert.equal(x.snap(1).keepsake.town,false);assert.equal(x.snap(1).town.items.length,3);
  x.act(1,'enter');assert.equal(x.snap(1).players[0].look,1);
  assert.deepEqual(x.snap(1).town.items[0].eyes,[0,2]);assert.equal(x.snap(1).town.items.length,4);
  assert.equal(copy(x),f);
});
test('首夜 · 分处室内和镇内，建造/合影与首夜动作不串场，回镇双签后可搬店',t=>{
  const x=journey(t),f=copy(x);
  x.act(1,'enter');
  assert.equal(x.snap(1).pair,null);
  const count=x.people[1].log.length;
  x.act(0,'snow');assert.equal(x.people[1].log.length,count);
  reject(x.act(1,'play'),x.act(0,'propose',{text:'北谷'}),x.cmd(1,'invite',{kind:'cat',pose:0}),
    x.send(0,{type:'yard',op:'take',id:key(926),kind:'fir',x:25,z:38,r:0}));
  x.act(0,'enter');assert.ok(x.snap(0).pair);
  x.put(x.state().town.items[0],{x:-35,z:33,r:1});
  x.act(1,'return');assert.equal(x.snap(1).town.items[0].x,32);assert.equal(x.snap(0).town.items[0].x,-35);
  assert.equal(copy(x),f);
});
test('首夜 · 双人提议、反提议、拒绝、换连接与过期同意，改名不回写快照',t=>{
  const x=journey(t),f=copy(x);
  for(const text of ['','  ','<签>','A\u202e','12345678901'])reject(x.act(0,'propose',{text}));
  x.act(0,'propose',{text:'星星镇'});
  const first=x.snap(0).keepsake.proposal;
  reject(x.act(0,'agree'));
  x.act(1,'propose',{text:'锅盖镇'});
  reject(x.act(0,'agree',{key:first.key}));
  x.act(0,'dismiss');reject(x.act(1,'agree'));
  x.act(0,'propose',{text:'北镇'});x.join(1);
  assert.equal(x.snap(0).keepsake.proposal,null);
  x.act(1,'propose',{text:' 锅盖镇 '});x.act(0,'agree');
  x.start();assert.equal(x.snap(1).keepsake.title,'锅盖镇');
  assert.equal(x.snap(0).keepsake.serial,1);assert.equal(copy(x),f);
});
test('首夜 · 摇雪和再奏同时抵达两席，冷却内不叠音，重连不重播',t=>{
  const x=journey(t),rev=x.state().revision;
  const events=(i,op)=>x.people[i].log.filter(m=>m.type==='keepsake'&&m.op===op);
  x.act(0,'snow');x.act(1,'snow');x.tick(1100);x.act(1,'snow');
  x.act(1,'play');x.act(0,'play');
  for(const i of [0,1]){
    assert.deepEqual(events(i,'snow').map(m=>m.snow),[1,2]);
    assert.equal(events(i,'play').length,1);
  }
  x.start();assert.equal(events(0,'play').length,0);
  assert.equal(x.state().revision,rev);
});
test('首夜 · 版本 7 的票仍由原入口读取，版本 8 拒绝换库且不改数据',t=>{
  const x=journey(t),v7=home(t,false,old);
  x.db.save(v7.state());x.start();
  assert.equal(x.people[0].log[0].code,'version');assert.deepEqual(x.db.read(key(1)),v7.state());
  v7.start();assert.equal(v7.snap(1).reveal.step,-1);
});
