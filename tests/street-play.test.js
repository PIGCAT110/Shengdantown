import test from 'node:test';
import assert from 'node:assert/strict';
import {make} from './winter-room.js';
import * as fair from '../server/fair.js';
import {flagAt,hazards,contact,lateral,safeSide,ahead,runSeconds,laneWidth} from '../src/story/descent.js';
import {nextHook} from '../src/story/trials.js';
import {clips3D as hooks} from '../src/story/street-rules.js';

function play(t,kind){
  const w=make(t,fair);
  w.room().decor=true;w.put({kind:'shop',x:32,z:39,r:0});w.music();
  const start=(trial=true)=>{
    w.game(0,'start',{kind,trial,street:true});
    const pending=w.snap(0).festival;
    assert.ok(pending.offer.street);
    w.game(1,'yes');assert.ok(w.snap(0).festival.active.street);
  };
  start();
  return {...w,start,r:()=>w.state().festival.rounds[kind],
    frame:()=>w.people[0].log.findLast(m=>m.animation)?.animation};
}
test('T32 店前两人各擀两次，暂停保留面团，压模后换新面团',t=>{
  const w=play(t,'bake');
  assert.throws(()=>w.game(0,'aim',{value:1}),/擀/);assert.deepEqual(w.r().axis,[0,0]);
  w.game(0,'roll');w.game(0,'roll');w.game(1,'roll');w.game(1,'pause');w.start();
  assert.deepEqual(w.r().roll,[2,1]);w.game(1,'roll');
  for(const i of [0,1])w.game(i,'aim',{value:w.r().targets[0][i]});
  w.tick(1600);for(const i of [0,1])w.game(i,'press');w.tick(510);
  assert.equal(w.r().count,1);assert.deepEqual(w.r().roll,[0,0]);
  w.game(0,'pause');w.start(false);
  for(let j=1;j<3;j++){
    for(const i of [0,1]){w.game(i,'roll');w.game(i,'roll');}
    for(const i of [0,1])w.game(i,'aim',{value:w.r().targets[j][i]});
    w.tick(560);
  }
  w.game(0,'eye',{option:0});w.game(1,'eye',{option:1});w.tick(1700);
  assert.equal(w.state().festival.ledger.length,1);
});
test('T35 双席连续 420 米，撞箱只罚一次，过门不停车或撤销按键',t=>{
  const w=play(t,'sled');
  assert.throws(()=>w.game(1,'steer',{value:-1}),/掌舵/);
  assert.throws(()=>w.game(0,'go'),/分工/);
  let prev=w.frame(),hitAt=0,flags=0;
  for(let j=0;j<420&&w.r();j++){
    const f=w.frame(),r=w.r(),gate=flagAt(r,r.count);
    assert.equal(r.switcher,0);assert.equal(r.crashed,false);
    assert.ok(f.metres>=prev.metres);
    if(!hitAt&&r.crashes){hitAt=f.runMs;assert.equal(r.reason,'crate');}
    if(f.metres>39&&f.metres<60)assert.equal(r.crashes,1);
    if(prev.step!==f.step){
      assert.equal(f.step,prev.step+1);
      assert.ok(f.speed>10&&f.boost);
      assert.ok(f.metres>=f.step*84);
      assert.ok(Math.abs(f.lane-prev.lane)<.28);
      flags++;
    }
    const o=ahead(r,f.metres);
    const ideal=f.metres<41?0:o&&o.d<gate&&o.d-f.metres<27?safeSide(o,f.runMs,f.metres,f.speed):r.course[r.count]*.77;
    const shift=ideal-f.lane-f.spin*.08;
    w.game(0,'steer',{value:Math.abs(shift)<.14?0:Math.sign(shift)});
    w.game(1,'go');prev=f;w.tick(140);
  }
  assert.equal(flags,4);assert.ok(hitAt>3000);
  const [saved]=w.state().festival.ledger;
  assert.equal(saved.crashes,1);assert.equal(saved.stars,2);assert.equal(saved.best,5);
  assert.ok(saved.runMs>=prev.runMs+3000&&saved.runMs<=prev.runMs+3140);
  assert.deepEqual(w.state().festival.stamps,['sled']);
});
test('T35 点刹不归零，松手下滑，暂停可从同一位置恢复，未穿门也能继续',t=>{
  const w=play(t,'sled');
  for(let i=0;i<12;i++){w.game(1,'go');w.tick(250);}
  const speed=w.frame().speed;
  w.game(1,'brake');w.tick(650);
  assert.ok(w.frame().speed>0&&w.frame().speed<speed);
  w.game(0,'pause');const prior=w.r().metres;
  w.tick(6000);w.start();assert.equal(w.frame().metres,prior);
  w.tick(500);assert.equal(w.frame().metres,prior);
  w.game(1,'go');w.tick(16000);assert.ok(w.frame().metres>84);
  assert.ok(w.r().crashes>=2);assert.equal(w.r().crashed,false);
  assert.ok(w.frame().speed>0&&w.frame().speed<7);
});
test('T32 挂灯和接头均需角色实际走近，远程点钩无效',t=>{
  const w=play(t,'wire');
  function approach(i,hook){
    const [x,,z]=hooks[hook].xyz;
    Object.assign(w.state().players[i].pose,{x,z:z+.82});
  }
  for(const i of [0,1])w.game(i,'slack');
  for(let j=0;j<5;j++){
    const [i,hook]=nextHook(w.r());
    w.game(i,'walk',{hook});assert.throws(()=>w.game(i,'hang',{hook}),/走近/);assert.equal(w.r().path.length,j);
    approach(i,hook);w.game(i,'hang',{hook});assert.equal(w.r().path.length,j+1);
  }
  for(const i of [0,1]){
    assert.throws(()=>w.game(i,'plug',{hook:'join'}),/走近/);assert.equal(w.r().plug[i],false);
    approach(i,'join');w.game(i,'plug',{hook:'join'});
  }
  assert.equal(w.state().festival.route.length,5);
});

