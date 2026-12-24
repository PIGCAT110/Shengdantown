import test from 'node:test';
import assert from 'node:assert/strict';
import {iceDance} from '../server/ice-dance.js';
import {rx,rz,rings,distance,centre,goal,liftPose,length} from '../src/rink/course.js';
import {archive,station} from '../server/rooms.js';
import {neighboursNight} from '../scripts/try-t25.js';
import * as polish from '../server/polish.js';

function drill(route='dance',variant=0,seat=0){
  const r={id:21,duo:route!=='practice',ids:route==='practice'?[seat]:[0,1]};
  const sim=iceDance(r,route,new Map(),variant);
  let n=0,frame=0,done=false;
  function drive(i,action=null,x=0,z=0){
    sim.input(i,{round:r.id,seq:n++,gas:-z,edge:x,action},frame/60);
  }
  function step(count=1,play=()=>{}){
    for(let j=0;j<count&&!done;j++){play(j);if(sim.update(++frame/60)==='finish')done=true;}
  }
  function move(k='tap'){drive(0,k);drive(1,k);step(57);}
  return {r,sim,drive,step,move};
}
test('T25 · 场地扩大到 84 × 58，连续压边和对向绕行均在冰上',()=>{
  assert.equal(rx*rz/(25*17.5),2.784);
  for(const q of rings)assert.ok(Math.hypot(q.x/rx,q.z/rz)<.85);
  const d=drill();d.step(1200,()=>{d.drive(0,null,1,0);d.drive(1,null,0,-1);});
  const [a,b]=d.r.people;
  assert.ok(a.x>32&&b.z<-26);
  for(const p of [a,b])assert.ok(Math.hypot(p.x/rx,p.z/rz)<1);
  d.move();assert.equal(d.r.linked,false);
});
test('T25 · 牵手需要双方，等待过时可重试，任一座能松手',()=>{
  const d=drill();d.drive(1,'tap');d.step(185);assert.equal(d.r.pending,null);
  d.drive(1,'tap');d.step(14);d.drive(1,'tap');d.step();assert.ok(!d.r.linked);
  d.drive(0,'tap');d.step(58);assert.ok(d.r.linked);
  assert.ok(Math.abs(distance(...d.r.people)-1.158)<.001);
  const z=centre(d.r).z;
  d.step(130,()=>{d.drive(0,null,0,-1);d.drive(1,null,0,1);});
  assert.equal(centre(d.r).z,z);
  d.step(80,()=>d.drive(1,null,0,-1));assert.ok(centre(d.r).z<z-2);
  d.drive(1,'release');d.step();assert.ok(!d.r.linked);
});
test('T25 · 两次旋转快慢有别，托举时机和换手会改变成绩',()=>{
  const d=drill();d.move();d.move();d.step(120);
  assert.equal(d.r.sync,1);assert.equal(d.r.turns,1);
  d.drive(0,'tap');d.step(71);d.drive(1,'tap');d.step(165);
  assert.equal(d.r.sync,1);assert.equal(d.r.turns,2);
  d.drive(1,'alt');d.step(18);d.drive(0,'alt');d.step(110);
  assert.equal(d.r.move.base,1);assert.ok(liftPose(1.81).y>.6);
  d.move();d.step(130);
  assert.equal(d.r.perfect,1);assert.equal(d.r.people[0].flights,1);
  d.move('alt');d.step(246);
  assert.equal(d.r.people[0].leads,1);assert.equal(d.r.perfect,1);
  assert.equal(liftPose(length.lift).y,0);
});
test('T25 · 托举中松手会先放下，取消动作不计分',()=>{
  const d=drill();d.move();d.move('alt');d.step(45);
  d.drive(1,'release');d.step();
  assert.ok(d.r.linked&&d.r.move.drop);
  d.step(180);assert.ok(!d.r.linked&&!d.r.move);assert.equal(d.r.score,0);
});
test('T25 · 取消托举邀请仍能牵手，松手后马上独旋可接镜像分',()=>{
  const d=drill();d.move();
  d.drive(0,'alt');d.step(4);d.drive(1,'release');d.step(14);
  assert.ok(d.r.linked&&!d.r.pending);
  d.drive(1,'release');d.step();
  d.drive(0,'alt');d.drive(1,'alt');d.step(5);
  assert.ok(d.r.people.every(p=>p.spin));
  assert.equal(d.r.mirrors,1);assert.equal(d.r.score,190);
});
test('T25 · 一人滑过灯门不计合作，超时没有三星',()=>{
  const d=drill('suite');d.move();
  d.step(144,()=>d.drive(0,null,0,-1));
  assert.ok(centre(d.r).z<12&&d.r.index===0);
  d.step(150*60);assert.equal(d.r.complete,false);assert.equal(d.r.stars,0);
});
for(const route of ['suite','practice'])test('T25 · '+route+' 两种路线仅用操作完成七站，轮换托举',()=>{
  for(const variant of [0,1]){
    const d=drill(route,variant,variant),{r}=d;
    if(r.duo)d.move();
    d.step(9000,()=>{
      const q=goal(r),p=centre(r);
      if(!q)return;
      if(r.move){
        if(r.move.kind==='lift'&&r.elapsed-r.move.at>1.7)for(const i of r.ids)d.drive(i,'tap');
        return;
      }
      if(q.kind!=='gate'&&distance(q,p)<1.58){
        if(q.kind==='lift'){
          d.drive(r.pending?1-q.base:q.base,'alt');
        }else if(!r.people[r.ids[0]].spin)for(const i of r.ids)d.drive(i,'tap');
        return;
      }
      for(const i of r.ids)d.drive(i,null,Math.max(-1,Math.min(1,q.x-p.x)),Math.max(-1,Math.min(1,q.z-p.z)));
    });
    assert.equal(r.index,7);assert.ok(r.complete);assert.equal(r.stars,3);
    if(r.duo){assert.equal(r.perfect,2);assert.ok(r.people.every(a=>a.leads===1&&a.flights===1));}
  }
});
test('T25 · 无效消息不能改分数、位置、挑战或代替对方操作，方向失效后减速',()=>{
  const d=drill(),m={round:21,seq:2,gas:1,edge:0,action:'tap',score:9000,x:87,linked:true};
  for(const a of [{round:3},{gas:-3},{seq:null},{edge:NaN}])d.sim.input(1,{...m,...a},0);
  d.sim.input(0,m,0);d.sim.input(0,{...m,edge:-1},0);
  d.step(180);assert.equal(d.r.score,0);assert.ok(!d.r.linked);
  assert.equal(d.r.people[0].x,-1.12);assert.ok(Math.abs(d.r.people[0].vz)<.04);
});
function room(t,enabled=true){
  const {data,seats}=neighboursNight(),db=archive(':memory:');db.save(data);t.after(()=>db.close());
  let now=800;
  const app=station(db,()=>now,polish,true,true,true,true,true,true,true,true,enabled);
  const users=seats.map(()=>({log:[],send(v){this.log.push(structuredClone(v));},close(){}}));
  for(const [seat,{room,secret}] of seats.entries()){
    app.message(users[seat],{type:'board',protocol:1,seat,room,secret});app.message(users[seat],{type:'ready'});
  }
  const op=(i,op,m={})=>app.message(users[i],{type:'sport',op,...m});
  const get=(i,op)=>users[i].log.findLast(v=>v.type==='sport'&&v.op===op);
  return {app,op,get,users,tick(ms){now+=ms;app.tick();}};
}
test('T25 · 旧票拒绝新项目，新票不允许单人托举、跨场地或代签，断线释放双方',t=>{
  const a=room(t,false),b=room(t),m={kind:'ice',route:'suite'};
  a.op(0,'invite',m);assert.ok(!a.get(0,'invite'));
  b.op(0,'solo',m);b.op(0,'invite',{...m,route:'race'});assert.ok(!b.get(0,'invite')&&!b.get(0,'start'));
  b.op(0,'invite',m);const {ticket}=b.get(0,'invite').offer;
  b.op(0,'accept',{ticket});assert.ok(!b.get(0,'start'));
  b.op(1,'accept',{ticket});b.tick(2600);
  const r=b.get(0,'start').run;
  for(const i of [0,1])b.op(i,'iceInput',{round:r.id,seq:4,action:'tap',gas:0,edge:0});
  b.tick(334);assert.equal(b.get(0,'progress').run.linked,true);
  assert.deepEqual(b.get(0,'progress'),b.get(1,'progress'));
  b.app.leave(b.users[0]);assert.ok(b.get(1,'stop'));
  b.op(1,'solo',{kind:'ice',route:'practice'});assert.equal(b.get(1,'start').run.route,'practice');
});
