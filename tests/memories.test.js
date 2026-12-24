import test from 'node:test';
import assert from 'node:assert/strict';
import {make,key} from './winter-room.js';
import {advancePost} from '../server/post.js';
import {perch,suggestion,lengths} from '../src/memories/rules.js';

test('Q11 · 三街区按距离、跨区、收起、椅前阻挡判定',()=>{
  for(const [x,z] of [[32,39],[-35,33],[-26,-42]]){
    const a={id:'A',kind:'shop',x,z,r:0,opened:true};
    const b={...suggestion([a],[]),id:'B'},c={...suggestion([a,b],[]),id:'C'};
    assert.deepEqual(perch([a,b,c]),['A','B','C']);
    for(const d of [{...b,x:-80},{...b,packed:true},{...b,z:b.z+12}])assert.equal(perch([a,d,c]),null);
    assert.equal(perch([a,b,c,{id:'D',kind:'fir',x:c.x,z:c.z+2,r:0}]),null);
  }
});
test('Q11 · 店招、组合失效和重组，搬店后读取拍摄时的原照',t=>{
  const x=make(t);x.music();const a=x.bake();
  assert.deepEqual(x.mem().photos.map(p=>p.kind),['station','opening']);
  const ask=()=>x.cmd(0,'invite',{kind:'cat',pose:2});
  assert.match(ask().error,/猫窝/);
  const b=x.add(),c=x.add();ask();const first=x.snap(1).memories.invite;
  x.put(b,null,true);assert.equal(x.snap(1).memories.perch,null);
  assert.match(x.cmd(1,'pose',{key:first.key,pose:1}).error,/失效/);
  x.put(b,b);ask();const id=key(2300),key2=x.snap(1).memories.invite.key;
  for(let k=0;k<2;k++)x.cmd(1,'pose',{key:key2,pose:1,id});
  assert.equal(x.mem().photos.length,3);
  const photo=x.mem().photos.at(-1);
  assert.deepEqual(photo.poses,[2,1]);assert.equal(photo.anchor,c.id);
  x.put(c,null,true);assert.equal(x.snap(0).memories.perch,null);
  x.put(c,c);assert.ok(x.snap(1).memories.perch);
  x.put(a,{x:-34,z:34,r:1});assert.equal(x.snap(1).memories.perch,null);
  x.start();assert.deepEqual(x.cmd(1,'photo',{photo:photo.id}).photo,photo);
  assert.deepEqual(photo.items[0].eyes,[1,2]);assert.equal(photo.items[0].x,32);
});
test('Q11 · 忽略合影、红锅和寄件仍能集齐三印，没开店也可先拿两印',t=>{
  const x=make(t);x.music();x.wire();x.sled();
  assert.equal(x.cmd(0,'delegate').pocket.out.photo,x.mem().photos[0].id);
  x.cmd(1,'skip');x.bake();
  assert.deepEqual(x.state().festival.unlocks.map(a=>a.type),['post','tower']);
  assert.deepEqual(x.mem().photos.map(p=>p.kind),['station','opening']);
  assert.equal(x.mem().pot,null);assert.deepEqual(x.mem().points,[]);
});
test('Q11 · 红锅、线路、姿势和断线前邀请隔离',t=>{
  const x=make(t);assert.match(x.cmd(0,'pot',{choice:1}).error,/六音/);
  x.music();x.wire();x.cmd(0,'pot',{previous:null,choice:2});
  assert.match(x.cmd(1,'pot',{previous:null,choice:1}).error,/变了/);
  x.cmd(1,'invite',{kind:'snow',pose:2});const old=x.snap(0).memories.invite;
  x.leave(1);x.join(1);assert.ok(x.cmd(0,'pose',{key:old.key,pose:0}).error);
  x.cmd(1,'invite',{kind:'snow',pose:1});x.cmd(0,'pose',{key:x.snap(0).memories.invite.key,pose:2});
  x.cmd(0,'pot',{previous:2,choice:1});x.start();
  assert.equal(x.mem().pot,1);assert.equal(x.mem().photos.at(-1).pot,2);
  assert.deepEqual(x.mem().photos.at(-1).route,x.state().festival.route);
});
test('Q11 · 送鞋前无冰痕，落脚次序、本人清线、跳转断笔和原图重启',t=>{
  const x=make(t);x.music();x.bake();x.skate(0);assert.equal(x.mem().points.length,0);
  x.sled();x.skate(1);
  assert.match(x.cmd(1,'invite',{kind:'ice',pose:1}).error,/两人/);
  x.skate(0);x.place(1);
  assert.ok(lengths(x.mem().points).every(n=>n>2.9&&n<3.2));
  x.cmd(0,'invite',{kind:'ice',pose:1});x.cmd(1,'pose',{key:x.snap(0).memories.invite.key,pose:0});
  x.cmd(1,'clear');x.start();
  assert.ok(x.mem().points.every(a=>a[0]===0));
  assert.deepEqual(x.mem().photos.at(-1).points.map(p=>p[0]),[1,1,1,1,1,1,0,0,0,0,0,0,1]);
});
test('Q12 · 寄信只回本人，外座同步、重启、试光不泄漏，正文不随共享景物',t=>{
  const x=make(t);x.music();const a=x.bake();
  assert.ok(x.cmd(0,'delegate').error);x.sled();
  const before=x.snap(1),n=x.people[1].log.length;
  const body='虚构藏语·小雪球',c={id:key(2800),target:a.id,v:a.v,body,photo:x.mem().photos[1].id};
  assert.equal(x.cmd(0,'post',c).pocket.out.body,body);
  assert.equal(x.people[1].log.length,n);
  assert.deepEqual(x.snap(1),before);assert.ok(x.cmd(1,'read',{phase:'night'}).error);
  x.start();assert.equal(x.snap(0).pocket.out.target,a.id);
  assert.ok(!JSON.stringify(x.people[1].log).includes(body));
  assert.equal(x.cmd(0,'post',c).pocket.out.body,body);
  assert.ok(x.cmd(0,'post',{...c,id:key(2801)}).error);
  assert.ok(x.cmd(1,'photo',{photo:c.id}).error);
  assert.ok(!JSON.stringify(x.cmd(1,'photo',{photo:c.photo})).includes(body));
});
test('Q12 · 信随物件走，夜间只有提示，邮筒代收，拆后仅收件人可读',t=>{
  const x=make(t);const a=x.setup();x.wire();
  x.cmd(1,'post',{target:a.id,v:a.v,body:'虚构旅途'});
  x.put(a,{x:-34,z:34,r:1});assert.match(x.snap(1).pocket.out.location,/-34/);
  x.stage('night');const mail=x.snap(0).pocket.inbox;
  assert.equal(mail.hint,'一块姜饼');assert.ok(!mail.body&&!mail.guide);
  assert.deepEqual(Object.keys(x.cmd(0,'guide').pocket.inbox.guide),['name']);
  assert.doesNotMatch(JSON.stringify(x.snap(0).pocket.inbox),/虚构旅途|-34|姜饼店/);
  assert.ok(x.cmd(0,'read').error);
  x.put(a,null,true);x.start();
  assert.equal(x.snap(0).pocket.inbox.guide.name,'站台邮筒');
  assert.equal(x.cmd(0,'read').pocket.inbox.body,'虚构旅途');
  assert.deepEqual(x.snap(1).pocket.out,{status:'read'});
  x.start();assert.ok(!JSON.stringify(x.people[1].log).includes('虚构旅途'));
});
test('Q12 · 代写署名、跳过与未拆信按收件座位交付',t=>{
  const x=make(t);x.setup();x.wire();
  x.cmd(0,'skip');x.cmd(1,'delegate');x.stage('night');
  assert.equal(x.snap(1).pocket.inbox,null);
  assert.ok(!x.snap(0).pocket.inbox.body);
  x.stage('train');assert.equal(x.snap(0).pocket.inbox.guide.seat,0);
  assert.equal(x.cmd(0,'read').pocket.inbox.author,'雪松镇邮差');
  assert.equal(x.snap(1).pocket.out.status,'read');
});
test('Q12 · 拒绝过期目标、空信、伪造照片、不当长度与存盘失败',t=>{
  const x=make(t),a=x.setup();
  const post=extra=>x.cmd(1,'post',{target:a.id,v:a.v,body:'测试',...extra});
  for(const fields of [{v:0},{target:'没有'},{body:''},{photo:key(8)},{body:'啊'.repeat(81)},{body:'\u0000'}])assert.ok(post(fields).error);
  const save=x.db.save;x.db.save=()=>{throw Error('失败');};
  assert.match(post({}).error,/存档/);assert.equal(x.snap(1).pocket.out,null);
  x.db.save=save;assert.equal(post({}).pocket.out.status,'sent');
  assert.throws(()=>advancePost(x.state(),'night'));
});
