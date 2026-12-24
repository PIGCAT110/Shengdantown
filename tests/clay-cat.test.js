import {Scene} from 'three';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cat} from '../src/corner/tabby.js';
import {neighbourhood} from '../server/neighbourhood.js';

test('小橘 · 低画质迟入与正常步进的回应、尾尖和脚掌一致',()=>{
  const first=cat(new Scene(),{},true),late=cat(new Scene(),{},true);
  const visitor={shared:true,playAt:3,cat:true,epoch:1,bellSide:-1,bellAt:4.01};
  const state=p=>{
    const {expression,position,phase,seat,paws}=p.report();
    return {expression,position,phase,seat,feet:paws.map(a=>a.point),tail:p.nodes.tail.at(-1).matrixWorld.elements.slice()};
  };
  for(let i=0;i<=1250;i++){
    const t=i/100;
    first(t,false,true,.01,visitor);
    if(![295,329,426,533,978,1201].includes(i))continue;
    late(t,true,true,.066,{...visitor,epoch:i},undefined,true);
    const a=state(first);
    assert.deepEqual(a,state(late));
    if(i===329)assert.equal(a.expression,'grin');
    if(i===533)assert.equal(a.expression,'prance');
    assert.ok(a.feet.flat().every(Number.isFinite));
  }
});
test('小橘 · 全房合奏回应只记录音符方向与房间时刻，迟入可取回',()=>{
  const log=[[],[]],make=seat=>({seat,ready:true,send:m=>log[seat].push(structuredClone(m))});
  const room={peers:[make(0),make(1)],data:{players:[0,1].map(()=>({pose:{x:22.65,z:122.861,face:1}}))}};
  const town=neighbourhood(room,()=>3000,false,false,true);
  town.act(room.peers[1],{op:'play',role:'tabby'},3000);
  town.hearBell({bell:0,east:true},3300);
  assert.deepEqual(log[0],log[1]);
  const scene=log[0].at(-1).scene;
  assert.equal(scene.cat,.085);assert.deepEqual(scene.catBell,{start:.385,side:-1,east:true});
  room.peers[1]=make(1);
  town.chime(room.peers[1],{sent:22},3540);
  assert.deepEqual(log[1].at(-1).scene,scene);
  assert.equal(neighbourhood(room,()=>3000).hearBell,null);
});
