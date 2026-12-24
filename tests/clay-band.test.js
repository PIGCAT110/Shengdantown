import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from 'three';
import {bandBear,fan} from '../src/clay/band.js';
import {performance} from '../src/fair/performance.js';

function stage(){
  const node=new Group(),kit={},arch=new Group();
  arch.name='arch';node.add(arch);
  const bear=bandBear(node,kit);
  const crowd=Array.from({length:6},(_,i)=>fan(node,kit,i));
  return {node,bear,crowd,kit};
}

test('小熊保持原鼓槌支点，六位观众各一张不同的合并网格',()=>{
  const {bear,crowd}=stage();
  assert.deepEqual(bear.position.toArray(),[0,.52,-.046]);
  for(const s of [-1,1])assert.deepEqual(bear.getObjectByName('arm'+s).position.toArray(),[.378*s,.676,0]);
  const models=crowd.map((person,i)=>{
    assert.equal(person.name,'dancer'+i);
    assert.equal(person.children.length,1);
    const {position}=person.children[0].geometry.attributes;
    assert.ok(position.count<8000&&position.array.every(Number.isFinite));
    return position.array;
  });
  for(let i=1;i<6;i++)for(let j=0;j<i;j++)assert.notDeepEqual(models[i],models[j]);
});

function replay(reduce,clayMode=true){
  const {node,bear,crowd,kit}=stage();
  const view={high:true,reduce},gameBoard={director:{warmth:()=>1}};
  const cast=performance({kit,view,gameBoard,signal:new AbortController().signal},clayMode);
  const o={kind:'stage',opened:true,id:1,x:0,z:0,r:0,score:[[1],[1]]};
  cast.bind({version:1,items:[o]},new Map([[1,{o,node}]]),{fair:true,route:[]});
  return (now,t,cinema)=>{
    gameBoard.townTime=t;view.cinema=cinema;cast.paint(now);
    return {eyes:bear.getObjectByName('bandEyes').scale.y,arm:bear.getObjectByName('arm1').rotation.x,
      crowd:crowd.map(p=>[...p.position.toArray(),...p.rotation.toArray()])};
  };
}

test('市集节拍、眨眼、观众舞步共用房间秒，列车镜头和旧版保留原节拍',()=>{
  const a=replay(false),b=replay(true),legacy=replay(false,false);
  a(60,.1);a(500,.7);
  const closed=a(998,3.29);
  assert.ok(closed.eyes<.08);
  assert.deepEqual(b(50000,3.29),closed);
  assert.deepEqual(a(1450,0),b(50001,0));
  assert.ok(a(1500,3.7).eyes>.99);
  assert.deepEqual(a(998,21,{}),a(998,17,{}));
  assert.deepEqual(legacy(998,21),legacy(998,17));
});
