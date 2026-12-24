import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';

globalThis.__NOEL__=true;
const {grove,whorl}=await import('../src/corner/grove.js');
const {seeded,workshop,shape}=await import('../src/corner/craft.js');
const {pines}=await import('../src/world.js');
const {barriers}=await import('../src/visit/obstructions.js');
const {lightBeads}=await import('../src/advent/lights.js');
const {treeBase,treeStar,strandOnTree,spruceDress}=await import('../src/noel/spruce-trim.js');
const {arms,tipAt}=await import('../src/noel/spruce.js');
delete globalThis.__NOEL__;

test('T20 · 松枝、雪冠和针叶四档共用树梢位置，枝尖闭合',()=>{
  let previous=0;
  for(const [lod,distant] of [[0,true],[0,false],[1,false],[2,false]]){
    const mesh=whorl(lod,distant),{position,normal,color}=mesh.attributes;
    assert.ok(mesh.index.count>previous&&mesh.index.count<3*56000);
    previous=mesh.index.count;
    for(const a of [position,normal,color]){
      assert.equal(a.count,position.count);
      assert.ok(a.array.every(Number.isFinite));
    }
    assert.ok(mesh.index.array.every(i=>i<position.count));
    mesh.computeBoundingBox();
    assert.equal(mesh.boundingBox.max.y,1);
    assert.ok(mesh.boundingBox.min.y>-.2);
    mesh.dispose();
  }
  const a=tipAt(0),b=tipAt(arms);
  assert.ok(Math.hypot(a.r-b.r,a.h-b.h,a.a+2*Math.PI-b.a)<1e-8);
});

test('T20 · 广场六层遮挡在切换画质和远景后保留各自状态',()=>{
  const scene=new T.Scene(),n=(pines.length*4+6)*2;
  const original=new T.InstancedMesh(new T.BufferGeometry(),new T.MeshLambertMaterial(),n);
  const rng=seeded(682);
  for(let i=0;i<n;i++){
    const plaza=i>=n-12;
    original.setMatrixAt(i,new T.Matrix4().makeTranslation(plaza?0:rng()*180,2+Math.floor(i%12/2)*2,plaza?0:110));
    original.setColorAt(i,new T.Color(0xffffff));
  }
  scene.add(original);
  const forest=grove(scene,true),tree=scene.getObjectByName('plaza-star-fir');
  assert.equal(tree.count,6);barriers(scene);
  const mask=tree.geometry.attributes.localOpacity;
  mask.setX(2,0);
  for(const [z,low] of [[17,false],[17,true],[90,true],[90,false],[17,false]]){
    forest.set(low);forest.update({camera:{position:new T.Vector3(0,2,z)}});
    assert.equal(tree.geometry.attributes.localOpacity,mask);
    assert.deepEqual([...mask.array],[1,1,0,1,1,1]);
  }
  forest.dispose();
});

test('T20 · 真实灯泡与光晕一一配对，逐层点亮，顶星独立并随遮挡隐藏',()=>{
  const scene=new T.Scene(),tree=new T.InstancedMesh(whorl(0),new T.MeshLambertMaterial(),6);
  tree.name='plaza-star-fir';scene.add(tree);
  const mask=new T.InstancedBufferAttribute(new Float32Array(6).fill(1),1);
  tree.geometry.setAttribute('localOpacity',mask);
  const kit={mats:{}};
  for(const key of ['felt','wood','post','snow','copper','enamel','plain','sugar','paper','leather']){
    kit.mats[key]=new T.MeshStandardMaterial();
  }
  const base=new T.Group(),b=workshop(base,kit,true),trim=treeBase(b,kit);
  b.finish();
  assert.equal(base.getObjectByName('velvet').count,18);
  assert.equal(base.getObjectByName('paper').count,64);
  const lights=[];
  for(let i=0;i<6;i++){
    const m=new T.Matrix4().makeRotationY(i*1.1).scale(new T.Vector3(6-.78*i,6-.6*i,6-.78*i));
    m.setPosition(0,3.14+2.08*i,0);
    const layer=new T.Group(),w=workshop(layer,kit,true),bulbs=[];
    strandOnTree(w,tree,i,m,()=>{},bulbs,trim);
    w.finish();
    const glass=layer.children.find(o=>o.name==='plain'&&o.geometry===shape.berry);
    assert.equal(glass.count,bulbs.length);
    bulbs.forEach((p,k)=>{
      glass.getMatrixAt(k,m);
      assert.ok(p.distanceTo(new T.Vector3().setFromMatrixPosition(m))<.00001);
    });
  }
  spruceDress(scene,lights);
  for(const [i,points] of tree.userData.candles.entries()){
    const halo=lights.filter(a=>a[5]===20+i);
    assert.ok(points.length>=33);
    assert.deepEqual(halo.map(a=>a.slice(0,3)),points.map(p=>p.toArray()));
  }
  assert.equal(lights.filter(a=>a[5]===26).length,6);
  const show=lightBeads(scene,lights,tree),u=scene.getObjectByName('festive-lustre').material.uniforms;
  for(let i=0;i<=6;i++){
    show({arm:1},false,2,0,{tiers:i,star:0});
    assert.equal(u.star.value,0);
    assert.deepEqual([...u.revealTier.value],Array.from({length:6},(_,j)=>+(j<i)));
  }
  show({arm:1},true,2,0,{tiers:6,star:1});
  assert.equal(u.star.value,1);
  mask.setX(5,0);show({arm:1},true,2,0,{tiers:6,star:1});
  assert.equal(u.star.value,0);assert.deepEqual([...u.revealTier.value],[1,1,1,1,1,0]);
  const star=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),1);
  star.geometry.setAttribute('localOpacity',mask);
  treeStar(star,star.material);star.geometry.computeBoundingBox();
  assert.equal(star.geometry.attributes.localOpacity,mask);
  const box=star.geometry.boundingBox;
  assert.ok(box.max.z>.28&&box.min.z<-.28&&box.max.y>.72);
});
