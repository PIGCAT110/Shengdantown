import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,readFileSync,realpathSync,rmSync,writeFileSync,copyFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright-core';
import walk from './walk.cjs';
import {serve} from '../server/t04.js';
import {assess,approaches,paths,anchors} from '../src/yard/sites.js';

const record=process.argv.includes('--record'),sample=!process.argv.includes('--concert');
const base=record?'evidence/T05/':'tmp/yard/',file='output/雪松镇-T05.html';
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex');
const delay=sample?75:0;
const log={date:new Date().toISOString(),sha256:hash(file),sample,inboundDelayMs:delay,transport:'WebSocket loopback',
  browsers:[],errors:[],external:0,states:[],layouts:[],screens:[],acks:[],clips:[]};
mkdirSync(base,{recursive:true});mkdirSync('tmp',{recursive:true});
const scratch=mkdtempSync(resolve('tmp','yard-')),db=resolve(scratch,'rooms.sqlite');
let app=await serve({port:0,build:true,path:db,delay});
const browsers=[],stops=[],wait=ms=>new Promise(ok=>setTimeout(ok,ms));
const phase=async(p,label)=>p.waitForFunction(label);
const rest=async p=>phase(p,()=>!yard().busy&&!corner().changing);
const snap=async(p,id)=>{
  await p.waitForTimeout(225);
  await p.screenshot({path:base+id+'.jpg',quality:91});log.screens.push(id);
};
const click=async(p,id)=>{await p.click('#'+id);};
async function setup(url){
  const b=await chromium.launch({channel:'msedge',headless:true});browsers.push(b);log.browsers.push(b.version());
  const p=await b.newPage({viewport:{width:1280,height:760},hasTouch:!sample,deviceScaleFactor:1});
  p.setDefaultTimeout(20000);
  p.on('pageerror',e=>{log.errors.push(e.message);console.log('PAGE ERROR',e.message,e.stack?.slice(0,350));});
  p.on('console',m=>{if(/WebGL: INVALID|Shader Error/.test(m.text()))log.errors.push(m.text().slice(0,80));});
  p.on('request',q=>{if(/^https?:/.test(q.url())&&!q.url().startsWith(app.url))log.external++;});
  p.on('websocket',ws=>{
    const timings=new Map();
    ws.on('framesent',f=>{const m=JSON.parse(f.payload);if(m.type==='yard')timings.set(m.id,[m.op,performance.now()]);});
    ws.on('framereceived',f=>{
      const m=JSON.parse(f.payload),entry=timings.get(m.ack);
      if(entry){timings.delete(m.ack);log.acks.push({op:entry[0],ms:Math.round(performance.now()-entry[1]),error:m.error});}
    });
  });
  await p.goto(url);return p;
}
async function board(p,seat){
  await p.fill('#nickname',seat?'阿岚':'小满');
  await click(p,sample&&!seat?'practice':'enter');
  await phase(p,()=>window.yard&&duet().connected&&corner().frames>3);
  await rest(p);assert.equal(await p.evaluate(()=>duet().seat),seat);
}
async function movie(p,name){
  if(!record)return;
  const end=await walk.capture(p,'T05-'+name,p.viewportSize());
  stops.push(async()=>{
    const {tmp,...d}=await end(),path=base+name+'.webm';
    copyFileSync(tmp,path);log.clips.push({name,...d,sha256:hash(path)});
  });
}
async function finish(){await Promise.all(stops.splice(0).map(f=>f()));}
const check=p=>p.evaluate(()=>{
  const {seat,revision,live,notes}=duet();
  const {version,editing,previews,review,flags,busy,items,region}=yard();
  return {seat,revision,live,notes:notes.map(o=>o.bell+1),version,editing,previews,flags,review,busy,region,
    items,mode:corner().mode,position:corner().position};
});
async function event(label,a,b,compare=true){
  const pair=await Promise.all([a,b].map(check));
  if(compare)assert.deepEqual(pair[0].items,pair[1].items);
  const items=pair[0].items;
  const layout=paths(items);
  assert.deepEqual(layout.missing,[]);assert.ok(approaches(items));
  for(const item of items)assert.equal(assess(items,item),'');
  const h=items.find(o=>o.id==='home');
  log.layouts.push({label,items,layout,anchors:h&&anchors(h),bothApproaches:true});
  for(const p of pair)delete p.items;
  log.states.push({label,pair});console.log(label,...pair.map(o=>[o.version,o.mode,o.live.join(' ')]));
}
const version=(p,n)=>p.waitForFunction(n=>yard().version===n&&!yard().busy,n);
const synced=(a,b,n)=>Promise.all([a,b].map(p=>version(p,n)));
const kept=(p,kind)=>p.waitForFunction(kind=>yard().previews[duet().seat]?.o.kind===kind&&!yard().busy&&!corner().changing,kind);
async function walkShop(a,b){
  await snap(a,'before');await event('ready',a,b);
  await movie(a,'proposal');await movie(b,'reply');
  await a.click('[data-kind=shop]');await kept(a,'shop');
  await phase(b,()=>yard().previews[0]?.o.kind==='shop');
  await snap(b,'glove');if(record)await wait(800);await click(b,'nextPlot');await rest(b);
  await click(b,'plant');await click(b,'rotate');await click(b,'commit');
  await phase(a,()=>!!yard().flags[1]);
  await snap(b,'suggest');if(record)await wait(1000);await click(a,'partnerPlan');
  await phase(a,()=>yard().previews[0].o.x<0&&!yard().busy&&!corner().changing);
  await snap(a,'flag');if(record)await wait(800);await click(a,'commit');
  await phase(b,()=>yard().previews[0]?.offer);await click(b,'partnerPlan');await rest(b);
  assert.ok((await check(b)).review);await event('first-offer',a,b);await snap(b,'review');
  if(record)await wait(900);await click(a,'rotate');
  await phase(b,()=>!yard().review&&!yard().previews[0].offer);
  assert.equal(await b.isVisible('#commit'),false);assert.equal((await check(b)).version,0);
  await event('revised',a,b);await snap(b,'stale');await rest(a);if(record)await wait(950);
  await click(a,'commit');await phase(b,()=>yard().previews[0]?.offer);
  await click(b,'partnerPlan');await rest(b);await snap(b,'revised');if(record)await wait(950);await click(b,'commit');
  await synced(a,b,1);await event('moved',a,b);
  assert.deepEqual((await check(a)).flags,[null,null]);
  const [one,two]=log.layouts;
  assert.equal(one.items[0].x,two.items[0].x);
  const shop=log.layouts.at(-1).items[0],old=one.items[0];
  assert.ok(shop.x<0&&shop.r===2&&shop.v===2);
  for(const k of ['id','sign','stamp','mail','moments','opened','hooks'])assert.deepEqual(shop[k],old[k]);
  await wait(1600);await snap(a,'moved');await snap(b,'signed');await finish();
  await a.click('[data-kind=shop]');await kept(a,'shop');await click(a,'visit');
  await phase(a,()=>!yard().editing&&!corner().changing&&corner().mode==='follow');
  await a.click('[data-time="1"]');await wait(2900);await snap(a,'front');
  await a.keyboard.press('v');await rest(a);await snap(a,'eyes');
  await event('independent-camera',a,b);
  assert.equal((await check(b)).mode,'map');
  await a.keyboard.press('b');await rest(a);
  await Promise.all([a,b].map(async p=>{await click(p,'prevPlot');await rest(p);await click(p,'bag');}));
  await Promise.all([a,b].map(p=>p.click('[data-item=example1]')));
  await Promise.all([a,b].map(p=>phase(p,()=>!!yard().previews.filter(Boolean).length&&!yard().busy&&!corner().changing)));
  const x=await check(a),y=await check(b);
  assert.equal(x.previews.filter(Boolean).length,1);assert.deepEqual(x.previews,y.previews);
  const k=x.previews.findIndex(Boolean),[owner,peer]=k?[b,a]:[a,b];
  log.owner=k;
  await event('contested',a,b);await snap(owner,'holder');await snap(peer,'waiting');
  await owner.context().setOffline(true);
  await phase(peer,()=>yard().previews.every(x=>!x)&&duet().live.includes(false));
  assert.match(await peer.innerText('#notice'),/绿长椅可以重新选取/);
  await event('released',a,b);await snap(peer,'released');
  await peer.click('[data-item=example1]');await kept(peer,'bench');await click(peer,'rotate');await rest(peer);
  await click(peer,'commit');await version(peer,2);
  const since=performance.now();await owner.context().setOffline(false);
  await Promise.all([a,b].map(p=>phase(p,()=>duet().live.every(Boolean)&&!yard().offline&&yard().version===2)));
  log.rejoinMs=Math.round(performance.now()-since);
  await event('returned',a,b);assert.equal((await check(a)).items[1].v,2);
  const port=+new URL(app.url).port;
  await app.close();await phase(a,()=>yard().offline);await wait(600);
  const start=performance.now();app=await serve({port,path:db,build:true,delay});
  await Promise.all([a,b].map(p=>phase(p,()=>duet().live.every(Boolean)&&!yard().offline&&yard().version===2)));
  log.restartMs=Math.round(performance.now()-start);
  await event('restored',a,b);assert.deepEqual(log.layouts.at(-1).items,log.layouts.at(-2).items);
  await click(a,'openBuild');await rest(a);await click(a,'bag');await snap(a,'back');
  await click(a,'stock');await a.click('[data-kind=bench]');await click(a,'finishBuild');
  await wait(550);await phase(a,()=>!yard().editing&&!yard().busy&&yard().previews.every(v=>!v));
  await phase(b,()=>yard().previews.every(v=>!v));
  await event('leave-preview',a,b);
}
async function controls(p,width,height){
  await p.setViewportSize({width,height});await wait(360);
  await p.tap('#stock');
  await p.tap('#locate');await rest(p);
  const hits=async sel=>{
    const a=await p.locator(sel).evaluateAll(nodes=>nodes.map(el=>{
      const {x,y,width:w,height:h}=el.getBoundingClientRect();
      return {id:el.id||el.dataset.kind,w,h,x,y,hit:el.contains(document.elementFromPoint(x+w/2,y+h/2))};
    }));
    for(const e of a)assert.ok(e.w>=43.9&&e.h>=43.9&&e.hit,JSON.stringify(e));
    return a;
  };
  const tools=await hits('#items button, #toolRow button,#placesTab button,#planTools button:visible');
  await snap(p,'narrow-'+width);
  await p.tap('[data-kind=bench]');await kept(p,'bench');
  const opts=await hits('#editRow button:visible');
  await p.tap('#rotate');await rest(p);await snap(p,'edit-'+width);
  await p.tap('#drop');await phase(p,()=>!yard().previews[duet().seat]);await p.tap('#finishBuild');
  await phase(p,()=>corner().mode==='first'&&!corner().changing);await p.tap('#openBuild');await rest(p);
  log.controls.push({width,height,tools,opts});
}
async function regular(a,b){
  await phase(a,()=>duet().phase==='duet');
  assert.equal(await a.isVisible('#openBuild'),false);
  await click(b,'assist');await phase(a,()=>duet().notes.length===3);await click(a,'assist');
  for(const p of [a,b])await p.waitForSelector('#ticketBuild',{state:'visible'});
  await event('concert',a,b);await snap(a,'six');await click(a,'ticketBuild');await click(b,'close');await rest(a);
  await a.click('[data-kind=shop]');await kept(a,'shop');
  await click(a,'commit');await phase(b,()=>yard().previews[0]?.offer);await snap(b,'incoming');
  await click(b,'seeOther');await rest(b);await click(b,'commit');await synced(a,b,1);
  await event('built',a,b);await wait(3050);await snap(a,'new');
  assert.equal((await check(a)).items[0].stamp,null);
  await a.click('[data-kind=lamp]');await kept(a,'lamp');assert.ok(await a.isEnabled('#commit'));
  const floor=await a.evaluate(()=>yard().pins[0].base);
  await a.mouse.click(floor.x,floor.y);await rest(a);assert.ok(await a.isDisabled('#commit'));
  await snap(a,'blocked');const mark=await a.evaluate(()=>yard().marker);
  await a.mouse.move(mark.x,mark.y);await a.mouse.down();
  await a.mouse.move(mark.x-245,mark.y+43,{steps:10});await a.mouse.up();
  await phase(a,()=>!yard().busy&&!document.getElementById('commit').disabled);
  await snap(a,'free');await click(a,'commit');await synced(a,b,2);await event('direct',a,b);
  await click(a,'undo');await phase(a,()=>yard().previews[0]?.undo);await rest(a);await click(a,'commit');
  await synced(a,b,3);await event('undo',a,b);assert.equal((await check(a)).items[1].packed,true);
  await click(a,'bag');await a.click('.isPacked');await kept(a,'lamp');await click(a,'commit');await synced(a,b,4);
  await event('unpacked',a,b);
  await click(b,'finishBuild');await rest(b);await b.keyboard.press('v');await rest(b);
  await event('walk-and-work',a,b);await snap(b,'walk');await snap(a,'work');
  log.controls=[];
  for(const [w,h] of [[844,390],[390,844]])await controls(a,w,h);
  assert.equal((await check(a)).notes.length,6);
}
let a,b;
try{
  a=await setup(app.url);
  if(sample)await snap(a,'lobby');
  await board(a,0);await click(a,sample?'partnerPlan':'ticket');
  const invite=await a.getAttribute('#another','href');assert.match(invite,/#invite=/);
  await click(a,'close');b=await setup(invite);await board(b,1);
  await phase(a,()=>duet().live.every(Boolean));
  if(sample)await walkShop(a,b);else await regular(a,b);
  assert.deepEqual(log.errors,[]);assert.equal(log.external,0);assert.equal(hash(file),log.sha256);
  writeFileSync(base+(sample?'yard':'concert')+'.json',JSON.stringify(log,null,2)+'\n');
  console.log('passed',log.rejoinMs,log.restartMs,log.clips);
}catch(e){
  if(a&&(!a.isClosed()))await a.screenshot({path:'tmp/yard-error-a.jpg'});
  if(b&&(!b.isClosed()))await b.screenshot({path:'tmp/yard-error-b.jpg'});
  console.log(log.acks.slice(-12));throw e;
}finally{
  await finish();await Promise.all(browsers.map(b=>b.close()));await app.close();
  assert.equal(dirname(realpathSync(scratch)),realpathSync('tmp'));
  rmSync(scratch,{recursive:true});
}
