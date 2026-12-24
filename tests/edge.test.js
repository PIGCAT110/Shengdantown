import {test} from 'node:test';
import assert from 'node:assert/strict';
import {drive,summit,onRun,iceAt,Stride,surface} from '../src/corner/locomotion.js';
import {collision} from '../src/corner/score.js';

test('长按单侧转弯、连续换刃与直滑均在旗杆内侧减速收板',()=>{
  for(const hz of [15,30,60,144])for(const r of [-1,0,1,2]){
    const p={...summit,face:summit.yaw,epoch:1,ski:true},g=new Stride();
    const view={mode:'follow',look:{yaw:p.face}};
    g.tick(p,0,0);
    for(let i=1;i<=14*hz;i++){
      const t=i/hz,turn=r===2?Math.sin(2.2*t):r;
      const h=surface(p.x,p.z);
      drive(p,view,1,turn,true,1/hz,collision);g.tick(p,1/hz,t);
      assert(onRun(p)&&Math.abs(p.x+46)<5.98);
      assert(g.ski&&g.feet.every(f=>f.contact&&Math.abs(f.roll)<.31));
      assert(surface(p.x,p.z)<=h+.0001);
      assert(Math.hypot(p.vx,p.vz)<6.21);
    }
    assert(Math.abs(p.z+11.65)<.018&&Math.hypot(p.vx,p.vz)<.05);
  }
});
test('滑雪制动缩短滑行，放开后能再次蹬起，离开坡道恢复步行',()=>{
  const p={...summit,face:summit.yaw,epoch:1,ski:true},view={look:{yaw:summit.yaw}};
  const push=(f,n)=>{for(let i=0;i<n;i++)drive(p,view,f,0,true,1/60,collision);};
  push(1,120);const start=p.z;push(-1,90);
  assert(p.z>start&&p.z-start<3.6&&p.vz===0&&p.brake>.89);
  push(1,60);assert(p.vz>1.5);
  p.z=-8;push(0,12);assert(!p.ski&&p.brake===0);
});
test('冰刀左右交替承重，不存在双脚同时悬空的滑行帧',()=>{
  const g=new Stride(),p={x:60,z:-37,face:0,epoch:1};
  let side=0;
  for(let j=0;j<180;j++){
    p.z-=.042;g.tick(p,1/60,j/60);
    assert(iceAt(p.x,p.z)>.95&&g.sliding);
    assert(g.feet.some(f=>f.contact));
    for(const f of g.feet)if(f.lift>.12)side|=1<<f.i;
  }
  assert.equal(side,3);
});
