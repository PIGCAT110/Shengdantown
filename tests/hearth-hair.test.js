import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';

globalThis.__HEARTH__=true;
const {toyFace}=await import('../src/pair/toy-face.js');
for(const [index,name] of ['小满','阿岚'].entries()){
  test('T22 · '+name+' 两侧帽沿至耳顶、耳后均覆发，保留耳廓和脸颊',()=>{
    const {head,animate}=toyFace(new T.Group(),{},index);
    const skin=head.getObjectByName('蜜桃脸颊'),mould=skin.parent;
    // Ignore the moving plaits and the hat. They must not mask a hole in
    // the rigid scalp, even when they happen to cover it from the side.
    const parts=mould.children.filter(o=>o.isMesh);
    assert.equal(parts.length,3);
    head.updateMatrixWorld(true);
    const ray=new T.Raycaster();
    for(const side of [-1,1]){
      const sample=(y,z)=>{
        const origin=mould.localToWorld(new T.Vector3(.5*side,y,z));
        ray.set(origin,new T.Vector3(-side,0,0));
        return ray.intersectObjects(parts,false)[0]?.object;
      };
      const hair=sample(0,.173),ear=sample(-.065,-.042);
      assert.ok(hair&&ear&&hair!==skin&&ear!==skin&&ear!==hair);
      for(const y of [.002,.038,.078,.115]){
        for(const z of [-.122,-.092,-.068,-.043,-.02,.002,.04]){
          assert.ok(sample(y,z)===hair,'鬓角露肤 '+[side,y,z]);
        }
      }
      for(const y of [-.025,-.07,-.11,-.14]){
        for(const z of [0,.025])assert.ok(sample(y,z)===hair,'耳后缺发 '+[side,y,z]);
      }
      assert.ok(sample(-.046,-.052)===ear&&sample(-.098,-.033)===ear);
      assert.ok(sample(-.12,-.135)===skin);
    }
    const braids=mould.children.filter(o=>o.userData.side);
    assert.equal(braids.length,index===0?2:0);
    for(const low of [true,false]){
      animate(1.2,{strike:1},low,low,'happy');
      const sway=low?0:.067+.042*Math.sin(1.2*2.4);
      for(const b of braids)assert.ok(Math.abs(b.rotation.z-(b.userData.side*.051+sway))<1e-6);
      assert.ok(head.getObjectByName('嘴形 happy').visible);
    }
  });
}
