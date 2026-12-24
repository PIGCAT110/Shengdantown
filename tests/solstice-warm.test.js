import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {finishPass} from '../src/corner/finish.js';
import {transitionSamples} from '../src/solstice/warm.js';

test('预热只向离屏的一个像素提交，成功和异常后均恢复现场',()=>{
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(),rig=new T.Group();
  const g=new T.BoxGeometry(),mat=new T.MeshBasicMaterial();
  g.setDrawRange(6,18);
  const actor=new T.SkinnedMesh(g,mat),prop=new T.Mesh(g,mat),template=new T.InstancedMesh(g,mat,1);
  const light=new T.PointLight(),snow=new T.Points(new T.BufferGeometry(),new T.PointsMaterial());
  rig.add(actor,prop);scene.add(rig,template,light,snow);
  rig.visible=light.visible=template.visible=false;
  template.userData.distant=true;prop.frustumCulled=false;
  const initial={};
  let target=initial,passes=0,fail=false;
  const renderer={
    info:{},extensions:{has:()=>false},shadowMap:{},
    getRenderTarget:()=>target,setRenderTarget:value=>{target=value;},
    compile(world,cam){assert.equal(world,scene);assert.equal(cam,camera);},
    render(world,cam){
      passes++;
      assert.equal(world,scene);assert.equal(cam,camera);
      assert.equal(target.width,1);assert.equal(target.height,1);
      assert.ok(rig.visible&&!actor.frustumCulled);
      assert.ok(!template.visible&&!light.visible);
      assert.deepEqual(g.drawRange,{start:6,count:3});
      assert.equal(snow.geometry.drawRange.count,1);
      if(fail)throw Error('mock render');
    }
  };
  const finish=finishPass(renderer);
  finish.prepare(scene,camera,false);
  assert.equal(passes,0);
  for(fail of [false,true]){
    const prepare=()=>finish.prepare(scene,camera,true,true);
    if(fail)assert.throws(prepare,/mock render/);else prepare();
    assert.ok(!rig.visible&&!light.visible&&!template.visible);
    assert.ok(actor.frustumCulled&&!prop.frustumCulled);
    assert.deepEqual(g.drawRange,{start:6,count:18});
    assert.equal(snow.geometry.drawRange.count,Infinity);
    assert.equal(target,initial);assert.equal(renderer.shadowMap.needsUpdate,true);
  }
  assert.equal(passes,2);
  finish.dispose();g.dispose();mat.dispose();template.dispose();snow.geometry.dispose();snow.material.dispose();
});

test('场景切换按帧结束时刻计时，区分更新、提交与帧前等待，后台恢复不算停顿',()=>{
  const samples=transitionSamples(),info={memory:{geometries:10,textures:5},programs:[{}]};
  samples.record('钟楼',16,0,4,6,8,10,info);
  samples.record('钟楼',16,10,20,24,27,28,info);
  assert.equal(samples.events.length,0);
  info.memory.geometries+=2;info.memory.textures+=7;info.programs.push({});
  samples.record('街区',2,28,58,60,140,141,info);
  assert.deepEqual(samples.events,[{at:141,from:'钟楼',to:'街区',places:[16,2],
    ms:113,gap:30,update:2,submit:80,after:1,delta:{geometries:2,textures:7,programs:1}}]);
  samples.record('街区',5,141,143,146,148,149,info);
  samples.record('检票',5,149,150,153,164,165,info);
  samples.record('夜车',10,0,12345,12347,12350,12351,info);
  assert.equal(samples.events.length,3);
  for(let i=0,t=12351;i<60;i++,t+=50)samples.record('夜车',10,t,t+1,t+2,t+48,t+50,info);
  assert.equal(samples.events.length,48);
  assert.ok(samples.events.every(e=>e.ms===50&&e.from==='夜车'&&e.to==='夜车'));
});
