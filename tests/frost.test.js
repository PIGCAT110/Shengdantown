import test from 'node:test';
import assert from 'node:assert/strict';
import {archive,station} from '../server/rooms.js';
import * as polish from '../server/polish.js';
import {neighboursNight} from '../scripts/try-t23.js';
import {sample} from './device-room.js';
import {spawn} from '../src/duet/positions.js';
import {crossing,field,flags,heart,flight,segmentDistance,trickPose,finishZ} from '../src/frost/course.js';
import {iceAt,drive,Stride} from '../src/corner/locomotion.js';

function setup(t,locked=false){
  const db=archive(':memory:');t.after(()=>db.close());
  const {data,seats}=locked?sample():neighboursNight();
  db.save(data);
  let now=90000;
  const app=station(db,()=>now,polish,true,true,true,true,true,true,true);
  const peers=seats.map(()=>({messages:[],send(m){this.messages.push(structuredClone(m));},close(){}}));
  const send=(i,msg)=>app.message(peers[i],msg);
  for(const [i,s] of seats.entries()){
    send(i,{type:'board',protocol:1,room:s.room,secret:s.secret,seat:i});
    send(i,{type:'ready'});
  }
  const tick=ms=>{now+=ms;app.tick();};
  const sport=(i,op,extra={})=>send(i,{type:'sport',op,...extra});
  const last=(i,op)=>peers[i].messages.findLast(v=>v.type==='sport'&&(!op||v.op===op));
  const jump=(i,place)=>send(i,{type:'place',...spawn(i,place,false,true,true,true)});
  const room=peers[0].room;
  const pair=kind=>{
    sport(0,'invite',{kind});const ticket=last(1,'invite').offer.ticket;
    sport(1,'accept',{ticket});
    assert.deepEqual(last(0,'start').run,last(1,'start').run);
    tick(2500);return last(0,'start').run.id;
  };
  function move(targets,ms){
    const start=room.data.players.map(p=>({...p.pose}));
    const n=Math.ceil(ms/70);
    for(let j=1;j<=n;j++){
      tick(ms/n);
      targets.forEach(({x,z},i)=>{
        const a=start[i],k=j/n;
        send(i,{type:'motion',...a,x:a.x+(x-a.x)*k,z:a.z+(z-a.z)*k});
      });
    }
  }
  return {tick,sport,last,jump,pair,move,peers,room,app,db,send};
}

test('T23 · 冰鞋取决于送达，欢乐印不能替代。未经接受不得带走另一座',t=>{
  const w=setup(t,true),saved=structuredClone(w.room.data.players[1].pose);
  w.jump(0,11);w.sport(0,'solo',{kind:'ice'});assert.equal(w.last(0).op,'notice');
  w.jump(0,18);w.sport(0,'invite',{kind:'ski'});
  const {ticket}=w.last(1).offer;
  w.sport(0,'accept',{ticket});w.sport(1,'accept',{ticket:ticket+1});
  assert.deepEqual(w.room.data.players[1].pose,saved);
  w.tick(25100);w.sport(1,'accept',{ticket});
  assert.equal(w.last(1).op,'withdraw');
  w.sport(1,'invite',{kind:'ski'});assert.equal(w.last(1).op,'notice');
});

test('T23 · 转身与抬腿沿时间更新，起落不打印悬空板痕，减少动态不转镜头',()=>{
  const tr={kind:'ski',at:1,turn:1};
  const p=spawn(0,18,false,true,true,true);
  const g=new Stride();
  assert.equal(field(p,false),'ski');
  assert.equal(trickPose(tr,.999,false),null);
  p.trick=trickPose(tr,1+flight/2,false);
  assert.ok(p.trick.air>1&&p.trick.air<1.05);
  assert.equal(trickPose(tr,1.4,true).yaw,0);
  g.tick(p,.02,1.46);assert.ok(g.feet.every(f=>!f.contact));
  p.trick=trickPose(tr,2,false);
  g.tick(p,.02,2);assert.ok(g.feet.every(f=>f.contact));
  for(const hz of [30,60,120,144,240]){
    const q={...p,race:'ski',vx:0,vz:0};
    for(let i=0;i<hz*3;i++)drive(q,{mode:'follow',look:{yaw:Math.PI}},0,0,false,1/hz,[]);
    assert.ok(q.z>-40&&q.z<-38);
    for(let i=0;i<hz;i++)drive(q,{mode:'follow',look:{yaw:Math.PI}},-1,0,false,1/hz,[]);
    assert.equal(q.vz,0);
  }
});

