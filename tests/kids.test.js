import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {resident} from '../src/advent/people.js';
import {children,kidsAt,kidsView,snowPlay} from '../src/life/kids.js';
import {obstacle,plots} from '../src/world.js';
import {collision} from '../src/corner/score.js';

const kit=()=>({mats:new Proxy({},{get:()=>new T.MeshBasicMaterial()})});
const at=(root,name)=>root.getObjectByName(name).getWorldPosition(new T.Vector3());
const point=q=>new T.Vector3(q.x,q.y,q.z);

test('T16 · 孩子、雪人与两席不挤占建筑和树下路线，迟到或重连同秒复原',()=>{
  const check=(x,z,r)=>{
    assert.equal(obstacle(x,z,r,collision),null);
    assert.ok(Math.hypot(x,z)>9+r);
    for(const [a,b,w,d] of plots)assert.ok(Math.abs(x-a)>w/2+r||Math.abs(z-b)>d/2+r);
  };
  check(kidsView.x,kidsView.z,.32);check(...kidsView.friend,.32);
  const stages=new Set();
  for(let n=0;n<1024;n++){
    const t=n/32,q=kidsAt(t);
    assert.deepEqual(kidsAt(32*55000000+t),q);
    stages.add(q.stage);
    for(const {role,radius} of children){
      const {x,z}=q.points[role];check(x,z,radius);
    }
    for(const p of [q.head,q.body,q.shot])if(p)check(p.x,p.z,p.radius);
  }
  assert.deepEqual([...stages],['roll','lift','dress','cheer','fight','tumble','reset']);
  const q=kidsAt(10.67);
  assert.ok(q.points.child.action.jump>0&&q.points.pippin.action.jump>0);
  assert.equal(q.head.x,q.body.x);assert.ok(q.head.y>q.body.y);
});

test('T16 · 儿童手套接触滚动及举起的雪球，四轮投掷和循环衔接无瞬移',()=>{
  for(const [i,{role,size}] of children.entries()){
    const {root,pose,stride}=resident(kit(),role);
    root.scale.setScalar(size);
    let last;
    for(let n=0;n<=1920;n++){
      const t=n/60,q=kidsAt(t),p=q.points[role];
      root.position.set(p.x,0,p.z);root.rotation.y=p.yaw;
      pose(t,p.distance/(stride*size),p.walk,0,0,0,false,p.action);
      const hands=[at(root,'Arm-1End'),at(root,'Arm1End')],head=at(root,'Head');
      if(last)hands.forEach((h,k)=>assert.ok(h.distanceTo(last[k])<.08,`${role} @ ${t}`));
      last=hands;
      for(const b of [q.body,q.head])assert.ok(head.distanceTo(point(b))>b.radius+.239*size);
      if(t<4.5||i&&t<=7.33||t>=6.96&&t<=7.33){
        const b=i||t>4.5?q.head:q.body;
        for(const h of hands)assert.ok(Math.abs(h.distanceTo(point(b))-b.radius-.045)<.015);
      }
      const shot=q.shot;
      if(shot&&shot.index%2===i&&!shot.u&&shot.radius>.079){
        const gap=hands[i].distanceTo(point(shot))-shot.radius;
        assert.ok(gap>.025&&gap<.054);
      }
    }
  }
});

test('T16 · 雪球抛物线、落点喷雪与减少动态时的姿势分开，击中后可重入',()=>{
  const scene=new T.Scene(),draw=snowPlay(scene,kit()),root=scene.children[0];
  const powder=root.children.find(m=>m.isInstancedMesh&&!m.material.polygonOffset);
  for(const [i,t] of [15.45,18.33,21.25,24.32].entries()){
    const q=kidsAt(t),shot=q.shot;
    assert.equal(shot.index,i);
    assert.ok(shot.u>.4&&shot.u<.6&&shot.y>1.1);
    const y2=kidsAt(t-.1).shot.y+kidsAt(t+.1).shot.y-2*shot.y;
    assert.ok(Math.abs(y2/.01+9.81)<1e-8);
    draw(q,true,false,false);
    assert.ok(at(root,'Snowball').distanceTo(point(shot).add(new T.Vector3(0,root.position.y,0)))<1e-6);
    const hit=kidsAt(t-shot.after+.073);
    draw(hit,true,false,false);assert.ok(powder.count>=30);
    draw(hit,true,true,true);assert.equal(powder.visible,false);
    draw(hit,false,false,false);assert.equal(root.visible,false);
    draw(hit,true,false,true);assert.ok(powder.count>0&&powder.count<30);
  }
});

test('T16 · 同步点按只改变交谈者和孩子的头部，投球手与托盘保持原位',()=>{
  for(const role of ['pippin','child','baker','post']){
    const {root,pose}=resident(kit(),role);
    const action=kidsAt(14.6).points[role]?.action??{street:true,talk:1,wave:.4,look:.57};
    pose(14.6,0,0,0,0,0,false,action);
    const head=root.getObjectByName('Head'),pitch=head.rotation.x;
    const bones=['Arm-1End','Arm1End',...(role==='baker'?['Tray']:[])];
    const before=bones.map(b=>at(root,b));
    pose(14.6,0,0,1,1,1,false,action);
    assert.ok(head.rotation.x>pitch);
    bones.forEach((b,k)=>assert.ok(before[k].distanceTo(at(root,b))<1e-8));
  }
});
