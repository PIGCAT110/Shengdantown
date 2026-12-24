import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';

globalThis.__HEARTH__=true;
const {chimneys,builtChimneys}=await import('../src/advent/lights.js');
const {streetscape}=await import('../src/yard/scene.js');
const {collision}=await import('../src/corner/score.js');
const {shape}=await import('../src/corner/craft.js');

const shop={id:'a',kind:'shop',x:32,z:39,r:0,v:1};
const cabin={id:'b',kind:'cabin',x:22,z:30,r:3,v:1};
function town(t){
  const original=globalThis.OffscreenCanvas;
  globalThis.OffscreenCanvas=class {
    getContext(){return new Proxy({},{get:()=>()=>{}});}
  };
  const scene=new T.Scene(),view={barriers:{},reduce:false,arm:3};
  const gameBoard={townTime:4.5},scope=new AbortController(),mat=new T.MeshStandardMaterial();
  const kit={mats:new Proxy({},{get:()=>mat})};
  const tick=chimneys(scene,[[7,8,9]]);
  const stage=streetscape({scene,gameBoard,signal:scope.signal,walls:[...collision],kit,view});
  t.after(()=>{
    scope.abort();mat.dispose();
    if(original)globalThis.OffscreenCanvas=original;
    else delete globalThis.OffscreenCanvas;
  });
  const plume=scene.getObjectByName('chimney-smoke'),g=plume.geometry,attr=g.attributes.chimney;
  function draw(drafts=[null,null],bad=[false,false],dt=.016){
    stage.draw(422,dt,true,[null,null],drafts,bad);
    tick(view,false,1,9);
  }
  function check(index,x,y,z){
    for(let j=0;j<10;j++){
      const pos=(index*10+j)*4;
      assert.deepEqual([...attr.array.subarray(pos,pos+4)],[x,y,z,j*.1].map(Math.fround));
    }
  }
  return {scene,view,gameBoard,plume,g,attr,tick,draw,check,stage};
}
test('T22 · 固定房屋、姜饼店和尖顶小屋共用一批薄烟，四种朝向紧贴烟口，静止时不重复上传',t=>{
  const {scene,stage,g,attr,draw,check}=town(t);
  const buffer=attr.array;
  for(let r=0;r<4;r++){
    stage.update({version:r,items:[{...shop,r,v:r+1},{...cabin,r,v:r+1}]});
    draw();
    assert.equal(g.instanceCount,30);
    check(0,7,8,9);
    for(const [i,o] of [shop,cabin].entries()){
      const house=scene.children.flatMap(c=>c.children).find(c=>c.userData.id===o.id);
      const snow=house.getObjectByName('roof').getObjectByName('snow');
      snow.updateWorldMatrix(true,false);
      const points=snow.geometry.attributes.position,point=new T.Vector3(),box=new T.Box3();
      for(let j=0;j<points.count;j++){
        point.fromBufferAttribute(points,j).applyMatrix4(snow.matrixWorld);
        if(point.y>(i?5.87:6.15))box.expandByPoint(point);
      }
      assert.ok(!box.isEmpty());
      box.getCenter(point);
      const pos=(i+1)*10;
      assert.ok(Math.hypot(attr.getX(pos)-point.x,attr.getY(pos)-box.max.y,attr.getZ(pos)-point.z)<.001);
    }
    const version=attr.version;
    for(let j=0;j<8;j++)draw();
    assert.equal(attr.version,version);
    assert.equal(attr.array,buffer);
  }
  let hard=0,batches=0;
  scene.traverse(m=>{if(m.geometry===shape.puff)hard++;if(m.name==='chimney-smoke')batches++;});
  assert.equal(hard,0);assert.equal(batches,1);
});

test('T22 · 试摆转向、取消、打包与复放时不遗留旧烟，屋顶建好后才冒烟',t=>{
  const {stage,g,draw,check}=town(t);
  stage.update({version:0,items:[]});
  stage.update({version:1,items:[shop]});
  draw();assert.equal(g.instanceCount,10);
  draw(undefined,undefined,2.1);draw();assert.equal(g.instanceCount,20);
  const move={o:{...shop,x:52,z:33,r:1}};
  draw([move,{o:cabin}]);assert.equal(g.instanceCount,30);
  check(1,52-.934,6.304,33+1.5732);
  check(2,22+.934,6.024,30-1.1592);
  draw([move,{o:cabin}],[true,true]);assert.equal(g.instanceCount,20);
  draw();check(1,32-1.5732,6.304,39-.934);
  stage.update({version:2,items:[{...shop,v:2,packed:true}]});
  draw();assert.equal(g.instanceCount,10);
  stage.update({version:3,items:[{...move.o,v:3}]});
  draw();assert.equal(g.instanceCount,20);
  check(1,52-.934,6.304,33+1.5732);
});

test('T22 · 精简和标准画质炊烟共用房间时钟，减动态冻结，满镇和两座预览不扩容',()=>{
  const scene=new T.Scene(),tick=chimneys(scene,[[1,1,1]]),batch=builtChimneys(scene);
  const mesh=scene.getObjectByName('chimney-smoke'),g=mesh.geometry;
  const view={arm:3,reduce:false};
  for(const low of [true,false]){
    batch.begin(30.5);
    for(let i=0;i<98;i++)batch.add({x:i,y:6,z:39});
    batch.finish();
    tick(view,low,.8,7);
    assert.equal(g.instanceCount,990);
    assert.equal(g.attributes.chimney.count,990);
    assert.equal(mesh.visible,true);
    assert.equal(mesh.material.depthWrite,false);
    assert.equal(mesh.material.uniforms.time.value,30.5);
    assert.equal(mesh.material.uniforms.night.value,.8);
  }
  view.reduce=true;
  batch.begin(32);batch.finish();tick(view,true,0,10);
  assert.equal(g.instanceCount,10);assert.equal(mesh.material.uniforms.time.value,30.5);
  view.arm=140;tick(view,false,1,12);assert.equal(mesh.visible,false);
});