test('T23 · 单人两条路线可连过五面金旗，腾空两次且稳落加速后仍能换边',()=>{
  for(const variant of [0,1])for(const seat of [0,1])for(const hz of [30,60,120,144,240]){
    const p={...spawn(seat,18,false,true,true,true),race:'ski',vx:0,vz:0};
    const cam={mode:'follow',look:{yaw:Math.PI}},rows=flags(variant);
    let j=0,jumps=0,action;
    for(let step=0;step<30*hz&&p.z<finishZ;step++){
      const t=step/hz,q=rows[j],distance=q?.z-p.z;
      // Start the next turn just before leaving the current gate.
      const dest=q?.jump&&distance<1?rows[j+1]:q;
      const dx=dest?dest.lanes[dest.gold]-p.x-p.vx*.185:0;
      if(q?.jump&&distance<2.8&&(!action||t-action.at>1.3)){
        action={at:t,kind:'ski',turn:Math.sign(-dx)};jumps++;
      }
      p.boost=!!action&&t-action.at>=.56&&t-action.at<1.42;
      p.trick=trickPose(action,t,false);
      const from={x:p.x,z:p.z};
      drive(p,cam,0,dx>.19?-1:dx<-.19?1:0,false,1/hz,[]);
      if(q&&crossing(q,from,p)!==null){
        assert.equal(crossing(q,from,p),q.gold);
        if(q.jump)assert.ok(p.trick?.air>0);
        j++;
      }
    }
    assert.equal(j,5);assert.equal(jumps,2);assert.ok(p.z>=finishZ);
  }
});

test('T23 · 同屏只取空座，已有真实连接时不替换，退出后可重新邀约',t=>{
  const w=setup(t),before=w.room.peers[1];
  const guest={received:[],send(m){this.received.push(m);},close(){}};
  const q={type:'board',protocol:1,seat:1,room:w.room.data.id,secret:(4).toString(16).padStart(32,'0'),vacantOnly:true};
  w.app.message(guest,q);
  assert.equal(guest.received.at(-1).code,'full');
  assert.strictEqual(w.room.peers[1],before);
  w.app.leave(before);w.app.message(guest,q);
  assert.equal(guest.received.find(m=>m.type==='boarded')?.seat,1);
  assert.strictEqual(w.room.peers[1],guest);
  w.app.message(guest,{type:'ready'});
  w.sport(0,'invite',{kind:'ski'});
  assert.equal(guest.received.findLast(m=>m.type==='sport')?.op,'invite');
});

test('T23 · 两条冰线均在冰内，穿越判定检查整段而非采样端点',()=>{
  for(const variant of [0,1])for(const seat of [0,1])for(const duo of [false,true]){
    for(const q of heart(duo,seat,variant))assert.ok(iceAt(q.x,q.z)>.58);
  }
  assert.equal(segmentDistance({x:3,z:1},{x:1,z:1},{x:5,z:1}),0);
  const row=flags(0)[0];
  assert.equal(crossing(row,{x:-40,z:row.z-1},{x:-48,z:row.z+1}),0);
  assert.equal(crossing(row,{x:-46,z:row.z-1},{x:-46,z:row.z+1}),-1);
  assert.equal(crossing(row,{x:-46,z:row.z},{x:-46,z:row.z+1}),null);
});

