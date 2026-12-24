import test from 'node:test';
import assert from 'node:assert/strict';
import {archive,station} from '../server/rooms.js';
import * as extension from '../server/festival.js';
import {dough,bends} from '../src/festival/rules.js';
import {at} from '../src/yard/sites.js';
const key=n=>n.toString(16).padStart(32,'0');
function room(t){
  let time=12000,uid=100,app,people=[];
  const db=archive(':memory:');
  t.after(()=>db.close());
  const board=(i,first=false)=>{
    const p={send(m){
      this.last=structuredClone(m);
      if(m.state)this.state=this.last.state;
      if(m.type==='yard')this.state.drafts=this.last.drafts;
      if(m.animation)this.animation=m.animation;
    },close(){}};
    app.message(p,{type:'board',protocol:1,room:key(1),secret:key(5+i),seat:i,claim:first?{name:'旅客',look:i,sample:true}:null});
    people[i]=p;app.message(p,{type:'ready'});
  };
  function restart(first=false){app=station(db,()=>time,extension);board(0,first);board(1,first);}
  restart(true);
  const state=()=>people[0].state,f=()=>state().festival,active=()=>f().active,r=()=>f().rounds[active()?.kind];
  function send(i,msg){
    app.message(people[i],msg);return people[i].last;
  }
  const yard=(i,op,args)=>send(i,{type:'yard',id:key(++uid),op,...args});
  function store(shop){
    yard(0,'take',shop?{item:shop.id,v:shop.v}:{kind:'shop',x:32,z:39,r:0});
    const d=()=>state().drafts[0];
    if(shop)yard(0,'move',{key:d().key,x:-34,z:34,r:1});
    yard(0,'submit',{key:d().key,step:d().step,pack:false,...at(d().o)});
    assert.ok(d().offer);
    yard(1,'agree',{key:d().key,offer:d().offer});
  }
  function music(){
    assert.equal(state().town.sample,false);
    for(let k=0;k<6;k++)send(+(k>=3),{type:'act',kind:'cat',east:true,after:k,id:key(++uid),pair:state().pair});
    assert.equal(state().notes.length,6);
  }
  const cmd=(op,args)=>({type:'festival',op,id:key(++uid),pair:state().pair,key:active()?.key??null,
    round:r()?.id??null,step:r()?.count,serial:f().serial,book:f().ledger.length,offer:f().offer?.id,...args});
  const act=(i,op,args)=>send(i,cmd(op,args));
  const tick=ms=>{time+=ms;app.tick();};
  const start=kind=>{act(0,'start',{kind});act(1,'yes');assert.equal(r()?.kind,kind);};
  function press(snap=true){
    const [x,y]=dough[r().count];
    act(0,'aim',{value:snap?0:x,snap});act(1,'aim',{value:snap?0:y,snap});tick(500);
  }
  function bake(){
    start('bake');for(let j=0;j<3;j++)press();
    act(0,'eye',{option:1});act(1,'eye',{option:2});
  }
  function drive(good=true){
    const s=r().switcher,count=r().count;
    act(s,'turn',{value:bends[count]*(good?1:-1)});
    for(let j=0;j<15&&r()&&r().count===count&&!r().crashed;j++){act(1-s,'go');tick(400);}
  }
  function sled(){start('sled');for(let j=0;j<3;j++)drive();}
  function wire(){
    start('wire');for(const i of [0,1]){act(i,'assist');act(i,'plug',{hook:'join'});}
  }
  function pay(option=0){act(1,'pass',{option});act(0,'yes');}
  return {db,state,f,r,active,people,act,tick,cmd,send,store,music,start,press,drive,bake,sled,wire,pay,
    leave:i=>app.leave(people[i]),board,restart,yard};
}
for(const order of ['bake sled wire','bake wire sled','sled bake wire','sled wire bake','wire bake sled','wire sled bake']){
  test('Q08 '+order+' · 每步核验两端印章和解锁',t=>{
    const x=room(t);x.music();const stamps=[];
    for(const kind of order.split(' ')){
      if(kind==='bake')x.store();
      x[kind]();stamps.push(kind);
      assert.deepEqual(x.f().stamps,stamps);
      assert.deepEqual(x.f().unlocks.map(a=>a.type),['post','tower'].slice(0,stamps.length-1));
      assert.equal(x.f().balance,stamps.length);
      assert.deepEqual(x.f(),x.people[1].state.festival);
      t.diagnostic(JSON.stringify({stamps:x.f().stamps,unlocks:x.f().unlocks,credit:x.f().ledger.at(-1)}));
    }
    x.wire();assert.equal(x.f().stamps.length,3);assert.equal(x.f().unlocks.length,2);
    assert.equal(x.f().balance,4);assert.equal(x.f().ledger.at(-1).first,false);
  });
}
test('Q08 六音、店址与确认版本，真实店招跟随搬迁',t=>{
  const x=room(t);
  assert.match(x.act(0,'start',{kind:'wire'}).error,/六音/);
  x.music();assert.match(x.act(0,'start',{kind:'bake'}).error,/木箱/);
  x.store();const shop=()=>x.state().town.items[0];
  x.act(0,'start',{kind:'bake'});x.store(shop());
  assert.match(x.act(1,'yes').error,/店址/);assert.equal(x.f().offer,null);
  x.bake();assert.equal(shop().opened,true);assert.deepEqual(shop().eyes,[1,2]);
  assert.equal(shop().stamp,'温暖');assert.ok(x.f().ledger[0].flour);
  assert.equal(x.f().balance,1);
  x.yard(0,'take',{item:shop().id,v:shop().v});
  const d=()=>x.state().drafts[0];
  x.yard(0,'move',{key:d().key,x:32,z:39,r:0});
  x.yard(0,'submit',{key:d().key,step:d().step,pack:false,...at(d().o)});
  x.yard(1,'agree',{key:d().key,offer:d().offer});
  assert.equal(shop().x,32);x.restart();assert.deepEqual(shop().eyes,[1,2]);
  x.bake();assert.equal(x.f().balance,2);assert.deepEqual(x.f().stamps,['bake']);assert.deepEqual(x.f().unlocks,[]);
});
test('Q09 500 ms 连续对准，超时保留，切换项目和重启再接续',t=>{
  const x=room(t);x.music();x.store();x.start('bake');
  x.act(0,'aim',{value:-2});x.act(1,'aim',{value:1});
  x.tick(499);assert.equal(x.r().count,0);x.act(1,'aim',{value:0});x.tick(30);assert.equal(x.r().count,0);
  x.press(false);assert.equal(x.r().count,1);
  x.tick(45000);x.act(0,'pause');x.start('wire');x.act(1,'pause');x.restart();x.start('bake');
  assert.equal(x.r().count,1);assert.ok(x.r().elapsed>45000);
  x.act(0,'aim',{value:1});x.act(1,'aim',{value:-1});x.tick(501);
  assert.equal(x.r().count,2);x.press();
  x.act(0,'eye',{option:2});x.leave(1);x.board(1);x.start('bake');assert.deepEqual(x.r().eyes,[2,null]);
  const last=x.cmd('eye',{option:0});x.send(1,last);x.send(1,last);
  assert.equal(x.f().ledger.length,1);assert.equal(x.f().ledger[0].flour,false);
});
test('Q09 每个弯都撞雪，刹停、减速、读路牌、双签换手与恢复',t=>{
  const x=room(t);x.music();x.start('sled');
  x.act(1,'go');x.tick(450);x.act(1,'brake');const prev=x.people[1].animation.dist;
  x.tick(3000);assert.equal(x.people[1].animation.dist,prev);
  assert.match(x.act(1,'turn',{value:1}).error,/分工/);
  for(let n=0;n<3;n++){
    x.drive(false);assert.ok(x.r().crashed);assert.equal(x.r().count,n);
    x.act(0,'retry');x.act(1,'sign');assert.ok(x.r().sign);
    if(n===1){
      x.act(0,'swap');assert.equal(x.r().switcher,0);x.act(1,'yes');
      assert.equal(x.r().switcher,1);x.act(1,'slow');x.restart();x.start('sled');
      assert.ok(x.r().slow);assert.equal(x.r().count,n);
    }
    x.drive();
  }
  assert.equal(x.f().ledger[0].crashes,3);
});
test('Q09 同钩只能挂一次，松线、撤回、两端签接和复开保留路径',t=>{
  const x=room(t);x.music();x.start('wire');
  const h={hook:'snow'};
  for(const i of [0,1]){x.act(i,'walk',h);assert.match(x.act(i,'hang',h).error,/松线/);x.act(i,'slack');}
  x.act(0,'hang',h);assert.match(x.act(1,'hang',h).error,/挂好/);
  x.act(0,'undo');assert.equal(x.r().path.length,0);x.act(1,'hang',h);
  x.act(0,'walk',{hook:'join'});assert.match(x.act(0,'plug',{hook:'join'}).error,/先挂/);
  x.act(0,'assist');x.act(0,'plug',{hook:'join'});x.restart();x.start('wire');
  assert.equal(x.r().plug[0],true);assert.equal(x.r().path[0].hook,'snow');
  x.act(1,'walk',{hook:'join'});x.act(1,'plug',{hook:'join'});
  const route=x.f().route;x.restart();assert.deepEqual(x.f().route,route);assert.equal(route.length,2);
});
test('Q10 0→1→0→1→0，撤销、离线与原座替换均不能补签，重玩跳过的项目',t=>{
  const x=room(t);x.music();x.store();x.start('sled');assert.match(x.act(0,'pass').error,/还没有/);
  x.act(1,'pause');x.bake();x.start('sled');
  for(const cause of ['cancel','leave','replace']){
    x.act(0,'pass');const old=x.cmd('yes');
    assert.match(x.act(0,'yes').error,/同伴/);
    if(cause==='cancel')x.act(1,'cancel');else{if(cause==='leave')x.leave(1);x.board(1);}
    x.send(1,old);assert.equal(x.f().balance,1);assert.ok(!x.f().offer);
    if(!x.active())x.start('sled');
  }
  x.pay();x.wire();x.act(1,'fire',{option:0});const yes=x.cmd('yes');x.send(0,yes);x.send(0,yes);
  x.restart();assert.deepEqual(x.f().ledger.map(e=>e.balance),[1,0,1,0]);assert.deepEqual(x.f().sparks,[0]);
  assert.equal(new Set(x.f().ledger.map(e=>e.id)).size,4);
  assert.match(x.act(0,'fire',{option:1}).error,/还没有/);
  x.sled();assert.equal(x.f().balance,1);assert.equal(x.f().ledger.at(-1).first,false);
});
for(const win of ['pass','finish'])test('Q10 用卡与冲线并发 · '+win,t=>{
  const x=room(t);x.music();x.wire();x.start('sled');x.drive();x.drive();
  x.act(0,'turn',{value:-1});x.act(1,'pass');
  for(let n=0;n<5;n++){x.act(1,'go');x.tick(400);}
  assert.ok(x.people[1].animation.dist>.8);const yes=x.cmd('yes'),last=x.cmd('go');
  if(win==='finish')x.tick(400);
  x.send(0,yes);x.tick(400);x.send(1,last);x.send(0,yes);
  assert.equal(x.f().balance,win==='pass'?0:2);assert.equal(x.f().ledger.length,2);
  assert.deepEqual(x.f().stamps,['wire','sled']);
});
test('Q10 撤销后，重复原提议不能恢复，用旧答复不能批准新提议',t=>{
  const x=room(t);x.music();x.wire();x.start('sled');
  const first=x.cmd('pass');x.send(0,first);const stale=x.cmd('yes');
  x.act(1,'cancel');x.send(0,first);assert.equal(x.f().offer,null);
  x.act(0,'pass');assert.match(x.send(1,stale).error,/撤回/);assert.equal(x.f().balance,1);
  x.act(1,'yes');assert.equal(x.f().balance,0);
});
test('Q09 过去的油门消息不能在刹车后重新起步，撞雪后保留弯道存点',t=>{
  const x=room(t);x.music();x.start('sled');
  const push=x.cmd('go');x.send(1,push);x.tick(810);x.act(1,'brake');
  const stopped=x.people[0].animation.dist;
  x.send(1,push);x.tick(1200);assert.equal(x.people[0].animation.dist,stopped);
  x.drive(false);x.restart();x.start('sled');assert.equal(x.r().crashed,true);
  x.act(0,'retry');x.drive();assert.equal(x.r().count,1);
});
test('Q10 落盘失败不会提前开业或扣卡，同一个确认可重试',t=>{
  const x=room(t);x.music();x.store();x.wire();x.start('bake');x.act(1,'pass');
  const yes=x.cmd('yes'),save=x.db.save;
  x.db.save=()=>{throw Error('full');};
  assert.match(x.send(0,yes).error,/保存/);assert.equal(x.f().balance,1);assert.ok(!x.state().town.items[0].opened);
  x.db.save=save;x.send(0,yes);assert.equal(x.f().balance,0);assert.ok(x.state().town.items[0].opened);
  x.bake();x.start('wire');x.pay(1);assert.ok(x.f().route.some(h=>h.hook==='snow'));
});
