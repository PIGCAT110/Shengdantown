import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

const recital=process.argv.includes('--t26'),rink=recital||process.argv.includes('--t25'),ridge=process.argv.includes('--t24');
const edition=recital?'T26':rink?'T25':ridge?'T24':'T23',port0=recital?4206:rink?4205:ridge?4204:4203;
const clip=recital?'recital.webm':rink?'waltz.webm':ridge?'descent.webm':'glide.webm',meta=edition.toLowerCase()+'-preview';
const base='evidence/'+edition+'/',read=name=>readFileSync(name,'utf8');
const digest=b=>createHash('sha256').update(b).digest('hex');
const build=read('output/雪松镇-'+edition+'.html'),sha256=digest(build);
const results={sha256,video:digest(readFileSync(base+'after/'+clip)),entries:[],errors:[],views:[]};
if(recital)results.reports=[];
for(const test of recital?['frames','switch','quality','stage','stage-pair','split','two','dance','sports','journey']:rink?['dance','practice','together','two','two-timing','sports','split','journey']:ridge?['split','solo','pair','race','sports','journey']:['sports','keyboard','journey']){
  const data=JSON.parse(read(base+'after/'+test+'.json'));
  assert.equal(sha256,data.sha256,test);assert.deepEqual(data.errors,[]);
  if(recital){
    assert.equal(data.external,0,test);results.reports.push(test);
    if(test==='stage')assert.ok(data.video.gap<200&&Math.abs(data.video.zero)<330);
    if(test==='stage-pair')assert.ok(data.hitTests.length>=5);
  }
}
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
  for(const port of [port0,port0+10]){
    const url='http://127.0.0.1:'+port+'/';
    const r=await fetch(url),html=await r.text();
    assert.equal(r.status,200);assert.equal(html.includes('<meta name="'+meta+'" content="temporary">'),port===port0);
    assert.equal(digest(html.replace(/<meta name="t2[3456]-preview"[\s\S]*?<\/script><\/head>/,'</head>')),sha256);
    const p=await browser.newPage();
    p.on('pageerror',e=>results.errors.push(e.message));
    await p.goto(url);await p.waitForSelector(port===port0?'#returns a':'#enter',{timeout:10000});
    assert.equal(await p.locator('head meta[name="'+meta+'"]').count(),port===port0?1:0);
    results.entries.push({url,status:r.status,entry:await p.innerText('#passType'),links:await p.locator('#returns a').count()});
    await p.close();
  }
  const page=await browser.newPage({offline:true});
  page.on('pageerror',e=>results.errors.push(e.message));
  page.on('request',q=>{if(q.url().startsWith('http'))results.errors.push(q.url());});
  await page.goto(pathToFileURL(resolve(base,'index.html')).href);
  for(const width of [1440,844,390,320]){
    await page.setViewportSize({width,height:width===844?390:850});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    for(const btn of await page.locator('[data-frame]').all()){
      await btn.click();
      await page.evaluate(async()=>{await Promise.all([...document.images].map(img=>img.decode()));});
    }
    if(recital){
      for(const link of await page.locator('a[href^="after/"],a[href^="before/"]').all()){
        const file=await link.getAttribute('href');
        assert.ok(readFileSync(base+file).length>1000,file);
      }
      if(width===1440||width===390){
        await page.evaluate(()=>scrollTo(0,0));
        await page.screenshot({path:base+'review-'+width+'.jpg',quality:91});
      }
    }
    results.views.push({width,groups:await page.locator('[data-frame]').count()});
  }
  results.playback=await page.evaluate(async()=>{
    const v=document.querySelector('video');
    v.muted=true;await v.play();
    await new Promise(ok=>v.requestVideoFrameCallback(()=>ok()));
    v.pause();
    return {url:v.currentSrc.split('/').pop(),duration:v.duration,width:v.videoWidth,height:v.videoHeight};
  });
  assert.equal(results.playback.url,clip);
  if(rink){
    results.jumps=[];
    for(const btn of await page.locator('[data-cue]').all()){
      await btn.click();await page.waitForFunction(()=>!document.querySelector('video').seeking);
      const v=await page.evaluate(()=>{
        const film=document.querySelector('video');film.pause();
        return [film.currentTime,document.getElementById('move').innerText];
      });
      results.jumps.push(v);
    }
    assert.equal(results.jumps.length,7);
    assert.ok(results.jumps.every((v,i,a)=>!i||a[i-1][0]<v[0]));
    assert.equal(new Set(results.jumps.map(v=>v[1])).size,7);
    assert.deepEqual(results.views.map(v=>v.groups),Array(4).fill(recital?6:5));
  }
  if(ridge){
    results.jumps=[];
    for(const btn of await page.locator('[data-jump]').all()){
      await btn.click();
      await page.waitForFunction(()=>!document.querySelector('video').seeking);
      const v=await page.evaluate(()=>{
        const el=document.querySelector('video');el.pause();
        return [el.currentTime,document.getElementById('red').innerText];
      });
      results.jumps.push(v);
    }
    assert.equal(results.jumps.length,8);
    assert.ok(results.jumps.every((v,i,a)=>!i||a[i-1][0]<v[0]));
    await page.locator('#plan').click();
    await page.waitForFunction(()=>!document.querySelector('video').seeking);
    results.seekAtCentre=await page.evaluate(()=>document.querySelector('video').currentTime);
    assert.ok(results.seekAtCentre>12&&results.seekAtCentre<25);
  }
  // File URLs have opaque origins. Use the same file as a local Blob for
  // pixel checks without changing Edge's security settings.
  const localClip=await page.evaluateHandle(()=>Object.assign(document.createElement('input'),{type:'file'}));
  await localClip.setInputFiles(resolve(base,'after/'+clip));
  results.media=await localClip.evaluate(async input=>{
    const v=document.createElement('video');
    v.muted=true;v.src=URL.createObjectURL(input.files[0]);
    await v.play();v.pause();
    const c=document.createElement('canvas');c.width=48;c.height=27;
    const ctx=c.getContext('2d',{willReadFrequently:true}),samples=[];
    for(let i=0;i<16;i++){
      const ready=new Promise(ok=>v.onseeked=ok);v.currentTime=(.5+i)*v.duration/16;await ready;
      ctx.drawImage(v,0,0,48,27);const p=ctx.getImageData(0,0,48,27).data;
      let dark=255,bright=0;
      for(let j=0;j<p.length;j+=4){dark=Math.min(dark,p[j]);bright=Math.max(bright,p[j]);}
      samples.push(bright-dark);
    }
    const data={duration:v.duration,size:[v.videoWidth,v.videoHeight],samples};
    URL.revokeObjectURL(v.src);
    return data;
  });
  if(recital){
    results.audio=await localClip.evaluate(async input=>{
      const context=new AudioContext();
      try{
        const buf=await context.decodeAudioData(await input.files[0].arrayBuffer());
        const samples=buf.getChannelData(0),levels=[];
        for(let block=0;block<8;block++){
          const start=Math.floor(block*buf.length/8),end=Math.floor((block+1)*buf.length/8);
          let total=0;
          for(let j=start;j<end;j++)total+=samples[j]**2;
          levels.push(+(Math.sqrt(total/(end-start))).toFixed(5));
        }
        return {duration:buf.duration,channels:buf.numberOfChannels,rate:buf.sampleRate,levels};
      }finally{await context.close();}
    });
    assert.ok(Math.abs(results.audio.duration-48)<.6&&results.audio.levels.every(v=>v>.0001));
  }
  assert.equal(results.media.duration,results.playback.duration);
  assert.deepEqual(results.media.size,[results.playback.width,results.playback.height]);
  assert.ok(results.media.duration>15&&results.media.samples.every(n=>n>48));
  assert.deepEqual(results.errors,[]);
  writeFileSync(base+'checks.json',JSON.stringify(results,null,2));
  console.log(results);
}finally{await browser.close();}
