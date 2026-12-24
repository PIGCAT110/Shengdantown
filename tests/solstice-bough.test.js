import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';

globalThis.__NOEL__=globalThis.__SOLSTICE__=true;
const {grove,whorl}=await import('../src/corner/grove.js');
const {pines}=await import('../src/world.js');
const {barriers}=await import('../src/visit/obstructions.js');
const {strandOnTree}=await import('../src/noel/spruce-trim.js');
const {arms,tipAt}=await import('../src/noel/spruce.js');
delete globalThis.__NOEL__;delete globalThis.__SOLSTICE__;

// Reproduce the paired trunk-relative transforms from town.js without
// building a renderer, DOM or WebGL context.
function model(){
  const scene=new T.Scene(),n=pines.length*8+12,m=new T.Matrix4();
  const old=new T.InstancedMesh(new T.BufferGeometry(),new T.MeshLambertMaterial(),n);
  const white=new T.Color(0xffffff);
  for(let i=0;i<n;i+=2){
    const star=i>=n-12,index=star?0:Math.floor(i/8);
    const j=star?(i-n+12)/2:(i%8)/2,t=j/(star?6:4);
    const [x,z,h]=star?[0,0,16.75]:pines[index];
    const r=(star?6/1.0245:h*(.21+.015*(index%3)))*(1-.83*t),y=h*(.15+.74*t);
    const rise=(h-y)*(j===(star?5:3)?1:.54);
    m.makeRotationY(1.1*j+.72*index).scale(new T.Vector3(r,rise,r)).setPosition(x,y,z);
    old.setMatrixAt(i,m);old.setColorAt(i,white);
    old.setMatrixAt(i+1,m);old.setColorAt(i+1,white);
  }
  scene.add(old);
  const forest=grove(scene,true);
  return {scene,forest,tree:scene.getObjectByName('plaza-star-fir')};
}

test('T21 · 枝掌和积雪四档均闭合至同一树梢，每株六层的面数低于旧版四层',()=>{
  let previous=0;
  for(const [lod,distant,budget] of [[0,true,352],[0,false,1408],[1,false,5016],[2,false,51832]]){
    const mesh=whorl(lod,distant),{position,normal,color}=mesh.attributes;
    const triangles=mesh.index.count/3;
    assert.ok(triangles>previous&&6*triangles<4*budget);
    previous=triangles;
    for(const a of [position,normal,color]){
      assert.equal(a.count,position.count);
      assert.ok(a.array.every(Number.isFinite));
    }
    assert.ok(mesh.index.array.every(i=>i<position.count));
    mesh.computeBoundingBox();
    assert.equal(mesh.boundingBox.max.y,1);
    assert.ok(mesh.boundingBox.min.y>-.24);
    mesh.dispose();
  }
  const a=tipAt(0),b=tipAt(arms);
  assert.ok(Math.hypot(a.r-b.r,a.h-b.h,a.a+2*Math.PI-b.a)<1e-8);
});

test('T21 · 路旁树心不移动，远近和画质往返复用网格及按层遮挡',()=>{
  const {scene,forest,tree}=model(),m=new T.Matrix4();
  const pinesByCentre=new Set(pines.map(([x,z])=>[Math.fround(x),Math.fround(z)].join()));
  assert.equal(tree.count,6);
  assert.equal(forest.count,(pines.length+1)*6);
  for(const o of scene.children.filter(o=>o.name==='snow-fir')){
    assert.equal(o.count%6,0);
    for(let i=0;i<o.count;i+=6){
      o.getMatrixAt(i,m);
      const [x,y,z]=m.elements.slice(12,15);
      assert.ok(pinesByCentre.delete([x,z].join()));
      let last=y;
      for(let j=1;j<6;j++){
        o.getMatrixAt(i+j,m);
        assert.equal(m.elements[12],x);assert.equal(m.elements[14],z);
        assert.ok(m.elements[13]>last);last=m.elements[13];
      }
    }
  }
  assert.equal(pinesByCentre.size,0);
  barriers(scene);
  const mask=tree.geometry.attributes.localOpacity;
  mask.setX(1,0);
  const buffers=new Set();
  for(let i=0;i<2;i++)for(const [z,low] of [[17,false],[17,true],[71,false],[131,false]]){
    forest.set(low);forest.update({camera:{position:new T.Vector3(0,2,z)}});
    buffers.add(tree.geometry);
    assert.equal(tree.geometry.attributes.localOpacity,mask);
    assert.deepEqual([...mask.array],[1,0,1,1,1,1]);
  }
  assert.equal(buffers.size,4);forest.dispose();
});

test('T21 · 红金漆球与各档同层和下层松枝雪面的三角形保持间隙',()=>{
  const {tree,forest}=model(),balls=[],m=new T.Matrix4();
  const p={dot(){},put(){},stick(){}},trim={tie(){}};
  for(let j=0;j<tree.count;j++){
    tree.getMatrixAt(j,m);
    strandOnTree(p,tree,j,m,(_,kind,layer,x,y,z,r)=>{
      balls.push({layer,c:new T.Vector3(x,y-r,z),r});
    },[],trim);
  }
  assert.equal(balls.length,38);
  const tri=new T.Triangle(),near=new T.Vector3(),box=new T.Box3();
  for(const [lod,distant] of [[0,true],[0,false],[1,false],[2,false]]){
    const mesh=whorl(lod,distant),ix=mesh.index.array;
    let gap=Infinity;
    for(let j=0;j<tree.count;j++){
      tree.getMatrixAt(j,m);
      const pos=mesh.attributes.position.clone().applyMatrix4(m);
      const nearby=balls.filter(b=>b.layer===j||b.layer===j+1);
      for(let i=0;i<ix.length;i+=3){
        tri.setFromAttributeAndIndices(pos,ix[i],ix[i+1],ix[i+2]);
        box.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c);
        for(const {c,r} of nearby){
          if(box.distanceToPoint(c)>r+.5)continue;
          tri.closestPointToPoint(c,near);
          gap=Math.min(gap,near.distanceTo(c)-r);
        }
      }
    }
    assert.ok(Number.isFinite(gap)&&gap>.01,`lod ${lod} distant ${distant} gap ${gap}`);
    mesh.dispose();
  }
  forest.dispose();
});
