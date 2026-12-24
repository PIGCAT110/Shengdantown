import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3,MeshBasicMaterial} from 'three';
import {boxDistance,obstacle,plots,scale} from '../src/world.js';
import {angle,residents} from '../src/advent/routes.js';
import {resident} from '../src/advent/people.js';
import {collision} from '../src/corner/score.js';
import {streetAt,streetPeriod,chatView,bakeryView} from '../src/life/street.js';
import {spectator} from '../src/life/stops.js';

const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const roles=['post','lantern','baker'];
const exchanges=[4.8,8.2,11.3,20.5,23.7,26.8];

test('T16 · 三段小故事的两场对白可按房间时间定位，重进时动作与话头都能接上',()=>{
  const firstSeat=new Map(),unique=new Set();
  for(let i=0;i<3;i++){
    for(const [n,s] of exchanges.entries()){
      const t=s+i*streetPeriod,scene=streetAt(t);
      firstSeat.set(t,scene);
      assert.equal(scene.lines.length,1);
      const [{speaker,listener,text,opacity}]=scene.lines;
      assert.equal(speaker,['post','lantern','post','baker','post','baker'][n]);
      assert.equal(listener,['lantern','post','lantern','post','baker','post'][n]);
      assert.equal(opacity,1);assert.ok(text.length<=11);
      unique.add(text);
      const talker=scene.points[speaker],other=scene.points[listener];
      assert.equal(talker.action.talk,1);assert.equal(other.action.talk,0);
      for(const [p,q] of [[talker,other],[other,talker]]){
        assert.equal(p.walk,0);
        assert.ok(Math.abs(angle(p.yaw+p.action.look,Math.atan2(q.x-p.x,q.z-p.z)))<.05);
      }
    }
  }
  assert.equal(unique.size,18);
  for(const [t,expected] of [...firstSeat].reverse()){
    streetAt(86400+t);streetAt(.031);
    assert.deepEqual(streetAt(t),expected);
    assert.equal(streetAt(t+streetPeriod*3).lines[0].text,expected.lines[0].text);
  }
  assert.equal(streetAt(4.16).points.post.action.wave,1);
  assert.equal(streetAt(4.16).points.lantern.action.wave,0);
  assert.equal(streetAt(5.51).points.lantern.action.wave,1);
  assert.ok(streetAt(6.04).points.lantern.action.nod>.6);
  assert.ok(streetAt(9.16).points.post.action.nod>.6);
  assert.ok(streetAt(18.9).points.baker.action.wave>.6);
});

test('T16 · 街坊完整步程避开建筑、地块和两席机位，跨圈步幅、速度与转身连续',()=>{
  const seats=[];
  for(const place of [23,24])for(const narrow of [true,false])for(const seat of [0,1]){
    const p=spectator(seat,place,narrow);
    assert.ok(!obstacle(p.x,p.z,.38,collision));
    seats.push(p);
  }
  let last=streetAt(-1/40).points;
  for(let i=0;i<=streetPeriod*40;i++){
    const {points,lines}=streetAt(i/40);
    assert.ok(lines.length<=1);
    for(const role of roles){
      const p=points[role],q=last[role],d=gap(p,q);
      assert.ok(!obstacle(p.x,p.z,.42,collision),role);
      for(const [x,z,w,d] of plots)assert.ok(boxDistance(p.x,p.z,{x,z,w,d})>1);
      for(const seat of seats)assert.ok(gap(p,seat)>1.1);
      for(const other of roles)if(role!==other)assert.ok(gap(p,points[other])>1.5);
      assert.ok(d<1.1/40&&Math.abs(angle(p.yaw,q.yaw))<4/40);
      assert.ok(Math.abs(p.distance-q.distance-d)<.00008);
      assert.ok(p.walk>=0&&p.walk<=1);
      assert.ok(Math.abs(p.action.look-q.action.look)<.12);
      for(const key of ['talk','wave','nod'])assert.ok(p.action[key]>=0&&p.action[key]<=1);
    }
    last=points;
  }
});

test('T16 · 路过、挥手、点头与交谈时双足不陷入雪面',()=>{
  const kit={coloured:{},mats:new Proxy({},{get:()=>new MeshBasicMaterial()})};
  for(const role of roles){
    const size=residents.find(r=>r.role===role).size;
    const toy=resident(kit,role);
    for(let i=0;i<streetPeriod*8;i++){
      const t=i/8,p=streetAt(t).points[role];
      toy.pose(t,p.distance/(toy.stride*size),p.walk,0,0,0,false,p.action);
      for(const {leg} of toy.feet){
        assert.ok(leg.error<.001,role);
        assert.ok(leg.end.y>=.07,role);
      }
    }
  }
});

test('T16 · 横竖屏两席均能看到交谈双方的脸，帽顶有足够的气泡空间',()=>{
  for(const [width,height] of [[390,844],[844,390],[1366,768]]){
    const a=width/height,narrow=a<.8;
    for(const [place,spot,t,partner] of [[23,chatView,5,'lantern'],[24,bakeryView,20,'baker']]){
      for(const seat of [0,1]){
        const p=spectator(seat,place,narrow),camera=new PerspectiveCamera(narrow?72:62,a,.045,500);
        camera.position.set(p.x,.058+scale.eye,p.z);
        camera.rotation.set(-spot.tilt,-p.face,0,'YXZ');camera.updateMatrixWorld();
        const {points}=streetAt(t);
        for(const {x,z} of [points.post,points[partner]]){
          const cap=new Vector3(x,1.78,z).project(camera);
          assert.ok(Math.abs(cap.z)<1);
          assert.ok((1-cap.y)*height/2>88);
          assert.ok((1-Math.abs(cap.x))*width/2>40);
          assert.ok(new Vector3(x,.058,z).project(camera).y>-.98);
        }
      }
    }
  }
});
