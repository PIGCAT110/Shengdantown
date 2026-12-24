import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {traveller} from '../src/corner/friends.js';
import {drive,Stride,surface,walkingSpeed} from '../src/corner/locomotion.js';
import {Rig,Chain} from '../src/corner/rig.js';
import {walking} from '../src/duet/walk.js';

const view={yaw:0,reduce:false,showBody:true,camera:new T.PerspectiveCamera()};
const kit={coloured:{},radial:new T.Texture(),mats:new Proxy({},{get:()=>new T.MeshBasicMaterial()})};
const actors=[0,1].map(i=>traveller(new T.Scene(),kit,i,false,true));
const gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
let epoch=0;

test('T36 · 直行、对角、摇杆和跑步的速度及落脚节拍',()=>{
  assert.equal(walkingSpeed,1.5);
  for(const hz of [24,30,60,144])for(const [f,r,run,speed] of [
    [1,0,false,1.5],[1,1,false,1.5],[.4,0,false,.6],[1,0,true,2.62]
  ]){
    const p={x:0,z:116,face:Math.atan2(r,f)},g=new Stride(),dt=1/hz;
    let prev;
    for(let i=0;i<=hz*4;i++){
      if(i)drive(p,view,f,r,run,dt,[]);
      g.tick(p,i?dt:0,i*dt);
      if(i<hz)continue;
      assert.ok(Math.abs(Math.hypot(p.vx,p.vz)-speed)<.001);
      if(!run){
        assert.equal(g.run,0);
        assert.ok(g.feet.some(f=>f.contact));
        for(const step of g.events){
          if(prev){
            assert.equal(prev.s,-step.s);
            if(speed===1.5){
              const advance=(step.x-prev.x)*Math.sin(p.face)-(step.z-prev.z)*Math.cos(p.face);
              assert.ok(Math.abs(advance-.51)<.001);
            }
          }
          prev=step;
        }
      }
    }
    if(!run)assert.ok(prev);
  }
});

test('T36 · 两套冬装在转身、连点、跑走切换、提灯时保持关节和支撑连续',()=>{
  for(const actor of actors)for(const hz of [30,60,144]){
    for(const mode of ['turn','tap','switch','forest','diagonal']){
      const p={x:0,z:116,face:0,epoch:++epoch},dt=1/hz;
      if(mode==='forest')Object.assign(p,{x:-6.82,z:-88.4});
      let prev;
      for(let i=0;i<=hz*5;i++){
        const t=i/hz;
        const side=mode==='turn'&&t>=.85&&t<1.8;
        const diagonal=mode==='diagonal'&&t>=.7&&t<2.1;
        const stop=t>=4||side||mode==='tap'&&t%.49>.175;
        const f=stop?0:mode==='turn'&&t>=1.8&&t<2.63?-1:1;
        const run=mode==='switch'&&t>=.8&&t<2.7;
        if(i)drive(p,view,f,+(side||diagonal),run,dt,[]);
        actor.pose(p,surface(p.x,p.z),t,i?dt:0,view,false);
        const state=actor.report();
        if(prev)for(const j of [0,1]){
          const l=state.legs[j],before=prev.legs[j];
          assert.ok(l.error<.001&&state.arms[j].error<.001);
          assert.ok(gap(state.arms[j].end,prev.arms[j].end)*hz<4);
          assert.ok(gap(l.end,before.end)*hz<7);
          assert.ok(Math.abs(state.pelvis[1]-prev.pelvis[1])*hz<.9);
          if(l.plant&&before.plant&&l.step===before.step)assert.ok(gap(l.anchor,before.anchor)<1e-6);
          if(l.plant)assert.ok(Math.abs(Math.min(...l.ground.map(([x,y,z])=>y-surface(x,z))))<.001);
        }
        prev=state;
      }
      assert.ok(prev.legs.every(l=>l.plant));
      assert.ok(Math.abs(actor.gait.swing)<.001);
    }
  }
});

test('T36 · 围巾四段均有蒙皮，换地点和减少动态时消除上一步的摆动',()=>{
  for(const actor of actors){
    const bones=actor.rig.bones.filter(b=>b.name.startsWith('Scarf.'));
    const used=new Set();
    for(const m of actor.rig.meshes){
      const {skinIndex,skinWeight}=m.geometry.attributes;
      for(let i=0;i<skinIndex.array.length;i++)if(skinWeight.array[i]>.05)used.add(skinIndex.array[i]);
    }
    assert.equal(bones.length,4);
    assert.ok(bones.every(b=>used.has(b.slot)));
    const p={x:0,z:116,face:0,epoch:++epoch};
    for(let i=0;i<55;i++){
      p.z-=.025;actor.pose(p,.058,i/60,1/60,view,false);
    }
    assert.ok(bones.some(b=>Math.abs(b.rotation.z)>.003));
    actor.pose({...p,epoch:++epoch},.058,2,1/60,{...view,reduce:true},false);
    assert.ok(bones.every(b=>b.quaternion.angleTo(new T.Quaternion())<1e-6));
    assert.equal(actor.gait.swing,0);
    assert.equal(actor.gait.events.length,0);
  }
});

test('T36 · 肘部引导方向经过奇点时手腕保持目标，前臂不沿长轴翻转',()=>{
  const rig=new Rig(new T.Group()),parent=rig.joint('Chest');
  const arm=new Chain(rig,'R.',parent,0,0,0,.232,.252).clothing();
  rig.bind();rig.start();
  const target=new T.Vector3(0,-.38,0),pole=new T.Vector3(),expected=new T.Vector3();
  let last;
  for(let i=-18;i<=18;i++){
    arm.solve(target,pole.set(i*.02,-1,0),null,.19);
    if(last)assert.ok(last.angleTo(arm.bend)<.191);
    last=arm.bend.clone();
    assert.ok(arm.tip.getWorldPosition(expected).distanceTo(target)<1e-6);
    assert.ok(Math.abs(arm.hinge.quaternion.angleTo(new T.Quaternion())-arm.flex)<1e-6);
  }
});

test('T36 · 同伴每四帧来一次消息，步速稳定，传送立即重置',()=>{
  const other={},game={p:{x:0,z:116},other,song:{active:false},placeId:()=>5,
    view:{...view,project:()=>({inFront:true,x:280,y:345})}};
  const previous=globalThis.document,windowSize=[globalThis.innerWidth,globalThis.innerHeight];
  try{
    globalThis.document={getElementById:()=>({style:{},dataset:{name:'同伴'}})};
    globalThis.innerWidth=1000;globalThis.innerHeight=700;
    const link=walking(game,0,{send:()=>true});
    const speeds=[];
    for(let i=0;i<=180;i++){
      if(i%4===0)link.partner({type:'motion',pose:{place:5,x:10,z:116-i*.025,face:0}});
      const z=other.z;
      link.tick(i*1000/60,1/60);
      if(i>60)speeds.push((z-other.z)*60);
    }
    assert.ok(Math.max(...speeds)-Math.min(...speeds)<.45);
    assert.ok(Math.abs(speeds.reduce((a,b)=>a+b)/speeds.length-1.5)<.001);
    link.partner({jump:true,pose:{place:5,x:1,z:99,face:.3}});
    link.tick(3100,1/60);
    assert.equal(other.x,1);assert.equal(other.z,99);
  }finally{
    globalThis.document=previous;
    [globalThis.innerWidth,globalThis.innerHeight]=windowSize;
  }
});
