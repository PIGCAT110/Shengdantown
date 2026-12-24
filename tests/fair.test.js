import test from 'node:test';
import assert from 'node:assert/strict';
import * as fair from '../server/fair.js';
import {make,key} from './winter-room.js';
import {company,beside,hint,linkPath,gaps} from '../src/fair/rules.js';
import {shot} from '../src/eve/camera.js';
import {itinerary} from '../src/ride/route.js';
import {stamped,completed} from '../src/festival/rules.js';

const begin=(w,kind)=>{w.game(0,'start',{kind});w.game(1,'yes');};
const pass=w=>{w.game(0,'pass',{option:0});w.game(1,'yes');};
function setup(t){
  const w=make(t,fair);
  w.music();
  w.put({kind:'stage',x:32,z:39,r:0});
  w.put({kind:'cocoa',x:-35,z:33,r:0});
  return w;
}
function stage(w,auto=false){
  begin(w,'stage');
  if(auto)return pass(w);
  for(const n of [0,1]){
    if(n===1)w.game(n,'wide');
    for(const value of [n+2,n])w.game(n,'beat',{value});
    for(const value of [n,n+2]){
      w.game(1-n,'beat',{value});w.tick(1300);
    }
  }
}
function cocoa(w,auto=false){
  begin(w,'cocoa');
  w.game(0,'rotate');
  if(auto)return pass(w);
  for(const value of [1,2,0]){
    w.game(0,'cup',{value});w.game(1,'sweet',{value});
  }
}
function props(w){
  for(const kind of ['lamp','hearth','lounger']){
    const o=beside(w.state().town.items,[],kind);
    assert.ok(o,kind);w.put(o);
  }
  const combo=company(w.state().town.items);
  assert.ok(combo.fire&&combo.seat&&combo.lamp);
  return combo;
}
function wire(w){
  begin(w,'wire');
  w.game(0,'slack');w.game(0,'walk',{hook:'band'});w.game(0,'hang',{hook:'band'});
  for(const i of [0,1]){w.game(i,'assist');w.game(i,'plug',{hook:'join'});}
}
test('乐台轮流领奏，用卡保留杯色，灯框和三印进入真实车票',t=>{
  const w=setup(t),notes=structuredClone(w.state().notes);
  stage(w);cocoa(w,true);props(w);wire(w);
  w.start();
  const s=w.state(),f=s.festival;
  assert.deepEqual(s.notes,notes);
  assert.deepEqual(f.stamps,['stage','cocoa','wire']);
  assert.deepEqual(s.town.items[0].score,[[0,2],[1,3]]);
  assert.deepEqual(s.town.items[1].cups,[1,2,0]);
  assert.deepEqual(f.ledger.map(a=>a.balance),[1,0,1]);
  assert.deepEqual(f.unlocks.map(o=>o.type),['post','tower']);
  assert.equal(f.route[0].hook,'band');
  assert.equal(completed(f,'sled'),false);
  assert.equal(s.memories.photos.length,1);
  assert.deepEqual(s.memories.letters,[null,null]);
  console.log('替代路线',f.ledger.map(o=>[o.kind,o.delta,o.balance]),s.town.items.map(o=>[o.kind,o.x,o.z,o.r]));
});
for(const order of ['scw','swc','csw','cws','wcs','wsc']){
  test('新项目六序 '+order,t=>{
    const w=setup(t);
    for(const k of order){
      if(k==='s')stage(w);else if(k==='c')cocoa(w);else w.wire();
      for(const i of [0,1]){
        const {stamps,unlocks}=w.snap(i).festival;
        assert.equal(stamps.length,order.indexOf(k)+1);
        assert.deepEqual(unlocks.map(u=>u.type),['post','tower'].slice(0,order.indexOf(k)));
      }
    }
    console.log(order,w.state().festival.stamps);
  });
}
test('送鞋、乐台与两间温暖店铺的印章和真实解锁相互独立',t=>{
  const w=setup(t);
  stage(w);w.sled();stage(w);stage(w,true);
  assert.deepEqual(w.state().festival.stamps,['stage']);
  assert.equal(completed(w.snap(0).festival,'sled'),true);
  assert.equal(w.state().festival.unlocks.length,0);
  cocoa(w);w.put({kind:'shop',x:23,z:30,r:0});begin(w,'bake');pass(w);
  assert.ok(stamped(w.state().festival,'bake'));
  assert.deepEqual(w.state().festival.stamps,['stage','cocoa']);
  assert.equal(w.state().festival.unlocks.length,1);
  w.wire();assert.equal(w.state().festival.unlocks.length,2);
});
test('错配可改，掉线后重新邀请，重启不会重复扣卡',t=>{
  const w=setup(t);begin(w,'cocoa');
  w.game(0,'cup',{value:1});w.game(0,'cup',{value:0});w.game(1,'sweet',{value:1});
  assert.equal(w.state().festival.rounds.cocoa.miss,true);
  w.leave(1);w.join(1);begin(w,'cocoa');w.game(1,'sweet',{value:0});
  w.game(0,'pause');stage(w);begin(w,'cocoa');
  assert.equal(w.state().festival.rounds.cocoa.count,1);
  w.game(0,'pass',{option:0});
  const f=w.snap(0).festival;
  const c={type:'festival',op:'yes',id:key(8880),pair:w.room().pair,key:f.active.key,round:f.rounds.cocoa.id,offer:f.offer.id};
  w.send(1,c);w.start();w.send(1,c);
  assert.equal(w.state().festival.ledger.length,2);assert.equal(w.state().festival.balance,0);
});
test('两种屏幕比例的替代路线逐帧交付两个镜头光源位置',t=>{
  const w=setup(t);stage(w);cocoa(w);
  const [band,shop]=w.state().town.items;
  for(const aspect of [390/844,16/9])for(let n=0;n<900;n++){
    const s=shot({camera:{aspect}},n/60,shop,false,band);
    assert.ok([...s.eye,...s.at,s.fov].every(Number.isFinite));
    if(s.key){
      assert.equal(s.key.length,2);
      for(const p of s.key)assert.ok(p.length===4&&p.every(Number.isFinite));
    }
  }
});
test('炉边留影、收起壁炉、移灯、旧照回退和不同地点选照',t=>{
  const w=setup(t);
  stage(w);cocoa(w);const {lamp,fire,seat,cocoa:shop}=props(w);wire(w);
  const invite=()=>w.cmd(0,'invite',{kind:'cocoa',pose:0});
  invite();w.put(fire,null,true);
  assert.equal(w.snap(1).memories.invite,null);
  assert.match(invite().error,/壁炉/);
  w.put(w.state().town.items.find(o=>o.id===fire.id),fire);
  invite();const photoKey=w.snap(1).memories.invite.key;
  w.cmd(1,'pose',{key:photoKey,pose:1});
  const photo=w.mem().photos.at(-1);
  assert.equal(photo.anchor,shop.id);assert.equal(photo.kind,'cocoa');
  const snapshot=structuredClone(photo);
  assert.deepEqual(itinerary(w.state(),[null,null]).shots.map(o=>o.kind),['cocoa','stage','ice']);
  assert.deepEqual(itinerary(w.state(),[photo.id,photo.id]).shots[0].seats,[0,1]);
  assert.deepEqual(itinerary(w.state(),[photo.id,w.mem().photos[0].id]).shots.map(o=>o.kind),['station','cocoa','stage']);
  w.put(seat,null,true);w.put(lamp,null,true);
  assert.equal(company(w.state().town.items).lamp,null);
  w.start();
  assert.deepEqual(w.mem().photos.at(-1),snapshot);
  assert.equal(itinerary(w.state(),[photo.id,null]).shots.find(o=>o.anchor===photo.anchor).reason,'cold');
  assert.equal(company(w.state().town.items).seat,null);
  begin(w,'wire');assert.equal(w.state().festival.rounds.wire.band,false);
  assert.throws(()=>w.game(0,'walk',{hook:'band'}),/挂钩/);
});
test('搬迁保留节目、双签约束、收起后不再给旧址镜头',t=>{
  const w=setup(t);
  stage(w);cocoa(w);
  let o=w.state().town.items[0];
  const s=w.put(o,{x:23,z:30,r:1});
  assert.deepEqual(s.score,o.score);
  const q=itinerary(w.state(),[null,null]).shots.find(p=>p.kind==='stage');
  assert.equal(q.x,23);assert.ok(q.camera);
  w.put(s,null,true);
  assert.equal(itinerary(w.state(),[null,null]).shots.some(p=>p.kind==='stage'),false);
  assert.throws(()=>begin(w,'stage'),/木箱/);
});
test('未赢取不能摆放，离开摊位不挡同伴筹备，重开保留奖品',t=>{
  const w=setup(t);
  const put=()=>w.send(0,{type:'yard',id:key(77777),op:'take',kind:'fox',x:25,z:42,r:0});
  assert.match(put().error,/集市/);
  w.game(0,'play',{mode:'roof',serialGame:0});
  begin(w,'stage');w.game(1,'pause');
  for(const [n,value] of gaps.entries())w.game(n%2,'jump',{mode:'roof',value,serialGame:1,revision:n});
  w.start();assert.equal(put().error,undefined);
  assert.equal(w.room().yard.view().drafts[0].o.kind,'fox');
  assert.equal(w.state().festival.stamps.length,0);
});
test('连连看路径不穿格，双座接力、超时、重复输入、单座跳台均不改卡账',t=>{
  assert.equal(linkPath([0,1,2,3,4,5,1,2,3,4,0,5],0,10),null);
  const w=setup(t),f=()=>w.state().festival.fair;
  const play=(i,mode,op,args={})=>w.game(i,op,{mode,serialGame:f()[mode]?.serial??0,...args});
  play(0,'match','play');
  for(let score=0;score<2;score++){
    const [a,b]=hint(f().match.tiles);
    play(0,'match','tile',{score,value:a});play(1,'match','tile',{score,value:b});
  }
  w.tick(76000);assert.throws(()=>play(0,'match','tile',{score:2,value:1}),/结束/);
  play(0,'roof','play');play(0,'roof','jump',{revision:0,value:1});
  assert.equal(f().roof.falls,1);assert.equal(f().roof.step,0);
  for(const [n,value] of gaps.entries()){
    if(n===3)w.leave(0);
    play(n>=3?1:n%2,'roof','jump',{value,revision:n+1});
  }
  w.start();assert.deepEqual(f().prizes,['wreath','fox']);
  assert.deepEqual(w.state().festival.ledger,[]);
  assert.equal(w.state().festival.balance,0);
});
test('六米处可给鼓手挂灯，暂停时再挪半米会撤掉失效挂点',t=>{
  const w=setup(t);
  stage(w);
  let lamp=w.put({kind:'lamp',x:41,z:39,r:0});
  const band=()=>w.state().festival.rounds.wire;
  assert.equal(company(w.state().town.items).lamp.id,lamp.id);
  begin(w,'wire');
  w.game(0,'slack');w.game(0,'walk',{hook:'band'});w.game(0,'hang',{hook:'band'});
  assert.equal(band().path[0].hook,'band');
  w.game(1,'pause');
  lamp=w.put(lamp,{x:41.5,z:39,r:0});
  assert.equal(company(w.state().town.items).lamp,null);
  w.start();begin(w,'wire');
  assert.equal(band().band,false);
  assert.deepEqual(band().path,[]);assert.deepEqual(band().plug,[false,false]);
  assert.ok(!band().tips.includes('band'));
  w.game(0,'pause');w.put(lamp,{x:41,z:39,r:0});
  begin(w,'wire');assert.equal(band().band,true);
  assert.deepEqual(w.state().festival.stamps,['stage']);
});
test('屋顶交棒后旧操作无效，重发最后一跳与再赢一局只解锁一只雪狐',t=>{
  const w=setup(t),roof=()=>w.state().festival.fair.roof;
  const play=(serialGame)=>w.game(0,'play',{mode:'roof',serialGame});
  const hop=(i,value)=>w.game(i,'jump',{value,mode:'roof',serialGame:roof().serial,revision:roof().revision});
  play(0);
  w.game(1,'baton',{mode:'roof',serialGame:1,revision:0});
  assert.equal(roof().turn,1);
  assert.throws(()=>w.game(0,'jump',{value:2,mode:'roof',serialGame:1,revision:0}),/脚印/);
  assert.equal(roof().step,0);
  for(const value of gaps.slice(0,-1))hop(roof().turn,value);
  const seat=roof().turn;
  const c={type:'festival',op:'jump',mode:'roof',value:gaps.at(-1),id:key(9444),serialGame:1,revision:roof().revision};
  assert.equal(w.send(seat,c).error,undefined);
  const version=w.state().revision;
  w.start();assert.equal(w.send(seat,c).error,undefined);
  assert.equal(w.state().revision,version);
  play(1);
  for(const value of gaps)hop(roof().turn,value);
  assert.deepEqual(w.state().festival.fair.prizes,['fox']);
  assert.deepEqual(w.state().festival.ledger,[]);
});
