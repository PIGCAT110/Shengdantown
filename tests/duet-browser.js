import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,mkdtempSync,rmSync,realpathSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import walk from './walk.cjs';
import {chromium} from 'playwright-core';
import {serve} from '../server/t04.js';
import {sampleAudio,recordAudio,installAudio} from './duet-sound.js';

const file='output/雪松镇-T04.html';
const record=process.argv.includes('--record'),fault=process.argv.includes('--fault');
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex');
const root=record?'evidence/T04':'tmp/T04';
mkdirSync(root,{recursive:true});
mkdirSync('tmp',{recursive:true});
const scratch=mkdtempSync(resolve('tmp','room-'));
const delay=fault?110:0,db=resolve(scratch,'test.sqlite');
const log={started:new Date().toISOString(),sha256:hash(file),edge:[],separateProcesses:true,
  transport:'WebSocket loopback',delayBeforeEachIncomingMessageMs:delay,externalRequests:0,
  errors:[],states:[],confirmMs:[],audio:null,clips:[],screens:[]};
const browsers=[],stops=[];
let service;
const view=p=>p.evaluate(()=>duet());
const info=p=>p.evaluate(()=>{const c=corner();return {mode:c.mode,position:c.position,other:c.other,
  readyMs:c.readyMs,tones:c.audio.tones,enabled:c.audio.enabled,body:c.body,gloves:c.gloves,
  bones:[c.pose.bones,c.friendPose.bones],steps:c.steps};});