test('T23 · 雪坡双人分门合拍、转体、二次压板与结算，主线不变',t=>{
  const w=setup(t),before=JSON.stringify(w.room.data.festival);
  const round=w.pair('ski');
  for(const q of flags(0)){
    const target=off=>q.lanes.map(x=>({x,z:q.z+off}));
    w.move(target(-1.88),1050);
    if(q.jump)w.sport(0,'trick',{round,turn:-1});
    w.move(target(.44),550);
    if(q.jump){
      w.sport(0,'land',{round,turn:0});w.sport(0,'land',{round,turn:0});
    }
  }
  w.move([-44,-48].map(x=>({x,z:-13})),900);
  const result=w.last(0,'finish').run;
  assert.deepEqual(result,w.last(1,'finish').run);
  assert.equal(result.stars,3);assert.equal(result.sync,5);
  assert.equal(result.people[0].perfect,2);assert.equal(result.people[0].spins,2);
  assert.equal(result.score,result.people[0].points+result.people[1].points+1200+result.timeBonus);
  assert.equal(before,JSON.stringify(w.room.data.festival));
  w.app.flush();assert.ok(!Object.hasOwn(w.db.read(w.room.data.id),'sport'));
  w.pair('ski');assert.equal(w.last(0,'start').run.variant,1);
  assert.equal(w.last(1,'start').run.best,result.score);
});

test('T23 · 双人冰舞等对方接上，迟到仍可继续，保留真实冰线',t=>{
  const w=setup(t);w.jump(0,11);const round=w.pair('ice');
  const paths=[0,1].map(i=>heart(true,i,0));
  const turn=i=>w.sport(i,'trick',{round,turn:i?1:-1});
  for(const [i,q] of paths[0].entries()){
    w.move(paths.map(path=>path[i]),1650);
    if(q.spin){
      const a=w.last(0,'update').run.people[0];
      assert.equal(a.index,i);
      turn(0);turn(0);
      assert.equal(w.last(1,'update').run.people[0].index,i+1);
      if(i===1)w.tick(1800);
      turn(1);
    }
  }
  const result=w.last(0,'finish').run;
  assert.equal(result.sync,5);assert.equal(result.stars,3);
  assert.equal(result.mirrors,2);
  assert.deepEqual(result,w.last(1,'finish').run);
  assert.ok(w.room.data.memories.points.length>30);
  assert.equal(result.people[1].spins,3);
});

test('T23 · 伪造位置被拒，准备阶段不抢跑。同道无合拍，重选地点、断线收场',t=>{
  const w=setup(t);
  w.sport(0,'invite',{kind:'ski'});w.sport(1,'accept',{ticket:w.last(1).offer.ticket});
  const a={...w.room.data.players[0].pose};
  w.send(0,{type:'motion',...a,z:a.z+.3});
  assert.deepEqual(w.room.data.players[0].pose,a);
  w.tick(2800);
  w.send(0,{type:'motion',...a,z:-15,score:777});
  assert.equal(w.peers[0].messages.at(-1).type,'correct');
  w.move([{x:-44,z:-41.9},{x:-44.1,z:-41.9}],1400);
  assert.equal(w.last(0,'update').run.sync,0);
  w.jump(1,5);assert.equal(w.last(0).op,'stop');
  w.pair('ski');w.app.leave(w.peers[1]);assert.equal(w.last(0).op,'stop');
  w.sport(0,'solo',{kind:'ski'});w.tick(33000);
  assert.equal(w.last(0,'finish').run.stars,0);
});

test('T23 · 可同时独立单练。乱序动作、离开冰湖和旧轮次不计分',t=>{
  const w=setup(t);
  w.jump(1,11);w.sport(1,'solo',{kind:'ice'});w.sport(0,'solo',{kind:'ski'});
  const r=w.last(1,'start').run;
  assert.notEqual(w.last(0).run.id,r.id);
  w.tick(2800);
  w.sport(1,'trick',{round:r.id+1,turn:1});
  assert.equal(w.last(0).op,'start');
  w.sport(1,'trick',{round:r.id,turn:1});
  assert.equal(w.last(0).op,'trick');
  w.jump(1,5);assert.equal(w.last(1).op,'stop');
  w.tick(30000);assert.equal(w.last(0).op,'finish');
});
