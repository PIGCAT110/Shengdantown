import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
import {archive} from '../server/rooms.js';
import {installAudio} from './duet-sound.js';
import {key} from './winter-room.js';
import {home} from './reveal-room.js';
import {film,cut} from './reveal-film.js';

const record=process.argv.includes('--record'),west=process.argv.includes('--fault');
const keepsake=process.argv.includes('--t11');
const out=keepsake?(record?'evidence/T11/journey/':'tmp/t11/journey/'):(record?'evidence/T10/':'tmp/t10/')+(west?'west/':'east/');
mkdirSync(out,{recursive:true});
const path=mkdtempSync('tmp/t10-')+'/ticket.sqlite';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const report={date:new Date().toISOString(),sha256:hash(readFileSync(keepsake?'output/雪松镇-T11.html':'output/雪松镇-T10.html')),
  source:west?'房间规则走过 12 段后载入':'双端普通票全程',delay:west?72:23,errors:[],external:0,
  browsers:[],screens:[],steps:[],clips:[],views:[]};
const start=port=>serve({port,path,delay:report.delay,reveal:true,keepsake});
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
const pages=[],browsers=[];
if(west){
  const x=home({after(){}},true,keepsake?await import('../server/keepsake.js'):undefined),s=x.state(),db=archive(path);
  s.players[0].name='冬青';s.players[1].name='栗子';
  db.save(s);db.close();x.db.close();
}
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
  if(west){
    const id={room:key(1),secret:key(3+i),seat:i,name:i?'栗子':'冬青',handle:key(21+i)};
    await p.addInitScript(id=>localStorage.setItem('cedar.v1.'+id.handle,JSON.stringify(id)),id);
    await p.goto(server.url+'#return='+id.handle);
  }else{
    await p.goto(invite||server.url);await p.fill('#nickname',i?'阿岚':'小满');await p.tap('#enter');
  }
  await p.waitForFunction(()=>window.reveal&&duet().connected&&corner().frames>5);
  return p;
}
async function log(name){
  const rows=await onAll(p=>p.evaluate(()=>({rev:duet().revision,seat:duet().seat,
    mode:corner().mode,camera:corner().camera,audio:corner().audio,title:document.title,
    text:document.querySelector('#credits').textContent,...reveal()})));
  report.steps.push({name,rows});
  console.log(name,rows.map(r=>[r.rev,r.step,+r.seconds.toFixed(3),r.source]));
  for(const r of rows)assert.equal(r.title.includes('水晶球'),r.show);
  return rows;
}
async function snap(p,name){
  await p.screenshot({path:out+name+'.jpg',quality:95,timeout:9000});report.screens.push(name);
}
const prep=(p,op,arg)=>p.locator('#market [data-op="'+op+'"]'+(arg===undefined?'':'[data-arg="'+arg+'"]')+':visible').tap();
const wait=(p,selector,re)=>p.locator(selector).filter({hasText:re}).waitFor();
async function full(){
  a=await setup(0);await a.click('#ticket');const link=await a.getAttribute('#another','href');await a.click('#close');
  b=await setup(1,link);await both(()=>duet().live.every(Boolean));await sleep(1750);
  await log('会合');
  for(const [n,k] of [1,3,4,2,2,2].entries()){
    const p=n<3?b:a;
    await p.keyboard.press('Digit'+k);
    await p.waitForFunction(n=>duet().notes.length===n&&!corner().active&&!duet().pending,n+1);
    if(n===2)await b.waitForFunction(()=>Math.abs(corner().position[2]-125.94)<.005);
  }
  await both(()=>duet().notes.length===6);await snap(a,'duet');
  assert.deepEqual(a.state.notes.map(o=>[o.seat,o.bell]),[[1,0],[1,2],[1,3],[0,1],[0,1],[0,1]]);
  await a.click('#ticketGames');await b.click('#ticketGames');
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
  await log('三印');
  for(let k=0;k<2;k++){
    await a.click('#scrap');await a.click('[data-do=place][data-value=cat]');await a.click('[data-do=near]');
    await a.click('#commit');
    await a.waitForFunction(k=>yard().version===3+k&&!yard().busy,k);await a.click('#finishBuild');
  }
  await snap(a,'shop');
  await a.click('#way');await b.click('#way');await both(()=>eve().deck.every(Boolean));
  for(let k=0;k<3;k++){
    await a.click('#tug');await b.click('#tug');await both(()=>eve().playing);
    await a.waitForFunction(()=>eve().phase==='night'||!eve().playing,null,{timeout:35000});
    if(a.state.pocket.phase==='night')break;
    await log('灯光等待续看');
  }
  await both(()=>eve().phase==='night');await log('夜游');
  await sleep(940);await b.tap('#sound');assert.equal(await b.evaluate(()=>corner().audio.enabled),false);
  await a.click('#ticket');await a.click('#rideTicket');await b.click('#way');
  await a.tap('#punchIn');await both(()=>ride().checked[0]);await b.tap('#punchIn');await both(()=>ride().playing);
  console.log('发车');await a.waitForFunction(()=>ride().seconds>2);
  await a.tap('#shoot');await a.waitForFunction(()=>ride().counts.photos>0);
  for(let k=0;k<3;k++){
    await a.waitForFunction(()=>ride().seconds>79||!ride().playing,null,{timeout:135000});
    if(await a.evaluate(()=>ride().seconds>79))break;
    await log('列车等待续乘');
    await a.tap('#resumeBoth');await b.tap('#resumeBoth');await both(()=>ride().playing);
  }
  await snap(a,'arrival');
  if(record&&!keepsake)await onAll(film);
  await both(()=>reveal().waiting);
}
async function assisted(){
  [a,b]=await Promise.all([setup(0),setup(1)]);await both(()=>duet().live.every(Boolean));
  for(const [i,p] of pages.entries()){
    await p.click('#gear');await p.check(i?'#reduce':'#low');await p.click('#close');
  }
  if(record&&!keepsake){await onAll(film);await sleep(4900);}
  await a.click('#way');await a.waitForFunction(()=>reveal().ready[0]);
  await b.click('#ticket');await b.click('#returnRack');await both(()=>reveal().waiting);
}
async function restart(){
  const port=Number(new URL(server.url).port),t=Date.now();
  await server.close();await both(()=>!duet().connected);
  server=await start(port);await both(()=>duet().connected&&duet().live.every(Boolean));
  report.restartMs=Date.now()-t;
  const paused=await log('同库恢复');assert.ok(paused.every(o=>o.seconds===16&&!o.playing));
  await snap(a,'paused');await a.tap('#resumeSnow');await sleep(720);
  assert.equal(await b.evaluate(()=>reveal().playing),false);
  await b.tap('#resumeSnow');await both(()=>reveal().playing);await log('共同续看');
}
async function checkLayout(p,width,height,id){
  await p.setViewportSize({width,height});await sleep(620);
  const info=await p.evaluate(()=>({
    fields:['seeRail','seeBook','sound'].map(id=>{
      const el=document.getElementById(id),b=el.getBoundingClientRect();
      return [id,b.width,b.height,el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))];
    }),overflow:document.body.scrollWidth-innerWidth,step:reveal().step
  }));
  report.views.push({id,width,height,...info});
  await snap(p,id);
  assert.ok(!info.overflow&&info.fields.every(([,w,h,v])=>w>=44&&h>=44&&v));
}
async function journey(){
  if(west)await assisted();else await full();
  report.original=a.state.notes;
  report.items=a.state.town.items.map(({kind,x,z,r,packed})=>({kind,x,z,r,packed}));
  const balance=a.state.festival.balance;
  await log('悬雪');
  await snap(a,'first-a');await snap(b,'first-b');
  if(west){
    await a.waitForFunction(()=>reveal().paw>.53);await snap(a,'paw');
  }else{
    await sleep(650);await b.tap('#snowPearl');
  }
  await both(()=>reveal().step===0);
  const start=await log('触雪');
  assert.ok(start.every(o=>o.source===(west?'cat':1)));
  const until=k=>a.waitForFunction(k=>reveal().seconds>=k,k,{timeout:12500});
  await until(1.6);await snap(a,'melt');
  await until(4.12);await log('玻璃');
  await a.mouse.move(467,418);await a.mouse.down();
  for(let j=0;j<23;j++){
    await a.mouse.move(467+j*17,418-113*Math.sin(j*.146));await sleep(48);
  }
  await a.mouse.up();await b.waitForFunction(()=>reveal().strokeCount>2);await snap(b,'mist');
  for(const [k,id] of [[8.45,'hats'],[9.08,'wing'],[11.13,'platform'],[13.97,'town'],[16.05,'rail'],[17.93,'sky']]){
    await until(k);await log(id);await snap(a,id);
  }
  if(west)await restart();
  for(const [k,id] of [[20,'edge'],[22.98,'box'],[24.32,'key'],[26.49,'song'],[30.06,'echo'],[31.68,'quiet'],[34.03,'title']]){
    await until(k);await log(id);
    if(id!=='quiet')await snap(a,id);
    if(id==='song'||id==='title')await snap(b,id+'-b');
  }
  await both(()=>reveal().show);
  const rows=await log('题名');
  assert.deepEqual(a.state.notes,report.original);
  assert.equal(a.state.festival.balance,balance);
  for(const [i,row] of rows.entries()){
    assert.deepEqual(row.notes.map(n=>[n.seat,n.bell]),report.original.map(n=>[n.seat,n.bell]));
    assert.equal(row.audio.plucks,!west&&i?0:6);assert.equal(row.title,'两个人的水晶球');
    assert.ok(row.text.includes(a.state.players[0].name)&&row.text.includes(a.state.players[1].name));
    assert.equal(row.low,west&&!i);assert.equal(row.reduce,west&&!!i);
  }
  if(record&&!keepsake){
    await sleep(1280);
    report.clips=await onAll((p,i)=>cut(p,i?'b':'a',out));
  }
  await a.tap('#seeRail');if(!west)await a.waitForSelector('#landscapes img');
  await a.click('#landscapes button');
  await b.tap('#seeBook');await b.waitForSelector('#book [data-do=download]');await b.click('#book [data-do=close]');
  await checkLayout(b,390,844,'portrait');await checkLayout(a,844,390,'landscape');
  if(keepsake){
    await both(()=>window.keepsake().saved&&window.keepsake().opened);
    report.sealed=await onAll(p=>p.evaluate(()=>window.keepsake()));
    if(!west){
      await a.tap('#makeCard');await a.waitForSelector('#coverChoice option[value="train0"]',{state:'attached'});
      await a.selectOption('#coverChoice','train0');await a.waitForSelector('#exportCard:enabled');
      const download=a.waitForEvent('download');await a.tap('#exportCard');
      await (await download).saveAs(out+'train.png');await snap(a,'train-card');
    }
  }
  assert.deepEqual(report.errors,[]);assert.equal(report.external,0);
}
try{
  await journey();writeFileSync(out+'journey.json',JSON.stringify(report,null,2));console.log('pass',report.sha256);
}catch(e){
  for(const [i,p] of pages.entries())if(p)await snap(p,'failure-'+i).catch(()=>{});
  throw e;
}finally{
  for(const b of browsers)await b.close();await server.close();
}
