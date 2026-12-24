import assert from 'node:assert/strict';
import test from 'node:test';
import {spawn} from '../src/duet/positions.js';
import {critter} from '../src/advent/wildlife.js';
import {cast} from '../src/life/schedule.js';
import {obstacle,fixtures} from '../src/world.js';
import {collision} from '../src/corner/score.js';
import {lowHolly} from '../src/noel/holly.js';
import {neighboursNight,preview} from '../scripts/try-t20.js';
import {serve} from '../server/t04.js';

test('T20 · 两席抵达时能看同一处，原版站位不变且新站位能向前走',()=>{
  const pair=neighboursNight();
  for(const place of [2,5]){
    const [a,b]=[0,1].map(i=>spawn(i,place,false,true,true));
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.87);
    for(const [i,p] of [a,b].entries()){
      assert.deepEqual(spawn(i,place,true,true,true),p);
      assert.notDeepEqual(spawn(i,place,false,true),p);
      if(place===5)assert.deepEqual(pair.data.players[i].pose,p);
      for(let t=0;t<1.7;t+=.125)
        assert.equal(obstacle(p.x+Math.sin(p.face)*t,p.z-Math.cos(p.face)*t,.32,collision),null);
    }
  }
  for(const k of [1,7,8,10,11,12,13,14,17,19,21,22,23,24])
    assert.deepEqual(spawn(1,k,true,true,true),spawn(1,k,true,true,false));
});

test('T20 · 三种冬青叶色共用一张折叶网格，果实和雪仅在原有道具边缘',()=>{
  const blades=new Set(),colours=new Set(),points=[];
  lowHolly({put(geo,key,tint,...p){blades.add(geo);colours.add(tint);points.push(p);},
    dot(key,tint,...p){points.push(p);}});
  assert.equal(blades.size,1);assert.equal(colours.size,3);
  const [leaf]=blades;
  for(const attr of Object.values(leaf.attributes))assert.ok(attr.array.every(Number.isFinite));
  for(const [x,y,z,w,h,d] of points){
    assert.ok(y+h<.61&&Math.min(w,h,d)>0);
    assert.ok(fixtures.some(f=>['lamp','bench'].includes(f.kind)&&
      Math.hypot(Math.max(0,Math.abs(x-f.x)-f.w*.5),Math.max(0,Math.abs(z-f.z)-f.d*.5))<.45));
  }
  leaf.dispose();
});

test('T20 · 广场红胸鸟在啼鸣前后用同一房间时间取样，两席表情和骨骼一致',()=>{
  // These are the two live samples on opposite sides of an alertness threshold.
  // Evaluate both rigs at BOTH timestamps, including one in reduced motion.
  const i=cast.findIndex(r=>r.role==='robin-plaza'),r=cast[i];
  const a=critter({},r,true),b=critter({},r,true);
  function pose(toy,t,reduce){
    toy.pose(t+i*23.174,0,0,0,0,0,reduce);
    toy.root.updateMatrixWorld(true);
    return {expression:toy.expression,bones:toy.rig.bones.flatMap(x=>x.matrixWorld.toArray())};
  }
  const times=[20.15569999998808,20.16015000000596];
  const seen=times.map(t=>{
    const l=pose(a,t,false),h=pose(b,t,true);
    assert.deepEqual(l,h);return l.expression;
  });
  assert.deepEqual(seen,['smile','curious']);
  for(let j=-48;j<=48;j++){
    const t=20.158+j/240;
    assert.deepEqual(pose(a,t,false),pose(b,t,true));
  }
});

test('T20 · 限制时段切换在临时试玩，禁止写入正式站台或启动异地试玩',async()=>{
  for(const config of [{path:'data/t20.sqlite'},{port:4190},{port:4210},{host:'0.0.0.0'},{noel:false}]){
    await assert.rejects(serve({noel:true,preview,path:':memory:',port:0,...config}),/试玩|临时|本机/);
  }
});
