import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {release} from '../src/play/gesture.js';
import {applySnow,planSnow,renderSnow} from '../src/play/snow.js';
import {kidsAt,children,kidsView,snowPlay} from '../src/life/kids.js';
import {resident} from '../src/advent/people.js';
import {surface} from '../src/corner/locomotion.js';

const actors=[{...kidsView,face:kidsView.yaw},{x:kidsView.friend[0],z:kidsView.friend[1],face:-.86}];
const kit={mats:new Proxy({},{get:()=>new T.MeshBasicMaterial()})};
const v=({x,y,z})=>new T.Vector3(x,y,z);
function plan(play,t,seat=0,op='build',role='child',choice=''){
  return planSnow(play,{t,start:t+.12,actor:actors[seat],role,op,choice,seat});
}
function at(play,t){
  const kids=kidsAt(t),frame={kids,points:{...kids.points},t};
  applySnow(frame,play);
  return frame;
}

test('T17 · 甲乙同推加速、交替抬起和选帽，单人也能完成，成品保留 45 秒',()=>{
  for(const pair of [false,true]){
    const play={};
    assert.equal(at(play,0).snow.step,0);
    assert.ok(plan(play,0).text);
    const original=play.snow.build.end;
    assert.ok(plan(play,.3).error);
    if(pair){
      const prior=at(play,.92);
      assert.ok(plan(play,.8,1,'build','pippin').text);
      assert.deepEqual(at(play,.92).kids.body,prior.kids.body);
      assert.ok(play.snow.build.end<original);
    }
    const active=at(play,2.1).snow;
    assert.equal(active.shots.length,pair?2:1);
    for(const s of active.shots)assert.ok(s.build===1&&s.y<.33);
    const t=active.busyUntil+13;
    assert.equal(at(play,t).snow.stage,'lift');
    assert.ok(plan(play,t,+pair).text);
    const raised=at(play,t+3);
    assert.equal(raised.snow.stage,'dress');
    assert.equal(raised.kids.body.x,raised.kids.head.x);
    assert.ok(raised.kids.head.y>.7);
    const before=structuredClone(play);
    assert.ok(plan(play,t+5,0,'build','child','??').error);
    assert.deepEqual(play,before);
    const choice=pair?'berry':'pine';
    assert.ok(plan(play,t+5,0,'build','child',choice).text);
    const q=at(play,t+10);
    assert.equal(q.snow.stage,'show');assert.equal(q.kids.choice,choice);
    assert.equal(q.snow.until-q.snow.busyUntil,45);
    assert.ok(plan(play,t+11,0).error);
    const scene=new T.Scene(),draw=snowPlay(scene,kit);
    draw(q.kids,true,false,false);
    assert.equal(scene.getObjectByName(pair?'Berry cap':'Holly top hat').scale.x,1);
    assert.equal(at(play,q.snow.until+.1).snow.stage,'roll');
  }
});

test('T17 · 两席同时出手，孩子分别闪避、从手套回投，断线重进弹道一致',()=>{
  const play={};
  for(const seat of [0,1])assert.ok(plan(play,3,seat,'throw').text);
  assert.ok(plan(play,4,0,'throw').error);
  const reconnect=JSON.parse(JSON.stringify(play));
  const scene=new T.Scene(),draw=renderSnow(scene,kit);
  for(const r of play.snow.rounds){
    const {start,seat,role,hit,back,flight}=r;
    assert.equal(role,children[seat].role);
    const out=at(play,start+.55).snow.shots.find(s=>s.seat===seat);
    assert.ok(v(out).distanceTo(v(release(actors[seat])))<1e-8);
    assert.ok(at(play,hit).points[role].action.crouch>.7);
    const p=at(play,back).points[role],model=resident(kit,role);
    const size=children[seat].size;
    model.root.scale.setScalar(size);model.root.rotation.y=p.yaw;
    model.root.position.set(p.x,surface(p.x,p.z),p.z);
    model.pose(back,0,0,0,0,0,false,p.action);
    const hand=model.root.getObjectByName(seat?'Arm1End':'Arm-1End').getWorldPosition(new T.Vector3());
    const projectile=t=>at(play,t).snow.shots.find(s=>s.seat===seat&&s.back);
    assert.ok(Math.abs(v(projectile(back)).distanceTo(hand)-.114)<.007);
    const mid=back+flight/2;
    const ddy=projectile(mid+.1).y+projectile(mid-.1).y-2*projectile(mid).y;
    assert.ok(Math.abs(ddy+.0981)<1e-6);
    const landing=projectile(back+flight);
    assert.ok(Math.hypot(landing.x-actors[seat].x,landing.z-actors[seat].z)<.32);
  }
  for(let n=0;n<161;n++){
    const t=3+n/30,f=at(play,t);
    assert.deepEqual(at(reconnect,t),f);
    draw(f,true,false,false);
    for(const mesh of scene.children[0].children){
      assert.ok(mesh.count<=mesh.instanceMatrix.count);
      assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
    }
    draw(f,true,true,true);
  }
  assert.equal(at(play,8.8).snow.shots.length,0);
});

test('T17 · 打雪仗不跳过半成品或重置已完成的步骤',()=>{
  const play={};
  assert.ok(plan(play,0).text);
  assert.ok(plan(play,1,1,'throw').error);
  const before=at(play,5).kids;
  assert.ok(plan(play,5,1,'throw').text);
  assert.ok(plan(play,6,0).error);
  assert.deepEqual(at(play,6).kids.body,before.body);
  assert.equal(at(play,12).snow.stage,'lift');
  assert.ok(plan(play,13,0).text);
  assert.equal(at(play,17).snow.stage,'dress');
});

test('T17 · 从滚动、举起、庆祝、打雪仗或倒塌中途加入，结束时没有悬空的头部和位置跳变',()=>{
  for(const t of [1,5,6.2,8,10.59,15.26,24.83,25.72,29.7,31.995]){
    const play={};
    assert.ok(plan(play,t,1,'throw','pippin').text);
    const {start,end}=play.snow.rounds[0];
    const q=at(play,start+1.3).kids;
    assert.ok(q.head.y<=q.head.radius||Math.abs(q.head.x-q.body.x)<.01);
    for(const cut of [start,end]){
      const before=at(play,cut-.001).kids,after=at(play,cut+.001).kids;
      assert.ok(v(before.head).distanceTo(v(after.head))<.01);
      for(const {role} of children){
        const a=before.points[role],b=after.points[role];
        assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.006);
      }
    }
  }
});
