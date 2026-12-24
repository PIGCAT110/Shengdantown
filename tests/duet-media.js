import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';
import {buildSync} from 'esbuild';
import {serve} from '../server/t04.js';

const root='evidence/T04/',file='output/雪松镇-T04.html';
const text=path=>readFileSync(path,'utf8');
const hash=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
const data=JSON.parse(text(root+'duet.json')),fault=JSON.parse(text(root+'recovery.json'));
const report={sha256:hash(file),screens:[],links:0,viewports:[],videos:[],errors:[]};
for(const log of [data,fault]){
  assert.equal(log.sha256,report.sha256);
  assert.deepEqual(log.errors,[]);
  assert.equal(log.externalRequests,0);
  for(const {id,sha256} of log.clips)assert.equal(hash(root+id+'.webm'),sha256);
  for(const {pair} of log.states)if(pair.length===2)assert.deepEqual(pair[0].notes,pair[1].notes);
  report.screens.push(...log.screens);
}
assert.equal(data.clips.length,2);
const browser=await chromium.launch({channel:'msedge',headless:true});
async function review(){
  const p=await browser.newPage({offline:true,viewport:{width:1440,height:900}});
  p.on('pageerror',e=>report.errors.push(e.message));
  await p.goto(pathToFileURL(root+'index.html').href);
  const links=await p.locator('a').evaluateAll(a=>a.map(e=>e.href).filter(u=>u.startsWith('file:')));
  for(const href of links)assert.ok(existsSync(fileURLToPath(href)),href);
  report.links=links.length;
  const photos=await p.locator('img').evaluateAll(async list=>{
    await Promise.all(list.map(im=>im.decode()));return list.length;
  });
  assert.equal(photos,12);report.images=photos;
  for(const id of report.screens)assert.ok(await p.evaluate(async id=>{
    const img=new Image();img.src=id+'.jpg';await img.decode();return img.naturalWidth>0;
  },id));
  await p.waitForFunction(()=>Array.from(document.querySelectorAll('video')).every(v=>Number.isFinite(v.duration)));
  for(const [id,name] of [['a','host'],['b','guest']]){
    const meta=await p.locator('#'+id).evaluate(async v=>{
      const samples=[];
      for(const t of [.1,.5,.95]){
        const ready=new Promise(ok=>v.addEventListener('seeked',ok,{once:true}));
        v.currentTime=t*v.duration;await ready;
        samples.push([v.currentTime,v.readyState]);
      }
      return {duration:v.duration,width:v.videoWidth,height:v.videoHeight,samples};
    });
    assert.equal(meta.width,1280);assert.equal(meta.height,760);
    assert.ok(meta.samples.every(s=>s[1]>=2));
    assert.ok(Math.abs(meta.duration-data.clips.find(c=>c.id===name).duration)<.12);
    report.videos.push({name,...meta});
  }
  await p.locator('#scrub').evaluate(s=>{s.value=4;s.dispatchEvent(new Event('input'));});
  await p.waitForFunction(()=>!a.seeking&&!b.seeking&&Math.abs(b.currentTime-4)<.1);
  await p.click('#play');await p.waitForFunction(()=>a.currentTime>4.3&&b.currentTime>4.3);
  await p.click('#speed');await p.waitForFunction(()=>a.playbackRate===.5&&b.playbackRate===.5);
  await p.click('#play');await p.waitForFunction(()=>a.paused&&b.paused);
  report.controls=['seek','play','half-speed','pause'];
  await p.locator('audio').evaluate(a=>a.play());
  await p.waitForFunction(()=>document.querySelector('audio').ended);
  const end=await p.locator('audio').evaluate(a=>a.currentTime);
  assert.ok(Math.abs(end-data.audio.seconds)<.2);
  report.audio={seconds:end,sha256:hash(root+'bells.webm')};
  for(const [width,height] of [[1440,900],[844,390],[390,844]]){
    await p.setViewportSize({width,height});
    const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.equal(overflow,0);report.viewports.push({width,height,overflow});
    if(width===1440)await p.screenshot({path:root+'gallery.jpg',quality:89});
  }
  await p.goto(pathToFileURL(file).href);
  assert.match(await p.locator('#boardingNotice').textContent(),/启动雪松镇-T04\.cmd/);
  report.localFileHint=true;
  await p.close();
  console.log('media',report.images,report.links,report.audio.seconds);
}
// Rebuild the shared scene in memory, without changing the measured T03 file.
async function legacy(){
  const path='output/雪松镇-T03-精细版.html';
  const old=hash(path);
  const code=buildSync({entryPoints:['src/corner/main.js'],bundle:true,minify:true,write:false,
    format:'iife',target:'es2022',legalComments:'none'}).outputFiles[0].text;
  const html=text('src/corner/page.html').replace('__STYLE__',()=>text('src/corner/style.css'))
    .replace('__CODE__',()=>code.replace(/<\/script/gi,'<\\/script'));
  const p=await browser.newPage({offline:true});
  p.on('pageerror',e=>report.errors.push(e.message));
  await p.setContent(html);
  await p.waitForFunction(()=>window.corner?.().frames>2);
  assert.equal(await p.locator('#places button').count(),20);
  await p.keyboard.press('v');await p.waitForFunction(()=>corner().mode==='follow'&&!corner().changing);
  await p.keyboard.press('1');await p.waitForFunction(()=>corner().audio.tones===1&&!corner().active);
  report.t03=await p.evaluate(()=>({mode:corner().mode,tones:corner().audio.tones,networkGame:!!window.duet}));
  assert.equal(report.t03.networkGame,false);
  assert.equal(hash(path),old);report.t03.archive=old;
  await p.close();
  console.log('legacy',report.t03);
}
// Use the actual second-window link and return list within one profile.
async function windows(){
  const app=await serve({port:0,path:':memory:'});
  const ctx=await browser.newContext();
  ctx.on('page',p=>p.on('pageerror',e=>report.errors.push(e.message)));
  const join=async(p,name)=>{
    await p.fill('#nickname',name);await p.click('#enter');
    await p.waitForFunction(()=>window.duet?.().connected&&corner().frames>2);
  };
  try{
    const a=await ctx.newPage();await a.goto(app.url);
    await join(a,'小满');await a.click('#assist');
    assert.equal(await a.locator('#places button').count(),19);
    assert.equal(await a.locator('#place-16').count(),0);
    const page=ctx.waitForEvent('page');await a.click('#another');
    const b=await page;await join(b,'阿岚');
    for(const p of [a,b])await p.waitForFunction(()=>duet().phase==='duet');
    assert.equal(await a.evaluate(()=>duet().seat),0);assert.equal(await b.evaluate(()=>duet().seat),1);
    assert.notEqual(a.url(),b.url());
    await b.click('#ticket');await b.click('#leave');await b.waitForSelector('#returns a');
    await a.waitForFunction(()=>duet().phase==='pause');
    assert.equal(await b.locator('#returns a').count(),2);
    await b.locator('#returns a').filter({hasText:'乙座'}).click();
    await b.waitForFunction(()=>window.duet?.().seat===1&&duet().phase==='duet');
    await a.waitForFunction(()=>duet().phase==='duet');
    report.sameProfile={seats:[0,1],returns:2,recovered:1,places:19};
    console.log('entry',report.sameProfile);
  }finally{await ctx.close();await app.close();}
}
try{
  await review();await legacy();await windows();
  assert.deepEqual(report.errors,[]);
  assert.equal(hash(file),report.sha256);
  writeFileSync(root+'media.json',JSON.stringify(report,null,2)+'\n');
}finally{await browser.close();}