const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
const snap=async (p,id)=>{
  await p.screenshot({path:root+'/'+id+'.jpg',quality:91});
  log.screens.push(id);
};
async function stage(label,...list){
  const pair=await Promise.all(list.map(async p=>({...await view(p),...await info(p)})));
  console.log(label,...pair.map(a=>[a.seat,a.phase,a.revision,a.notes.map(n=>n.bell+1).join('')]));
  log.states.push({label,pair});return pair;
}
async function browser(){
  const b=await chromium.launch({channel:'msedge',headless:true});browsers.push(b);
  log.edge.push(b.version());
  const ctx=await b.newContext({viewport:{width:1280,height:760},hasTouch:fault,deviceScaleFactor:1});
  return ctx;
}
async function page(ctx,url){
  const p=await ctx.newPage();p.setDefaultTimeout(32000);
  p.on('pageerror',e=>log.errors.push(e.message.slice(0,170)));
  p.on('console',m=>{if(/WebGL: INVALID|Shader Error/.test(m.text()))log.errors.push(m.text().slice(0,150));});
  p.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith(service.url))log.externalRequests++;});
  p.on('websocket',ws=>{
    const times=new Map();
    ws.on('framesent',m=>{
      const d=JSON.parse(m.payload);
      if(d.type==='act')times.set(d.id,{time:performance.now(),kind:d.kind});
    });
    ws.on('framereceived',m=>{
      const {ack}=JSON.parse(m.payload);
      if(!times.has(ack))return;
      const {kind,time}=times.get(ack);
      log.confirmMs.push({kind,ms:+(performance.now()-time).toFixed(2)});
      times.delete(ack);
    });
  });
  if(!fault)await installAudio(p);
  await p.goto(url);
  return p;
}
async function onboard(p,guest,look){
  await p.locator('#nickname').fill(guest?'阿岚':'小满');
  await p.click('#outfits [data-look="'+look+'"]');
  await p.click('#enter');
  await p.waitForFunction(()=>window.duet?.().connected&&corner().frames>2);
  assert.equal((await view(p)).seat,+guest);
  assert.equal((await view(p)).looks[0],look);
  assert.ok((await info(p)).gloves);
}
async function movie(p,id){
  if(!record)return;
  const stop=await walk.capture(p,'T04-'+id,p.viewportSize());
  stops.push(async()=>{
    const {tmp,...details}=await stop(),path=root+'/'+id+'.webm';
    copyFileSync(tmp,path);
    log.clips.push({id,...details,sha256:hash(path)});
  });
}
async function finish(){
  await Promise.all(stops.splice(0).map(s=>s()));
}
async function ring(p,key,expected,check){
  await p.keyboard.press('Digit'+key);
  await p.waitForFunction(()=>corner().active);
  if(check)await check();
  await p.waitForFunction(n=>!corner().active&&!duet().pending&&duet().notes.length===n,expected);
  assert.equal((await view(p)).notes.length,expected);
}
async function full(link){
  const c=await browsers[0].newContext({viewport:{width:844,height:390},hasTouch:true});
  const p=await page(c,link);
  await p.waitForFunction(()=>document.getElementById('passType').textContent==='两席已满');
  assert.equal(await p.isVisible('#begin'),false);
  assert.equal(await p.evaluate(()=>!!window.corner),false);
  await snap(p,fault?'away-full':'full');await c.close();
}
async function align(a,b,n){
  await Promise.all([a,b].map(p=>p.waitForFunction(n=>duet().connected&&duet().live.every(Boolean)&&duet().notes.length===n,n)));
  const A=await view(a),B=await view(b);
  assert.equal(A.revision,B.revision);assert.deepEqual(A.notes,B.notes);
  assert.deepEqual(A.looks,B.looks.reverse());
}
async function buttons(p,ids){
  const data=await p.evaluate(ids=>ids.map(id=>{
    const el=document.querySelector(id),r=el.getBoundingClientRect();
    return [id,r.x,r.y,r.width,r.height,el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))];
  }),ids);
  for(const [id,x,y,w,h,hit] of data)assert.ok(x>=0&&y>=0&&w>=43.9&&h>=43.9&&hit,id+' '+[x,y,w,h,hit]);
  return data;
}
async function normal(a,b,invite){
  await movie(a,'host');await movie(b,'guest');
  await ring(a,4,0);
  await a.waitForFunction(()=>Math.abs(corner().position[0]-20.85)<.001);
  const [host]=await stage('trial',a);
  assert.ok(!host.partnerVisible&&host.tones===1&&host.position[0]<21.1);
  await a.keyboard.press('v');await onboard(b,true,1);await align(a,b,0);
  await wait(2100);
  const [A,B]=await stage('meet',a,b);
  assert.ok(B.footprints[1]>0&&A.partnerVisible&&B.partnerVisible);
  assert.equal(A.mode,'follow');assert.equal(B.mode,'first');
  assert.ok(Math.abs(B.position[0]-22.72)<.02&&Math.abs(B.position[2]-125.59)<.02);
  await snap(a,'meet-a');await snap(b,'meet-b');await full(invite);
  await b.keyboard.press('v');
  await a.keyboard.press('b');await wait(800);
  assert.equal((await info(a)).mode,'map');assert.equal((await info(b)).mode,'follow');
  await snap(a,'map');await a.keyboard.press('b');await wait(750);
  await b.keyboard.press('1');await b.waitForFunction(()=>corner().active);
  await b.keyboard.press('Escape');assert.equal((await view(a)).notes.length,0);
  for(const [j,k] of [1,3,4].entries()){
    await ring(b,k,j+1,async()=>{
      await a.waitForFunction(i=>duet().remoteGrip===i,k-1);
      if(!j)await snap(a,'grip');
    });
    if(!j){
      await a.keyboard.press('2');await wait(200);
      assert.equal(await a.evaluate(()=>corner().active),false);
    }
  }
  await align(a,b,3);
  const release=performance.now();
  // The simulation limits a long browser frame to 100 ms. Record elapsed
  // time separately from the on-screen end of the retreat.
  await b.waitForFunction(()=>Math.abs(corner().position[2]-125.94)<.001);
  await a.waitForFunction(()=>Math.abs(corner().other[1]-125.94)<.02);
  log.releaseMs=Math.round(performance.now()-release);
  const [x,y]=await stage('handoff',a,b);
  log.handoffDistanceM=Math.hypot(x.position[0]-y.position[0],x.position[2]-y.position[2]);
  console.log('handoff',x.position,y.position,log.handoffDistanceM,log.releaseMs);
  assert.ok(log.handoffDistanceM>1.9&&x.partnerVisible&&y.partnerVisible);
  await snap(a,'handoff');
  for(let n=4;n<=6;n++)await ring(a,2,n);
  await align(a,b,6);
  const [last,guest]=await stage('complete',a,b);
  assert.equal(last.tones,7);assert.equal(guest.tones,6);
  assert.deepEqual(last.notes.map(n=>[n.seat,n.bell+1]),[[1,1],[1,3],[1,4],[0,2],[0,2],[0,2]]);
  for(const p of [a,b]){
    await p.waitForSelector('#stamps',{state:'visible'});
    assert.equal(await p.locator('#roll .filled').count(),6);
    assert.equal(await p.locator('#stamps div').count(),3);
  }
  await snap(a,'ticket');await wait(850);await finish();
  await recordAudio(a);await a.click('#replay');
  await a.waitForFunction(()=>duet().playing);await a.waitForFunction(()=>!duet().playing);
  await wait(500);
  log.audio=await sampleAudio(a,root,last.notes);
  assert.equal((await info(a)).tones,13);assert.equal((await info(b)).tones,6);
  await b.click('#close');
  await a.click('#ticket');await a.click('#tailor');await a.click('#newCoats [data-look="1"]');await a.click('#wear');
  await b.waitForFunction(()=>duet().looks[1]===1);
  await a.waitForFunction(()=>duet().looks[0]===1);
  await a.click('#close');await a.keyboard.press('e');await wait(700);
  await align(a,b,6);
  await stage('matching',a,b);await snap(a,'matching');
}
async function disruption(a,b,invite){
  await onboard(b,true,0);await align(a,b,0);await wait(1350);
  await a.click('#sound');
  await ring(b,1,1);
  const [before,actor]=await stage('before-offline',a,b);
  assert.equal(before.tones,0);assert.equal(actor.tones,1);
  await b.context().setOffline(true);
  await a.waitForFunction(()=>duet().phase==='pause');
  await stage('guest-offline',a,b);await snap(a,'pause');await full(invite);
  await a.keyboard.down('w');
  await a.waitForFunction(x=>corner().position[0]>x+.38,before.position[0],{timeout:4500});
  await a.keyboard.up('w');await wait(220);
  const [walking]=await stage('walk-while-paused',a);
  assert.equal(walking.phase,'pause');
  await a.keyboard.press('e');await ring(a,3,1);
  const time=performance.now();
  await b.context().setOffline(false);await align(a,b,1);
  log.backOnlineMs=Math.round(performance.now()-time);
  const [,back]=await stage('online',a,b);
  assert.equal(back.revision,before.revision);assert.equal(back.tones,1);
  assert.ok(Math.hypot(back.position[0]-actor.position[0],back.position[2]-actor.position[2])<.08);
  await b.click('#assist');await align(a,b,3);await wait(400);
  assert.equal((await view(b)).cat,false);
  const [checkpoint]=await stage('guest-cat',a,b);
  assert.equal(checkpoint.revision,before.revision+2);
  const port=Number(new URL(service.url).port);
  await service.close();await a.waitForFunction(()=>!duet().connected);
  await wait(700);
  const restart=performance.now();
  service=await serve({path:db,port,delay});await align(a,b,3);log.restartMs=Math.round(performance.now()-restart);
  const [aa]=await stage('restarted',a,b);
  assert.equal(aa.revision,checkpoint.revision);assert.equal(aa.tones,0);
  const restored=await page(b.context(),service.url);
  await b.close();await a.waitForFunction(()=>duet().phase==='pause');
  await restored.click('#returns a');
  await restored.waitForFunction(()=>window.duet?.().connected);
  await align(a,restored,3);b=restored;
  const [,original]=await stage('return',a,b);
  assert.equal(original.seat,1);assert.equal(original.revision,checkpoint.revision);assert.equal(original.tones,0);
  assert.ok(Math.abs(original.position[0]-back.position[0])<.02);
  log.controls=[];
  for(const [width,height] of [[844,390],[390,844]]){
    await a.setViewportSize({width,height});await wait(450);
    await a.tap('#rack');await wait(330);
    const controls=await buttons(a,['#ticket','#view','#map','#progress','#assist','#rack','#sound','#gear','#notes button']);
    const bells=await a.evaluate(()=>corner().bells);
    for(const point of bells)assert.ok(point.x>0&&point.x<width&&point.y>0&&point.y<height&&point.inFront);
    const disjoint=await a.evaluate(()=>{
      const r=document.getElementById('duetBar').getBoundingClientRect();
      const toast=document.getElementById('toast');toast.hidden=false;
      const t=toast.getBoundingClientRect();toast.hidden=true;
      return t.top>r.bottom||t.left>r.right||t.right<r.left;
    });
    assert.equal(disjoint,true);
    log.controls.push({width,height,controls,bells,disjoint});
    await snap(a,width===844?'landscape':'portrait');
    await a.tap('#ticket');await a.tap('#close');
    await a.tap('#map');await a.waitForFunction(()=>corner().mode==='map'&&!corner().changing);
    await a.tap('#map');await a.waitForFunction(()=>corner().mode==='first'&&!corner().changing);
  }
  await a.tap('#assist');await a.waitForSelector('#notes .byCat.lit');await snap(a,'cat-note');await align(a,b,6);
  const [done]=await stage('cat-complete',a,b);
  assert.equal(done.tones,0);
  assert.deepEqual(done.notes.map(n=>n.cat),[false,true,true,true,true,true]);
  assert.deepEqual(done.notes.map(n=>n.seat),[1,1,1,0,0,0]);
  await a.waitForSelector('#stamps');await snap(a,'cat-ticket');
}
try{
  service=await serve({path:db,port:0,delay});
  const [ctxA,ctxB]=await Promise.all([browser(),browser()]);
  const a=await page(ctxA,service.url);if(!fault)await snap(a,'entry');
  await onboard(a,false,fault?1:0);
  await a.click('#ticket');
  if(!fault)await snap(a,'invite');
  const invite=await a.getAttribute('#another','href');
  assert.match(invite,/#invite=[0-9a-f]{32}$/);await a.click('#close');
  const b=await page(ctxB,invite);
  if(fault)await disruption(a,b,invite);else await normal(a,b,invite);
  assert.equal(log.sha256,hash(file));assert.deepEqual(log.errors,[]);assert.equal(log.externalRequests,0);
  writeFileSync(root+'/'+(fault?'recovery':'duet')+'.json',JSON.stringify(log,null,2)+'\n');
  console.log('passed',log.confirmMs,log.clips);
}finally{
  await finish();
  await Promise.all(browsers.map(b=>b.close()));
  if(service)await service.close();
  assert.equal(dirname(realpathSync(scratch)),realpathSync('tmp'));
  rmSync(scratch,{recursive:true});
}
