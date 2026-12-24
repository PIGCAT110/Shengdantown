import test from 'node:test';
import assert from 'node:assert/strict';
import {archive,station} from '../server/rooms.js';
import * as polish from '../server/polish.js';
import {neighboursNight} from '../scripts/try-t24.js';
import {downhill} from '../server/downhill.js';
import {point,heading,curvature,grade,ramps,obstacles,half,pads,length,airAt,rampHeight,clockText} from '../src/ridge/track.js';
import {controller} from '../src/ridge/controls.js';

function trial(route='race',records=new Map()){
  const r={id:9,ids:route==='solo'?[0]:[0,1]};
  const engine=downhill(r,route,records);
  let frame=0;
  const drive=(i,gas,edge=0,tap=false)=>engine.input(i,{round:9,seq:frame,gas,edge,tap},frame/60);
  const step=(seconds,fn=()=>{})=>{
    const end=frame+Math.round(seconds*60);
    while(frame<end){
      fn(drive,r.people,frame/60);
      if(engine.update(++frame/60)==='finish')break;
    }
  };
  return {engine,r,step,drive};
}
function roomTest(t,enabled=true){
  const db=archive(':memory:');t.after(()=>db.close());
  const {data,seats}=neighboursNight();db.save(data);
  let time=2300;
  const app=station(db,()=>time,polish,true,true,true,true,true,true,true,enabled);
  const users=seats.map(()=>({log:[],send(m){this.log.push(structuredClone(m));},close(){}}));
  const say=(i,m)=>app.message(users[i],m);
  const op=(i,op,m={})=>say(i,{type:'sport',op,...m});
  const last=(i,op)=>users[i].log.findLast(e=>e.type==='sport'&&(!op||e.op===op));
  for(const [seat,{room,secret}] of seats.entries()){
    say(seat,{type:'board',protocol:1,seat,room,secret});say(seat,{type:'ready'});
  }
  const tick=ms=>{time+=ms;app.tick();};
  function invite(route='race'){
    op(0,'invite',{kind:'ski',route});
    return last(1,'invite')?.offer.ticket;
  }
  return {users,op,last,say,app,tick,invite,db};
}

test('T24 · 长坡中心线 420 米，9 段变向，跳台与障碍有通行空间',()=>{
  let distance=0,turns=0,last=0;
  for(let d=0;d<length;d++){
    const a=point(d),b=point(d+1);
    distance+=Math.hypot(a.x-b.x,a.z-b.z);
    assert.ok(b.y<a.y&&grade(d)>.08);
    assert.ok(Math.abs(curvature(d))*half<.49);
    const sign=Math.sign(heading(d+1)-heading(d));
    if(sign!==0&&last!==sign){turns++;last=sign;}
  }
  assert.ok(Math.abs(distance-420)<.001);assert.equal(turns,9);
  assert.equal(ramps.length,4);assert.equal(obstacles.length,18);assert.equal(pads.length,12);
  for(const q of ramps){
    assert.equal(rampHeight(q,q.d-6),0);assert.equal(rampHeight(q,q.d),q.h);
    assert.ok(Math.abs(q.x)+q.w<half);
  }
  for(const q of obstacles){
    const row=obstacles.filter(o=>o.d===q.d);
    assert.ok([-5,-3,-1,0,1,3,5].some(x=>row.every(o=>Math.abs(x-o.x)>o.w+.67)));
  }
  assert.ok(clockText(67.83)==='01:07.83');
});

test('T24 · 同一个弯走内外线用时不同，偏离控制会撞雪堤',()=>{
  const a=trial();
  a.step(3.34,d=>{d(0,1);d(1,1);});
  assert.ok(a.r.people[1].d>a.r.people[0].d);
  const b=trial();
  b.step(2.6,d=>{d(0,1,-1);d(1,1);});
  assert.ok(b.r.people[0].hits>0&&b.r.people[1].hits===0);
  assert.ok(Math.abs(b.r.people[0].x)<=half&&b.r.people[1].d>b.r.people[0].d);
});

test('T24 · 跳台蓄力抬高轨迹，横木能跳过，压板时机决定落地奖励',()=>{
  const {r,step}=trial();
  for(const p of r.people)Object.assign(p,{d:50.25,v:10.9,x:0});
  step(.7,(d,p,t)=>{d(0,1,0,t>.17&&t<.22);d(1,1);});
  const [a,b]=r.people;
  assert.ok(a.flight&&b.flight);
  assert.ok(a.flight.duration>b.flight.duration);
  assert.ok(airAt(a,r.elapsed)>airAt(b,r.elapsed));
  step(1.92,(d,p,t)=>{
    d(0,1,0,!!a.flight&&t-a.flight.at>a.flight.duration*.65);
    d(1,1,0,true);
  });
  assert.equal(a.cleared,1);assert.equal(b.cleared,1);assert.equal(a.clean,1);assert.equal(b.clean,0);
  assert.equal(a.jumps,1);assert.equal(b.jumps,1);
});

test('T24 · 雪岩减速，绕行不扣速，跳起不能穿过高岩',()=>{
  const {r,step}=trial();
  Object.assign(r.people[0],{d:29,x:0,v:10});
  Object.assign(r.people[1],{d:29,x:-3.5,v:10});
  step(.45,(d,p,t)=>{d(0,1,0,!t);d(1,1);});
  const [a,b]=r.people;
  assert.equal(a.hits,1);assert.equal(b.hits,0);assert.ok(a.v<b.v*.58);
});

