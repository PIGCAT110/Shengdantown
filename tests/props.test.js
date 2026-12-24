import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {pattern} from '../src/yard/craft.js';
import {types} from '../src/yard/sites.js';

function geometry(kind,variant=0,coarse=false){
  const kit={mats:new Proxy({},{get:(obj,k)=>obj[k]??=new T.MeshStandardMaterial()})};
  const obj=pattern(kit,{kind,variant,coarse});
  const box=new T.Box3(),surfaces=new Set();
  let tris=0;
  const sample=[];
  for(const group of obj.children)group.traverse(m=>{
    if(!m.isMesh||m.name==='shadow'||m.name==='spill')return;
    const geo=m.geometry,at=geo.attributes;
    assert.ok(m.material,kind);
    assert.ok(at.normal&&at.uv&&at.color,kind);
    for(const a of Object.values(at))assert.ok(a.array.every(Number.isFinite),kind+' '+m.name);
    const corners=geo.index?.count??at.position.count;
    assert.ok(corners>0&&corners%3===0);
    if(geo.index)assert.ok(geo.index.array.every(i=>i<at.position.count));
    surfaces.add(group.name+'-'+m.name);
    tris+=corners/3;
    for(let i=0;i<at.position.array.length;i+=503)sample.push(at.position.array[i]);
    box.expandByObject(m);
    geo.dispose();
  });
  for(const v of Object.values(kit.mats))v.dispose();
  for(const v of Object.values(kit.coloured))v.dispose();
  return {tris,surfaces,box,sample};
}
test('Q37 三种白桦树冠可复现，保留树皮、枝梢、积雪和地面根部',()=>{
  const variants=[0,1,2].map(i=>geometry('birch',i));
  for(const [i,o] of variants.entries()){
    assert.ok(o.box.min.y<.05&&o.box.max.y>4.6&&o.box.max.y<5.1);
    assert.ok(o.surfaces.has('base-birch')&&o.surfaces.has('walls-birch')&&o.surfaces.has('roof-snow'));
    assert.deepEqual(o.sample,geometry('birch',i).sample);
    assert.notDeepEqual(o.sample,variants[(i+1)%3].sample);
  }
});
test('Q37 七类花木远景沿用原图层和材质，减少几何量又保留高度',()=>{
  for(const kind of ['birch','fir','starTree','snowdrop','holly','planter','roses']){
    const near=geometry(kind),far=geometry(kind,0,true);
    for(const s of far.surfaces)assert.ok(near.surfaces.has(s),kind+' '+s);
    assert.ok(far.tris<.48*near.tris,kind);
    assert.ok(Math.abs(far.box.max.y-near.box.max.y)<.21,kind);
  }
});
test('Q37 全部 27 种非建筑道具的顶点、法线、颜色、贴图坐标和实体边界',()=>{
  const props=Object.keys(types).filter(k=>!types[k].door);
  assert.equal(props.length,27);
  for(const k of props){
    const {box,tris}=geometry(k),s=types[k];
    assert.ok(tris>0&&tris<70000,k);
    assert.ok(box.max.y>=.7*s.h&&box.max.y<s.h+.34,k);
    for(const [axis,extent] of [['x',s.w],['z',s.d]])
      assert.ok(Math.max(Math.abs(box.min[axis]),Math.abs(box.max[axis]))<extent*.5+.393,k+' '+axis);
  }
});
