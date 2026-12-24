import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {puppy,fetchMouth} from '../src/advent/puppy.js';
import {reindeer} from '../src/advent/reindeer.js';
import {critter,wildlife,wildlifePath} from '../src/advent/wildlife.js';
import {pupsAt} from '../src/life/pups.js';
import {cast} from '../src/life/schedule.js';
import {spawn} from '../src/duet/positions.js';
import {planFetch,applyFetch} from '../src/play/fetch.js';
import {surface} from '../src/corner/locomotion.js';

const dogs=cast.filter(r=>r.dog);
const animals=kit=>[
  ...dogs.map(r=>puppy(kit,r.role==='spaniel',r.role,true)),reindeer(kit,true),
  ...wildlife.map(r=>critter(kit,r,true))
];
const bone=(toy,name)=>toy.rig.bones.find(b=>b.name===name);
function poseKey(toy){
  toy.root.updateMatrixWorld(true);
  return toy.rig.bones.flatMap(b=>b.matrixWorld.toArray());
}

test('T19 · 九只动物各有轮廓和配饰，黏土与眼神光各合一批，保留旧版毛绒模型',()=>{
  const kit={},toys=animals(kit);
  assert.equal(toys.length,9);
  const shapes=new Set();
  for(const toy of toys){
    const {rig}=toy;
    assert.deepEqual(rig.meshes.map(m=>m.name),['clay','spark']);
    assert.ok(!toy.fibres&&bone(toy,'Brow-1')&&bone(toy,'Iris1'));
    assert.ok(rig.meshes.every(m=>m.material.vertexColors&&m.geometry.attributes.position.array.every(Number.isFinite)));
    assert.ok(rig.summary().weights<50000);
    const {position}=rig.meshes[0].geometry.attributes;
    shapes.add([position.count,position.getX(0),position.getY(0),position.getZ(0)].join('/'));
  }
  assert.equal(shapes.size,9);
  const old=puppy({mats:new Proxy({},{get:()=>new T.MeshBasicMaterial()})},false,'corgi',false);
  assert.ok(old.fibres);assert.ok(!bone(old,'Iris1'));
});

test('T19 · 同一房间时间直接重建九套骨骼、眨眼和回应，先前帧数和减少动态设置不改动作',()=>{
  const a=animals({}),b=animals({});
  for(let i=0;i<a.length;i++){
    const toy=a[i],other=b[i],seen=new Set();
    for(let step=0;step<110;step++){
      const t=step*.097,walk=step%9===0?.72:0,reply=step%3?0:1;
      toy.pose(t,step*.012,walk,.22,.31,reply,false);
      seen.add(toy.expression);
      if(step%7!==0)continue;
      other.pose(t+4,.7,.49,.6,1,1,false);
      other.pose(t,step*.012,walk,.22,.31,reply,true);
      assert.equal(toy.expression,other.expression);
      const pose=poseKey(toy);
      assert.ok(pose.every(Number.isFinite));assert.deepEqual(pose,poseKey(other));
    }
    assert.ok(seen.size>=3,toy.root.name);
    toy.pose(1.37,0,0,0,0,0,false);
    const idle=bone(toy,'Eye-1').scale.y;
    toy.pose(1.37,0,0,0,0,1,false);
    assert.ok(bone(toy,'Eye-1').scale.y<idle);
  }
});

test('T19 · 触碰驯鹿会点头摇铃、兔子会抬爪，四只鸟张喙拍翅并保留雪帽落脚',()=>{
  const deer=reindeer({},true),at=new T.Vector3();
  deer.pose(0,0,0,0,0,0,false);
  const rest=deer.head.getWorldPosition(at).y;
  deer.pose(0,0,0,0,1,1,true);
  assert.ok(deer.head.getWorldPosition(at).y<rest-.03);
  assert.ok(Math.abs(bone(deer,'Bell1').rotation.z)>.075);
  for(const leg of deer.feet)assert.equal(leg.getWorldPosition(at).y,0);
  const [hare,...birds]=wildlife;
  const rabbit=critter({},hare,true);
  rabbit.pose(.67,0,0,0,1,1,true);
  assert.ok(bone(rabbit,'Paw1true').rotation.x<-.8);
  for(const bird of birds){
    const toy=critter({},bird,true);
    const p=wildlifePath(bird,1);
    toy.root.scale.setScalar(bird.size);
    toy.root.position.set(p.x,p.lift+.058,p.z);
    toy.pose(1,p.distance,p.walk,.23,.8,1,false);
    assert.ok(bone(toy,'Lower bill').rotation.x>.2);
    assert.ok(Math.abs(bone(toy,'Wing1').rotation.y)>.8);
    for(const s of [-1,1])assert.ok(Math.abs(bone(toy,'Toe'+s).getWorldPosition(at).y-bird.start[2])<.009);
  }
});

test('T19 · 三只小狗拾取、叼球和交还保持头骨与球心对位，弯道跑跳和碰爪落地',()=>{
  for(const r of dogs){
    const {role,size}=r,pet=puppy({},role==='spaniel',role,true);
    const head=bone(pet,'Head'),actors=[0,1].map(s=>spawn(s,role==='corgi'?10:22,false,true));
    const play={};
    assert.ok(!planFetch(play,{actors,actor:actors[0],seat:0,t:3,start:3.12,events:{},role}).error);
    const {pick,drop}=play.fetch;
    pet.root.scale.setScalar(size);
    for(let i=0;i<=80;i++){
      const frame={t:pick+(drop-pick)*i/80,points:{}};
      applyFetch(frame,play);
      const p=frame.points[role];
      pet.root.position.set(p.x,surface(p.x,p.z),p.z);pet.root.rotation.y=p.yaw;
      pet.pose(frame.t,p.distance/(size*pet.stride),p.walk,0,0,0,!!(i%2),p.action);
      const ball=head.localToWorld(new T.Vector3(0,-.072,.268));
      assert.ok(ball.distanceTo(frame.fetch.ball)<.0001);
      if(i<80)assert.equal(pet.expression,'carry');
      assert.ok(fetchMouth(role,p.action.dip,p.walk,p.distance).y>.1);
    }
    if(role!=='corgi')for(let i=0;i<720;i++){
      const p=pupsAt(i/30).points[role];
      pet.pose(i/30,p.distance/(size*pet.stride),p.walk,0,0,0,false,p.action);
      for(const {leg} of pet.feet)assert.ok(leg.end.y>.034&&leg.error<.001);
    }
    pet.pose(0,0,0,0,1,1,true);
    assert.ok(pet.feet[0].leg.end.y>.165);
  }
});
