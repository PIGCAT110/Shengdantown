import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
import {archive} from '../server/rooms.js';
import {installAudio} from './duet-sound.js';
import * as fair from '../server/fair.js';
import {make,key} from './winter-room.js';
const record=process.argv.includes('--record');
const out=record?'evidence/T12/extra/':'tmp/t12/extra/';
mkdirSync(out,{recursive:true});
const path=mkdtempSync('tmp/t12-')+'/ticket.sqlite';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const report={date:new Date().toISOString(),sha256:hash(readFileSync('output/雪松镇-T12.html')),
  source:'独立样本 · 规则完成六音并摆好两个未开业的建筑',delay:18,errors:[],external:0,
  browsers:[],screens:[],steps:[],clips:[],views:[]};
const start=port=>serve({port,path,delay:report.delay,fair:true});
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
const pages=[],browsers=[];
const w=make({after(){}},fair);w.music();
w.put({kind:'stage',x:32,z:39,r:0});w.put({kind:'cocoa',x:-35,z:33,r:0});
const db=archive(path);db.save(w.state());db.close();w.db.close();
let server=await start(0),a,b;
const both=f=>Promise.all(pages.map(p=>p.waitForFunction(f)));
const onAll=f=>Promise.all(pages.map(f));
async function setup(i){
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
  const id={room:key(1),secret:key(3+i),seat:i,name:'测试'+i,handle:key(21+i)};
  await p.addInitScript(id=>localStorage.setItem('cedar.v1.'+id.handle,JSON.stringify(id)),id);
  await p.goto(server.url+'#return='+id.handle);
  await p.waitForFunction(()=>window.reveal&&duet().connected&&corner().frames>5);
  return p;
}
async function snap(p,name){
  await p.screenshot({path:out+name+'.jpg',quality:95,timeout:9000});report.screens.push(name);
}
const prep=(p,op,arg)=>op==='back'?p.tap('#returnTown'):p.locator('#market [data-op="'+op+'"]'+(arg===undefined?'':'[data-arg="'+arg+'"]')+':visible').tap();
const wait=(p,selector,re)=>p.locator(selector).filter({hasText:re}).waitFor();

