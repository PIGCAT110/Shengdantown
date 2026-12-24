import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
import {archive} from '../server/rooms.js';
import {advancePost} from '../server/post.js';
import walk from './walk.cjs';

const record=process.argv.includes('--record');
const out=record?'evidence/T07/':'tmp/t07/',file='output/雪松镇-T07.html';
const hash=data=>createHash('sha256').update(data).digest('hex');
const report={date:new Date().toISOString(),sha256:hash(readFileSync(file)),photos:{},screens:[],layout:[],browsers:[],errors:[],external:0,delay:32,checks:[]};
mkdirSync(out,{recursive:true});mkdirSync('tmp',{recursive:true});
const path=resolve(mkdtempSync('tmp/t07-'),'room.sqlite');
const start=port=>serve({port,path,delay:report.delay,memories:true});
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
const browsers=[],pages=[];
let server=await start(0),a,b,room,photoId,secret=false,collect=false;
const message='纸船靠岸，今晚的第九片雪。';
const ids=['station','opening','cat','snow','ice'];
let recordings=[];
report.clips=[];
async function film(name){
  if(!record)return;
  for(const [j,p] of pages.entries()){
    const id=name+'-'+(j?'b':'a');
    const finish=await walk.capture(p,'T07-'+id,p.viewportSize());
    recordings.push(async()=>{
      const {tmp,...video}=await finish(),data=readFileSync(tmp);
      writeFileSync(out+id+'.webm',data);
      report.clips.push({id,...video,sha256:hash(data)});
    });
  }
}
const cut=()=>Promise.all(recordings.splice(0).map(stop=>stop()));
async function check(test,label){
  const until=Date.now()+16000;
  while(!test()){if(Date.now()>until)throw Error(label);await sleep(55);}
}
const both=(test,label)=>check(()=>pages.every(p=>test(p.state)),label);
function pass(step){report.checks.push(step);console.log(step);}
async function setup(url,i){
  const browser=await chromium.launch({channel:'msedge',headless:true});browsers.push(browser);
  report.browsers.push(browser.version());
  const p=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true,deviceScaleFactor:1});
  p.setDefaultTimeout(18000);pages.push(p);
  p.on('pageerror',e=>{report.errors.push(e.message);console.log(e.stack?.slice(0,430));});
  p.on('console',m=>{if(m.type()==='error'||/WebGL: INVALID|Shader Error/.test(m.text())){
    console.log(m.text().slice(0,450));report.errors.push(m.text().slice(0,95));
  }});
  p.on('request',q=>{if(/^https?:/.test(q.url())&&!q.url().startsWith(server.url))report.external++;});
  p.on('websocket',ws=>{
    ws.on('framesent',e=>{
      const v=JSON.parse(e.payload);
      if(collect&&i===0&&v.type==='memories'&&['post','delegate','skip'].includes(v.op))p.sent=true;
      if(i===0&&e.payload.includes(message)&&v.op!=='post')secret=true;
    });
    ws.on('framereceived',e=>{
      const msg=JSON.parse(e.payload);
      if(collect&&i===1&&e.payload.includes(message))secret=true;
      if(msg.state)p.state=msg.state;
      if(msg.pocket)p.state.pocket=msg.pocket;
      if(msg.error){console.log('rejected',msg.type,msg.error);report.errors.push(msg.error);}
      if(msg.photo)p.shot=msg.photo;
    });
  });
  await p.goto(url);await p.fill('#nickname',i?'阿岚':'小满');await p.click('#enter');
  await p.waitForFunction(()=>window.yard&&duet().connected&&corner().frames>4);
  return p;
}
const waitFor=(p,selector,re)=>p.locator(selector).filter({hasText:re}).waitFor();
const cmd=(p,name,value)=>p.locator('#book [data-do="'+name+'"]'+(value===undefined?'':'[data-value="'+value+'"]')).tap();
const tab=(p,name)=>p.locator('#book [data-tab="'+name+'"]').tap();
const prep=(p,name,value)=>p.locator('#market [data-op="'+name+'"]'+(value===undefined?'':'[data-arg="'+value+'"]')+':visible').tap();
const work=(kind)=>meet(kind);
async function meet(kind){
  await prep(a,'start',kind);await prep(b,'yes');
  await both(s=>s.festival.active?.kind===kind,'挑战没有开始');
}
async function snap(p,name){
  if(await p.locator('#book[open] #exposure').count())await p.waitForSelector('#exposure:visible');
  await sleep(270);
  await p.screenshot({path:out+name+'.jpg',quality:94});
  report.screens.push(name);
}
async function layout(p,width,height,name){
  await p.setViewportSize({width,height});await sleep(380);
  const sizes=await p.evaluate(async()=>{
    const el=document.getElementById('book'),fields=[];
    for(const f of el.querySelectorAll('button,textarea,select'))if(f.clientHeight){
      f.scrollIntoView({block:'center'});
      const {x,y,width:w,height:h}=f.getBoundingClientRect();
      const hit=f.contains(document.elementFromPoint(x+w/2,y+h/2));
      fields.push([f.dataset.do||f.id||f.textContent,Math.round(w),Math.round(h),hit]);
    }
    el.scrollTop=0;
    return {fields,overflow:el.scrollWidth-el.clientWidth};
  });
  report.layout.push({width,height,name,...sizes});
  console.log(name,'overflow',sizes.overflow,'missed',sizes.fields.filter(a=>!a[3]||a[2]<44));
  await snap(p,name);
  await p.setViewportSize({width:1280,height:800});await sleep(280);
}
async function photo(p,kind,repeat=false){
  await check(()=>p.shot?.kind===kind,'照片没有送达 '+kind);
  await p.waitForSelector('#exposure:visible');
  const jpg=Buffer.from(await p.locator('#exposure').evaluate(img=>img.src.split(',')[1]),'base64');
  const stats=await p.locator('#exposure').evaluate(img=>[img.naturalWidth,img.naturalHeight]);
  assert.deepEqual(stats,[1200,800]);assert.ok(jpg.length>17000);
  const digest=hash(jpg);
  if(repeat)return digest;
  const save=p.waitForEvent('download');await cmd(p,'download');
  const raw=readFileSync(await (await save).path());assert.equal(hash(raw),digest);
  writeFileSync(out+kind+'.jpg',raw);
  report.photos[kind]={size:stats,sha256:digest,bytes:raw.length};
  if(kind==='ice')report.points=p.shot.points;
  return digest;
}
async function shoot(kind){
  if(kind==='cat')await film('together');
  if(record&&kind==='cat')await sleep(1060);
  await cmd(a,'face',1);await cmd(a,'invite');
  await both(s=>s.memories.invite?.kind===kind,'等邀请 '+kind);
  if(record&&kind==='cat')await sleep(1280);
  await b.click('#scrap');await cmd(b,'face',2);
  if(record&&kind==='cat')await sleep(1190);
  if(kind==='cat')await snap(b,'sitting');
  await cmd(b,'pose');
  await both(s=>s.memories.photos.at(-1)?.kind===kind,'合影 '+kind);
  await photo(a,kind);
  await check(()=>b.shot?.kind===kind,'乙座相册');
  assert.deepEqual(a.shot,b.shot);
  if(kind==='cat')photoId=a.shot.id;
  await snap(a,'album-'+kind);pass('两座取景一致 · '+kind);
  if(record&&kind==='cat'){await sleep(1600);await cut();}
  for(const p of pages)await cmd(p,'close');
}
async function restart(stage){
  const at=Date.now(),port=Number(new URL(server.url).port);
  await server.close();
  const db=archive(path),s=db.read(room);
  if(stage)db.save(advancePost(s,stage));
  db.close();
  server=await start(port);
  await both(o=>o.pair&&o.pair!==a.old&&o.pocket.phase===(stage||'day'),'重开服务');
  await Promise.all(pages.map(p=>p.waitForFunction(()=>duet().live.every(Boolean)&&duet().connected)));
  a.old=a.state.pair;
  report.checks.push('重开本机测试库 · '+(stage||'day')+' · '+(Date.now()-at)+' ms');
}
try{
  a=await setup(server.url,0);await a.click('#ticket');
  const invite=await a.getAttribute('#another','href');room=invite.split('=').at(-1);await a.click('#close');
  b=await setup(invite,1);
  await both(o=>o.pair,'会合');
  await b.click('#assist');await a.waitForFunction(()=>duet().notes.length===3);await a.click('#assist');
  await a.click('#ticketScrap');await b.click('#close');
  const started=Date.now(),developing=await a.locator('#exposure').isHidden();
  await cmd(a,'place','cat');await cmd(a,'place','snow');
  report.switchWhileDeveloping={developing,twoTapsMs:Date.now()-started};
  await a.waitForSelector('#exposure:visible');
  report.switchWhileDeveloping.firstPhotoMs=Date.now()-started;
  await snap(a,'desk');await tab(a,'album');await photo(a,'station');await tab(a,'post');await waitFor(a,'#leaf',/等邮差抵达/);
  pass('双端六音、到站照、邮局未解锁');
  await cmd(a,'work');await prep(a,'build');await a.click('[data-kind=shop]');await a.click('#commit');
  await b.click('#seeOther');await b.click('#commit');
  for(const p of pages){await p.waitForFunction(()=>yard().version===1&&!yard().busy);await p.click('#finishBuild');await p.click('#prep');}
  await meet('bake');
  for(let n=1;n<=3;n++){
    await prep(a,'snap');await prep(b,'snap');await both(s=>s.festival.rounds.bake.count===n,'压模');
  }
  await prep(a,'eye',1);await prep(b,'eye',2);
  await both(s=>s.festival.balance===1,'开店');
  for(const p of pages)await prep(p,'back');
  await a.click('#scrap');await tab(a,'album');await photo(a,'opening');await cmd(a,'close');
  for(const ver of [3,4]){
    await a.click('#scrap');await cmd(a,'place','cat');await cmd(a,'near');
    await a.click('#commit');await a.waitForFunction(v=>yard().version===v&&!yard().busy,ver);
    await a.click('#finishBuild');
  }
  await both(s=>s.memories.perch,'小橘落座');
  await a.click('#scrap');await cmd(a,'place','cat');await cmd(a,'visit');
  await a.waitForFunction(()=>corner().place===5&&corner().mode==='first'&&!corner().changing);
  await sleep(780);await snap(a,'bench');
  await a.click('#scrap');await cmd(a,'place','cat');await layout(a,390,844,'vertical');await shoot('cat');
  for(const p of pages)await p.click('#prep');
  await meet('sled');await prep(a,'spend');await prep(a,'pass');await prep(b,'yes');
  await both(s=>s.festival.stamps.length===2,'冰场');
  for(const p of pages){await prep(p,'tour','sled');await p.waitForFunction(()=>corner().pose.action==='ice'&&!corner().changing);}
  await film('drawing');
  await a.keyboard.down('w');await sleep(1300);await a.keyboard.down('a');await sleep(940);await a.keyboard.up('w');await sleep(640);await a.keyboard.up('a');
  await b.keyboard.down('d');await sleep(920);await b.keyboard.down('w');await sleep(1480);await b.keyboard.up('d');await sleep(950);await b.keyboard.up('w');
  await sleep(1370);await snap(b,'skating');
  await a.click('#scrap');await cmd(a,'place','ice');await shoot('ice');
  await cut();
  for(const p of pages)await p.click('#prep');
  await work('wire');
  await prep(a,'walk','snow');await prep(a,'slack');await prep(a,'hang','snow');
  for(const p of pages){await prep(p,'assist');await prep(p,'plug','join');}
  await both(s=>s.festival.stamps.length===3,'三印');
  for(const p of pages)await prep(p,'tour','wire');
  await a.click('#scrap');await cmd(a,'place','snow');await cmd(a,'pot',2);
  await both(s=>s.memories.pot===2,'红锅');
  await cmd(a,'close');await sleep(790);await snap(a,'town-snow');
  await a.click('#scrap');await shoot('snow');
  pass('正常筹备从 0 到 3 印，邮差抵达');
  await a.click('#scrap');await tab(a,'post');await b.click('#scrap');await tab(b,'post');
  const bench=a.state.town.items.find(o=>o.kind==='bench'),before=JSON.stringify(b.state.pocket);
  collect=true;
  await film('letter');
  if(record)await sleep(1120);
  await a.selectOption('#to',bench.id);await a.selectOption('#gift',photoId);
  if(record)await sleep(1040);
  await a.fill('#noteText',message);
  await sleep(650);assert.ok(!a.sent&&!secret);
  await snap(a,'writing');await snap(b,'unaware');
  if(record)await sleep(1320);
  await cut();
  await layout(a,844,390,'horizontal');await layout(b,390,844,'post-mobile');
  await cmd(a,'post');await waitFor(a,'#leaf',/等灯亮/);
  assert.ok(a.sent);assert.equal(JSON.stringify(b.state.pocket),before);
  assert.ok(!(await b.locator('body').innerText()).includes(message));await snap(a,'sealed');
  await cmd(b,'skip');await waitFor(b,'#leaf',/先不寄。/);await cmd(b,'delegate');await waitFor(b,'#leaf',/雪松镇邮差/);
  await snap(b,'delegate');await cmd(a,'close');await cmd(b,'close');
  await a.click('#openBuild');await a.click('#bag');await a.click('[data-item="'+bench.id+'"]');
  await a.click('#store');await a.click('#commit');await both(s=>!s.memories.perch,'收椅');
  await a.click('#finishBuild');await a.click('[data-time="2"]');await sleep(520);
  assert.equal(b.state.pocket.inbox,null);assert.ok(!secret);
  a.old=a.state.pair;await restart();
  assert.equal(a.state.pocket.out.location,'站台邮筒');
  assert.equal(b.state.pocket.inbox,null);assert.ok(!secret);
  pass('草稿未外送，寄件、收起与重连无串座，切换雪夜仍未拆封');
  await b.click('#scrap');await tab(b,'album');await cmd(b,'see',photoId);
  const copy=await photo(b,'cat',true);
  report.restored={sameImage:copy===report.photos.cat.sha256,sha256:copy};
  assert.ok(report.restored.sameImage);
  await snap(b,'archive');await cmd(b,'close');
  await restart('night');await b.click('#scrap');await tab(b,'post');
  await waitFor(b,'#leaf',/代收的邮筒/);await snap(b,'clue');await cmd(b,'guide');await waitFor(b,'#leaf',/站台邮筒/);
  assert.ok(!secret&&!b.state.pocket.inbox.body);collect=false;
  await cmd(b,'lead');await b.waitForFunction(()=>corner().place===10);
  await b.click('#scrap');await tab(b,'post');await cmd(b,'read');await waitFor(b,'#leaf',/纸船靠岸/);
  await b.waitForSelector('#exposure:visible');await snap(b,'read');
  await check(()=>a.state.pocket.out.status==='read','收件回执');
  assert.deepEqual(a.state.pocket.out,{status:'read'});
  await cmd(b,'close');await restart('train');
  await a.click('#scrap');await tab(a,'post');await waitFor(a,'#leaf',/甲座/);await snap(a,'train');
  await cmd(a,'read');await waitFor(a,'#leaf',/雪松镇邮差/);
  pass('测试房推进夜晚、列车时段，夜游代收、收件人读回、未拆入座及代写署名');
  assert.deepEqual(report.errors,[]);assert.equal(report.external,0);
  assert.ok(ids.every(k=>report.photos[k]));
  assert.equal(report.sha256,hash(readFileSync(file)));
  assert.ok(report.layout.every(o=>o.overflow===0&&o.fields.every(f=>f[2]>=44&&f[3])));
  writeFileSync(out+'journey.json',JSON.stringify(report,null,2));
  console.log('OK',report.sha256,report.restored);
}catch(e){
  for(const [i,p] of pages.entries()){
    await p.screenshot({path:'tmp/fail07-'+i+'.jpg'}).catch(()=>{});
    console.log('seat',i,await p.evaluate(()=>[...document.querySelectorAll('dialog[open]')].map(o=>o.id)).catch(()=>null));
  }
  throw e;
}finally{
  await cut().catch(()=>{});
  for(const b of browsers)await b.close();
  await server.close();
}
