import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {tickets} from '../src/duet/channel.js';
import {barriers} from '../src/visit/obstructions.js';
import {darkroom} from '../src/memories/darkroom.js';

function inject(t,fields){
  for(const [k,value] of Object.entries(fields)){
    const old=Object.getOwnPropertyDescriptor(globalThis,k);
    Object.defineProperty(globalThis,k,{value,configurable:true});
    t.after(()=>{if(old)Object.defineProperty(globalThis,k,old);else delete globalThis[k];});
  }
}
test('T39 · 车票列表跳过损坏记录，后面的有效票仍按使用时间排序',t=>{
  const ticket=n=>JSON.stringify({room:'0'.repeat(32),handle:String(n).repeat(32),secret:'f'.repeat(32),name:'雪',used:n});
  const rows=[ticket(1),'{','null',ticket(3),ticket(2)];
  inject(t,{localStorage:{length:rows.length,key:i=>'cedar.v1.'+i,getItem:k=>rows[k.at(-1)]}});
  assert.deepEqual(tickets().map(v=>v.used),[3,2,1]);
});

test('T39 · 同形分区只共用静态顶点，淡出按实例独立，视线检测跟随各自形状',()=>{
  const scene=new T.Scene();
  const box=size=>new T.BufferGeometry().copy(new T.BoxGeometry(size,size,size));
  const mesh=(g,x)=>{
    const m=new T.InstancedMesh(g,new T.MeshBasicMaterial(),1);
    m.setMatrixAt(0,new T.Matrix4().makeTranslation(x,1,0));scene.add(m);return m;
  };
  const large=box(1.8);
  mesh(box(.2),0);
  const a=mesh(large,5),b=mesh(large,10),check=barriers(scene);
  assert.equal(a.geometry.attributes.position,b.geometry.attributes.position);
  assert.equal(a.geometry.index,b.geometry.index);
  assert.notEqual(a.geometry.attributes.localOpacity,b.geometry.attributes.localOpacity);
  const point=(x,z)=>new T.Vector3(x,1,z);
  assert.equal(check.visible(point(0,3),point(0,-3)),false);
  assert.equal(check.visible(point(5.6,3),point(5.6,-3)),false);
  check.update(point(5,-3),{position:point(5,3)},true,.016,true);
  assert.equal(a.geometry.attributes.localOpacity.getX(0),0);
  assert.equal(b.geometry.attributes.localOpacity.getX(0),1);
  assert.ok(check.visible(point(5.6,3),point(5.6,-3),true));
  check.clearCutaways();
  assert.equal(check.visible(point(5.6,3),point(5.6,-3),true),false);
});

test('T39 · 相馆并发只冲印一次，空闲释放后保留成片，中断结清等待并禁止再建',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const workers=[];
  class Worker{
    constructor(){workers.push(this);}
    postMessage({id}){this.last=id;}
    finish(){this.onmessage({data:{id:this.last,jpeg:'photo'}});}
    terminate(){this.closed=true;}
  }
  inject(t,{Worker,OffscreenCanvas:true,__PHOTO_WORKER__:''});
  const c=new AbortController(),print=darkroom(c),p=print({id:1});
  assert.equal(print({id:1}),p);
  workers[0].finish();assert.equal(await p,'photo');
  t.mock.timers.tick(19999);assert.ok(!workers[0].closed);
  t.mock.timers.tick(1);assert.ok(workers[0].closed);
  assert.equal(await print({id:1}),'photo');assert.equal(workers.length,1);
  const pending=print({id:2});c.abort();
  await assert.rejects(pending,{name:'AbortError'});
  assert.ok(workers[1].closed);
  await assert.rejects(print({id:3}),{name:'AbortError'});
  assert.equal(workers.length,2);
});
