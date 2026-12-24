import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
import {installAudio} from './duet-sound.js';
import {film,cut} from './ride-film.js';

const record=process.argv.includes('--record'),fault=process.argv.includes('--fault'),popup=process.argv.includes('--window');
const root=process.argv.includes('--recheck')?'tmp/t09-recheck/':record?'evidence/T09/':'tmp/t09/';
const out=root+(fault?'west/':popup?'pair/':'east/'),file='output/雪松镇-T09.html';
const hash=data=>createHash('sha256').update(data).digest('hex');
const report={date:new Date().toISOString(),sha256:hash(readFileSync(file)),screens:[],layout:[],browsers:[],
  errors:[],forcedOffline:[],external:0,delay:fault?88:30,steps:[],clips:[]};
mkdirSync(out,{recursive:true});mkdirSync('tmp',{recursive:true});
const path=mkdtempSync('tmp/t09-')+'/room.sqlite';
const start=port=>serve({port,path,delay:report.delay,ride:true});
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
const browsers=[],pages=[];
let server=await start(0),a,b,read=false,disconnecting=false;
const text='松枝上挂着你挑的那盏小灯。',viewport={width:1280,height:720};
async function setup(url,i,second){
  const browser=second?browsers[0]:await chromium.launch({channel:'msedge',headless:true});
  if(!second){browsers.push(browser);report.browsers.push(browser.version());}
  const p=second||await browser.newPage({viewport,hasTouch:true,deviceScaleFactor:1});
  p.setDefaultTimeout(32000);pages.push(p);if(!second)await installAudio(p);
  p.on('pageerror',e=>{report.errors.push(e.message);console.log(e.stack?.slice(0,380));});
  p.on('console',m=>{if(m.type()==='error'||/WebGL: INVALID|Shader Error/.test(m.text())){
    if(i===1&&disconnecting&&m.text().startsWith("WebSocket connection to '"+server.url.replace('http:','ws:')+"station'")&&
       m.text().endsWith('net::ERR_INTERNET_DISCONNECTED')){
      report.forcedOffline.push(m.text());return;
    }
    console.log(m.text().slice(0,360));report.errors.push(m.text().slice(0,95));
  }});
  p.on('request',q=>{if(/^https?:/.test(q.url())&&!q.url().startsWith(server.url))report.external++;});
  p.on('websocket',ws=>{
    ws.on('framereceived',e=>{
      const m=JSON.parse(e.payload);
      if(i===1&&!read&&e.payload.includes(text))report.errors.push('提前下发正文');
      if(m.state)p.state=m.state;
      if(m.pocket)p.state.pocket=m.pocket;
      if(m.error){console.log('rejected',m.type,m.error);report.errors.push(m.error);}
    });
  });
  if(!second)await p.goto(url);
  await p.fill('#nickname',i?'阿岚':'小满');await p.click('#enter');
  await p.waitForFunction(()=>window.eve&&duet().connected&&corner().frames>4);
  return p;
}
const prep=(p,op,arg)=>p.locator('#market [data-op="'+op+'"]'+(arg===undefined?'':'[data-arg="'+arg+'"]')+':visible').tap();
const book=(p,op,arg)=>p.locator('#book [data-do="'+op+'"]'+(arg===undefined?'':'[data-value="'+arg+'"]')+':visible').tap();
const wait=(p,selector,re)=>p.locator(selector).filter({hasText:re}).waitFor();
const both=f=>Promise.all(pages.map(p=>p.waitForFunction(f)));
async function snap(p,name,delay=250){
  if(delay)await sleep(delay);
  await p.screenshot({path:out+name+'.jpg',quality:94,timeout:9000});
  report.screens.push(name);
}
async function log(name){
  const rows=await Promise.all(pages.map(p=>p.evaluate(()=>({rev:duet().revision,live:duet().live,
    place:corner().place,cam:corner().camera,mode:corner().mode,...ride()}))));
  report.steps.push({name,rows});console.log(name,rows.map(o=>[o.rev,o.step,o.seconds,o.scene,o.mail]));
}
async function restart(){
  const at=Date.now(),port=Number(new URL(server.url).port);
  await server.close();await both(()=>!duet().connected);
  server=await start(port);
  await both(()=>duet().connected&&duet().live.every(Boolean));
  (report.restarts??=[]).push(Date.now()-at);
}
async function layout(p,width,height,name,selector){
  await p.setViewportSize({width,height});await sleep(530);
  const layout=await p.evaluate(selector=>{
    const fields=[];
    for(const f of document.querySelectorAll(selector))if(f.clientHeight){
      const {x,y,width:w,height:h}=f.getBoundingClientRect();
      const hit=f.contains(document.elementFromPoint(x+w/2,y+h/2));
      fields.push([f.id,Math.round(w),Math.round(h),hit]);
    }
    return {fields,overflow:document.body.scrollWidth-innerWidth};
  },selector);
  report.layout.push({width,height,name,...layout});
  console.log(name,layout);await snap(p,name);
  await p.setViewportSize(viewport);await sleep(230);
}
async function prepare(){
  a=await setup(server.url,0);await a.click('#ticket');
  const invite=await a.getAttribute('#another','href');
  let second;
  if(popup){
    const next=a.context().waitForEvent('page');
    await a.click('#another');second=await next;await second.waitForURL(invite);
    assert.equal(await second.evaluate(()=>window.opener),null);
  }
  await a.click('#close');
  b=await setup(invite,1,second);await both(()=>duet().live.every(Boolean));
  await a.click('#assist');await b.waitForFunction(()=>duet().notes.length===3);await b.click('#assist');
  await a.click('#ticketGames');await b.click('#ticketGames');
  await prep(a,'start','wire');await prep(b,'yes');
  if(!fault){await prep(a,'walk','snow');await prep(a,'slack');await prep(a,'hang','snow');}
  for(const p of pages){await prep(p,'assist');await prep(p,'plug','join');}
  await wait(a,'#reward',/第 1 枚/);await prep(a,'album');await prep(b,'album');
  await prep(b,'start','sled');await prep(a,'yes');await prep(b,'spend');await prep(b,'pass');await prep(a,'yes');
  await wait(b,'#reward',/第 2 枚/);
  for(const p of pages)await prep(p,'back');
  if(!fault&&!popup){
    await a.click('#scrap');await book(a,'place','snow');await book(a,'pot',2);
    await wait(a,'#leaf',/合影/);
    await a.click('#book [data-tab="post"]');await a.selectOption('#to','snow');await a.fill('#noteText',text);
    await book(a,'post');await wait(a,'#leaf',/等灯亮/);await book(a,'close');
    await b.click('#scrap');await b.click('#book [data-tab="post"]');await book(b,'delegate');
    await wait(b,'#leaf',/等灯亮/);await book(b,'close');
  }
  await a.click('#openBuild');
  if(fault)await a.click('#nextPlot');
  await a.click('[data-kind="shop"]');if(fault)await a.click('#rotate');await a.click('#commit');
  await b.waitForFunction(()=>yard().previews[0]?.offer);
  await b.click('#seeOther');await b.click('#commit');
  for(const p of pages){
    await p.waitForFunction(()=>yard().version===1&&!yard().busy);await p.click('#finishBuild');await p.click('#prep');
  }
  await prep(a,'start','bake');await prep(b,'yes');
  for(let j=1;j<=3;j++){
    await prep(a,'snap');await prep(b,'snap');
    if(j<3)await wait(a,'#counter',new RegExp(j+' / 3'));else await a.locator('[data-op="eye"]').first().waitFor();
  }
  await prep(a,'eye',1);await prep(b,'eye',fault?2:1);
  for(const p of pages)await wait(p,'#reward',/第 3 枚/);
  await log('三印');assert.equal(b.state.pocket.inbox,null);
  console.log('三印齐');
  if(!fault&&!popup){
    for(const p of pages)await prep(p,'album');
    await prep(a,'fire',0);await prep(b,'yes');
    for(const p of pages){
      await wait(p,'#reward',/烟花/);await prep(p,'back');
    }
    for(const k of [0,1]){
      await a.click('#scrap');await book(a,'place','cat');await book(a,'near');
      await a.click('#commit');
      await a.waitForFunction(k=>yard().version===3+k&&!yard().busy,k);await a.click('#finishBuild');
    }
    await a.click('#scrap');await book(a,'place','cat');await book(a,'invite');
    await wait(b,'#scrap',/来合影/);await b.click('#scrap');await book(b,'pose');
    for(const p of pages){
      await wait(p,'#leaf',/相册/);await book(p,'close');
      await p.click('#ticket');await p.click('#placesMenu');await p.click('#place-11');
      await p.waitForFunction(()=>corner().pose.action==='ice'&&!corner().changing);
    }
    await Promise.all([a.keyboard.down('w'),b.keyboard.down('w')]);await sleep(1490);
    await a.keyboard.down('a');await b.keyboard.down('d');await sleep(1290);
    for(const p of pages)await p.keyboard.up('w');
    // Wait for both skaters to coast to rest before the invitation fixes the drawing.
    await sleep(790);await a.keyboard.up('a');await b.keyboard.up('d');await sleep(2800);
    await a.click('#scrap');await book(a,'place','ice');await book(a,'invite');
    await wait(b,'#scrap',/来合影/);await b.click('#scrap');await book(b,'pose');
    for(const p of pages){await wait(p,'#leaf',/相册/);await book(p,'close');}
    await log('三印、照片、烟花');
  }else{
    for(const p of pages)await prep(p,'back');
  }
  await a.click('#way');await b.click('#way');await both(()=>eve().deck.every(Boolean));
  await a.click('#tug');await b.click('#tug');await both(()=>eve().phase==='night');
  await log('夜游');await sleep(1030);
  if(popup){
    const shop=a.state.town.items.find(o=>o.kind==='shop');
    await a.click('#openBuild');await a.click('#bag');await a.click('[data-item="'+shop.id+'"]');
    await a.waitForFunction(()=>!!yard().previews[0]&&!yard().busy);await a.click('#nextPlot');
    await a.waitForFunction(()=>yard().previews[0].o.x<0&&!yard().busy&&!corner().changing);
    await a.click('#rotate');await a.click('#commit');
    await b.waitForFunction(()=>!!yard().previews[0]?.offer);
    await b.click('#seeOther');await b.click('#commit');
    await both(()=>yard().version===3&&!yard().busy);
    for(const p of pages)await p.click('#finishBuild');
    await log('开业后搬店');
  }
  if(fault){
    await b.click('#gear');await b.check('#reduce');await b.check('#low');await b.click('#close');await b.click('#sound');
  }
}
async function until(sec,p=a){
  await p.waitForFunction(t=>ride().playing&&ride().seconds>=t,sec,{timeout:26000});
}
async function pic(sec,name,p=a){
  await until(sec,p);await snap(p,name,0);await log(name);
}
async function trip(){
  await a.click('#ticket');await a.click('#rideTicket');
  await b.click('#way');
  if(popup)for(const p of pages)await p.selectOption('#preference',p.state.memories.photos.find(o=>o.kind==='opening').id);
  if(!fault&&!popup){
    for(const [p,kind] of [[a,'cat'],[b,'ice']]){
      const pick=p.state.memories.photos.find(o=>o.kind===kind);
      await p.selectOption('#preference',pick.id);await p.waitForSelector('#still img:visible');
    }
  }
  await snap(a,'ticket');await layout(a,390,844,'ticket-tall','#punchIn,#preference,#backTown');
  await layout(b,844,390,'ticket-wide','#punchIn,#preference,#backTown');
  await a.tap('#punchIn');await both(()=>ride().checked[0]);
  assert.equal(a.state.pocket.phase,'night');
  await snap(b,'one');
  if(fault){
    disconnecting=true;await b.context().setOffline(true);
    await a.waitForFunction(()=>!duet().live[1]&&!ride().checked.some(Boolean));
    await snap(a,'lost');const then=Date.now();
    await b.context().setOffline(false);await both(()=>duet().live.every(Boolean)&&duet().connected);
    report.offlineMs=Date.now()-then;disconnecting=false;
    await a.tap('#punchIn');await both(()=>ride().checked[0]);
  }else{
    await a.tap('#punchIn');await both(()=>!ride().checked.some(Boolean));await log('撤票');
    await a.tap('#punchIn');await both(()=>ride().checked[0]);
  }
  if(record&&!popup){await Promise.all(pages.map(film));await sleep(5260);}
  await b.tap('#punchIn');await both(()=>ride().playing);
  report.plan=a.state.ride.plan;assert.deepEqual(report.plan,b.state.ride.plan);
  if(popup){
    assert.equal(report.plan.shots[0].moved,true);
    assert.deepEqual(report.plan.shots[0].seats,[0,1]);
    assert.equal(report.plan.shots[1].kind,'ice');
  }else if(fault){
    assert.deepEqual(report.plan.shots.map(x=>x.kind),['shop','ice','snow']);
    assert.deepEqual(report.plan.sparks,[-1]);assert.equal(report.plan.rink,null);
  }else{
    assert.deepEqual(report.plan.shots.map(x=>x.kind),['cat','ice','shop']);
    assert.deepEqual(report.plan.sparks,[0]);assert.equal(a.state.festival.balance,0);
    assert.ok(report.plan.rink.strokes.every(n=>n>1.5));
  }
  console.log('发车',report.plan.shots.map(x=>x.kind));
  await pic(-3.5,'enter');await pic(-1.6,'ramp');await pic(.7,'inside');
  if(!fault&&!popup){
    assert.equal(b.state.pocket.inbox.guide.name,'乙座');
    assert.equal(a.state.pocket.inbox.guide.name,'甲座');
    read=true;await b.tap('#envelope');await wait(b,'#seatMail',/松枝上/);
    await snap(b,'mail');await b.tap('#fold');assert.equal(a.state.pocket.out.status,'read');
  }
  await pic(5.95,'depot');
  await pic(9.1,'west');
  if(fault){
    await restart();await both(()=>!ride().playing&&ride().step===2);
    await snap(a,'paused');await log('中途重开');
    await a.tap('#resumeBoth');await both(()=>ride().checked[0]);await sleep(670);
    assert.ok(!a.state.ride.play);await b.tap('#resumeBoth');await both(()=>ride().playing);
    report.afterRestart=await a.evaluate(()=>ride().seconds);
    assert.deepEqual(a.state.ride.plan,report.plan);
    await until(9.2);
  }
  await a.mouse.move(562,375);await a.mouse.down();await a.mouse.move(706,405,{steps:5});await a.mouse.up();
  await a.mouse.click(648,361);await b.waitForFunction(()=>ride().counts.point>0);await snap(b,'point');
  const pan=await Promise.all(pages.map(p=>p.evaluate(()=>ride().pan)));
  assert.ok(pan[0].x!==0&&pan[1].x===0);report.pan=pan;await a.tap('#recenter');
  await pic(16.64,'memory1');
  if(popup){
    await layout(a,390,844,'seat-tall','#whistle,#shoot,#sound');
    await layout(b,844,390,'seat-wide','#whistle,#shoot,#sound');
  }
  await pic(21,'first-mid');await pic(23,'first-end',b);
  await pic(29,'north');await pic(36,'bend');await pic(39.72,'memory2');
  await until(42);await b.click('#whistle');await both(()=>ride().counts.horn===1);
  await pic(43.4,'sound');await pic(46.02,'second-mid',b);
  await pic(51.85,'extra');await pic(55,'extra-end');
  await pic(58.15,'plaza');await pic(60.86,'spark');
  if(popup)await b.keyboard.press('b');
  await a.tap('#shoot');await a.waitForFunction(()=>ride().counts.photos>0);
  await pic(62.27,'glow',b);await pic(68.84,'home');
  await pic(75.66,'station');await pic(79.82,'stop');await pic(81.88,'out');await pic(84.65,'walk');
  await both(()=>ride().step===12&&!ride().active&&corner().place===10);
  await sleep(1180);await snap(a,'bell');await log('回站');
  if(!popup){
    await snap(b,'partner-bell',0);
    for(const row of report.steps.at(-1).rows){
      assert.ok(Math.hypot(row.cam[0],row.cam[2])<130.5,'站台跟拍镜头穿进停靠的车厢');
    }
  }
  if(popup){await b.waitForSelector('#finishBuild');await snap(b,'back-to-build');await b.tap('#finishBuild');}
  if(record&&!popup)report.clips=await Promise.all(pages.map((p,i)=>cut(p,i?'seat-b':'seat-a',out)));
  if(fault){
    assert.equal(await b.evaluate(()=>corner().audio.horns),0);
    assert.ok(await b.evaluate(()=>corner().reduce&&corner().low));
  }
  if(!fault&&!popup){
    assert.equal(a.state.pocket.inbox.status,'sealed');assert.equal(b.state.pocket.inbox.status,'read');
    assert.ok(!JSON.stringify(a.state).includes(text));
  }
  await a.click('#ticket');await a.tap('#rideAlbum');await a.waitForSelector('#landscapes a');
  await snap(a,'album');await a.click('#landscapes button');await a.click('#close');
  await a.keyboard.press('v');await a.waitForFunction(()=>corner().mode==='first'&&!corner().changing);await snap(a,'first');
  await a.click('#map');await a.waitForFunction(()=>corner().mode==='map'&&!corner().changing);await snap(a,'map');
  await restart();await both(()=>ride().step===12&&!ride().playing);
  await a.click('#ticket');await a.tap('#rideAlbum');await a.waitForSelector('#landscapes a');
  const photo=a.locator('#landscapes img').first();
  report.shot=await photo.evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight];});
  assert.deepEqual(report.shot,[1280,720]);
  for(const row of report.steps.at(-1).rows)assert.ok(row.maxGrip.every(m=>m>0&&m<.05));
  assert.ok(report.layout.every(k=>!k.overflow&&k.fields.every(p=>p[3])));
}
try{
  await prepare();await trip();
  assert.deepEqual(report.errors,[]);assert.equal(report.external,0);assert.equal(hash(readFileSync(file)),report.sha256);
  writeFileSync(out+'journey.json',JSON.stringify(report,null,2));
  console.log('OK',report.sha256);
}catch(error){
  for(const [i,p] of pages.entries()){
    console.log(i,await p.evaluate(()=>({body:document.body.innerText.slice(-320),state:window.ride?.()})).catch(()=>null));
    await p.screenshot({path:'tmp/t09-fail-'+i+'.jpg',timeout:2800}).catch(()=>{});
  }
  throw error;
}finally{for(const browser of browsers)await browser.close();await server.close();}
