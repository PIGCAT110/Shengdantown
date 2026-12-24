import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';

const root='evidence/T05/',hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex');
const data=n=>JSON.parse(readFileSync(root+n+'.json','utf8'));
const log=data('yard'),normal=data('concert'),file='output/雪松镇-T05.html';
const browser=await chromium.launch({channel:'msedge',headless:true});
const report={date:new Date().toISOString(),edge:browser.version(),sha256:hash(file),views:[],errors:[],external:[]};
const watch=p=>p.on('pageerror',e=>report.errors.push(e.message));
async function offline(){
  for(const x of [normal,log]){
    assert.equal(x.sha256,report.sha256);assert.deepEqual(x.errors,[]);assert.equal(x.external,0);
    for(const v of x.layouts){assert.ok(v.bothApproaches);assert.deepEqual(v.layout.missing,[]);}
  }
  assert.equal(log.clips.length,2);
  for(const c of log.clips)assert.equal(c.sha256,hash(root+c.name+'.webm'));
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  watch(p);
  p.on('request',q=>{if(/^https?:/.test(q.url()))report.external.push(q.url());});
  await p.context().setOffline(true);
  await p.goto(pathToFileURL(resolve(root+'index.html')).href);
  await p.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>v.readyState>=2));
  await p.locator('#still').evaluate(im=>im.decode());
  await p.screenshot({path:root+'gallery.jpg',quality:90});
  const links=await p.locator('a').evaluateAll(a=>a.map(el=>el.href).filter(u=>u.startsWith('file:')));
  for(const path of links)assert.ok(existsSync(fileURLToPath(path)),path);
  report.links=links.length;
  report.clips=await p.locator('video').evaluateAll(vs=>vs.map(v=>({duration:v.duration,width:v.videoWidth,height:v.videoHeight})));
  for(const [i,v] of report.clips.entries()){
    assert.ok(Math.abs(log.clips[i].duration-v.duration)<.12);
    assert.ok(v.width>0&&v.height>0);
  }
  report.samples=[];
  for(const value of [100,500,900]){
    await p.locator('#seek').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'));},value);
    await p.waitForFunction(n=>[...document.querySelectorAll('video')].every(v=>
      v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime/v.duration-n/1000)<.02),value);
    report.samples.push(await p.locator('video').evaluateAll(vs=>vs.map(v=>v.currentTime)));
  }
  await p.click('#speed');await p.click('#play');
  await p.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>!v.paused&&v.playbackRate===.5&&v.currentTime>v.duration*.92));
  await p.click('#play');await p.click('#speed');
  assert.ok(await p.locator('video').evaluateAll(vs=>vs.every(v=>v.paused&&v.playbackRate===1)));
  const expected=[...normal.screens,...log.screens].sort();
  for(const [width,height] of [[1440,900],[844,390],[390,844]]){
    await p.setViewportSize({width,height});
    const seen=[],groups=p.locator('#groups button');
    for(let i=0;i<await groups.count();i++){
      await groups.nth(i).click();
      const thumbs=p.locator('#thumbs button');
      for(let j=0;j<await thumbs.count();j++){
        await thumbs.nth(j).click();
        const [name,overflow]=await p.evaluate(async()=>{
          const im=document.getElementById('still');await im.decode();
          return [im.getAttribute('src').split('/').at(-1).split('.')[0],document.documentElement.scrollWidth-innerWidth];
        });
        assert.equal(overflow,0,name);seen.push(name);
      }
    }
    assert.deepEqual(seen.sort(),expected);
    const photo=()=>p.getAttribute('#still','src'),last=await photo();
    await p.click('#next');assert.notEqual(last,await photo());
    await p.keyboard.press('ArrowLeft');assert.equal(last,await photo());
    report.views.push({width,height,photos:seen.length,overflow:0});
  }
  await p.close();
  console.log('offline',report.clips,report.views);
}
async function windows(){
  const app=await serve({port:0,path:':memory:',build:true});
  const ctx=await browser.newContext({viewport:{width:1280,height:760}});
  ctx.on('page',watch);
  const join=async(p,name,first)=>{
    await p.fill('#nickname',name);await p.click(first?'#practice':'#enter');
    await p.waitForFunction(()=>window.yard&&yard().editing&&duet().connected&&!corner().changing&&corner().frames>3);
  };
  try{
    const a=await ctx.newPage();await a.goto(app.url);await join(a,'小满',true);
    await a.click('#partnerPlan');
    const page=ctx.waitForEvent('page');await a.click('#another');
    const b=await page;await join(b,'阿岚',false);
    for(const p of [a,b])await p.waitForFunction(()=>duet().live.every(Boolean)&&yard().sample);
    const seats=await Promise.all([a,b].map(p=>p.evaluate(()=>duet().seat)));
    assert.deepEqual(seats,[0,1]);assert.notEqual(a.url(),b.url());
    await a.bringToFront();await a.waitForSelector('#panel',{state:'hidden'});
    await a.click('[data-kind=shop]');
    await a.waitForFunction(()=>yard().previews[0]&&!yard().busy&&!corner().changing);
    const pin=await a.evaluate(()=>yard().pins[0]);
    // Grab the roof, outside the 46 px ground marker. A horizontal drag keeps
    // the original height offset instead of jumping the footprint up the screen.
    const x=pin.base.x,y=pin.base.y-65;
    await a.mouse.move(x,y);await a.mouse.down();await a.mouse.move(x+95,y,{steps:9});await a.mouse.up();
    await a.waitForTimeout(450);
    const delta=await a.evaluate(b=>{const m=yard().marker;return [m.x-b.x,m.y-b.y].map(Math.round);},pin.base);
    console.log('roof drag',delta);
    assert.ok(Math.abs(delta[0]-95)<16&&Math.abs(delta[1])<14);
    await b.waitForFunction(()=>yard().previews[0]?.step>0);
    await a.click('#drop');
    for(const p of [a,b])await p.waitForFunction(()=>yard().previews.every(o=>!o)&&yard().version===0);
    await b.bringToFront();await b.click('[data-kind=shop]');await b.click('#visit');
    await b.waitForFunction(()=>!yard().editing&&corner().mode==='follow'&&!corner().changing);
    await a.bringToFront();await a.click('[data-kind=lamp]');
    await a.waitForFunction(()=>yard().previews[0]?.o.kind==='lamp'&&!yard().busy);
    const target=()=>a.evaluate(()=>{
      const {x,y}=yard().companion,el=document.elementFromPoint(x,y);
      return {x,y,tag:el?.tagName,id:el?.id};
    });
    let mate=await target();console.log('initial hit',mate);
    if(mate.tag!=='CANVAS'){
      await a.click('#zoomOut');await a.waitForFunction(()=>!corner().changing);
      mate=await target();
    }
    assert.equal(mate.tag,'CANVAS');
    await a.mouse.click(mate.x,mate.y);await a.waitForTimeout(450);
    const issue=await a.innerText('#hint');console.log('occupied',mate,issue,await a.evaluate(()=>yard().previews[0]?.o));
    assert.match(issue,/旅客站在这里/);assert.ok(await a.isDisabled('#commit'));
    const spot=await a.evaluate(()=>yard().previews[0].o);
    await b.bringToFront();await b.keyboard.down('w');
    try{
      await a.waitForFunction(()=>!document.getElementById('commit').disabled,null,{timeout:7000});
    }finally{await b.keyboard.up('w');}
    assert.deepEqual(await a.evaluate(()=>yard().previews[0].o),spot);
    report.footprint={x:spot.x,z:spot.z,issue,freeAfterWalk:true};
    await a.click('#drop');await b.bringToFront();await b.click('#ticket');await b.click('#leave');
    await b.waitForSelector('#returns a');
    const returns=await b.locator('#returns a').count();assert.equal(returns,2);
    await b.locator('#returns a').filter({hasText:'乙座'}).click();
    await b.waitForFunction(()=>window.yard&&yard().sample&&duet().seat===1&&duet().live.every(Boolean));
    await a.waitForFunction(()=>duet().live.every(Boolean)&&yard().version===0);
    report.sameProfile={seats,returns,recovered:1,roofDrag:delta,afterCancel:0};
    console.log('same browser',report.sameProfile);
  }finally{await ctx.close();await app.close();}
}
try{
  await offline();await windows();assert.deepEqual(report.errors,[]);assert.deepEqual(report.external,[]);
  assert.equal(hash(file),report.sha256);writeFileSync(root+'media.json',JSON.stringify(report,null,2)+'\n');
}finally{await browser.close();}
