import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {resident} from '../src/advent/people.js';
import {cast,schedule} from '../src/life/schedule.js';
import {kidsAt,kidsView} from '../src/life/kids.js';
import {planSnow} from '../src/play/snow.js';
import {surface} from '../src/corner/locomotion.js';

const kit={},people=cast.filter(r=>!r.height&&!r.dog);
const models=people.map(r=>({r,actor:resident(kit,r.role,true)}));
const bone=(a,key)=>a.root.getObjectByName(key);
const xyz=b=>b.getWorldPosition(new T.Vector3());
const v=({x,y,z})=>new T.Vector3(x,y,z);
const close=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,`${a} / ${b}`);

test('T19 · 十种大衣配色和招牌动作，整套关节服装只用黏土和亮点两个批次',()=>{
  assert.equal(models.length,10);
  const coats=new Set(),signatures=new Set();
  for(const {actor} of models){
    const rig=actor.rig;
    assert.deepEqual(rig.meshes.map(m=>m.name),['clay','spark']);
    const {color,skinIndex,skinWeight}=rig.meshes[0].geometry.attributes;
    const fold=rig.bones.filter(b=>b.name.endsWith('.Fold'));
    assert.equal(fold.length,4);
    const chest=bone(actor,'Chest').slot;
    const first=skinIndex.array.findIndex((x,i)=>i%4===0&&x===chest)/4;
    coats.add([color.getX(first),color.getY(first),color.getZ(first)].join());
    for(let i=0;i<skinIndex.count;i++){
      const offset=i*4,weights=skinWeight.array;
      close(weights[offset]+weights[offset+1]+weights[offset+2]+weights[offset+3],1);
    }
    for(const joint of fold)assert.ok(skinIndex.array.includes(joint.slot));
    actor.pose(1.72,.12,0);
    signatures.add(actor.gesture);
    assert.notEqual(actor.expression,'smile');
    actor.pose(1.72,.12,0,0,0,0,false,{talk:1});
    assert.equal(actor.gesture,'talk');assert.equal(actor.expression,'happy');
  }
  assert.equal(coats.size,10);assert.equal(signatures.size,10);
});

test('T19 · 走路、交谈、点头和挥手中足底不下沉，托盘、礼盒和三种提灯不脱手',()=>{
  for(const {actor,r} of models){
    const held={baker:['Tray',.206,-.018,-.029],gift:['Parcel',.18,-.028,-.028]}[r.role];
    const lamp=bone(actor,'Lamp');
    for(let i=0;i<300;i++){
      const t=i/30;
      const a=i<80?null:{wave:Math.sin(t)**2,talk:Math.cos(t*1.2)**2,nod:.79,lean:Math.sin(t)};
      actor.pose(t,t*1.53,1,.138,.26,.32,false,a);
      for(const {leg} of actor.feet){
        assert.ok(leg.end.y>=(r.role==='skate'?.105:.071)-1e-6);
        assert.ok(leg.error<1e-6);
      }
      for(const {arm,s} of actor.arms){
        assert.ok(arm.error<.001,r.role);
        if(held){
          const [name,x,y,z]=held;
          const goal=bone(actor,name).localToWorld(new T.Vector3(s*x,y,z));
          close(xyz(arm.tip).distanceTo(goal),0);
        }
        if(lamp&&s>0)close(xyz(arm.tip).y-xyz(lamp).y,.106);
      }
    }
  }
});

function pose(actor,r,t,q,reduce){
  actor.root.position.set(q.x,surface(q.x,q.z),q.z);
  actor.root.rotation.y=q.yaw;actor.root.scale.setScalar(r.size);
  actor.pose(t+cast.indexOf(r)*23.174,q.distance/(actor.stride*r.size),q.walk,.152,.23,.51,reduce,q.action);
  actor.root.updateMatrixWorld(true);
}
test('T19 · 孩子推雪时手套贴住雪球，给两席的回球从各自手心离开',()=>{
  const play={},evaluate=schedule();
  for(const seat of [0,1]){
    const role=seat?'pippin':'child';
    const actor=seat?{x:kidsView.friend[0],z:kidsView.friend[1],face:-.79}:{...kidsView,face:kidsView.yaw};
    assert.ok(planSnow(play,{role,seat,op:'throw',actor,t:20,start:20.12}).text);
  }
  for(const {role,seat,back} of play.snow.rounds){
    const r=people.find(p=>p.role===role),actor=resident(kit,role,true);
    for(let j=0;j<90;j++){
      const t=j/20,q=kidsAt(t),ball=seat?q.head:q.body;
      pose(actor,r,t,q.points[role],false);
      for(const {arm} of actor.arms){
        const center=v(ball);center.y+=surface(ball.x,ball.z);
        close(xyz(arm.tip).distanceTo(center),ball.radius+.037,.001);
      }
    }
    const f=evaluate(back,{play});
    pose(actor,r,back,f.points[role],true);
    const shot=f.snow.shots.find(s=>s.seat===seat&&s.back);
    close(xyz(actor.arms[seat].arm.tip).distanceTo(v(shot)),.114,.007);
  }
});

test('T19 · 街角对白、雪人和冰场按房间秒数恢复，两席不同帧序得到相同全身姿势',()=>{
  const first=schedule(),second=schedule();
  const capture=a=>[a.gesture,a.expression,...a.rig.bones.flatMap(b=>b.matrixWorld.elements)];
  const twins=people.map(r=>[resident(kit,r.role,true),resident(kit,r.role,true)]);
  for(const t of [4.6,8.93,14.71,19.55,23.02,40.09,3631.2]){
    const a=first(t,{}),b=second(t,{}),skipped=first(t+.412,{});
    people.forEach((r,i)=>{
      const [one,two]=twins[i];
      pose(one,r,t,a.points[r.role],false);
      pose(two,r,t+.412,skipped.points[r.role],true);
      pose(two,r,t,b.points[r.role],true);
      assert.deepEqual(capture(one),capture(two),r.role);
    });
  }
});
