import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
import {preview} from '../scripts/try-t19.js';
import {preview as hearthNight} from '../scripts/try-t22.js';
import {preview as night} from '../scripts/try-t21.js';
import {preview as winter} from '../scripts/try-t20.js';
import {baseline,out} from './device-edge.js';

const hearth=process.argv.includes('--t22'),solstice=hearth||process.argv.includes('--t21'),noel=solstice||process.argv.includes('--t20');
assert.ok(noel||process.argv.includes('--t19'));
const current=hearth&&!baseline;
const bytes=readFileSync(current?'output/雪松镇-T22.html':solstice?'output/雪松镇-T21.html':noel?'output/雪松镇-T20.html':'output/雪松镇-T19.html');
const digest=b=>createHash('sha256').update(b).digest('hex');
const report={sha256:digest(bytes),errors:[],tabs:[]};
const app=await serve({hearth:current,solstice,noel,clay:true,together:true,preview:current?hearthNight:solstice?night:noel?winter:preview,path:':memory:',port:0});
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
  const p=await browser.newPage({viewport:{width:1440,height:810}});
  p.context().on('page',q=>q.on('pageerror',e=>report.errors.push(e.message)));
  await p.goto(app.url);
  const links=p.locator('#returns a');
  assert.equal(await links.count(),2);
  await p.screenshot({path:out+'preview.jpg',quality:96});
  const pages=[];
  for(let i=0;i<2;i++){
    const created=p.context().waitForEvent('page');
    if(hearth&&i)await pages[0].evaluate(()=>{
      let last=0,prev=0;
      const frames=window.entryFrames={gaps:[],hidden:false,events:[],started:performance.timeOrigin};
      if(window.PerformanceObserver?.supportedEntryTypes.includes('longtask')){
        const observer=new PerformanceObserver(list=>{
          for(const row of list.getEntries())frames.events.push({kind:'task',at:row.startTime,ms:row.duration});
        });
        observer.observe({type:'longtask'});frames.observer=observer;
      }
      function run(t){
        if(document.hidden)frames.hidden=true;
        const now=performance.now();
        if(last)frames.gaps.push(+(t-last).toFixed(1));
        if(last&&(now-prev>50||t-last>50))frames.events.push({kind:'frame',at:prev,ms:now-prev,stamp:t-last});
        prev=now;
        last=t;
        if(!frames.done)requestAnimationFrame(run);
      }
      document.addEventListener('visibilitychange',()=>{if(!frames.done)frames.hidden=true;},{once:true});
      requestAnimationFrame(run);
    });
    if(i)await pages[0].click('#pair-mate');else await links.first().click();
    const q=await created;
    pages.push(q);
    await q.waitForFunction(()=>window.duet&&duet().connected&&corner().frames>15&&corner().residents?.scene?.synced,null,{timeout:90000});
    const s=await q.evaluate(()=>({seat:duet().seat,at:corner().place,people:corner().residents.people,
      tally:corner().residents.total,dogs:corner().residents.dogs,stage:corner().residents.scene.kids}));
    report.tabs.push(s);
    assert.equal(s.seat,i);assert.equal(s.at,noel?5:21);assert.equal(s.dogs,3);assert.equal(s.people,10);assert.equal(s.tally,19);
  }
  if(hearth){
    report.entry=await pages[0].evaluate(()=>{
      const f=window.entryFrames;f.done=true;f.observer?.disconnect();
      return {hidden:f.hidden,frames:f.gaps.length,peak:Math.max(0,...f.gaps),over100:f.gaps.filter(gap=>gap>100).length,
        events:f.events,started:f.started,slow:f.gaps.filter(gap=>gap>50),first:townMeter().firstFrameMs};
    });
  }
  if(hearth){
    Object.assign(report.entry,await pages[1].evaluate(()=>({
      arrival:townMeter().firstFrameMs,origin:performance.timeOrigin,warm:townMeter().warmMs
    })));
    assert.ok(report.entry.frames>0);
  }
  for(const q of pages)q.setDefaultTimeout(10000);
  await Promise.all(pages.map(q=>q.waitForSelector('#pairMenu')));
  const [a,b]=pages;
  await b.setViewportSize({width:390,height:844});
  if(noel){
    const advance='#light [aria-pressed=true]';
    await a.click(advance);
    await a.waitForFunction(()=>corner().light<.001&&eve().star===0);
    await b.waitForFunction(()=>corner().light>1.999&&eve().star===1);
    await b.screenshot({path:out+'portrait.jpg',quality:96});
    await Promise.all(pages.map(async q=>{
      await q.click('#ticket');await q.click('#placesMenu');await q.click('#place-2');
      await q.waitForFunction(()=>corner().place===2&&!corner().changing);
    }));
    await b.click(advance);
    await b.waitForFunction(()=>corner().light<.001&&eve().star===0);
    await b.click(advance);
    await b.waitForFunction(()=>Math.abs(corner().light-1)<.001);
    await Promise.all(pages.map(q=>q.waitForFunction(()=>duet().live.every(Boolean)&&corner().residents.scene.synced)));
    report.bakery=await Promise.all(pages.map(q=>q.evaluate(()=>({
      position:corner().position,partner:corner().other,time:corner().time,step:eve().step
    }))));
    const [x,y]=report.bakery;
    assert.equal(x.step,y.step);
    assert.notEqual(x.time,y.time);
    for(const [a,b] of [[x,y],[y,x]])assert.ok(Math.hypot(a.partner[0]-b.position[0],a.partner[1]-b.position[2])<.17);
  }else{
    await a.click('#play-focus');
    await a.waitForFunction(()=>corner().vFov<37);
  }
  await a.waitForTimeout(630);
  await Promise.all(pages.map((q,i)=>q.screenshot({path:out+'arrival-'+i+'.jpg',quality:96})));
  await b.click('#ticket');
  for(const role of ['kids','dogs','chat'])await b.waitForSelector('#find-'+role);
  await b.screenshot({path:out+'ticket.jpg',quality:96});
  assert.deepEqual(report.errors,[]);
  report.buttons=true;
  console.log(hearth?{peak:report.entry.peak,arrival:report.entry.arrival,slow:report.entry.slow,hidden:report.entry.hidden}:report);
  writeFileSync(out+'preview.json',JSON.stringify(report,null,2));
}finally{await browser.close();await app.close();}
