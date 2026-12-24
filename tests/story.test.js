import test from 'node:test';
import assert from 'node:assert/strict';
import {make,key} from './winter-room.js';
import * as fair from '../server/fair.js';
import {inGate,nextHook,stars} from '../src/story/trials.js';
import {trailTo} from '../src/yard/sites.js';
import {station,archive} from '../server/rooms.js';

function game(t,kind){
  const w=make(t,fair);w.room().decor=true;
  const shop=w.put({kind:'shop',x:32,z:39,r:0});
  assert.equal(shop.kind,'shop');assert.equal(w.state().notes.length,0);
  w.music();
  const active=()=>w.state().festival.rounds[kind],start=(trial=true)=>{
    w.game(0,'start',{kind,trial});w.game(1,'yes');
  };
  start();assert.ok(active().trial);
  return {...w,r:active,start,frame:()=>w.people[0].log.findLast(m=>m.animation)?.animation};
}

test('T31 合拍需要两人同一圈压模，三个节拍依次缩短',t=>{
  const w=game(t,'bake');
  for(let n=0;n<3;n++){
    for(const i of [0,1])w.game(i,'aim',{value:w.r().targets[n][i]});
    const length=3200-n*420;
    w.tick((length*1.5-w.r().elapsed%length)%length);w.game(0,'press');
    if(!n){
      w.tick(length);assert.equal(w.r().misses,1);assert.equal(w.r().count,0);
      w.game(0,'press');
    }
    w.game(1,'press');w.tick(501);assert.equal(w.r().count,n+1);
  }
  w.game(0,'eye',{option:2});w.game(1,'eye',{option:1});
  assert.equal(w.state().festival.ledger.at(-1).stars,2);
});
test('T31 五弯送鞋，漏刹车只重置一弯，过弯换手',t=>{
  const w=game(t,'sled');
  function bend(brake){
    const {switcher:i,count,course}=w.r();
    w.game(i,'turn',{value:course[count]});
    for(let n=0;n<40&&w.r()&&w.r().count===count&&!w.r().crashed;n++){
      if(brake&&inGate(w.r(),w.frame().dist)&&!w.frame().braked)w.game(1-i,'brake');
      w.game(1-i,'go');w.tick(180);
    }
  }
  bend(false);assert.equal(w.r().reason,'brake');w.game(1,'retry');
  for(let n=0;n<5;n++){
    assert.equal(w.r().count,n);assert.equal(w.r().switcher,n%2);
    bend(true);
  }
  assert.equal(w.state().festival.ledger.at(-1).stars,2);
});
test('T31 五处挂点依谱接力，两端接合后才盖章',t=>{
  const w=game(t,'wire');
  for(const i of [0,1])w.game(i,'slack');
  for(let j=0;j<5;j++){
    const [i,hook]=nextHook(w.r());
    w.game(i,'walk',{hook});w.game(i,'hang',{hook});assert.equal(w.r().path.length,j+1);
  }
  for(const i of [0,1]){
    assert.equal(stars(w.r()),3);
    w.game(i,'walk',{hook:'join'});w.game(i,'plug',{hook:'join'});
  }
  assert.equal(w.state().festival.route.length,5);
  assert.equal(w.state().festival.ledger.at(-1).stars,3);
});
for(const k of ['wire','sled','bake'])test('T31 '+k+' 中途换悠闲保留同一轮',t=>{
  const w=game(t,k),id=w.r().id;
  w.game(0,'pause');w.start(false);
  assert.equal(w.r().trial,false);assert.equal(w.r().id,id);
  assert.equal(w.r().pattern,undefined);
});
test('T31 从站台出发的光点在店门前收束',()=>{
  const trace=trailTo([{kind:'shop',x:32,z:39,r:0}],{x:32,z:44});
  assert.deepEqual(trace({x:23,z:124})[0],[17.5,122]);
  assert.deepEqual(trace({x:32,z:50}).at(-1),[32,44]);
});
test('T31 烟花只在广场发射，手持不限地点，双方共享时钟且不写入进度',t=>{
  const db=archive(':memory:');t.after(()=>db.close());
  const app=station(db,()=>45000,fair,true,true,true,true,true,true,true,true,true,true);
  const peers=[0,1].map(i=>{
    const p={events:[],send(m){if(m.type==='spark')this.events.push(m);},close(){}};
    app.message(p,{type:'board',protocol:1,room:key(1),seat:i,secret:key(i+3),claim:{name:'旅人'+i,look:i}});
    app.message(p,{type:'ready'});return p;
  });
  const emit=kind=>app.message(peers[0],{type:'spark',kind});
  emit(3);emit('wand');emit('wand');
  assert.deepEqual(peers[1].events.map(e=>e.kind),['wand']);
  const r=peers[0].room;
  app.message(peers[0],{type:'place',x:-3.26,z:23.56,face:-.052,place:5});
  const s=JSON.stringify(r.data);emit(98);emit(2);emit(0);
  assert.deepEqual(peers[1].events.map(e=>e.kind),['wand',2]);
  assert.deepEqual(peers[0].events,peers[1].events);
  assert.equal(JSON.stringify(r.data),s);
});

