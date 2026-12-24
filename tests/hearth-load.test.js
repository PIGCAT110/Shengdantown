import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {preparePrograms} from '../src/hearth/load.js';
globalThis.__HEARTH__=true;
const {distanceDetails}=await import('../src/advent/distance.js');

test('T22 · 相同材质复用编译，保留蒙皮/实例差异，分批归还渲染目标', async()=>{
  const world=new T.Scene(), camera=new T.PerspectiveCamera(),t=new T.WebGLRenderTarget(1,1);
  const g=new T.BoxGeometry(),m=new T.MeshLambertMaterial();
  const counted=[new T.Mesh(g,m),new T.InstancedMesh(g,m,1),new T.SkinnedMesh(g,m)];
  for(let i=0;i<14;i++)counted.push(new T.Mesh(g,m.clone()));
  const duplicate=new T.Mesh(g,m);
  world.add(...counted,duplicate);world.visible=false;
  const submitted=[],programs=[],old={},signal=new AbortController();
  let active=old,flushed=0,polls=0;
  const r={
    info:{programs},extensions:{has:()=>true},
    getRenderTarget:()=>active,setRenderTarget:x=>active=x,
    getContext:()=>({flush(){flushed++;assert.equal(active,old);}}),
    compile(set,view,scene){
      assert.equal(scene,world);assert.equal(view,camera);assert.equal(active,t);
      const start=submitted.length;
      set.traverse(o=>{submitted.push(o);programs.push({isReady(){polls++;return true;}});});
      assert.ok(submitted.length-start<=3);
    }
  };
  const result=await preparePrograms(r,world,camera,t,signal.signal);
  assert.ok(result.groups>=6&&result.groups===flushed&&polls>0);
  assert.deepEqual(submitted,counted);
  assert.equal(active,old);assert.equal(world.visible,false);
  assert.ok(counted.every(o=>o.parent===world));
  r.compile=()=>{throw Error('compile');};
  await assert.rejects(preparePrograms(r,world,camera,t,signal.signal),/compile/);
  assert.equal(active,old);
  signal.abort();
  const stopped=await preparePrograms(r,world,camera,t,signal.signal);
  assert.equal(stopped.groups,0);
});

test('T22 · 远近分批仅上传使用区段，换景时保留逐实例颜色、遮挡和变换',()=>{
  const scene=new T.Scene(),g=new T.BoxGeometry(),far=new T.BoxGeometry(),count=12;
  const mask=new T.InstancedBufferAttribute(new Float32Array(count),1);
  g.setAttribute('localOpacity',mask);
  const src=new T.InstancedMesh(g,new T.MeshBasicMaterial(),count);
  src.userData={range:5,distant:far};src.position.y=.25;
  for(let i=0;i<count;i++){
    src.setMatrixAt(i,new T.Matrix4().makeTranslation(i*20,0,0));
    src.setColorAt(i,new T.Color(i*.04,.3,.4));
    mask.setX(i,(i+1)/count);
  }
  scene.add(src);
  const update=distanceDetails(scene);
  const [base,coarse,near]=scene.children;
  assert.equal(src,base);
  const camera={position:new T.Vector3()};
  for(const i of [0,6,4,11,1,0]){
    camera.position.x=i*20;update({camera},false);
    assert.equal(near.count,1);assert.equal(coarse.count,11);
    assert.equal(near.matrix.elements[13],.25);
    for(const o of [near,coarse])for(let k=0;k<o.count;k++){
      const j=o.instanceMatrix.array[16*k+12]/20;
      assert.equal(o===near,i===j);
      assert.equal(o.instanceColor.getX(k),src.instanceColor.getX(j));
      assert.equal(o.geometry.attributes.localOpacity.getX(k),mask.getX(j));
    }
    assert.deepEqual(near.instanceMatrix.updateRanges,[{start:0,count:16}]);
    assert.deepEqual(near.instanceColor.updateRanges,[{start:0,count:3}]);
    const old=near.instanceMatrix.version;
    mask.setX(i,.75);mask.needsUpdate=true;
    update({camera},false);
    assert.equal(near.instanceMatrix.version,old);
    assert.equal(near.geometry.attributes.localOpacity.getX(0),.75);
  }
});
