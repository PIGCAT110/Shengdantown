import assert from 'node:assert/strict';
import test from 'node:test';
import {make,key} from './winter-room.js';
import {home} from './reveal-room.js';
import * as extension from '../server/reveal.js';
import {cues,catDelay,duration,finale,melody,pulse} from '../src/reveal/score.js';

test('Q15 · 乙先奏 C E G，甲接 D D D，保留猫代敲、顺序和停半拍',()=>{
  for(const gapMs of [0,400,20812]){
    const song=melody([0,2,3,1,1,1].map((bell,i)=>({bell,gapMs,seq:i+1,seat:+(i<3),cat:i===4})));
    assert.deepEqual(song.map(n=>n.bell),[0,2,3,1,1,1]);
    assert.deepEqual(song.map(n=>n.seat),[1,1,1,0,0,0]);
    assert.equal(song[3].at-song[2].at-(song[2].at-song[1].at),310);
    assert.ok(song[5].at+2500<cues[finale]);
    for(const n of song)assert.equal(song.filter(v=>pulse(n.at+70,v.at)>.5).length,1);
  }
});
test('Q15 · 未回站不能起演，单座等待不倒计时，双触只写一次，演出锁定布局',t=>{
  const early=make(t,extension);
  assert.match(early.send(0,{type:'reveal',id:key(65),op:'ready'}).error,/末班车/);
  const x=home(t),v=x.state().revision;
  x.act(0,'ready');x.tick(22000);assert.equal(x.r().step,-1);assert.equal(x.r().play,null);
  x.act(1,'ready');const prior=x.r(1);
  x.act(1,'touch');x.act(0,'touch',{step:-1});
  assert.equal(x.r().source,1);assert.equal(x.state().revision,v+1);
  assert.equal(x.r().play,prior.play);
  assert.ok(x.send(1,{type:'yard',op:'take',id:key(66),kind:'lamp'}).error);
  assert.ok(x.send(0,{type:'act',id:key(67),kind:'dress',look:0,name:'换装'}).code);
  assert.equal(x.state().revision,v+1);
});
test('Q15 · 取消释放、双座就绪后才允许小橘补触，灯、财物和邮件不重复',t=>{
  const x=home(t),{festival,notes,memories,town}=structuredClone(x.state());
  x.both('ready');x.tick(700);x.act(1,'cancel');x.tick(11000);assert.equal(x.r().step,-1);
  x.both('ready');x.tick(catDelay-1);assert.equal(x.r().step,-1);
  x.tick(1);assert.equal(x.r().source,'cat');
  for(let k=0;k<finale;k++)x.pass();
  assert.equal(x.r().step,finale);x.start();assert.equal(x.r().play,null);
  assert.ok(x.act(1,'ready').error);assert.equal(x.r().step,finale);
  for(const [k,v] of Object.entries({festival,notes,memories,town}))assert.deepEqual(x.state()[k],v);
});
test('Q15 · 擦拭只给对方，有界、限频、旧段失效，不落盘',t=>{
  const x=home(t);
  x.both('ready');x.act(0,'touch');const before=structuredClone(x.state());
  const wipe=(n,step=0)=>x.act(1,'wipe',{x:n,y:.3,step,body:'禁止转发'});
  wipe(-1);wipe(.65);wipe(.69);x.tick(80);wipe(.72);x.pass();wipe(.4);
  const list=x.people[0].log.filter(o=>o.op==='wipe');
  assert.deepEqual(list.map(o=>o.x),[.65,.72]);assert.ok(!list[0].body);
  assert.equal(x.people[1].log.filter(o=>o.op==='wipe').length,0);
  assert.deepEqual(x.state().reveal,{...before.reveal,step:1});
});
test('Q18 · 五段依次关闭重开，过期回执和单座不越段，标题需双方看完',t=>{
  const x=home(t);x.both('ready');x.act(0,'touch');
  const v=x.state().revision;
  for(let k=0;k<finale;k++){
    const old=x.r(1);x.tick(duration(k)-80);x.act(0,'seen');
    x.start();assert.equal(x.r().step,k);assert.equal(x.r().play,null);
    x.act(1,'ready');x.tick(35000);assert.equal(x.r().play,null);
    x.act(0,'ready');assert.notEqual(old.play,x.r().play);
    x.tick(duration(k)-x.r().elapsed);x.act(1,'seen',{play:old.play});x.act(0,'seen');
    x.tick(40);assert.equal(x.r().step,k);x.act(1,'seen');x.tick(40);
    assert.equal(x.r(1).step,k+1);assert.equal(x.state().revision,v+k+1);
  }
});
test('Q18 · 无回执、切后台、换页、掉线均需重新确认',t=>{
  const x=home(t);x.both('ready');x.act(1,'touch');x.tick(6000);assert.ok(!x.r().play);
  x.both('ready');x.act(0,'away');assert.ok(!x.r().play);
  x.both('ready');x.join(1);assert.ok(!x.r().play);
  x.both('ready');x.leave(1);assert.ok(!x.r().play);
  x.join(1);x.both('ready');assert.equal(x.r().step,0);assert.equal(x.r().source,1);
});
test('Q18 · 首触与片尾写入失败，不能报完成，重试只交一次',t=>{
  const x=home(t),save=x.db.save,v=x.state().revision;
  x.both('ready');x.db.save=()=>{throw Error('fixture');};x.act(1,'touch');
  assert.ok(x.r().issue);assert.equal(x.r().step,-1);x.db.save=save;
  x.both('ready');x.act(0,'touch');
  for(let k=0;k<finale-1;k++)x.pass();
  x.db.save=()=>{throw Error('fixture');};x.pass();
  assert.ok(x.r().issue);assert.equal(x.r().step,finale-1);
  assert.equal(x.db.read(key(1)).reveal.step,finale-1);
  x.db.save=save;x.both('ready');x.pass();assert.equal(x.r().step,finale);
  assert.equal(x.state().revision,v+finale+1);
});

