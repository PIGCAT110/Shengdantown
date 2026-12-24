import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {make,key} from './winter-room.js';
import * as extension from '../server/polish.js';
import {serve} from '../server/t04.js';
import {preview} from '../scripts/try-t13.js';
import {sample} from './device-room.js';
import {historyBin,pixelRatio,qualityName} from '../src/device/budget.js';
import {stationSound} from '../src/corner/sound.js';
import {protectCancel} from '../src/device/cancel.js';

function greet(t){
  const w=make(t,extension);
  const send=(i,op,params={})=>w.send(i,{type:'greeting',op,pair:w.room().pair,...params}).offer;
  return {...w,sendHello:send,ask:()=>send(0,'ask',{kind:'cocoa'})};
}
test('问候逐次同意，不可代答、串座、换动作或重复延时',t=>{
  const w=greet(t),say=w.sendHello;
  const a=w.ask();assert.equal(a.kind,'cocoa');
  assert.deepEqual(say(0,'accept',{key:a.key}),a);
  assert.deepEqual(say(1,'ask',{kind:'hug'}),a);
  assert.deepEqual(say(1,'accept',{key:a.key,pair:key(81)}),a);
  assert.ok(say(1,'accept',{key:a.key}).playing);
  w.tick(4000);assert.ok(say(1,'accept',{key:a.key}).playing);
  w.tick(1401);assert.equal(w.room().greeting.playing,false);
  assert.equal(w.people[0].last.offer,null);
  assert.equal(w.state().notes.length,0);
  assert.ok(!('greeting' in w.state()));
});
test('邀请过期、拒绝与旧邀请重放',t=>{
  const w=greet(t),old=w.ask(),say=w.sendHello;
  w.tick(25001);
  assert.equal(w.people[0].last.offer,null);
  const next=say(1,'ask',{kind:'hug'});
  assert.notEqual(next.key,old.key);
  assert.deepEqual(say(0,'accept',{key:old.key}),next);
  assert.equal(say(0,'cancel',{key:next.key}),null);
  assert.equal(say(1,'ask',{kind:'other'}),null);
});
test('断线、换座、离站与六音后不能继续问候',t=>{
  const w=greet(t),a=w.ask();
  assert.ok(w.sendHello(1,'accept',{key:a.key}).playing);
  w.leave(1);assert.equal(w.room().greeting.playing,false);
  w.join(1);assert.equal(w.sendHello(1,'accept',{key:a.key}),null);
  const b=w.ask();w.join(1);assert.equal(w.sendHello(1,'accept',{key:b.key}),null);
  w.music();assert.equal(w.ask(),null);
});
test('移动到冰湖后不能在站台发起动作',t=>{
  const w=greet(t);w.place(1);
  assert.equal(w.state().players[1].pose.place,11);
  assert.equal(w.ask(),null);
});
test('精简、触屏标准和桌面绘图上限，对称横竖屏',()=>{
  for(const [low,touch,cap] of [[true,false,900000],[true,true,900000],[false,true,1650000],[false,false,8294400]]){
    for(const [w,h] of [[320,568],[844,390],[1280,720],[1920,1080],[4096,2160]]){
      const r=pixelRatio(w,h,3,low,touch);
      assert.ok(r>0&&r<=1.6&&Math.floor(r*w)*Math.floor(r*h)<=cap);
      assert.equal(r,pixelRatio(h,w,3,low,touch));
      if(low)assert.ok(r<=1);
    }
  }
  assert.deepEqual([qualityName(true,true),qualityName(false,false),qualityName(false,true)],['精简','标准','精细']);
});
test('帧间隔对空桶、异常值、100 ms 边界和长帧不漏计',()=>{
  const t=historyBin();assert.equal(t.summary().frames,0);
  for(const ms of [NaN,0,-1,Infinity,...Array(95).fill(16.7),100,101,139,189,629])t.push(ms);
  assert.deepEqual(t.summary(),{frames:100,seconds:2.74,p50:16.7,p95:16.7,max:629,over100:4});
  for(let j=0;j<10;j++)t.push(900);
  assert.equal(t.summary().p95,'>200');
});
test('转屏补偿仅限同一试摆，正常点击、滑出、换物、取消触点、离页均不重复',t=>{
  const scope=new AbortController(),button=new EventTarget();
  globalThis.window=button;globalThis.document=new EventTarget();
  t.after(()=>{scope.abort();delete globalThis.window;delete globalThis.document;});
  t.mock.timers.enable({apis:['setTimeout']});
  let key='a',count=0;
  button.contains=v=>v===button;document.elementFromPoint=()=>button;
  protectCancel(button,scope.signal,()=>key,()=>count++);
  function fire(name,x=31){
    button.dispatchEvent(Object.assign(new Event(name),{
      pointerType:'touch',pointerId:4,clientX:x,clientY:61,isPrimary:true
    }));
  }
  const touch=()=>{fire('pointerdown');fire('pointerup');};
  for(const k of ['click','pointercancel','resize','blur']){
    touch();fire(k);t.mock.timers.tick(300);
  }
  fire('pointerdown');fire('pointermove',45);fire('pointerup');t.mock.timers.tick(300);
  touch();key='b';t.mock.timers.tick(300);
  touch();document.hidden=true;t.mock.timers.tick(300);document.hidden=false;
  assert.equal(count,0);
  touch();t.mock.timers.tick(181);assert.equal(count,1);
  touch();scope.abort();t.mock.timers.tick(300);assert.equal(count,1);
});
test('声音未解锁或静音时不生成音源，保留视觉节奏路径',()=>{
  const sound=stationSound();
  assert.equal(sound.schedule([{bell:0,at:100}],0),false);
  sound.set(false);assert.equal(sound.schedule([{bell:1,at:300}],80),false);
  assert.equal(sound.state.live,0);
});
test('96 件全量样本含乐台、暖灯、可可亭和冰鞋，四项均走普通结算',()=>{
  const {data}=sample(true);
  assert.equal(data.town.items.length,96);
  assert.equal(data.notes.length,6);
  for(const k of ['cocoa','stage','lamp'])assert.ok(data.town.items.some(i=>i.kind===k));
  assert.deepEqual(data.festival.completed,['stage','cocoa','wire','sled']);
  assert.deepEqual(data.festival.ledger.map(e=>e.kind),data.festival.completed);
  assert.deepEqual(data.festival.stamps,['stage','cocoa','wire']);
});
test('T13 入口和封面可协商压缩，旧入口保持原文件',async t=>{
  for(const polish of [true,false]){
    const app=await serve({polish,fair:true,path:':memory:',port:0});
    t.after(()=>app.close());
    const page=await fetch(app.url,{headers:{'accept-encoding':'gzip'}});
    assert.equal(page.headers.get('content-encoding'),polish?'gzip':null);
    const bytes=readFileSync('output/雪松镇-T'+(polish?13:12)+'.html');
    assert.deepEqual(Buffer.from(await page.arrayBuffer()),bytes);
    const raw=await fetch(app.url,{headers:{'accept-encoding':'identity'}});
    assert.equal(raw.headers.get('content-encoding'),null);
    assert.deepEqual(Buffer.from(await raw.arrayBuffer()),bytes);
    const cover=await fetch(app.url+'platform.png');
    assert.equal(cover.headers.get('content-type'),polish?'image/webp':'image/png');
    if(polish)assert.deepEqual(Buffer.from(await cover.arrayBuffer()),readFileSync('assets/platform.webp'));
  }
});
test('试玩仅限独立本机内存库，不能混入正式车站',async t=>{
  const options={polish:true,preview,path:':memory:',port:0};
  for(const p of [{path:'tmp/not-opened.sqlite'},{host:'192.168.0.1'},{port:4183},{polish:false}]){
    await assert.rejects(serve({...options,...p}),/独立/);
  }
  const app=await serve(options);t.after(()=>app.close());
  const page=await (await fetch(app.url)).text();
  assert.ok(page.includes('t13-preview')&&page.includes('96 件布置'));
});
