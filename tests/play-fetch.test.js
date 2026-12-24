import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {obstacle} from '../src/world.js';
import {surface} from '../src/corner/locomotion.js';
import {collision} from '../src/corner/score.js';
import {spawn} from '../src/duet/positions.js';
import {cast,schedule} from '../src/life/schedule.js';
import {puppy} from '../src/advent/puppy.js';
import {applyFetch,planFetch,renderFetch} from '../src/play/fetch.js';
import {release} from '../src/play/gesture.js';

const kit={mats:new Proxy({},{get:()=>new T.MeshBasicMaterial()})};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function setup(role,seat=0,narrow=false,t=4,place=role==='corgi'?10:22){
  const actors=[0,1].map(s=>spawn(s,place,narrow,true));
  return {role,actors,actor:actors[seat],seat,t,start:t+.12,events:{visits:{}}};
}
function frame(play,t){
  const out={t,points:{}};
  applyFetch(out,play);
  return out;
}

test('T17 · 三只狗、两席和宽窄观察位扔球，捡起后绕开同伴与站台，送到发球人脚边',()=>{
  for(const [place,role] of [[5,'spaniel'],[5,'husky'],[22,'spaniel'],[22,'husky'],[10,'corgi']])
  for(const seat of [0,1])for(const narrow of [false,true])for(const t of [0,2.28,5.77,8.15,14.41,17.33]){
    const ctx=setup(role,seat,narrow,t,place),play={};
    const answer=planFetch(play,ctx);
    assert.equal(answer.error,undefined);
    const f=play.fetch;
    assert.equal(f.release,ctx.start+.55);
    assert.deepEqual(f.origin,release(ctx.actor));
    assert.ok(f.release<f.land&&f.land<f.pick&&f.pick<f.drop&&f.drop<f.end);
    let prev;
    for(let i=0;i<120;i++){
      const {points,fetch}=frame(play,f.start+(f.end-f.start)*i/120);
      const p=points[role],waiting=points[role==='spaniel'?'husky':'spaniel'];
      assert.ok([p.x,p.z,p.yaw,fetch.ball.y].every(Number.isFinite));
      assert.ok(!obstacle(p.x,p.z,.29,collision));
      assert.ok(ctx.actors.every(a=>dist(a,p)>.59));
      if(waiting)assert.ok(dist(p,waiting)>.99);
      if(prev)assert.ok(dist(prev,p)<.3);
      prev=p;
    }
    const ball=frame(play,f.drop).fetch.ball;
    assert.ok(dist(ball,ctx.actor)>1.14&&dist(ball,ctx.actor)<1.26);
    assert.ok(Math.abs(ball.y-surface(ball.x,ball.z)-ball.radius)<.01);
    assert.deepEqual(frame(play,f.drop+.4).fetch.ball,ball);
  }
});

test('T17 · 低头叼起到放下，雪球中心跟随真实头骨；减少动态不改变嘴里的球',()=>{
  for(const r of cast.filter(q=>q.dog)){
    const {role,size}=r,play={},dog=puppy(kit,role==='spaniel',role);
    planFetch(play,setup(role));
    const {pick,drop}=play.fetch;
    const head=dog.rig.bones.find(b=>b.name==='Head');
    for(const still of [false,true])for(let i=0;i<=80;i++){
      const t=pick+(drop-pick)*i/80,{points,fetch}=frame(play,t),p=points[role];
      dog.root.position.set(p.x,surface(p.x,p.z),p.z);
      dog.root.scale.setScalar(size);dog.root.rotation.y=p.yaw;
      dog.pose(t,p.distance/(size*dog.stride),p.walk,0,0,0,still,p.action);
      const center=head.localToWorld(new T.Vector3(0,-.072,.268));
      assert.ok(center.distanceTo(fetch.ball)<.0001);
      for(const {leg} of dog.feet)assert.ok(leg.end.y>.034&&leg.error<.001);
    }
  }
});

test('T17 · 先扔的一席完成后另一席能续玩，呼唤和抢球不会打断，重连后按原时刻继续',()=>{
  const ctx=setup('husky',1),play={};
  const visits={spaniel:{start:2,end:10,delay:0}};
  assert.ok(planFetch(play,{...ctx,events:{visits}}).error);
  assert.ok(!play.fetch);
  planFetch(play,ctx);
  const f=play.fetch;
  assert.ok(planFetch(play,setup('spaniel')).error);
  assert.equal(play.fetch,f);
  visits.spaniel={role:'spaniel',fetch:true,start:f.start,end:f.end,delay:f.delay};
  const event={play,visits},copy=JSON.parse(JSON.stringify(event)),sample=schedule();
  for(const t of [f.start,f.release,f.land,f.pick,f.pick+.52,f.drop,f.end-.04]){
    const local=sample(t,event),late=schedule()(t,copy);
    assert.deepEqual(local.points.husky,late.points.husky);
    assert.deepEqual(local.fetch,late.fetch);
  }
  const home=sample(f.end,event);
  assert.ok(!home.fetch);
  assert.ok(dist(home.points.husky,sample(f.end-.01,event).points.husky)<.001);
  const next=setup('spaniel',0,false,f.end+.12);
  assert.ok(!planFetch(play,{...next,events:event}).error);
  assert.equal(play.fetch.seat,0);
  assert.ok(Math.abs(play.fetch.delay-(f.end-f.start))<1e-6);
});

test('T17 · 抛球、落地、奔跑可见飞雪，减少动态和离开镜头会收起',()=>{
  const scene=new T.Scene(),paint=renderFetch(scene,kit,{}),play={};
  planFetch(play,setup('spaniel'));
  const root=scene.children[0],spray=root.children.find(c=>c.isInstancedMesh);
  const {release,land,pick,drop}=play.fetch;
  for(const t of [release+.23,land+.11,(pick+drop)/2]){
    const state=frame(play,t);
    paint(state,true,false,false);
    assert.ok(root.visible&&spray.count>0&&spray.count<=spray.instanceMatrix.count);
    paint(state,true,true,false);assert.equal(spray.count,0);
    paint(state,false,false,false);assert.ok(!root.visible);
  }
});
