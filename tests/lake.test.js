import test from 'node:test';
import assert from 'node:assert/strict';
import {archive,station} from '../server/rooms.js';
import {sample} from './device-room.js';
import {neighboursNight} from '../scripts/try-t26.js';
import * as polish from '../server/polish.js';
import {spawn} from '../src/duet/positions.js';
import {iceDance} from '../server/ice-dance.js';
import {recitalRun} from '../server/recital.js';
import {atCounter,booth} from '../src/rink/bank.js';
import {regulars,localPoint} from '../src/rink/locals.js';
import {iceAt} from '../src/corner/locomotion.js';
import {obstacle} from '../src/world.js';
import {lakePeople} from '../src/rink/placement.js';
import {soloRoutine,duration} from '../src/rink/recital.js';
import {goal,centre,distance} from '../src/rink/course.js';

function lake(t,delivered=false,newVersion=true){
  const {data,seats}=delivered?neighboursNight():sample();
  const db=archive(':memory:');db.save(data);t.after(()=>db.close());
  let now=9000;
  const app=station(db,()=>now,polish,true,true,true,true,true,true,true,true,true,newVersion);
  const peers=seats.map(()=>({log:[],send(m){this.log.push(structuredClone(m));},close(){}}));
  const send=(i,m)=>app.message(peers[i],m);
  for(const [seat,{room,secret}] of seats.entries()){
    send(seat,{type:'board',protocol:1,seat,room,secret});send(seat,{type:'ready'});
  }
  const last=(i,op)=>peers[i].log.findLast(m=>m.type==='sport'&&m.op===op);
  const act=(i,op,route,extra={})=>send(i,{type:'sport',kind:'ice',op,route,...extra});
  const jump=(i,place=11)=>send(i,{type:'place',...spawn(i,place,false,true,true,true,newVersion)});
  const visit=i=>{
    jump(i);
    for(let j=1;j<=4;j++){
      now+=315;app.tick();
      send(i,{type:'motion',...peers[i].room.data.players[i].pose,z:-22.7-j*1.15});
    }
    assert.ok(atCounter(peers[i].room.data.players[i].pose));
  };
  return {app,act,send,jump,visit,last,peers,room:peers[0].room,tick(ms){now+=ms;app.tick();}};
}
test('T38 · 借鞋只放行场地内的运动，不发印也不写正式冰痕',t=>{
  const w=lake(t),d=w.room.data;
  const snapshot=structuredClone([d.festival,d.memories,d.notes,d.players[1].pose]);
  w.act(0,'solo','skill');assert.equal(w.last(0,'start'),undefined);
  w.jump(0);
  w.act(0,'solo','skill');assert.equal(w.last(0,'start'),undefined);
  w.act(0,'invite','suite');assert.ok(!w.last(1,'invite'));
  w.visit(0);w.act(0,'solo','coach');assert.ok(!w.last(0,'start'));
  for(const route of ['suite','dance','recital','race'])w.act(0,'solo',route);
  for(const route of ['skill','encore'])w.act(0,'invite',route);
  assert.ok(!w.last(0,'start')&&!w.last(1,'invite'));
  w.act(0,'solo');assert.equal(w.last(0,'start').run.total,11);
  w.tick(2500);w.send(0,{type:'motion',...d.players[0].pose,z:-38.2});
  assert.equal(d.players[0].pose.z,-38.2);
  assert.deepEqual([d.festival,d.memories,d.notes,d.players[1].pose],snapshot);
  w.jump(0,5);assert.ok(w.last(0,'stop'));
  const old=lake(t,false,false);old.jump(0);old.act(0,'solo','practice');
  assert.ok(!old.last(0,'start'));
});
test('T38 · 同伴可同时单练，离线不抢座，双人仍需接受，已送鞋仍留冰痕',t=>{
  const w=lake(t,true);
  const d=w.room.data,n=d.memories.points.length;
  w.visit(0);w.act(0,'solo','skill');
  assert.ok(d.memories.points.length>n||d.memories.points.length===512);
  const a=w.last(0,'start').run;
  assert.deepEqual(a.ids,[0]);assert.ok(a.people[1]===null&&!a.duo&&!w.last(1,'start'));
  w.visit(1);w.act(1,'solo','encore');const b=w.last(1,'start').run;
  assert.deepEqual(b.ids,[1]);assert.notEqual(a.id,b.id);
  w.tick(3900);
  w.act(1,'iceInput',null,{round:a.id,seq:1,gas:0,edge:0,action:'tap'});
  w.tick(600);assert.equal(w.last(0,'progress').run.linked,false);
  w.act(0,'leave',null,{round:a.id});w.visit(0);w.act(0,'invite','suite');assert.ok(!w.last(1,'invite'));
  w.act(1,'leave',null,{round:b.id});w.act(0,'invite','suite');
  const {ticket}=w.last(1,'invite').offer;
  w.act(0,'accept',null,{ticket});assert.equal(w.last(0,'start').run.id,a.id);
  w.act(1,'accept',null,{ticket});const pair=w.last(0,'start').run;
  assert.ok(pair.duo&&!pair.assisted);assert.equal(pair.variant,0);
  w.act(1,'leave',null,{round:pair.id});w.visit(0);w.act(0,'solo','skill');
  assert.equal(w.last(0,'start').run.variant,1);
  const before=w.last(0,'stop');w.app.leave(w.peers[1]);w.tick(3000);
  assert.equal(w.last(0,'stop'),before);
});
test('T39 · 花滑每帧判忙无需生成整镇、相册与筹备快照',t=>{
  const w=lake(t);
  w.visit(0);w.act(0,'solo','skill');
  assert.ok(w.last(0,'start'));
  const views=['yard','memories','festival'].map(k=>t.mock.method(w.room[k],'view'));
  for(let j=0;j<100;j++)w.room.sport.tick(10260+40*j);
  assert.deepEqual(views.map(v=>v.mock.callCount()),[0,0,0]);
});
test('T38 · 木屋借鞋后自由滑行，未再次到柜台不能从冰面开挑战',t=>{
  const w=lake(t);
  w.act(1,'solo','free');assert.ok(!w.last(1,'skate'));
  w.visit(1);w.act(1,'solo','free');
  assert.equal(w.last(1,'skate').pose.z,-37);
  assert.ok(!w.last(1,'start')&&!w.last(0,'skate'));
  w.act(1,'solo','skill');assert.ok(!w.last(1,'start'));
});
test('T38 · 无操作不代滑、不代打，过时零星',()=>{
  for(const route of ['skill','recital']){
    const r={id:3,ids:[1],duo:false};
    const sim=route==='skill'?iceDance(r,route,new Map(),0):recitalRun(r,new Map(),0);
    assert.equal(sim.update(151),'finish');
    assert.equal(r.score,0);assert.equal(r.stars,0);
    if(route==='skill')assert.equal(r.index,0);else assert.equal(r.hits,0);
  }
});
test('T38 · 甲乙各自完成两侧七站，错过稳住会扣星，成绩独立',()=>{
  const records=new Map();
  for(const i of [0,1])for(const variant of [0,1]){
    const r={id:6,duo:false,ids:[i]};
    const sim=iceDance(r,'skill',records,variant);
    assert.equal(r.best,variant?2140:0);
    for(let frame=1;frame<=150*60;frame++){
      const t=frame/60,q=goal(r),p=centre(r),d=q?distance(p,q):0;
      let gas=0,edge=0,action=null;
      if(r.move?.kind==='jump'&&!variant&&t-r.move.at>.8&&!r.move.landed)action='tap';
      else if(q&&!r.move){
        if(q.kind!=='gate'&&d<1.6)action=q.kind==='turn'?'tap':'alt';
        else{gas=(p.z-q.z)/d;edge=(q.x-p.x)/d;}
      }
      sim.input(i,{round:r.id,seq:frame,action,gas,edge},t);
      if(sim.update(t)==='finish')break;
    }
    assert.ok(r.complete);
    assert.equal(r.people[1-i],null);assert.equal(r.linked,false);
    assert.deepEqual([r.index,r.turns,r.jumps,r.lifts],[7,2,2,0]);
    const a=lakePeople(r)[i];assert.ok(iceAt(a.x,a.z)>.58);
    assert.equal(r.stars,variant?1:3);
    assert.equal(r.score,variant?1740:2140);
    assert.equal(r.best,2140);
  }
  assert.equal(records.size,2);assert.ok(!records.has('suite'));
});
test('T38 · 随乐演出只响应玩家自己的拍点，两席各自独演',()=>{
  const records=new Map();
  for(const i of [0,1])for(const variant of [0,1]){
    const r={id:11,ids:[i],duo:false};
    const sim=recitalRun(r,records,variant);
    let seq=0;
    for(const q of soloRoutine){
      const t=q.at;
      assert.equal(r.people[1-i],null);assert.equal(r.linked,false);
      sim.input(1-i,{round:r.id,seq:++seq,action:q.key},t);
      assert.equal(r.pressed[1-i],null);
      sim.update(t);sim.input(i,{round:r.id,seq:++seq,action:q.key},t);
    }
    assert.equal(sim.update(duration),'finish');
    assert.deepEqual([r.score,r.stars,r.hits],[1300,3,13]);
  }
  assert.equal(records.size,2);assert.ok(!records.has('recital'));
});
test('T38 · 柜台有碰撞，通道畅通，五位新滑冰居民始终在湖内',()=>{
  assert.equal(obstacle(62,-29.6,.32,[booth]),'kiosk');
  assert.equal(obstacle(59.7,-29.6,.32,[booth]),null);
  const skaters=regulars.filter(r=>r.circle);assert.equal(skaters.length,5);
  for(let t=0;t<230;t+=.25){
    const points=skaters.map(r=>localPoint(r,t));
    for(const [i,p] of points.entries()){
      assert.ok(iceAt(p.x,p.z)>.58);
      for(const q of points.slice(i+1))assert.ok(distance(p,q)>.9);
    }
  }
});