async function viewport(p,width,height,id){
  await p.setViewportSize({width,height});await sleep(470);
  const v=await p.evaluate(()=>{
    const panel=document.querySelector('dialog[open]');
    const btns=[...panel.querySelectorAll('button')].filter(e=>e.offsetWidth&&!e.disabled);
    return {id:panel.id,width:panel.clientWidth,scroll:panel.scrollWidth,vertical:panel.scrollHeight>panel.clientHeight,
      buttons:btns.length,min:Math.min(...btns.map(e=>e.offsetHeight))};
  });
  assert.ok(v.scroll<=v.width+1,JSON.stringify(v));report.views.push({sample:id,viewport:[width,height],...v});await snap(p,id);
}
async function plant(k){
  const v=a.state.town.version;
  await prep(a,'beside',k);await a.click('#commit');
  await a.waitForFunction(v=>yard().version>v&&!yard().busy,v);
  await a.tap('#finishBuild');await a.tap('#prep');
}
async function check(){
  [a,b]=await Promise.all([setup(0),setup(1)]);
  await both(()=>duet().live.every(Boolean));await sleep(1550);
  for(const p of pages)if(await p.isVisible('#ticketGames'))await p.tap('#ticketGames');else await p.tap('#prep');
  await viewport(a,390,844,'portrait');await viewport(b,844,390,'landscape');
  await prep(a,'start','cocoa');await prep(b,'yes');
  await prep(a,'cup',2);await wait(a,'#clue',/再试/);await prep(a,'cup',0);
  await prep(b,'sweet',1);await wait(b,'#clue',/再试/);await viewport(b,844,390,'miss');
  await prep(b,'sweet',0);await wait(a,'#counter',/1 \/ 3/);await viewport(a,390,844,'cocoa-portrait');
  await prep(a,'back');await a.locator('#market').waitFor({state:'hidden'});
  await a.tap('#prep');await prep(b,'start','cocoa');await prep(a,'yes');
  await wait(a,'#counter',/1 \/ 3/);
  for(const value of [1,2]){
    await prep(a,'cup',value);await prep(b,'sweet',value);
  }
  await wait(a,'#reward',/第 1 枚/);
  await onAll(p=>p.setViewportSize({width:1280,height:720}));
  await onAll(p=>prep(p,'album'));await plant('hearth');await plant('lounger');
  await prep(a,'tour','cocoa');await prep(b,'back');await sleep(1600);await snap(a,'booth');
  await a.tap('#scrap');await a.tap('[data-do=place][data-value=cocoa]');
  await a.waitForSelector('#exposure:not([hidden])');await snap(a,'preview');
  await a.tap('[data-do=invite]');
  await b.tap('#scrap');await b.tap('[data-do=pose]');
  await onAll(p=>p.waitForSelector('[data-do=download]:enabled'));
  assert.equal(a.state.memories.photos.at(-1).kind,'cocoa');
  for(const p of pages){
    const download=p.waitForEvent('download');await p.tap('[data-do=download]');
    const image=await download;const target=out+'portrait-'+(p===a?'a':'b')+'.jpg';
    await image.saveAs(target);report.steps.push({sha:hash(readFileSync(target)),bytes:readFileSync(target).length});
    await p.tap('[data-do=close]');
  }
  // Compare decoded pixels too. The two independent WebGL renderers can
  // differ slightly in their shadow edges even with identical scene data.
  report.comparison=await a.evaluate(async urls=>{
    const frames=[];
    for(const url of urls){
      const img=new Image();img.src=url;await img.decode();
      const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;
      const g=canvas.getContext('2d');g.drawImage(img,0,0);
      frames.push(g.getImageData(0,0,img.width,img.height));
    }
    const [f,h]=frames;
    if(f.width!==h.width||f.height!==h.height)throw Error('相片尺寸不同');
    let sum=0,peak=0,changed=0;
    for(let n=0;n<f.data.length;n+=4){
      let diff=0;
      for(let k=n;k<n+3;k++){
        const d=Math.abs(f.data[k]-h.data[k]);sum+=d;diff=Math.max(diff,d);
      }
      if(diff)changed++;peak=Math.max(peak,diff);
    }
    return {width:f.width,height:f.height,mae:sum/(3*f.width*f.height),peak,changed};
  },['a','b'].map(id=>'data:image/jpeg;base64,'+readFileSync(out+'portrait-'+id+'.jpg').toString('base64')));
  console.log('双座相片',report.comparison);
  assert.ok(report.comparison.mae<.5);
  assert.equal(a.state.memories.photos.at(-1).id,b.state.memories.photos.at(-1).id);
  await onAll(p=>p.tap('#prep'));await prep(a,'start','stage');await prep(b,'yes');
  await prep(a,'beat',0);await prep(a,'beat',2);
  await wait(b,'#clue',/光圈/);
  for(const n of [0,2]){
    const c=b.locator('[data-op=beat][data-arg="'+n+'"]');
    for(let tries=0;tries<5;tries++){
      await b.locator('[data-op=beat][data-arg="'+n+'"].lit').waitFor();
      await c.tap();await sleep(285);
      const r=b.state.festival.rounds.stage;
      if(r.count===1||r.echo.includes(n))break;
    }
  }
  await wait(b,'#role',/打鼓/);
  await viewport(b,390,844,'stage-portrait');
  await prep(b,'beat',1);await prep(b,'beat',3);await prep(a,'wide');await prep(a,'beat',1);await prep(a,'beat',3);
  await wait(a,'#reward',/第 2 枚/);
  await onAll(p=>prep(p,'album'));await plant('lamp');
  await prep(a,'tour','stage');await sleep(1600);await snap(a,'drummer');
  report.ledger=a.state.festival.ledger.map(({kind,delta})=>({kind,delta}));
  assert.equal(a.state.festival.balance,2);
}
try{
  await check();assert.deepEqual(report.errors,[]);assert.equal(report.external,0);
  writeFileSync(out+'checks.json',JSON.stringify(report,null,2));console.log('PASS',report.sha256);
}catch(e){
  for(const [i,p] of pages.entries())if(p)await snap(p,'failure-'+i).catch(()=>{});
  throw e;
}finally{
  for(const b of browsers)await b.close();await server.close();
}
