import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {obstacle} from '../src/world.js';
import {types,lands,assess,tour,footings} from '../src/yard/sites.js';
import {pattern} from '../src/yard/craft.js';
import {decorIcons} from '../src/yard/decor-icons.js';
import {families,overview,preview,lampLinks,repeatAt,suggestedSpot} from '../src/yard/streets.js';

function item(kind,x=32,z=39,r=0){return {kind,x,z,r,id:[kind,x,z].join('_')};}
test('五类木箱完整覆盖 32 件，18 件新物品各有图标和实体模型',()=>{
  const kinds=Object.keys(types);
  assert.equal(kinds.length,32);
  assert.deepEqual(Object.values(families).flat().sort(),kinds.sort());
  assert.deepEqual(kinds.filter(k=>types[k].decor),Object.keys(decorIcons).sort());
  assert.equal(new Set(Object.values(decorIcons)).size,18);
  const mats=new Proxy({},{get:(o,k)=>o[k]??=new T.MeshStandardMaterial()});
  for(const kind of Object.keys(decorIcons)){
    const o=item(kind);
    assert.equal(assess([],o),'',kind);
    const node=pattern({mats},o);
    const size=new T.Box3().setFromObject(node).getSize(new T.Vector3());
    assert.ok(size.y>.55&&size.y<6&&size.x>.5&&size.z>.2,kind);
    node.traverse(m=>m.geometry?.dispose());
  }
  for(const m of Object.values(mats))m.dispose();
});
test('半径含七米边界，彩球灯条和木箱花坛可替代，收起与越界即失效',()=>{
  const man=item('snowman'),wire=item('rainbow',32,32),plant=item('planter',39);
  const before=[man,wire],after=before.concat(plant);
  assert.deepEqual(overview(after).completed,[0,0,1]);
  assert.equal(preview(before,plant,2).done,true);
  assert.equal(overview(before.concat({...plant,x:39.5})).total,0);
  assert.equal(overview(before.concat({...plant,packed:true})).total,0);
  assert.equal(overview(before.concat(item('roses',-35,33))).total,0);
  assert.match(preview(after,{...man,x:0,z:0},2).text,/移走/);
  assert.equal(preview([],item('snowman',0,0),2),null);
});
test('同一区两组雪人都发光，只记一种。新雪人试摆用自己的圆心',()=>{
  const group=[item('snowman'),item('rainbow',32,36),item('snowdrop',35)];
  const other=item('snowman',35,36);
  const result=overview(group.concat(other));
  assert.equal(result.total,1);
  assert.equal(result.areas[2][0].matches.length,2);
  const far=item('snowman',44,48);
  assert.equal(preview(group,far,2).center,far);
});
test('路灯按三至八米自动牵线，避开高物件，低矮花丛不挡灯',()=>{
  const a=item('lamp',29),b=item('avenue',35);
  for(const [distance,n] of [[2.5,0],[3,1],[8,1],[8.5,0]]){
    assert.equal(lampLinks([a,{...b,x:29+distance}]).length,n);
  }
  assert.equal(lampLinks([a,b,item('fir')]).length,0);
  assert.equal(lampLinks([a,b,item('roses')]).length,1);
  assert.equal(lampLinks([a,{...b,packed:true}]).length,0);
});
test('多灯近邻优先，每灯最多两条线',()=>{
  const a=item('avenue'),b=item('lamp',35),c=item('lamp',32,35),d=item('lamp',27);
  const spans=lampLinks([a,b,c,d]);
  const connected=p=>spans.filter(s=>s.a===p||s.b===p);
  assert.deepEqual(connected(a).map(s=>s.d),[3,4]);
  for(const p of [a,b,c,d])assert.ok(connected(p).length<=2);
});
test('两种灯条四向都能穿过，立柱挡路，整幅占位不混搭',()=>{
  for(const kind of ['rainbow','festoon'])for(let r=0;r<4;r++){
    const arch=item(kind,32,39,r),posts=footings(arch);
    assert.equal(obstacle(32,39,.32,posts),null);
    assert.equal(posts.length,2);
    for(const p of posts)assert.equal(obstacle(p.x,p.z,.32,posts),'built');
    assert.ok(assess([arch],item('lamp')));
  }
});
test('连放保留朝向和间距，遇人、占位或边界停下',()=>{
  const a=item('avenue',32,39,1);
  assert.deepEqual(repeatAt([a],a,[]),{kind:'avenue',x:32,z:34,r:1});
  assert.equal(repeatAt([a],a,[{x:32,z:34}]),null);
  assert.equal(repeatAt([a,item('roses',32,34)],a,[]),null);
  assert.equal(repeatAt([],item('avenue',49),[]),null);
  const f=item('fence');
  assert.deepEqual(repeatAt([f],f,[]),{kind:'fence',x:35,z:39,r:0});
});
test('按册页次序在三地试摆，十八处可同时生效，双方都能走到近前',()=>{
  const items=[];
  for(const [i,lot] of lands.entries()){
    for(let j=0;j<6;j++)for(let n=0;n<3;n++){
      const scene=overview(items).areas[i][j];
      if(scene.done)break;
      const k=scene.center?scene.needs[scene.found.findIndex(v=>!v)][0]:scene.anchor;
      const point=suggestedSpot(items,k,scene.center||lot,[]);
      assert.ok(point,lot.name+k);
      assert.equal(assess(items,point),'');
      items.push({...point,id:String(items.length)});
    }
  }
  const result=overview(items);
  assert.deepEqual(result.completed,[6,6,6]);
  assert.ok(items.length<=96);
  for(const s of result.areas.flat())for(const i of [0,1])assert.ok(tour(items,s.center.id,i),s.name);
});
