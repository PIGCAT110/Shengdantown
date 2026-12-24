import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';
const base='evidence/T06/',url=pathToFileURL(base+'index.html').href;
const load=name=>JSON.parse(readFileSync(base+name+'.json','utf8'));
const hash=name=>createHash('sha256').update(readFileSync(name)).digest('hex');
const trip=load('trip'),same=load('window'),sha256=hash('output/雪松镇-T06.html');
assert.equal(trip.sha256,sha256);assert.equal(same.sha256,sha256);
const sources=[...same.screens,...trip.screens].map(s=>s+'.jpg').sort();
assert.equal(trip.clips.length,6);
for(const c of trip.clips)assert.equal(hash(base+c.name+'.webm'),c.sha256);
const browser=await chromium.launch({channel:'msedge',headless:true});
const log={sha256,date:new Date().toISOString(),edge:browser.version(),offline:true,views:[],videos:[],errors:[],remote:[]};
const p=await browser.newPage({offline:true});
p.setDefaultTimeout(9000);p.on('pageerror',e=>log.errors.push(e.message));
p.on('request',q=>{if(/^https?:/.test(q.url()))log.remote.push(q.url());});
try{
  for(const [width,height] of [[1440,950],[844,390],[390,844]]){
    await p.setViewportSize({width,height});
    await p.goto(url);
    const result=await p.evaluate(async()=>{
      const root=document.documentElement,files=[];
      for(const el of document.querySelectorAll('#photos img')){
        await el.decode();files.push(el.getAttribute('src'));
      }
      return {files:files.sort(),overflow:root.scrollWidth-root.clientWidth};
    });
    assert.deepEqual(result.files,sources);assert.equal(result.overflow,0);
    await p.locator('#photos button').first().click();await p.keyboard.press('ArrowRight');
    assert.equal(await p.locator('dialog img').getAttribute('src'),'plaza.jpg');
    await p.click('#prev');await p.click('#prev');
    assert.equal(await p.locator('dialog img').getAttribute('src'),'resigned.jpg');
    await p.click('#close');await p.evaluate(()=>scrollTo(0,0));
    log.views.push({width,height,photos:sources.length,overflow:result.overflow});
    for(const kind of width===1440?['bake','sled','wire']:['wire']){
      await p.click('[data-track='+kind+']');
      await p.waitForFunction(k=>Array.from(document.querySelectorAll('video')).every(v=>v.readyState>=2&&v.currentSrc.includes(k)&&v.duration>4),kind);
      if(width===1440&&kind==='bake')await p.screenshot({path:base+'review.jpg',quality:92});
      await p.click('#rate');await p.click('#play');
      await p.waitForFunction(()=>Array.from(document.querySelectorAll('video')).every(v=>!v.paused&&v.playbackRate===.5&&v.currentTime>.18));
      await p.click('#play');await p.click('#rate');
      const moments=[];
      for(const fraction of [.12,.56,.86]){
        await p.evaluate(async f=>{
          const frames=Array.from(document.querySelectorAll('video')).map(v=>new Promise(resolve=>{
            const id=v.requestVideoFrameCallback((_,meta)=>{
              clearTimeout(limit);v.dataset.presented=meta.presentedFrames;v.dataset.media=meta.mediaTime;resolve();
            });
            const limit=setTimeout(()=>{v.cancelVideoFrameCallback(id);resolve();},2200);
          }));
          const s=document.querySelector('#seek');s.value=f*s.max;s.dispatchEvent(new Event('input'));
          await Promise.all(frames);
        },fraction);
        await p.waitForFunction(()=>Array.from(document.querySelectorAll('video')).every(v=>v.paused&&!v.seeking&&v.readyState>=2));
        const pair=await p.evaluate(()=>Array.from(document.querySelectorAll('video')).map(v=>{
          return {width:v.videoWidth,height:v.videoHeight,duration:v.duration,at:v.currentTime,
            presented:+v.dataset.presented,mediaTime:+v.dataset.media};
        }));
        assert.ok(Math.abs(pair[0].at-pair[1].at)<.09);
        for(const v of pair)assert.ok(v.presented>0&&Math.abs(v.mediaTime-v.at)<.10&&
          Math.abs(fraction*v.duration-v.at)<.10&&v.width===1280&&v.height===760,JSON.stringify(v));
        moments.push(pair);
      }
      log.videos.push({width,kind,moments});
    }
  }
  assert.deepEqual(log.errors,[]);assert.deepEqual(log.remote,[]);
  writeFileSync(base+'media.json',JSON.stringify(log,null,2)+'\n');
  console.log('passed',log.views,log.videos.map(m=>m.kind));
} finally{await browser.close();}