import {cameraPath,framing,displayFrame} from '../src/reveal/camera.js';
import {wings} from '../src/world.js';
import {station} from '../server/rooms.js';
import * as prior from '../server/ride.js';
test('Q15 · 站房东翼净空与连续曲线，两座在拉远时汇合，含竖屏',()=>{
  for(const aspect of [390/844,1,16/9,844/390])for(const shop of [{x:-35},{x:32},null]){
    const paths=[0,1].map(i=>cameraPath(i,aspect,shop));
    assert.notDeepEqual(framing(paths[0],0).eye,framing(paths[1],0).eye);
    for(const path of paths){
      let prior=framing(path,0);
      for(let i=1;i<=32*60;i++){
        const t=i/60,now=framing(path,t);
        assert.ok([...now.eye,...now.at,now.fov].every(Number.isFinite));
        assert.ok(now.fov>30&&now.fov<115);
        const [x,y,z]=now.eye;
        for(const [cx,cz,w,d] of wings)if(y<10&&Math.abs(z-cz)<d/2+1)
          assert.ok(Math.abs(x-cx)>w/2+1);
        assert.ok(Math.hypot(...now.eye.map((v,j)=>v-prior.eye[j]))<1.07);
        assert.ok(Math.abs(now.fov-prior.fov)<.89);
        prior=now;
      }
    }
    // The incoming tangent at 7.36 s still depends on the seat.
    const atEight=paths.map(p=>framing(p,8).eye);
    assert.ok(Math.hypot(...atEight[0].map((n,k)=>n-atEight[1][k]))<.15);
    for(const t of [9.18,10,12,16,23,30,32])assert.deepEqual(framing(paths[0],t),framing(paths[1],t));
  }
});
test('Q16 · 减少动态用六组稳定构图，只在淡出时换景',()=>{
  const path=cameraPath(1,390/844,{x:32});
  let last=null,switches=0;
  for(let k=0;k<3200;k++){
    const f=framing(path,k*.01,true);
    if(last!==null&&last!==f.t){assert.ok(f.fade>.999);switches++;}
    last=f.t;
  }
  assert.equal(switches,5);
});
test('Q16 · 减少动态末镜稳定，球顶、钥匙和片名留出净空',()=>{
  for(const aspect of [390/844,3/4,4/5,1,16/9,844/390]){
    const frame=displayFrame(aspect,24,true);
    assert.deepEqual(frame,displayFrame(aspect,35,true));
    assert.deepEqual(frame,displayFrame(aspect,35,false));
    const {r,up}=frame;
    const textTop=Math.min(.862,.589+aspect*.417)-Math.min(.056,.081*aspect)*.6;
    assert.ok(.5-up-r>.02);
    assert.ok(r*1.12<.5*aspect);
    assert.ok(.5-up+1.37*r<textTop);
  }
});
test('Q18 · 版本 6 在旧入口正常读取，T10 不跨库改写',t=>{
  const x=home(t),s=x.db.read(key(1));s.version=6;x.db.save(s);
  x.start();assert.equal(x.people[0].log[0].code,'version');
  assert.deepEqual(x.db.read(key(1)),s);
  const old=station(x.db,Date.now,prior);
  const p={send(m){this.last=m;}};
  old.message(p,{type:'board',protocol:1,room:key(1),seat:0,secret:key(3)});
  assert.equal(p.last.state.ride.step,12);assert.ok(!p.last.state.reveal);
});