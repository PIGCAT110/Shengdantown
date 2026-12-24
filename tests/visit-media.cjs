'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');

const dir='evidence/T02/';
const file='output/雪松镇-T02.html';
const hash=data=>createHash('sha256').update(data).digest('hex');
const digest=path=>hash(fs.readFileSync(path));
const sha256=digest(file);
const check={sha256,tracks:{},gallery:[],errors:[],network:[]};
async function video(p,key,r){
  const path=dir+key+'.webm';
  assert.equal(digest(path),r.sha256);
  await p.goto(pathToFileURL(path).href);
  await p.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
  const data=await p.evaluate(()=>{
    const v=document.querySelector('video');v.pause();v.controls=false;
    return {width:v.videoWidth,height:v.videoHeight,duration:v.duration};
  });
  assert.equal(data.width,r.dimensions.width);assert.equal(data.height,r.dimensions.height);
  assert(Math.abs(data.duration-r.duration)<.06);
  const hashes=[];
  for(const time of [.04,.5,.96]){
    await p.evaluate(t=>new Promise((resolve,reject)=>{
      const v=document.querySelector('video');
      v.addEventListener('error',()=>reject(Error('decode error')),{once:true});
      v.addEventListener('seeked',()=>resolve(),{once:true});
      v.currentTime=v.duration*t;
    }),time);
    await p.waitForTimeout(120);
    const img=await p.screenshot({path:'tmp/visit-'+key+'-'+time+'.png'});
    assert(img.length>5000);hashes.push(hash(img));
  }
  assert.equal(new Set(hashes).size,3);
  check.tracks[key]={...data,sha256:r.sha256,encodedFrames:r.frames,samples:r.samples,
    maxGapMs:r.maxGapMs,wallTimeMs:r.elapsedMs,decodedFrames:hashes.length};
  console.log('decoded',key,data.width,data.height,data.duration);
}

async function gallery(p){
  for(const [width,height] of [[1440,900],[844,390],[390,844]]){
    await p.setViewportSize({width,height});
    await p.goto(pathToFileURL(dir+'index.html').href);
    const result=await p.evaluate(async()=>{
      const images=[...document.querySelectorAll('.strip img')];
      await Promise.all(images.map(img=>img.decode()));
      return {shots:images.length,valid:images.every(img=>img.naturalWidth===1440&&img.naturalHeight===900),
        overflow:document.documentElement.scrollWidth-innerWidth};
    });
    assert.equal(result.shots,15);assert(result.valid);assert.equal(result.overflow,0);
    if(width===1440)await p.screenshot({path:dir+'gallery.png'});
    await p.locator('.strip button').first().click();
    await p.keyboard.press('ArrowRight');
    await p.locator('dialog[open] img[src="station-follow.png"]').waitFor();
    await p.keyboard.press('Escape');
    await p.click('#filmTab');
    assert.equal(await p.locator('video').count(),6);
    await p.locator('video').first().evaluate(v=>v.play());
    await p.waitForFunction(()=>document.querySelector('video').currentTime>.12);
    await p.click('#stillsTab');
    assert(await p.locator('video').first().evaluate(v=>v.paused));
    check.gallery.push({width,height,...result,zoom:true,keyboard:true,videos:6});
  }
}
(async()=>{
  const b=await chromium.launch({channel:'msedge',headless:true});
  try{
    check.edge=b.version();const p=await b.newPage({offline:true,viewport:{width:960,height:540}});
    p.setDefaultTimeout(11000);
    p.on('pageerror',e=>check.errors.push(e.message));
    p.on('request',r=>{if(/^https?:/.test(r.url()))check.network.push(r.url());});
    for(const name of ['shots','desktop','landscape','portrait','pair']){
      const log=JSON.parse(fs.readFileSync(dir+name+'.json','utf8'));
      assert.equal(log.sha256,sha256);assert.deepEqual(log.errors,[]);assert.deepEqual(log.network,[]);
      for(const [key,meta] of Object.entries(log.video))await video(p,key,meta);
    }
    assert.equal(Object.keys(check.tracks).length,6);
    await gallery(p);
    assert.deepEqual(check.errors,[]);assert.deepEqual(check.network,[]);assert.equal(sha256,digest(file));
    fs.writeFileSync(dir+'playback.json',JSON.stringify(check,null,2)+'\n');
    console.log('PASS gallery',check.gallery.length,'viewports, 6 videos');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