test('T32 邀请撤回保持站位，雪橇换手需共同同意，松手后停止横移',t=>{
  const w=make(t,fair);w.room().decor=true;w.music();
  const poses=w.state().players.map(p=>({...p.pose}));
  const invite=()=>w.game(0,'start',{kind:'sled',trial:true,street:true});
  invite();w.game(1,'cancel');assert.deepEqual(w.state().players.map(p=>p.pose),poses);
  invite();w.game(1,'yes');
  w.game(0,'steer',{value:1});w.tick(190);w.game(0,'steer',{value:0});w.tick(800);
  const frame=()=>w.people[0].log.findLast(m=>m.animation)?.animation;
  const stop=frame().lane;assert.ok(stop>.29&&stop<.65);w.tick(920);assert.equal(frame().lane,stop);
  assert.throws(()=>w.game(0,'go'),/分工/);
  assert.throws(()=>w.game(0,'slow'),/分工/);
  w.game(1,'slow');assert.equal(w.state().festival.rounds.sled.slow,true);
  w.game(1,'swap');assert.equal(w.state().festival.rounds.sled.switcher,0);w.game(0,'yes');
  assert.equal(w.state().festival.rounds.sled.switcher,1);assert.equal(frame().lane,stop);
});

test('T32 两种座位都能绕开围栏和雪人，经过五个实际挂点回树前',async()=>{
  const {treeLights}=await import('../src/story/treelights.js');
  const {collision}=await import('../src/corner/score.js');
  const {reach}=await import('../src/story/street-rules.js');
  const T=await import('three');
  for(const seat of [0,1]){
    const p={x:seat?2.33:-2.33,z:10.45,face:0};
    const game={p,other:{...p},view:{camera:{aspect:1.7}},walls:collision,
      scene:new T.Scene(),kit:{mats:new Proxy({},{get:()=>new T.MeshLambertMaterial()})}};
    const s=treeLights(game,seat);
    const r={path:[],plug:[false,false],trial:true,pattern:[]};
    s.enter();
    for(const key of ['pine','cone','left','right','snow','join']){
      s.walk(key);assert.ok(s.walking,key);
      for(let j=0;j<460&&s.walking;j++){
        s.tick(r,{},j/60,1/60,0,new Set());
        assert.ok(Math.hypot(p.x,p.z)>6.68,key);
      }
      assert.ok(reach(p,key),key+' '+p.x+' '+p.z);
    }
  }
});

test('T33 推拉同拍可加宽亮区，双人逐块裱花，提前挤和重复挤都不会跳过',t=>{
  const w=play(t,'bake');
  for(let k=0;k<3;k++){
    for(let j=0;j<2;j++){
      w.game(1,'roll');w.tick(135);w.game(0,'roll');
    }
    assert.equal(w.r().paired,2);
    for(const i of [0,1])w.game(i,'aim',{value:w.r().targets[k][i]});
    const len=3200-k*420;
    w.tick((1.5*len-w.r().elapsed%len)%len);
    assert.ok(w.frame().tempo.radius>.16-.025*k);
    w.game(1,'press');w.game(0,'press');w.tick(555);
    assert.equal(w.r().count,k+1);
  }
  w.game(0,'eye',{option:2});w.game(1,'eye',{option:0});
  assert.deepEqual(w.r().dots,[0,0]);
  w.game(1,'squeeze',{cookie:0});
  assert.ok(w.people[1].log.some(m=>m.error?.includes('金圈')));
  assert.deepEqual(w.r().dots,[0,0]);
  assert.equal(w.r().misses,1);
  for(let cookie=0;cookie<3;cookie++){
    w.tick(1220);w.game(1,'squeeze',{cookie});w.game(1,'squeeze',{cookie});
    assert.deepEqual(w.r().dots,[cookie,cookie+1]);
    if(!cookie){w.game(0,'pause');w.start();w.tick(1220);}
    w.game(0,'squeeze',{cookie});assert.deepEqual(w.r().dots,[cookie+1,cookie+1]);
  }
  w.tick(1000);assert.equal(w.state().festival.ledger[0].perfect,6);
  assert.equal(w.state().festival.ledger[0].stars,2);
  assert.equal(w.state().town.items.find(x=>x.kind==='shop').sign,'星糖姜饼');
});
test('T35 滚雪球和礼物车在真实车道横移，时间、横向与纵向均须相交才碰撞',()=>{
  for(const o of hazards.filter(o=>o.range)){
    const ms=1280,at=lateral(o,ms);
    assert.ok(Math.abs(at+lateral(o,ms+500*o.period))<1e-9);
    assert.ok(contact(o,o.d,at/laneWidth,ms));
    assert.ok(!contact(o,o.d+3,at/laneWidth,ms));
    assert.ok(!contact(o,o.d,at>0?-1:1,ms));
  }
  assert.equal(ahead({trial:false,count:0},0),null);
  assert.equal(runSeconds(14120,2),'20.1');
});
