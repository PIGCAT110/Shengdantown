import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
import {installAudio} from './duet-sound.js';
import {film,cut} from './eve-film.js';

const record=process.argv.includes('--record'),fault=process.argv.includes('--fault'),popup=process.argv.includes('--window');
const out=record?'evidence/T08/':'tmp/t08/',file='output/雪松镇-T08.html';
const hash=data=>createHash('sha256').update(data).digest('hex');
const report={date:new Date().toISOString(),sha256:hash(readFileSync(file)),screens:[],layout:[],browsers:[],
  errors:[],forcedOffline:[],external:0,delay:fault?88:30,steps:[],clips:[]};
mkdirSync(out,{recursive:true});mkdirSync('tmp',{recursive:true});
const path=mkdtempSync('tmp/t08-')+'/room.sqlite';
const start=port=>serve({port,path,delay:report.delay,eve:true});
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
const browsers=[],pages=[];
let server=await start(0),a,b,read=false,disconnecting=false;
const text='松枝上挂着你挑的那盏小灯。',viewport={width:1280,height:720};
async function setup(url,i,second){
  const browser=second?browsers[0]:await chromium.launch({channel:'msedge',headless:true});
  if(!second){browsers.push(browser);report.browsers.push(browser.version());}
  const p=second||await browser.newPage({viewport,hasTouch:true,deviceScaleFactor:1});
  p.setDefaultTimeout(23000);pages.push(p);if(!second)await installAudio(p);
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
    place:corner().place,...eve()}))));
  report.steps.push({name,rows});console.log(name,rows.map(o=>[o.rev,o.step,o.seconds,o.gaps,o.inbox]));
}
async function restart(){
  const at=Date.now(),port=Number(new URL(server.url).port);
  await server.close();await both(()=>!duet().connected);
  server=await start(port);
  await both(()=>duet().connected&&duet().live.every(Boolean));
  report.restartMs=Date.now()-at;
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
  if(!fault&&!popup)await snap(a,'three');
  await b.tap('#marketTower');await b.waitForFunction(()=>eve().onDeck);
  await prep(a,'back');await a.click('[data-time="2"]');
  assert.equal(a.state.pocket.phase,'day');assert.equal(b.state.pocket.phase,'day');
  await a.click('#ticket');await a.tap('#ticketTower');await both(()=>eve().deck.every(Boolean));
  await log('登楼');
}
async function journey(){
  await sleep(750);await snap(a,'balcony');
  await layout(a,390,844,'portrait','#tug,#down,#sound');
  await layout(b,844,390,'landscape','#tug,#down,#sound');
  if(record){await Promise.all(pages.map(film));await sleep(5680);}
  await b.tap('#tug');await both(()=>eve().held[1]);await sleep(record?1820:1250);
  await snap(b,'waiting');await log('单绳等待');
  await b.tap('#tug');await both(()=>!eve().held.some(Boolean));await sleep(820);await log('撤回');
  await a.tap('#tug');await both(()=>eve().held[0]);await sleep(1050);await snap(a,'left');await log('甲先拉');
  await b.tap('#tug');await both(()=>eve().playing);
  for(const [t,name] of [[.01,'both'],[1.68,'street'],[4.38,'shop'],[6.63,'lake'],[8.72,'snow'],[10.99,'tiers'],[11.78,'dark'],[13.59,'star']]){
    await a.waitForFunction(t=>eve().seconds>=t,t,{timeout:8000});
    await snap(a,name,0);await log(name);
  }
  await both(()=>eve().phase==='night'&&corner().place===5);
  await sleep(1150);await snap(a,'night');await log('广场');
  if(record)report.clips=await Promise.all(pages.map((p,i)=>cut(p,i?'seat-b':'seat-a',out)));
  assert.equal(a.state.pocket.inbox.status,'sealed');assert.equal(b.state.pocket.inbox.status,'sealed');
  await layout(a,390,844,'night-mobile','#way,#prep,#openBuild,#scrap,#view,#map,#ticket,#stick,#photo');
  await b.tap('#way');await wait(b,'#leaf',/倒扣/);await snap(b,'hint');
  await book(b,'guide');await book(b,'lead');
  await b.waitForFunction(()=>corner().place===17&&!corner().changing);
  await snap(b,'delivery');await b.click('#way');read=true;await book(b,'read');
  await wait(b,'#leaf',/松枝上/);await snap(b,'letter');await book(b,'close');
  assert.equal(a.state.pocket.out.status,'read');assert.ok(!JSON.stringify(a.state).includes(text));
  await a.tap('#ticket');await snap(a,'stroll');await a.tap('#stationWalk');
  await a.waitForFunction(()=>corner().place===10);
  await a.keyboard.down('w');await sleep(960);await a.keyboard.up('w');
  await log('未拆信去站台');assert.equal(a.state.pocket.inbox.status,'sealed');
  const previous=await a.evaluate(()=>yard().version);
  await a.click('#openBuild');await a.click('#nextPlot');await a.waitForFunction(()=>!corner().changing);
  await a.click('[data-kind="lamp"]');await a.click('#commit');
  await Promise.all(pages.map(p=>p.waitForFunction(v=>yard().version===v+1&&
    yard().items.some(o=>o.kind==='lamp'&&!o.packed)&&!yard().busy,previous)));
  await a.click('#finishBuild');await log('补建');
  for(const p of pages)assert.equal(p.state.festival.balance,1);
  await restart();await log('重开夜游');
  assert.equal(b.state.pocket.inbox.body,text);assert.equal(a.state.pocket.inbox.status,'sealed');
  assert.equal(b.state.pocket.phase,'night');assert.equal(a.state.pocket.phase,'night');
}
async function faults(){
  await b.click('#down');
  await b.waitForFunction(()=>!eve().onDeck&&corner().place===13);
  await b.click('#gear');await b.check('#reduce');await b.check('#low');await b.click('#close');
  await b.click('#sound');
  await a.click('#tug');await both(()=>eve().held[0]);await log('同伴在楼下');
  disconnecting=true;await b.context().setOffline(true);
  await a.waitForFunction(()=>!duet().live[1]&&!eve().held.some(Boolean));
  await log('单绳断开');await snap(a,'lost');
  const rejoin=Date.now();
  await b.context().setOffline(false);await both(()=>duet().live.every(Boolean)&&duet().connected);
  disconnecting=false;report.returnMs=Date.now()-rejoin;
  await b.click('#way');await both(()=>eve().deck.every(Boolean)&&!eve().held.some(Boolean));
  await log('原座重连');
  await b.click('#tug');await both(()=>eve().held[1]);await a.keyboard.press('e');
  await both(()=>eve().seconds>=4.1);
  await log('灯街后停服');await snap(a,'second-shop',0);
  await restart();
  await both(()=>eve().step===1&&!eve().playing&&!eve().held.some(Boolean));
  await log('同库恢复');await snap(a,'paused');
  await b.tap('#tug');await both(()=>eve().held[1]);await sleep(1290);
  assert.equal(a.state.eve.play,null);await a.tap('#tug');await both(()=>eve().playing);
  await both(()=>eve().seconds>8.7);
  await log('松枝线路');await snap(b,'pine',0);
  await both(()=>eve().seconds>13);
  await snap(b,'reduced-star',0);
  await both(()=>eve().phase==='night');
  await log('无信夜游');await snap(b,'quiet');
  for(const p of pages){
    assert.equal(p.state.pocket.inbox,null);
    assert.equal(p.state.festival.ledger.length,3);
    assert.equal(p.state.festival.balance,1);
    assert.equal(await p.evaluate(()=>eve().snow),false);
    assert.equal(await p.evaluate(()=>eve().star),1);
  }
  assert.equal(await b.evaluate(()=>eve().tolls),0);
  assert.ok(await b.evaluate(()=>corner().reduce&&corner().low));
  assert.equal(await a.evaluate(()=>eve().tolls),4);
  await a.keyboard.press('v');await a.waitForFunction(()=>corner().mode==='first'&&!corner().changing);
  await snap(a,'first');
  await a.click('#map');await a.waitForFunction(()=>corner().mode==='map'&&!corner().changing);
  await snap(a,'map');
}
async function oneBrowser(){
  await b.tap('#tug');await both(()=>eve().held[1]);await sleep(980);await a.tap('#tug');
  await both(()=>eve().playing);
  await both(()=>eve().phase==='night'&&corner().place===5);
  await log('同浏览器双窗到夜游');
  assert.equal(browsers.length,1);
  assert.deepEqual(await Promise.all(pages.map(p=>p.evaluate(()=>duet().seat))),[0,1]);
  for(const p of pages){
    assert.equal(p.state.pocket.inbox,null);
    assert.equal(await p.evaluate(()=>eve().tolls),3);
  }
}
try{
  await prepare();
  if(popup)await oneBrowser();else if(fault)await faults();else await journey();
  assert.deepEqual(report.errors,[]);assert.equal(report.external,0);assert.equal(hash(readFileSync(file)),report.sha256);
  writeFileSync(out+(popup?'window':fault?'recovery':'journey')+'.json',JSON.stringify(report,null,2));
  console.log('OK',report.sha256);
}catch(error){
  for(const [i,p] of pages.entries()){
    console.log(i,await p.evaluate(()=>({body:document.body.innerText.slice(-300),state:window.eve?.()})).catch(()=>null));
    await p.screenshot({path:'tmp/t08-fail-'+i+'.jpg',timeout:2500}).catch(()=>{});
  }
  throw error;
}finally{for(const browser of browsers)await browser.close();await server.close();}
