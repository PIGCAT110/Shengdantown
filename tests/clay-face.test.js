import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {materials} from '../src/pair/toy-clay.js';
import {Toy} from '../src/advent/tailor.js';
import {clayFace} from '../src/clay/face.js';
import {resident} from '../src/advent/people.js';
import {cast} from '../src/life/schedule.js';

const roles=cast.filter(r=>!r.height&&!r.dog).map(r=>r.role);
const kit={};
function make(role){
  const toy=new Toy(materials(kit),role),head=toy.joint('Head',toy.base);
  const {animate,trim}=clayFace(toy,head,role);
  toy.finish(trim);
  return {toy,animate,bone:name=>toy.bones.find(b=>b.name===name)};
}
const models=roles.map(make);
const capture=rig=>rig.bones.flatMap(b=>[...b.position.toArray(),...b.quaternion.toArray(),...b.scale.toArray()]);

test('T19 · 十位街坊的帽子和五官轮廓可区分，头脸沿用黏土和眼神光两个批次',()=>{
  assert.equal(models.length,10);
  const shapes=new Set(),hats=new Set();
  for(const {toy,bone} of models){
    assert.deepEqual(toy.meshes.map(m=>m.name),['clay','spark']);
    const g=toy.meshes[0].geometry,{position,color,skinIndex}=g.attributes;
    assert.ok(position.array.every(Number.isFinite)&&color.array.every(Number.isFinite));
    assert.ok(g.index.count/3<28000);
    g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    assert.ok(min.x<-.232&&max.x>.232&&max.y>.286&&max.y<.51);
    const cap=new T.Box3(),v=new T.Vector3();
    for(let i=0;i<position.count;i++){
      if(skinIndex.getX(i)===bone('Hat').slot)cap.expandByPoint(v.fromBufferAttribute(position,i));
    }
    hats.add(cap.getSize(v).toArray().map(x=>Math.round(x*1000)).join());
    const p=bone('Eye1').position;
    shapes.add([p.x,p.y,Math.round(p.z*1000),bone('Smile').position.y].join());
  }
  assert.equal(hats.size,10);assert.equal(shapes.size,10);
});

test('T19 · 每位街坊都能自然眨眼、单眼示意、展颜欢笑、惊讶和开合口型',()=>{
  for(const {animate,bone} of models){
    const heights=[],eyes=[];
    for(let i=0;i<180;i++){
      animate(i/30,{talk:1,expression:'happy'});
      eyes.push(bone('Lid1').scale.y);
      heights.push(bone('Smile').scale.y);
    }
    assert.ok(Math.min(...eyes)<.01&&Math.max(...eyes)>.98);
    assert.ok(Math.min(...heights)<.33&&Math.max(...heights)>1.1);
    animate(5,{expression:'wink'});
    assert.ok(bone('Lid1').scale.y<.01&&bone('Lid-1').scale.y>.95);
    animate(5,{expression:'laugh'});
    assert.ok(bone('Laugh1').scale.y>.99&&bone('Smile').scale.y>1);
    animate(5,{expression:'soft'});
    assert.ok(bone('Smile').scale.y<.2);
    animate(5,{expression:'surprise'});
    assert.ok(bone('Smile').scale.y>2*bone('Smile').scale.x);
  }
});

test('T19 · 迟到与重新入座，十张脸以同一时刻复现瞳孔、帽饰、笑眼与口型',()=>{
  for(const role of roles){
    const first=resident(kit,role,true),second=resident(kit,role,true);
    const pose=(actor,t,low)=>actor.pose(t,t*.81,.56,.172,.6,.4,low,{talk:.8,wave:.54,nod:.31});
    for(let i=0;i<23;i++)pose(first,i/17,false);
    for(const time of [46.14,10014.57,3.01,18.7]){
      pose(first,time,false);
      pose(second,time+.37,true);pose(second,time,true);
      const subset=actor=>{
        const head=actor.rig.bones.find(b=>b.name==='Cheeks'),bones=[];
        head.traverse(q=>{if(q.isBone)bones.push(q);});
        return capture({bones});
      };
      const expected=subset(first);
      assert.ok(expected.length>120&&expected.every(Number.isFinite));
      assert.deepEqual(subset(second),expected);
    }
  }
});
