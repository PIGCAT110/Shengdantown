import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Scene,InstancedMesh,BoxGeometry,MeshLambertMaterial,Matrix4} from 'three';
import {barriers} from '../src/visit/obstructions.js';
import {View,floorAt,townLevel} from '../src/visit/camera.js';
import {spots,cabin,inside,solids,blocked,partnerAt,previewError} from '../src/visit/layout.js';
import {move,obstacle} from '../src/world.js';

globalThis.matchMedia=()=>({matches:false});
globalThis.innerWidth=1440;globalThis.innerHeight=900;
const create=(p={...spots[0]},scene=new Scene())=>{
  const v=new View(p,barriers(scene));
  v.camera.aspect=innerWidth/innerHeight;v.place(p);v.update(performance.now(),0);
  return v;
};
test('T02 五处人物与同伴位于可走范围，脚底至眼睛 1.32 m',()=>{
  for(const s of spots.slice(0,5)){
    const v=create({...s}),b=partnerAt(s);
    assert.equal(blocked(s.x,s.z),null);assert.equal(blocked(b.x,b.z),null);
    assert.equal(v.camera.position.y-floorAt(s.x,s.z),1.32);
    assert.equal(v.showBody,false);assert.equal(v.showGloves,true);
  }
});
test('T02 花园小屋只有门洞可走，T01 的实心轮廓不变',()=>{
  assert.equal(obstacle(cabin.x,cabin.z),'house');
  assert(!blocked(cabin.x,cabin.z));
  const p={...spots[5]};
  for(const [x,z] of [[-50,88],[cabin.x,88],[cabin.x,82]])assert.equal(move(p,x-p.x,z-p.z,false,solids),null);
  assert(inside(p.x,p.z));
  for(const [dx,dz] of [[0,-9],[7,0],[-7,0],[4,10]]){
    const q={...p};assert.equal(move(q,dx,dz,false,solids),'wall');assert(inside(q.x,q.z));
  }
  assert(!move(p,0,7,false,solids));assert(!inside(p.x,p.z));
  assert(previewError(cabin.x,cabin.z));assert(previewError(60,-48));assert(!previewError(0,100));
});
test('T02 俯视参数与行走镜头独立，过渡可中断并回到原位',()=>{
  const a=create(),b=create();
  a.switchTo('follow');a.rotate(.22,.08);a.zoom(-1);
  a.update(performance.now()+500,.016);
  const before=a.camera.position.clone(),look={...a.look};
  a.switchTo('map');a.aim(80,-60);a.map.yaw=2.8;
  const t=a.transition.start;
  a.update(t+280,.016);assert(a.arm>5&&a.arm<70);
  const during=a.camera.position.clone();a.switchTo('follow');
  a.update(a.transition.start,0);assert(a.camera.position.distanceTo(during)<.0001);
  a.update(a.transition.start+681,.016);
  assert.deepEqual(a.look,look);assert(before.distanceTo(a.camera.position)<.00001);
  assert.equal(b.mode,'first');assert.equal(b.look.yaw,0);
});
test('T02 钟楼仰视、极限仰头、全览回程与中途掉头都不进入地面',()=>{
  for(const tilt of [-.68,-1.29]){
    const s={...spots[4],tilt},v=create(s);
    for(const mode of ['map','first','follow','first','map','first']){
      if(v.high){v.map.level=townLevel;v.update(performance.now(),.016);}
      v.switchTo(mode);
      const {start,ms}=v.transition;
      for(let i=0;i<=ms;i++){
        v.update(start+i,.001);
        assert(v.camera.position.y>=.3199,mode+' at '+i+'ms');
      }
    }
    v.switchTo('map');v.update(v.transition.start+181,.016);
    v.switchTo('first');const start=v.transition.start;
    for(let i=0;i<=680;i++){
      v.update(start+i,.001);assert(v.camera.position.y>=.3199);
    }
  }
});
test('T02 三种窗口只有最大档框下四角，减少动态不插值',()=>{
  for(const [w,h] of [[1440,900],[844,390],[390,844]]){
    globalThis.innerWidth=w;globalThis.innerHeight=h;
    const v=create();v.reduce=true;v.switchTo('map');v.aim(0,0);
    for(const level of [0,1,2,3,4,townLevel]){
      v.map.level=level;v.update(200,.016);assert(!v.changing);
      const all=[-150,150].every(x=>[-150,150].every(z=>{
        const p=v.project(x,0,z);return p.x>=0&&p.x<w&&p.y>=0&&p.y<h&&p.inFront;
      }));
      assert.equal(all,v.whole);
    }
  }
});
test('T02 倾斜梁体按局部轮廓避让，不挡住梁下净空',()=>{
  const s=new Scene(),beam=new InstancedMesh(new BoxGeometry(),new MeshLambertMaterial(),1);
  const m=new Matrix4().makeRotationX(.33).scale(new Vector3(5,.3,14)).setPosition(0,3,0);
  beam.setMatrixAt(0,m);s.add(beam);const b=barriers(s);
  const from=new Vector3(0,1,0);
  assert.equal(b.limit(from,new Vector3(0,1,-4)),4);
  assert(b.limit(from,new Vector3(0,1,7))<6);
  assert(b.limit(from,new Vector3(0,6,0))<2);
});
test('T02 近跟碰墙先收短，离墙平滑恢复，首人称不显示头模',()=>{
  const s=new Scene(),wall=new InstancedMesh(new BoxGeometry(5,8,.25),new MeshLambertMaterial(),1);
  wall.setMatrixAt(0,new Matrix4().makeTranslation(0,3,118));s.add(wall);
  const v=create({...spots[0]},s);
  v.switchTo('follow');v.update(performance.now()+600,.02);
  assert(v.blocked&&v.arm<1.85);assert(v.camera.position.z<117.8);
  v.p.z=101;v.update(performance.now()+650,.02);
  assert(v.arm>1.85&&v.arm<4.74);
  for(let i=0;i<120;i++)v.update(5000+i*16,.016);
  assert(Math.abs(v.arm-4.74)<.001);
  v.switchTo('first');v.update(performance.now()+500,.02);
  assert(!v.showBody);assert(v.showGloves);
});