test('T24 · 加速带同一对分道合拍，挤同道或竞速不会共享加速',()=>{
  for(const route of ['race','pair'])for(const x of [-3,3]){
    const {r,step}=trial(route);
    Object.assign(r.people[0],{d:18,x:-3,v:10});Object.assign(r.people[1],{d:18,x,v:10});
    step(.22,d=>{d(0,1);d(1,1);});
    assert.equal(r.sync,route==='pair'&&x===3?1:0);
    assert.ok(r.people.every(a=>a.pads===1&&a.boost>1));
  }
});

test('T24 · 先冲线锁时，后到者可继续，平局、单人完赛和超时分开判定',()=>{
  const saved=new Map();
  const {r,step}=trial('race',saved);
  step(55,d=>{d(0,1);d(1,-1);});
  assert.equal(r.people[0].done,true);assert.equal(r.people[1].done,false);
  const time=r.people[0].time;
  step(52,d=>{d(0,-1);d(1,-1);});
  assert.equal(r.winner,0);assert.equal(r.people[0].time,time);assert.equal(r.people[1].time,null);
  assert.equal(trial('race',saved).r.best,time);
  const tie=trial();
  tie.r.people[1].x=tie.r.people[0].x;
  tie.step(100,d=>{d(0,1);d(1,1);});
  assert.equal(tie.r.winner,null);assert.ok(tie.r.complete);
  const solo=trial('solo',saved);solo.step(100,d=>d(0,1));
  assert.ok(solo.r.complete&&solo.r.record&&solo.r.people[0].done);
  const slower=trial();slower.step(105,d=>{d(0,-1);d(1,-1);});
  assert.equal(slower.r.complete,false);assert.equal(slower.r.winner,null);assert.equal(slower.r.best,null);
});

test('T24 · 输入去重与过期。伪造位移、速度、时间、超范围方向、旧轮次均无效',()=>{
  const a=trial('solo'),b=trial('solo');
  a.engine.input(0,{round:9,gas:1,edge:0,seq:0},-1);
  for(const m of [{round:8},{edge:2},{gas:NaN},{seq:.1}])a.engine.input(0,{seq:10,round:9,gas:1,edge:0,...m},0);
  for(const c of [a,b])c.engine.input(0,{round:9,seq:2,gas:1,edge:1},0);
  a.engine.input(0,{round:9,seq:2,gas:-1,edge:-1,tap:true,d:420,v:100,time:0},0);
  a.engine.update(1.2);b.engine.update(1.2);
  assert.deepEqual(a.r,b.r);
  assert.ok(a.r.people[0].side<.27&&a.r.people[0].d<12);
  const out=[],control=controller(m=>out.push(m));
  const run={route:'solo',start:1,id:9};control.tap();control.drive(run,.9,1,1);
  control.drive(run,1.1,2,-2);control.drive(run,1.101,1,-1);
  assert.equal(out.length,1);assert.equal(out[0].tap,false);assert.equal(out[0].gas,1);assert.equal(out[0].edge,-1);
});

test('T24 · 竞速必须由对座应邀，同一时钟发令，拒绝后可立即重发，离线结束',t=>{
  const w=roomTest(t);
  const first=w.invite();
  w.op(0,'accept',{ticket:first});assert.ok(!w.last(0,'start'));
  w.op(1,'decline',{ticket:first});
  const ticket=w.invite();assert.notEqual(ticket,first);
  w.op(1,'accept',{ticket:first});assert.ok(!w.last(0,'start'));
  w.op(1,'accept',{ticket});
  const r=w.last(0,'start').run;
  assert.equal(r.route,'race');assert.deepEqual(r,w.last(1,'start').run);
  w.op(0,'skiInput',{round:r.id,seq:1,gas:1,edge:1,tap:true});
  w.tick(3000);assert.ok(!w.last(0,'progress'));
  w.tick(900);
  assert.deepEqual(w.last(0,'progress').run,w.last(1,'progress').run);
  assert.ok(!w.last(1,'progress').run.people[0].flight);
  w.app.leave(w.users[1]);assert.equal(w.last(0).op,'stop');
  w.op(0,'solo',{kind:'ski',route:'solo'});assert.equal(w.last(0).run.route,'solo');
});

test('T24 · 两席结算一致，个人成绩不等于车票奖励，旧版房间保留五门',t=>{
  const w=roomTest(t),room=w.users[0].room;
  const festival=structuredClone(room.data.festival);
  const ticket=w.invite();w.op(1,'accept',{ticket});w.tick(109000);
  const result=w.last(0,'finish').run;
  assert.deepEqual(result,w.last(1,'finish').run);
  assert.ok(result.complete&&result.winner!=null);
  assert.deepEqual(festival,room.data.festival);
  w.app.flush();assert.ok(!Object.hasOwn(w.db.read(room.data.id),'sport'));
  const old=roomTest(t,false);assert.equal(old.invite(),undefined);
  old.op(0,'solo',{kind:'ski'});assert.equal(old.last(0).run.total,5);
});
