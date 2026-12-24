import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {traveller} from '../src/corner/friends.js';
import {formation} from '../src/pair/path.js';
import {pairPose} from '../src/pair/pose.js';

const scene=new T.Scene(),view={reduce:false,showBody:true,camera:{position:new T.Vector3(0,1,-3.4)}};
const kit={coloured:{},radial:new T.Texture(),mats:new Proxy({},{get:()=>new T.MeshStandardMaterial()})};
const toys=[0,1].map(i=>traveller(scene,kit,i,false,true));
const stand={x:0,z:0,face:0,epoch:1,distance:0,step:0};
test('T18 · 两套卡通冬装使用原有肢体关节，头饰可辨，不依赖写实纤维',()=>{
  for(const toy of toys){
    toy.pose(stand,0,1,.016,view,false);
    const {bones}=toy.rig;
    for(const key of ['L.Hip','R.Hip','L.Wrist','R.Wrist','L.Ankle','R.Ankle','Neck','Skull']){
      assert.ok(bones.some(b=>b.name===key));
    }
    const bounds=new T.Box3().setFromObject(toy.head,true);
    assert.ok(bounds.min.x<-.28&&bounds.max.x>.28);
    assert.ok(bounds.max.y>1.5&&bounds.max.y<1.7);
    assert.ok(!toy.root.getObjectByName('wool-pile'));
    assert.equal(toy.palms.length,2);
    for(const skin of toy.rig.meshes){
      const w=skin.geometry.attributes.skinWeight;
      for(let j=0;j<w.count;j+=13)assert.ok(Math.abs(w.getX(j)+w.getY(j)+w.getZ(j)+w.getW(j)-1)<1e-5);
    }
  }
});

test('T18 · 睁眼笑、笑弯眼、轻闭眼和惊讶在两档画质保留眼神与嘴形',()=>{
  for(const toy of toys)for(const low of [true,false]){
    for(const [expression,open,mouth] of [['happy',true,'happy'],['laugh',false,'happy'],['soft',false,'soft'],
      ['surprise',true,'surprise'],['blink',false,'smile'],[undefined,true,'smile']]){
      toy.pose({...stand,expression},0,1,.016,{...view,reduce:low},low);
      assert.equal(toy.head.getObjectByName('黑糖眼睛').visible,open);
      assert.equal(toy.head.getObjectByName('弯眼笑').visible,!open);
      for(const type of ['smile','happy','soft','surprise']){
        assert.equal(toy.head.getObjectByName('嘴形 '+type).visible,type===mouth);
      }
    }
  }
});

test('T18 · 载人时收起阿岚背包，下背后恢复厚度与可见性',()=>{
  const pack=toys[1].root.getObjectByName('Rucksack');
  for(const lead of [1,0]){
    const positions=formation('carry',lead,1,{x:0,z:0},0,[{},{}]);
    const records=pairPose({start:0,lead,kind:'carry'},1.4,positions);
    for(const [i,{pose,hand}] of records.entries()){
      toys[i].pose({...stand,...pose},0,1.4,.016,view,false,hand);
      toys[i].root.updateMatrixWorld(true);
      for(const part of toys[i].rig.bones)assert.ok(part.matrixWorld.elements.every(Number.isFinite));
    }
    assert.equal(pack.visible,lead!==1);
    if(lead===1)assert.ok(pack.scale.z<.05);
    toys[1].pose(stand,0,2,.016,view,false);
    assert.ok(pack.visible);assert.equal(pack.scale.z,1);
  }
});
