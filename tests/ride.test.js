import assert from 'node:assert/strict';
import test from 'node:test';
import * as extension from '../server/ride.js';
import {make,key} from './winter-room.js';
import {spawn} from '../src/duet/positions.js';
import {duration as span,end,itinerary,trainAt,landing,blocked,circumference,stationAngle,coachPoint,rampFloor} from '../src/ride/route.js';
import {length,night} from '../src/eve/score.js';
import {collision} from '../src/corner/score.js';
import {obstacle} from '../src/world.js';
import {guardCoaches,travellers} from '../src/ride/camera.js';
import {Vector3} from 'three';
import {Stride} from '../src/corner/locomotion.js';

function journey(t){
  const x=make(t,extension);
  let seq=17000;
  const shop=x.setup();x.wire();
  function stamp(){
    function both(op){
      for(const i of [0,1]){
        const {turn,play,step}=x.snap(i).eve;
        const result=x.send(i,{type:'eve',op,turn,play,step,pair:x.room().pair,id:key(++seq)});
        assert.ok(!result.error,result.error);
      }
    }
    both('up');both('pull');
    for(let k=0;k<night;k++){
      x.tick(length(k)-x.snap(0).eve.elapsed-120);
      both('seen');x.tick(120);
    }
    assert.equal(x.mem().phase,'night');
  }
  const station=i=>x.send(i,{type:'place',...spawn(i)});
  const r=(i=0)=>x.snap(i).ride;
  function send(i,op,more={}){
    const {turn,play,step,loading}=r(i);
    return x.send(i,{type:'ride',op,id:key(++seq),turn,play,loading,step,pair:x.room().pair,
      revision:x.state().revision,photo:null,...more});
  }
  const both=op=>{for(const i of [0,1]){const v=send(i,op);assert.ok(!v.error,v.error);}};
  function queue(){station(0);station(1);}
  const begin=()=>{stamp();queue();both('check');both('ready');};
  function pass(){
    const {step,elapsed}=r();x.tick(span(step)-elapsed-90);both('seen');x.tick(90);
  }
  return {...x,ride:r,act:send,both,queue,shop,stamp,station,begin,pass};
}
test('Q14 · 80 秒环轨起终点、方向、加减速、落脚与视线盒',()=>{
  for(const i of [0,1]){
    const p=landing(i);assert.equal(obstacle(p.x,p.z,.32,collision),null);
    for(let k=0;k<16;k++){
      const [x,,z]=coachPoint(stationAngle,-7.35+.24*k,0,i?-.59:.59);
      assert.equal(obstacle(x,z,.32,collision),null);
    }
  }
  let previous=trainAt(-5);
  assert.equal(previous.speed,0);
  for(let k=1;k<=800;k++){
    const p=trainAt(k/10);
    assert.ok(Math.abs(p.distance-previous.distance-(p.speed+previous.speed)*.05)<1e-8);
    assert.ok(Math.abs(Math.hypot(p.x,p.z)-132)<1e-7);
    previous=p;
  }
  assert.ok(Math.abs(previous.distance-circumference)<1e-7);
  assert.equal(previous.speed,0);
  assert.ok(Math.abs(previous.x-21.9)<1e-8);
  const b={x:0,z:2,w:1,h:2,d:1};
  assert.equal(blocked([0,2,4],[0,1,0],b),true);
  assert.equal(blocked([0,6,4],[0,3,0],b),false);
});
test('Q14 · 站台近跟避让三节车身，已有遮挡仍优先，行车取景不受影响',()=>{
  const view={barriers:{limit:(a,b)=>Math.min(4.86,a.distanceTo(b))}};
  guardCoaches(view);
  const {limit}=view.barriers;
  for(const i of [-1,0,1]){
    const angle=stationAngle+i*8.335/132;
    for(const along of [-3.9,0,3.9]){
      const at=across=>new Vector3(...coachPoint(angle,across,1.79,along));
      assert.ok(Math.abs(limit(at(-4),at(.8))-2.31)<1e-6);
      assert.ok(Math.abs(limit(at(-4),at(-3.1))-.9)<1e-6);
      assert.equal(limit(at(-8),at(-2)),4.86);
    }
  }
  const b=spawn(1),from=new Vector3(b.x,1.37,b.z),to=new Vector3(23.666,1.807,129.009);
  const reach=limit(from,to);
  assert.ok(reach>2.65&&reach<2.8);
  view.cinema={};
  assert.equal(limit(from,to),from.distanceTo(to));
});
test('Q20 · 两座上下坡板时支撑脚跟随坡面且不横滑，落座后不原地走路',()=>{
  let frames=0,planted=0,landings=0;
  for(const fps of [24,30,60,90])for(const seat of [0,1]){
    const p={},rig=travellers({p,other:{}},seat),stride=new Stride();
    for(const [start,span] of [[-5,5],[0,80],[80,6]]){
      let previous=[];
      for(let k=0;k<span*fps;k++){
        const t=start+k/fps;
        rig.walk(t);
        const {feet,moving}=stride.tick(p,1/fps,t);
        if(start===0){
          assert.ok(p.seated&&!moving&&!stride.events.length);
          continue;
        }
        if(!rig.hand(0))continue;
        frames++;
        assert.ok(!p.seated&&feet.some(f=>f.contact));
        for(const f of feet){
          if(f.land)landings++;
          if(!f.contact)continue;
          const y=rampFloor(p.x,p.z)+f.y;
          assert.ok(Math.abs(y-rampFloor(f.wx,f.wz))<1e-6);
          const last=previous[f.i];
          if(!last?.contact||f.land)continue;
          assert.ok(Math.hypot(f.wx-last.wx,f.wz-last.wz)<1e-6);
          planted++;
        }
        previous=feet.map(({wx,wz,contact})=>({wx,wz,contact}));
      }
    }
    rig.clear();assert.equal(p.walkway,null);
  }
  console.log({frames,planted,landings});
  assert.ok(frames>2000&&planted>1500&&landings>80);
});
test('Q14 · 夜游、站台、同伴、照片与撤票均须有效，等待中不可偷改布局',t=>{
  const x=journey(t);
  assert.match(x.act(0,'check').error,/星/);
  x.stamp();
  assert.match(x.act(0,'check').error,/站台/);x.queue();
  assert.match(x.act(1,'check',{photo:'other'}).error,/本局/);
  assert.match(x.act(1,'check',{revision:0}).error,/变化/);
  const {turn}=x.ride();
  x.act(0,'check');x.tick(50000);assert.equal(x.mem().phase,'night');
  assert.ok(x.send(1,{type:'yard',op:'take',id:key(111)}).error);
  x.act(0,'cancel');assert.ok(x.act(0,'check',{turn}).error);
  x.act(1,'check');x.leave(0);assert.deepEqual(x.ride(1).checked,[false,false]);
  assert.ok(x.act(1,'check').error);x.join(0);x.both('check');x.act(0,'ready');
  x.tick(60000);assert.equal(x.ride().play,null);assert.deepEqual(x.ride().ready,[true,false]);
  x.act(1,'ready');assert.ok(x.ride().play);
});
test('Q14 · 店址和锅帽两处、同地补景、无偏好、长椅失配与收起',t=>{
  const x=journey(t);
  const pic=kind=>x.mem().photos.find(o=>o.kind===kind).id;
  function photo(kind){
    x.cmd(0,'invite',{kind,pose:1});
    const {key}=x.snap(1).memories.invite;
    assert.ok(!x.cmd(1,'pose',{key,pose:2}).error);
  }
  x.cmd(0,'pot',{previous:null,choice:1});photo('snow');
  x.add();const bench=x.add();photo('cat');
  const plan=(...picks)=>itinerary(x.state(),picks).shots;
  const first=plan(pic('snow'),pic('opening'));
  assert.deepEqual(first.map(s=>s.kind),['snow','shop','ice']);
  const same=plan(pic('snow'),pic('snow'));
  assert.deepEqual(same[0].seats,[0,1]);assert.equal(same[1].kind,'shop');
  assert.ok(plan(pic('cat')).some(s=>s.kind==='cat'));
  x.put(bench,null,true);assert.ok(plan(pic('cat')).some(s=>s.reason==='packed'&&s.photos[0]===pic('cat')));
  const next=x.put(x.shop,{x:-35,z:33,r:1});
  const moved=plan(pic('opening')).find(s=>s.kind==='shop');
  assert.equal(moved.x,-35);assert.equal(moved.r,1);assert.equal(moved.moved,true);
  const def=plan(null,null);assert.equal(def[0].kind,'shop');assert.equal(def[1].kind,'ice');
  x.put(next,null,true);
  const packed=plan(pic('opening'),pic('snow'));
  const repl=packed.find(s=>s.reason==='packed');assert.equal(repl.kind,'ice');assert.equal(repl.photos[0],pic('opening'));
  assert.ok(!packed.some(s=>s.kind==='shop'));
});
test('Q14 · 正前方有遮挡改机位，全部遮挡保留原照并取代景',t=>{
  const x=journey(t);
  const id=x.mem().photos.find(q=>q.kind==='opening').id;
  const fake=structuredClone(x.state());
  const shot=()=>itinerary(fake,[id,null]).shots.find(q=>q.seats[0]===0);
  assert.equal(shot().camera.angle,0);
  fake.town.items.push({x:32,z:48,r:0,kind:'fir',id:'test-pine'});
  assert.ok(shot().camera.angle>0);
  fake.town.items.push({x:32,z:44.5,r:0,kind:'cabin',id:'forced-obstruction'});
  assert.equal(shot().reason,'blocked');assert.equal(shot().photos[0],id);
});
test('Q14 · 零余额且未兑换也有星形，预订猫爪不二次扣款',t=>{
  const x=journey(t);
  const sample=structuredClone(x.state());sample.festival.balance=0;sample.memories.photos=[];
  assert.deepEqual(itinerary(sample,[null,null]).sparks,[-1]);
  assert.equal(itinerary(sample,[null,null]).rink,null);
  function ask(i,op){
    const {book,serial,offer}=x.snap(i).festival;
    return x.send(i,{type:'festival',op,id:key(31000+i),pair:x.room().pair,option:0,book,serial,offer:offer?.id,round:null,key:null});
  }
  assert.ok(!ask(0,'fire').error);assert.ok(!ask(1,'yes').error);
  x.skate(0);x.skate(1);
  x.begin();assert.deepEqual(x.ride().plan.sparks,[0]);assert.equal(x.state().festival.balance,0);
  assert.ok(x.ride().plan.rink.strokes.every(n=>n>1.5));
  const before=structuredClone(x.state().festival);
  for(let i=0;i<end;i++)x.pass();
  assert.deepEqual(x.state().festival,before);
  assert.deepEqual(x.state().players.map(p=>p.pose),[spawn(0),spawn(1)]);
  x.put(x.shop,{x:-35,z:33,r:1});
  assert.equal(x.state().ride.frozen.items[0].x,32);
  x.start();assert.equal(x.ride().step,end);assert.ok(x.act(1,'check').error);
});
test('Q14 · 座位代收只给本人，投递一次，邮局内容与冻结数据隔离',t=>{
  const x=journey(t),letter='为你留一把椅子';
  x.cmd(0,'post',{target:'station',body:letter});
  x.cmd(1,'delegate');x.stamp();x.queue();
  x.act(0,'check');assert.equal(x.mem().phase,'night');
  x.act(1,'check');assert.equal(x.mem().phase,'train');
  assert.equal(x.snap(0).pocket.inbox.guide.name,'甲座');
  assert.equal(x.snap(1).pocket.inbox.guide.name,'乙座');
  assert.ok(!JSON.stringify(x.snap(1)).includes(letter));
  assert.ok(!JSON.stringify(x.state().ride).includes(letter));
  assert.equal(x.cmd(1,'read').pocket.inbox.body,letter);
  x.both('ready');assert.ok(x.cmd(0,'clear').error);
  assert.ok(x.send(1,{type:'festival',id:key(400),op:'start'}).error);
  x.start();assert.equal(x.snap(0).pocket.inbox.status,'sealed');assert.equal(x.snap(0).pocket.out.status,'read');
  assert.equal(x.cmd(1,'read').pocket.inbox.place,'乙座');
});
test('Q18 · 离线、替换、早报与写入失败均不推进，恢复沿用同一份取景',t=>{
  const x=journey(t),save=x.db.save;
  x.stamp();x.queue();
  x.db.save=()=>{throw Error('测试写入失败');};x.both('check');
  assert.ok(x.ride().issue);assert.equal(x.mem().phase,'night');
  x.db.save=save;x.both('check');x.both('ready');
  const plan=x.ride().plan;
  x.both('seen');x.tick(8000);
  assert.equal(x.ride().step,0);assert.equal(x.ride().play,null);
  for(let i=0;i<end;i++){
    const token=x.ride().play;
    x.leave(1);x.join(1);x.start();
    assert.deepEqual(x.ride().plan,plan);assert.equal(x.ride().step,i);
    x.both('check');x.both('ready');assert.notEqual(x.ride().play,token);
    if(i===end-1){
      x.db.save=()=>{throw Error('到站写入失败');};
      x.pass();assert.equal(x.ride().step,i);assert.ok(x.ride().issue);
      x.db.save=save;x.both('check');x.both('ready');
    }
    x.pass();
  }
  assert.equal(x.ride().step,end);
});
test('Q14 · 指向与汽笛只在行车段发送，限频且不写回房间',t=>{
  const x=journey(t);x.begin();x.pass();x.tick(730);
  const before=structuredClone(x.state());
  x.act(0,'point',{x:2,y:1,z:3});x.act(0,'point',{x:1,y:1,z:2});
  x.act(0,'horn');x.act(0,'horn');
  const log=x.people[1].log.filter(m=>m.type==='ride');
  assert.deepEqual(log.map(m=>m.op),['point','horn']);
  assert.deepEqual(x.state(),before);
});
