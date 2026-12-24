import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const dir='evidence/T07/';
const hash=name=>createHash('sha256').update(readFileSync(name)).digest('hex');
const input=JSON.parse(readFileSync(dir+'journey.json')),skip=JSON.parse(readFileSync(dir+'skip.json'));
const sha256=hash('output/雪松镇-T07.html');
assert.equal(input.sha256,sha256);assert.equal(skip.sha256,sha256);
for(const clip of input.clips)assert.equal(clip.sha256,hash(dir+clip.id+'.webm'));
for(const [name,o] of Object.entries(input.photos))assert.equal(o.sha256,hash(dir+name+'.jpg'));
assert.equal(input.restored.sha256,input.photos.cat.sha256);
const edge=await chromium.launch({channel:'msedge',headless:true});
const report={date:new Date().toISOString(),sha256,edge:edge.version(),views:[],films:[],errors:[],external:0};
try{
  const p=await edge.newPage({offline:true});
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>report.errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.external++;});
  await p.goto(pathToFileURL(resolve(dir+'index.html')).href);
  const selector='#mainPhoto img';
  for(const [width,height] of [[1440,960],[844,390],[390,844]]){
    await p.setViewportSize({width,height});
    await p.locator('details').evaluate(el=>el.open=true);
    const count=await p.evaluate(async()=>{
      for(const img of document.images)await img.decode();
      return new Set(Array.from(document.images,i=>i.src)).size;
    });
    assert.equal(count,26);
    const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.equal(overflow,0);
    await p.locator('details').evaluate(el=>el.open=false);
    for(const id of ['cat','ice','snow','opening','station']){
      const info=await p.locator(selector).evaluate(async img=>{await img.decode();return [img.src,img.naturalWidth,img.naturalHeight];});
      assert.ok(info[0].endsWith('/'+id+'.jpg'));assert.deepEqual(info.slice(1),[1200,800]);await p.click('#next');
    }
    if(width===1440){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:dir+'gallery.jpg',quality:95});}
    report.views.push({width,height,count,overflow});
  }
  await p.setViewportSize({width:1300,height:830});
  for(const [n,group] of ['together','drawing','letter'].entries()){
    await p.locator('#reels button').nth(n).click();
    await p.waitForFunction(g=>Array.from(document.querySelectorAll('video')).every(v=>v.currentSrc.includes(g)&&v.readyState>=2),group);
    if(!n)await p.click('#speed');
    await p.click('#play');
    await p.waitForFunction(()=>Array.from(document.querySelectorAll('video')).every(v=>!v.paused&&v.playbackRate===.5&&v.currentTime>.25));
    await p.click('#play');
    const info=await p.evaluate(()=>Array.from(document.querySelectorAll('video'),v=>[v.videoWidth,v.videoHeight,v.duration,v.paused]));
    for(const [i,[w,h,d,paused]] of info.entries()){
      const actual=input.clips.find(c=>c.id===group+(i?'-b':'-a'));
      assert.equal(w,1280);assert.equal(h,800);assert.ok(paused);assert.ok(Math.abs(d-actual.duration)<.1);
    }
    const samples=[];
    for(const t of [.12,.5,.87]){
      const data=await p.evaluate(f=>{
        const movies=Array.from(document.querySelectorAll('video'));
        const slider=document.querySelector('#scrub');
        const target=Math.min(...movies.map(m=>m.duration))*f;
        const frames=movies.map(v=>new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>reject(Error('未呈帧')),6000);
          const frame=(now,meta)=>{
            if(Math.abs(meta.mediaTime-target)<.11){clearTimeout(timer);resolve([meta.mediaTime,meta.width,meta.height]);}
            else v.requestVideoFrameCallback(frame);
          };
          v.requestVideoFrameCallback(frame);
        }));
        slider.value=f*1000;slider.dispatchEvent(new Event('input'));
        return Promise.all(frames);
      },t);
      assert.ok(data.every(([time,w,h])=>time>0&&w===1280&&h===800));samples.push(data);
    }
    report.films.push({group,info,samples});
  }
  assert.deepEqual(report.errors,[]);assert.equal(report.external,0);
  writeFileSync(dir+'media.json',JSON.stringify(report,null,2));
  console.log('OK',report.views,report.films.map(j=>j.group));
}finally{await edge.close();}
