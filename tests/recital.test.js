import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {recitalRun} from '../server/recital.js';
import {archive,station} from '../server/rooms.js';
import {neighboursNight} from '../scripts/try-t26.js';
import * as polish from '../server/polish.js';
import {beat,duration,tolerance,grade,routine,skatePhrase} from '../src/rink/recital.js';
import {motionBuffer} from '../src/frost/motion.js';

function start(variant=0,records=new Map()){
  const r={id:5,ids:[0,1],kind:'ice',duo:true},sim=recitalRun(r,records,variant);
  let seq=0;
  function tap(i,t,key,extra={}){
    sim.update(t);
    sim.input(i,{round:5,action:key,seq:++seq,...extra},t);
  }
  return {r,sim,tap};
}
for(const variant of [0,1])test('双人花滑表演 · 13 个动作与换手 '+variant,()=>{
  const best=new Map(),{r,sim,tap}=start(variant,best);
  for(const q of routine[variant]){
    for(const i of q.base?[1,0]:[0,1])tap(i,q.targets[i],q.key);
    assert.equal(r.score,100*r.index);
    if(q.kind==='lift'){
      assert.equal(r.move.base,q.base);
      const [a,b]=skatePhrase(r,r.move.at+2);
      assert.ok(Math.hypot(b.x-a.x,b.z-a.z)<.7);
    }
    if(q.kind==='steady')assert.deepEqual(r.move.steady,[true,true]);
  }
  assert.equal(sim.update(duration),'finish');
  assert.equal(r.score,1300);assert.equal(r.stars,3);assert.equal(r.streak,13);
  assert.equal(r.tech,780);assert.equal(r.harmony,520);
  assert.equal(start(1-variant,best).r.best,r.score);
  assert.equal(sim.update(duration+.1),undefined);
});
test('随乐评分 · 同时慢按降低完成度，互相错开降低默契，托举间隔一拍最佳',()=>{
  const [q,,lift]=routine[0];
  const slow=grade(q,q.targets.map(t=>t+.24)),split=grade(q,[q.at-.24,q.at+.24]);
  assert.ok(slow.tech<60);assert.equal(slow.harmony,40);
  assert.equal(slow.tech,split.tech);assert.equal(split.harmony,0);
  assert.equal(grade(lift,[lift.at,lift.at+beat]).points,100);
});
test('跟拍窗口和失误 · 单人、错键、过早、重复、旧轮号都不能代打',()=>{
  const {r,tap,sim}=start(),[a,b,c]=routine[0];
  tap(0,a.at-tolerance-.01,a.key);tap(1,a.at,a.key);
  tap(1,a.at+.01,a.key,{seq:1,score:9999});tap(0,a.at+.01,a.key,{round:9});
  sim.update(a.until+.01);assert.equal(r.score,0);
  tap(0,b.at,'alt');tap(0,b.at,b.key);tap(1,b.at,b.key);
  assert.equal(r.score,0);
  tap(1,c.at,'alt');tap(0,c.at,'alt');
  sim.update(c.until+.01);assert.equal(r.hits,0);
  for(const i of [0,1])tap(i,routine[0][3].at,'tap');
  sim.update(duration);
  assert.equal(r.score,0);assert.equal(r.stars,0);assert.equal(r.index,r.total);
});
test('表演时钟 · 没有操作也会谢幕，错过一项可以继续拿分',()=>{
  const {r,sim,tap}=start();
  sim.update(4);
  tap(0,4.8,'turn');tap(1,4.8,'turn');assert.equal(r.move.kind,'turn');
  sim.update(5.6);assert.equal(r.score,100);
  sim.update(duration);assert.equal(r.hits,1);assert.equal(r.streak,1);assert.ok(r.complete);
});
test('帧间采样 · 连续位置和角度，迟包有限外推，换场不串轮',()=>{
  for(const kind of ['ice','ski']){
    const b=motionBuffer();
    const pose=t=>({id:1,kind,route:'run',start:5,elapsed:t,people:[{
      x:t*4,z:0,face:t?-.99*Math.PI:.99*Math.PI,vx:4,vz:0,d:4*t,v:4,side:4,edging:0,brake:0
    }]});
    const r=pose(.04);b.push(pose(0));b.push(r);
    const p=b.sample(r,5.064);
    assert.ok(Math.abs(p.people[0].x-.08)<1e-6);
    if(kind==='ice')assert.ok(Math.abs(p.people[0].face-Math.PI)<1e-6);
    assert.ok(b.sample(r,8).people[0].x<.35);
    assert.equal(r.people[0].x,.16);
    const next={...pose(0),id:2};b.push(next);assert.equal(b.sample(next,4).elapsed,0);
    b.clear();assert.equal(b.sample(next,7),next);
  }
});
test('冰场和长道只提供布景、动作、机位，统一主世界输出',()=>{
  for(const name of ['rink','ridge']){
    const body=readFileSync('src/'+name+'/scene.js','utf8');
    assert.doesNotMatch(body,/renderer\.(render|setRenderTarget|shadowMap|toneMapping|setViewport)|new T\.Scene|requestAnimationFrame/);
    assert.match(body,/present\(/);
  }
});
test('正式票 · 两人确认，旧入口拒绝表演，退出或掉线清空',t=>{
  for(const enabled of [false,true]){
    const db=archive(':memory:'),{data,seats}=neighboursNight();
    if(enabled)Object.assign(data.players[0].pose,{x:60.1,z:-27.1});
    db.save(data);t.after(()=>db.close());
    const app=station(db,()=>800,polish,true,true,true,true,true,true,true,true,true,enabled);
    const users=seats.map(()=>({log:[],send(m){this.log.push(m);},close(){}}));
    for(const [seat,{room,secret}] of seats.entries()){
      app.message(users[seat],{type:'board',protocol:1,seat,room,secret});
      app.message(users[seat],{type:'ready'});
    }
    const op=(i,op,p)=>app.message(users[i],{type:'sport',op,...p});
    const find=(i,event)=>users[i].log.findLast(m=>m.type==='sport'&&m.op===event);
    const m={kind:'ice',route:'recital'};
    op(0,'solo',m);assert.ok(!find(0,'start'));
    op(0,'invite',m);assert.equal(!!find(1,'invite'),enabled);
    if(!enabled)continue;
    const {ticket}=find(1,'invite').offer;
    op(0,'accept',{ticket});assert.ok(!find(0,'start'));
    op(1,'accept',{ticket});assert.equal(find(0,'start').run.route,'recital');
    app.leave(users[1]);assert.ok(find(0,'stop'));
  }
});
