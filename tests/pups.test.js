import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {puppy} from '../src/advent/puppy.js';
import {residents} from '../src/advent/routes.js';
import {collision} from '../src/corner/score.js';
import {dogPlay,playmate,pupsAt,puppyView} from '../src/life/pups.js';
import {beginVisit,playTime,trip} from '../src/life/visits.js';
import {spawn} from '../src/duet/positions.js';
import {obstacle} from '../src/world.js';

const {hypot}=Math;
const kit={coloured:{},mats:new Proxy({},{get:()=>new T.MeshBasicMaterial()})};
const dogs=[residents.find(r=>r.role==='spaniel'),playmate];

test('T16 · 可可和小霜轮流领跑、回到原位碰鼻，迟到或暂停不改变共同路线',()=>{
  const meet=pupsAt(22.5),join=pupsAt(5.75);
  assert.equal(meet.stage,'nuzzle');
  assert.ok(pupsAt(.85).points.spaniel.action.bow>.98);
  assert.ok(pupsAt(1.61).points.husky.action.bow>.98);
  assert.ok(join.points.husky.action.jump>.98);
  assert.ok(pupsAt(15.75).points.spaniel.action.jump>.98);
  assert.deepEqual(join,pupsAt(24*77000000+5.75));
  assert.deepEqual(meet,pupsAt(-1.5));
  const paused=pupsAt(5.75,1);
  let prev=pupsAt(-1/60);
  for(let frame=0;frame<24*60;frame++){
    const state=pupsAt(frame/60),{spaniel:a,husky:b}=state.points;
    assert.ok(hypot(a.x-b.x,a.z-b.z)>1.05);
    for(const {role} of dogs){
      const p=state.points[role],q=prev.points[role];
      assert.ok(hypot(p.x-q.x,p.z-q.z)<.037);
      assert.ok(p.x>=-2.25&&p.x<=3.15&&p.z>15&&p.z<18);
      assert.ok(!obstacle(p.x,p.z,.37,collision));
      assert.ok(hypot(p.x-puppyView.x,p.z-puppyView.z)>3.2);
      assert.ok(hypot(p.x-puppyView.friend[0],p.z-puppyView.friend[1])>3.2);
    }
    prev=state;
  }
  for(const {role} of dogs){
    const a=paused.points[role],b=join.points[role];
    assert.deepEqual([a.x,a.z,a.yaw],[b.x,b.z,b.yaw]);
    assert.equal(a.walk,0);assert.equal(a.action.jump,0);
    assert.ok(meet.points[role].action.nuzzle>.98);
  }
  assert.ok(pupsAt(3.4).points.husky.x>1.3);
  assert.ok(pupsAt(13.4).points.spaniel.x<-.2);
});

test('T16 · 弯道承重爪落在同一片雪上，减少动态仍能看见邀玩、跳跃和碰爪',()=>{
  for(const {role,size} of dogs){
    const dog=puppy(kit,role==='spaniel',role);
    dog.root.scale.setScalar(size);
    for(const reduce of [false,true]){
      let prev=[],landed=0,air=0;
      for(let i=0;i<24*60;i++){
        const t=i/60,p=pupsAt(t).points[role];
        dog.root.position.set(p.x,0,p.z);dog.root.rotation.y=p.yaw;
        dog.pose(t,p.distance/(dog.stride*size),p.walk,0,0,0,reduce,p.action);
        if(p.action.bow>.95)assert.ok(dog.rig.base.rotation.x>.2);
        const world=dog.feet.map(({leg},index)=>{
          assert.ok(leg.error<.001&&leg.end.y>.034);
          const v=leg.tip.getWorldPosition(new T.Vector3()),q=prev[index];
          const floor=.03501*size;
          if(p.walk===1&&q&&v.y<floor&&q.y<floor){
            assert.ok(v.distanceTo(q)<.006);
            landed++;
          }
          return v;
        });
        if(world.every(v=>v.y>.12))air++;
        prev=world;
      }
      assert.ok(landed>700&&air>10);
      dog.pose(0,0,0,0,1,1,reduce);
      assert.ok(dog.feet[0].leg.end.y>.165);
    }
  }
});

test('T16 · 飞雪可在同一时刻重建，离开、接到呼唤和减少动态时清空',()=>{
  const scene=new T.Scene(),play=dogPlay(scene,kit),snow=scene.children[0];
  const visible=()=>{
    assert.ok(snow.count<=snow.instanceMatrix.count);
    return snow.instanceMatrix.array.slice(0,snow.count*16);
  };
  play(pupsAt(4.25),true,false,false);
  const first=visible();
  assert.ok(first.length>0);
  for(let i=0;i<24*60;i++){
    play(pupsAt(i/60),true,false,false);
    assert.ok(snow.count<=snow.instanceMatrix.count);
  }
  play(pupsAt(4.25+24),true,false,false);
  assert.deepEqual(visible(),first);
  play(pupsAt(4.25),true,false,true);
  assert.ok(visible().length<first.length);
  for(const [on,reduce,hold] of [[false,false,0],[true,true,0],[true,false,1]]){
    play(pupsAt(4.25,hold),on,reduce,false);
    assert.equal(snow.visible,false);assert.equal(snow.count,0);
  }
});

test('T16 · 两席在星光树和雪地追逐处叫可可，来回都绕开小霜，迟到者还原相同路线',()=>{
  for(const place of [5,22])for(const seat of [0,1]){
    const target=spawn(seat,place),other=spawn(1-seat,place);
    for(const start of [8.2,14.6,...Array.from({length:60},(_,i)=>i*.4)]){
      const visit=beginVisit('spaniel',seat,target,other,true,start);
      assert.ok(visit&&visit.arrive-start<5);
      const remote=JSON.parse(JSON.stringify(visit)),route=trip(remote);
      assert.equal(start+route.duration,visit.arrive);
      const {spaniel,husky}=pupsAt(start).points;
      const at=route.sample(visit.arrive+.01,remote);
      assert.ok(at.rest&&Math.abs(at.yaw+target.face)<.001);
      assert.ok(Math.abs(hypot(at.x-target.x,at.z-target.z)-1.483)<.001);
      assert.ok(Math.abs(playTime(visit,visit.leave)-start)<1e-9);
      let prev=spaniel;
      for(let i=0;i<=120;i++){
        const elapsed=route.duration*i/120;
        const p=route.sample(start+elapsed,remote);
        assert.ok(hypot(p.x-husky.x,p.z-husky.z)>1);
        assert.ok(hypot(p.x-prev.x,p.z-prev.z)<.069);
        if(i>0){
          const q=route.sample(visit.end-elapsed,remote);
          assert.ok(hypot(p.x-q.x,p.z-q.z)<1e-6);
        }
        prev=p;
      }
    }
  }
});
