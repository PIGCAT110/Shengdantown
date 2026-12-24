import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {workshop} from '../src/corner/craft.js';
import {awning,brickwork,counter,gable,stationPorch} from '../src/noel/facade.js';
import {bakerDoor,hangingPastry,pastryBay} from '../src/noel/facade-pastry.js';
import {buildings} from '../src/world.js';
import {pavilion} from '../src/corner/score.js';

const lot=buildings.find(o=>o.z===98&&o.x<0);
const wall=lot.x+lot.w/2,front=lot.z+lot.d/2;

function model(build){
  const scene=new T.Group(),material=new T.MeshBasicMaterial();
  const b=workshop(scene,{mats:new Proxy({},{get:()=>material})},true);
  build(b);b.finish();
  const bounds=new T.Box3(),matrix=new T.Matrix4(),triangles=[];
  for(const mesh of scene.children){
    assert.ok(mesh.isInstancedMesh);
    const geo=mesh.geometry;
    geo.computeBoundingBox();
    for(const attr of Object.values(geo.attributes))assert.ok(attr.array.every(Number.isFinite));
    assert.ok(!geo.index||geo.index.array.every(i=>i<geo.attributes.position.count));
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);
      assert.ok(matrix.determinant()>0);
      bounds.union(geo.boundingBox.clone().applyMatrix4(matrix));
    }
    triangles.push((geo.index?.count??geo.attributes.position.count)*mesh.count/3);
  }
  return {meshes:scene.children,bounds,faces:triangles.reduce((a,b)=>a+b,0)};
}

test('T20 awning and hanging pastry clear the street and stay within the existing canopy',()=>{
  const {meshes,bounds}=model(b=>awning(b,wall,lot.z,1));
  const canvas=meshes.find(m=>m.name==='felt');
  assert.equal(canvas.count,13);
  assert.ok(bounds.max.x<=wall+1.84&&bounds.min.y>2.45);
  assert.ok(bounds.max.z<front+.25&&bounds.min.z>lot.z-lot.d/2-.25);
  const sign=model(b=>hangingPastry(b,lot.x+2.246,front));
  // The curved tips project beyond the end of the bracket at 1.45 m.
  assert.ok(sign.bounds.min.y>2.58&&sign.bounds.max.z<front+1.84);
});

test('T20 pastry bays keep the shelf spacing and share batches across the three windows',()=>{
  const build=(b,i)=>pastryBay(b,wall+.495,lot.z+1.947*i,i);
  for(const i of [-1,0,1]){
    const {bounds}=model(b=>build(b,i));
    const center=lot.z+1.947*i;
    assert.ok(bounds.min.z>center-.89&&bounds.max.z<center+.89);
    assert.ok(bounds.min.y>.836&&bounds.max.y<2.362);
    assert.ok(bounds.min.x>wall+.217&&bounds.max.x<wall+.74);
  }
  const {meshes,faces}=model(b=>{for(let i=-1;i<=1;i++)build(b,i);});
  assert.ok(meshes.length<=14&&faces<70000);
});

test('T20 joinery stays finite on both gable faces and at the station',()=>{
  const {bounds}=model(b=>{
    for(const q of [-1,1])gable(b,b,lot.x,4.1,lot.z+q*lot.d/2,lot.w,q,0xc02f2e,false,true);
    brickwork(b,lot.x+lot.w*.266,lot.z+lot.d*.211,4.1,lot.w*.39);
    bakerDoor(b,lot.x,front);counter(b,b,wall,lot.z);
  });
  assert.ok(bounds.max.x<wall+1&&bounds.max.y<8);
  const room=model(b=>stationPorch(b,pavilion.x,pavilion.z+pavilion.d/2));
  assert.ok(room.bounds.max.z<pavilion.z+pavilion.d/2+.99);
});
