import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
import {archive} from '../server/rooms.js';
import {installAudio} from './duet-sound.js';
import {film,cut} from './ride-film.js';
import {hint,gaps} from '../src/fair/rules.js';
const record=process.argv.includes('--record'),classic=process.argv.includes('--classic'),quick=process.argv.includes('--quick');
const out=(record?'evidence/T12/':'tmp/t12/')+(classic?'classic/':'friends/');
mkdirSync(out,{recursive:true});
const path=mkdtempSync('tmp/t12-')+'/ticket.sqlite';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const report={date:new Date().toISOString(),sha256:hash(readFileSync('output/雪松镇-T12.html')),
  source:classic?'普通票 · 旧路':'普通票 · 无语音路线',delay:18,errors:[],external:0,
  browsers:[],screens:[],steps:[],clips:[],views:[]};
const start=port=>serve({port,path,delay:report.delay,fair:true});
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
const pages=[],browsers=[];
let server=await start(0),a,b;
const both=f=>Promise.all(pages.map(p=>p.waitForFunction(f)));
const onAll=f=>Promise.all(pages.map(f));
async function setup(i,invite){
  const browser=await chromium.launch({channel:'msedge',headless:true});
  browsers.push(browser);report.browsers[i]=browser.version();
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,hasTouch:true});
  pages[i]=p;await installAudio(p);
  p.setDefaultTimeout(23700);
  p.on('pageerror',e=>{console.log(e.stack);report.errors.push(e.message);});
  p.on('console',m=>{if(m.type()==='error'||/WebGL: INVALID|Shader Error/.test(m.text())){
    console.log(m.text().slice(0,550));report.errors.push(m.text().slice(0,136));
  }});
  p.on('request',q=>{if(/^https?:/.test(q.url())&&!q.url().startsWith(server.url))report.external++;});
  p.on('websocket',ws=>ws.on('framereceived',e=>{
    const m=JSON.parse(e.payload);
    if(m.state){
      const key=m.state.ride.step>=0?'ride':'eve';
      if(i===0&&(m.state[key].step!==p.state?.[key]?.step||m.state[key].play!==p.state?.[key]?.play))
        console.log(key,m.state[key].step,!!m.state[key].play,new Date().toISOString());
      p.state=m.state;
    }
    if(m.error){console.log('rejected',m.type,m.error);report.errors.push(m.error);}
  }));
  await p.goto(invite||server.url);await p.fill('#nickname',i?'阿岚':'小满');await p.tap('#enter');
  await p.waitForFunction(()=>window.reveal&&duet().connected&&corner().frames>5);
  return p;
}
async function snap(p,name){
  await p.screenshot({path:out+name+'.jpg',quality:95,timeout:9000});report.screens.push(name);
}
const prep=(p,op,arg)=>op==='back'?p.tap('#returnTown'):p.locator('#market [data-op="'+op+'"]'+(arg===undefined?'':'[data-arg="'+arg+'"]')+':visible').tap();
const wait=(p,selector,re)=>p.locator(selector).filter({hasText:re}).waitFor();
async function full(){
  a=await setup(0);await a.click('#ticket');const link=await a.getAttribute('#another','href');await a.click('#close');
  b=await setup(1,link);await both(()=>duet().live.every(Boolean));await sleep(1750);

  await onAll(p=>p.tap('#sound'));
  const melody=classic?[1,3,4,2,2,2]:[4,2,1,3,4,3];
  for(const [n,k] of melody.entries()){
    const p=n<3?b:a;
    await p.keyboard.press('Digit'+k);
    await p.waitForFunction(n=>duet().notes.length===n&&!corner().active&&!duet().pending,n+1);
    if(n===2)await b.waitForFunction(()=>Math.abs(corner().position[2]-125.94)<.005);
  }
  await both(()=>duet().notes.length===6);
  assert.deepEqual(a.state.notes.map(o=>o.bell),melody.map(n=>n-1));
  report.melody=melody;await onAll(p=>p.tap('#ticketGames'));
  await snap(a,'ticket');
  if(classic){
  await prep(a,'start','wire');await prep(b,'yes');
  await prep(a,'walk','snow');await prep(a,'slack');await prep(a,'hang','snow');
  for(const p of pages){await prep(p,'assist');await prep(p,'plug','join');}
  await wait(a,'#reward',/第 1 枚/);
  for(const p of pages)await prep(p,'album');
  await prep(b,'start','sled');await prep(a,'yes');await prep(b,'spend');await prep(b,'pass');await prep(a,'yes');
  await wait(b,'#reward',/第 2 枚/);
  for(const p of pages)await prep(p,'back');
  await a.click('#openBuild');await a.click('[data-kind=shop]');await a.click('#commit');
  await b.waitForFunction(()=>yard().previews[0]?.offer);await b.click('#seeOther');await b.click('#commit');
  for(const p of pages){
    await p.waitForFunction(()=>yard().version===1&&!yard().busy);await p.click('#finishBuild');await p.click('#prep');
  }
  await prep(a,'start','bake');await prep(b,'yes');
  for(let j=1;j<=3;j++){
    await prep(a,'snap');await prep(b,'snap');
    if(j<3)await wait(a,'#counter',new RegExp(j+' / 3'));else await a.locator('[data-op="eye"]').first().waitFor();
  }
  await prep(a,'eye',1);await prep(b,'eye',2);
  for(const p of pages){await wait(p,'#reward',/第 3 枚/);await prep(p,'back');}

  }else await friends();
  const state=a.state;
  assert.deepEqual(state.festival.stamps,classic?['wire','sled','bake']:['stage','cocoa','wire']);
  assert.deepEqual(state.festival.ledger.map(o=>o.balance),[1,0,1]);
  assert.ok(pages.every(p=>!p.state.pocket.out&&p.state.memories.photos.length===(classic?2:1)));
  report.projects=state.festival.completed;
  report.stamps=state.festival.stamps;
  report.ledger=state.festival.ledger.map(({kind,balance,delta})=>({kind,balance,delta}));
  report.prizes=state.festival.fair.prizes;
  report.items=state.town.items.map(({kind,x,z,r,cups,score})=>({kind,x,z,r,cups,score}));
  report.route=state.festival.route;
  report.photos=state.memories.photos.map(q=>q.kind);
  if(quick)return;
  await sleep(950);
  if(classic)await a.tap('#sound');
  await a.click('#way');await b.click('#way');await both(()=>eve().deck.every(Boolean));
  for(let k=0;k<3;k++){
    await a.click('#tug');await b.click('#tug');await both(()=>eve().playing);
    await a.waitForFunction(()=>eve().phase==='night'||!eve().playing,null,{timeout:35000});
    if(a.state.pocket.phase==='night')break;
    console.log('灯光等待续看');
  }
  await both(()=>eve().phase==='night');console.log('夜游');

  await sleep(920);
  await a.click('#ticket');await a.click('#rideTicket');await b.click('#way');
  if(record)await onAll(film);
  await a.tap('#punchIn');await both(()=>ride().checked[0]);await b.tap('#punchIn');await both(()=>ride().playing);
  report.plan=a.state.ride.plan;
  assert.deepEqual(report.plan.shots.slice(0,2).map(o=>o.kind),classic?['shop','ice']:['cocoa','stage']);
  assert.deepEqual(report.plan.picks,[null,null]);assert.equal(report.plan.pot,null);
  assert.deepEqual(report.plan,b.state.ride.plan);
  for(const [time,id] of [[20,'west'],[44,'east'],[53,'bonus'],[62,'fireworks'],[79,'station']]){
    await a.waitForFunction(t=>ride().seconds>t,time,{timeout:50000});
    await snap(a,id);await snap(b,id+'-b');
  }
  await both(()=>reveal().waiting);await a.tap('#snowPearl');
  if(record)report.clips=await onAll((p,i)=>cut(p,i?'b':'a',out));
  await a.waitForFunction(()=>reveal().seconds>24,null,{timeout:42000});await snap(a,'reveal');
  await both(()=>keepsake().saved&&keepsake().opened);
  await sleep(850);await snap(a,'saved');
  report.sealed=await onAll(p=>p.evaluate(()=>({saved:keepsake().saved,notes:reveal().notes.map(n=>n.bell),sound:corner().audio.enabled})));
  for(const row of report.sealed){assert.deepEqual(row.notes,melody.map(k=>k-1));assert.ok(row.saved);}
  if(!classic){
    assert.ok(report.sealed.every(r=>!r.sound));
    for(const id of ['station-close','cocoa','stage']){
      await a.click('#inspect');await sleep(800);await snap(a,id);
    }
    await b.reload();await b.waitForFunction(()=>window.keepsake&&keepsake().saved&&keepsake().opened);
    assert.deepEqual(b.state.town.items.map(q=>q.kind),report.items.map(q=>q.kind));
    await snap(b,'return');
  }
}
const seen=async test=>{
  for(let n=0;n<180;n++){if(test())return;await sleep(70);}
  throw Error('等待状态超时 '+test);
};
async function plant(k,joint=false){
  console.log('place',k);
  const before=a.state.town.version;
  if(joint)await prep(b,'back');
  await prep(a,joint?'build':'beside',k);
  await a.click('#commit');
  if(joint){await b.waitForFunction(()=>yard().previews[0]?.offer);await b.click('#seeOther');await sleep(1360);await snap(b,k+'-proposal');await b.click('#commit');}
  await seen(()=>pages.every(p=>p.state.town.version>before));
  for(const p of joint?pages:[a]){
    await p.waitForFunction(()=>!yard().busy);await p.click('#finishBuild');await p.tap('#prep');
  }
}
async function friends(){
  console.log('market');
  await prep(a,'stall','match');await a.locator('[data-op=tile]').first().waitFor();await prep(b,'stall','match');
  const market=()=>a.state.festival.fair;
  for(let score=0;score<2;score++){
    const [n,m]=hint(market().match.tiles);
    await prep(a,'tile',n);await seen(()=>b.state.festival.fair.match.first===n);
    if(!score)await snap(b,'match');
    await prep(b,'tile',m);await seen(()=>market().match.score===score+1);
  }
  await onAll(p=>prep(p,'back'));
  await prep(a,'stall','roof');await a.locator('[data-op=jump]').first().waitFor();await prep(b,'stall','roof');
  await prep(a,'jump',1);await seen(()=>market().roof.falls===1);
  await snap(a,'roof');
  for(const [n,d] of gaps.entries()){
    await prep(pages[n%2],'jump',d);
    await seen(()=>pages.every(p=>p.state.festival.fair.roof.step===n+1));await sleep(400);
  }
  await snap(a,'prizes');await onAll(p=>prep(p,'back'));
  await plant('stage',true);
  await prep(a,'start','stage');await prep(b,'yes');
  await prep(a,'wide');await wait(b,'#choices',/不限时/);
  for(const i of [0,1]){
    const lead=pages[i],ring=pages[1-i];
    for(const n of [i,i+2])await prep(lead,'beat',n);
    await wait(ring,'#clue',/直接敲/);
    await snap(ring,'bells-'+i);await snap(lead,'drum-'+i);
    for(const n of [i,i+2])await prep(ring,'beat',n);
    if(!i)await wait(b,'#role',/打鼓/);
  }
  await wait(a,'#reward',/第 1 枚/);
  await onAll(p=>prep(p,'album'));await plant('lamp');await plant('cocoa',true);
  await prep(b,'start','cocoa');await prep(a,'yes');await prep(a,'rotate');
  await wait(a,'#clue',/松绿星/);
  await snap(b,'order');await prep(a,'spend');await prep(a,'pass');await prep(b,'yes');
  await wait(b,'#reward',/第 2 枚/);await snap(b,'cups');
  await onAll(p=>prep(p,'album'));await plant('hearth');await plant('lounger');
  await prep(a,'start','wire');await prep(b,'yes');await prep(a,'walk','band');
  await prep(a,'slack');await prep(a,'hang','band');
  await snap(a,'band');
  for(const p of pages){await prep(p,'assist');await prep(p,'plug','join');}
  await wait(a,'#reward',/第 3 枚/);await snap(a,'stamps');
  await onAll(p=>prep(p,'back'));
}

try{
  await full();assert.deepEqual(report.errors,[]);assert.equal(report.external,0);
  writeFileSync(out+'journey.json',JSON.stringify(report,null,2));console.log('PASS',report.sha256);
}catch(e){
  for(const [i,p] of pages.entries())if(p)await snap(p,'failure-'+i).catch(()=>{});
  throw e;
}finally{
  for(const b of browsers)await b.close();await server.close();
}
