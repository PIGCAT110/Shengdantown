import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {workshop} from '../src/corner/craft.js';
import {Rig} from '../src/corner/rig.js';

const bytes=g=>Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,g.index?.array.byteLength||0);

test('T39 · 同一材质混合有索引和无索引网格，逐三角形核对原始位置、法线、贴图和颜色',()=>{
  const node=new T.Group(),b=workshop(node,{mats:{coat:new T.MeshStandardMaterial()}});
  const parts=[new T.SphereGeometry(1,26,22),new T.IcosahedronGeometry(1,1),new T.BoxGeometry()];
  const expected=parts.map((g,i)=>{
    const rgb=0x2bfe32+i*9;
    b.put(g,'coat',rgb,i,2,-3,.25,.44,.19,.4,-.1,.6);
    const transform=new T.Object3D();
    transform.position.set(i,2,-3);transform.scale.set(.25,.44,.19);
    transform.rotation.set(.4,-.1,.6,'YXZ');transform.updateMatrix();
    const flat=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(transform.matrix);
    const colors=new Float32Array(flat.attributes.position.count*3),color=new T.Color(rgb);
    for(let n=0;n<colors.length;n+=3)color.toArray(colors,n);
    return flat.setAttribute('color',new T.BufferAttribute(colors,3));
  });
  b.finish();
  const g=node.children[0].geometry,flat=g.toNonIndexed();
  assert.ok(g.index.array instanceof Uint16Array);
  for(const id of ['position','normal','color','uv']){
    const original=expected.flatMap(p=>Array.from(p.attributes[id].array));
    assert.deepEqual(Array.from(flat.attributes[id].array),original);
  }
  assert.ok(bytes(g)<bytes(flat)/2);
});

test('T39 · 合批跨过 65535 个顶点保留高位索引，骨骼编号 256 不截断',()=>{
  const root=new T.Group(),b=workshop(root,{mats:{cloth:new T.MeshStandardMaterial()}});
  const g=new T.PlaneGeometry(1,1,255,255);
  b.put(g,'cloth',0xffffff,0,0,0,1,1,1);
  b.put('disk','cloth',0xffffff,2,2,2,1,1,1);
  b.finish();
  const a=root.children[0].geometry;
  assert.ok(a.index.array instanceof Uint32Array);
  assert.equal(a.index.array[g.index.count],65536);
  const rig=new Rig(new T.Group());
  for(let i=0;i<=256;i++)rig.joint(String(i),null);
  const skin=rig.skin(rig.root,new T.PlaneGeometry(),new T.MeshBasicMaterial(),'test',()=>[rig.bones[256],1]);
  assert.equal(skin.geometry.attributes.skinIndex.getX(0),256);
});
