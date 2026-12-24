import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {workshop} from '../src/corner/craft.js';
import {fixtures,buildings} from '../src/world.js';
import {lighting,arrival} from '../src/eve/lights.js';
import {lanternWorks,benchMaker,dressPosts} from '../src/noel/lantern.js';
import {clockTower,romanDial} from '../src/noel/lantern-tower.js';

const lamps=fixtures.filter(o=>o.kind==='lamp');
const benches=fixtures.filter(o=>o.kind==='bench');
const mockCanvas=class {
  getContext(){
    return new Proxy({},{get:()=>()=>({addColorStop(){}})});
  }
};
function model(){
  const scene=new T.Scene(),mats={};
  for(const key of ['copper','enamel','wood','post','snow','ribbon','spill','leather'])
    mats[key]=new T.MeshStandardMaterial();
  const kit={mats,aura:new T.Texture(),metalSky:new T.Texture()};
  return {scene,kit,b:workshop(scene,kit,true)};
}

test('T20 · 六面霜花灯共用玻璃，近远景保留原位灯芯、灯池与分区点亮时刻',t=>{
  const original=globalThis.OffscreenCanvas;
  t.after(()=>{if(original)globalThis.OffscreenCanvas=original;else delete globalThis.OffscreenCanvas;});
  globalThis.OffscreenCanvas=mockCanvas;
  const {scene,kit,b}=model(),works=lanternWorks(kit);
  for(const {x,z} of lamps){
    works.post(b,x,z);works.light(b,x,3.21,z,1.087);
    b.put('disk','spill',0xffad44,x,.079,z,5.7,1,5.7);
  }
  b.finish();works.bind(scene);
  const lens=scene.getObjectByName('kerosene'),pool=scene.getObjectByName('spill');
  assert.equal(lens.count,lamps.length);
  assert.equal(lens.geometry.parameters.radialSegments,6);
  assert.equal(lens.material.map.repeat.x,6);
  assert.equal(lens.userData.distant,undefined);
  const levels=scene.children.filter(o=>o.userData.distant);
  assert.equal(levels.length,5);
  for(const o of levels){
    assert.ok(o.userData.distant.attributes.position.count<o.geometry.attributes.position.count);
  }
  const cues=lighting({scene,kit,gameBoard:{}}),rgb=new T.Color();
  for(const time of [-1,1.19,3.61,6.99]){
    cues.paint(time);
    for(const [i,p] of lamps.entries()){
      const live=T.MathUtils.smoothstep(time,arrival(p),arrival(p)+.195);
      lens.getColorAt(i,rgb);assert.ok(Math.abs(rgb.r-(.026+1.12*live))<1e-5);
      pool.getColorAt(i,rgb);assert.ok(Math.abs(rgb.r-.88*live)<1e-5);
    }
  }
});

test('T20 · 钟楼沿用四面表盘，街椅、冬青和灯柱镂花生成有限几何与实例矩阵',()=>{
  const {scene,b}=model(),{x,z,w,d}=buildings.find(o=>o.kind==='tower');
  clockTower(b,x,z,w,d);
  const bench=benchMaker();
  for(const p of benches)bench(b,p.x,p.z);
  dressPosts(b,b,lamps);b.finish();
  const rim=scene.children.find(o=>o.geometry.parameters?.radius===1.763);
  assert.equal(rim.count,4);
  for(let i=0;i<rim.count;i++)assert.ok(Math.abs(rim.instanceMatrix.array[16*i+13]-10.78)<.0001);
  for(const mesh of scene.children){
    assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
    assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite));
  }
  const labels=[];
  const ctx=new mockCanvas().getContext();
  romanDial(new Proxy(ctx,{get:(g,k)=>k==='fillText'?s=>labels.push(s):g[k]}));
  assert.equal(labels.length,12);
  assert.equal(labels[0],'XII');assert.equal(labels[6],'VI');
});
