import {chromium} from 'playwright-core';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const root=process.argv.includes('--t19')?'evidence/T19/':process.argv.includes('--t18')?'evidence/T18/':process.argv.includes('--t17')?'evidence/T17/':'evidence/T16/';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
  const p=await browser.newPage({offline:true});
  const log={errors:[],sizes:[],clips:[],pairs:[]};
  p.on('pageerror',e=>log.errors.push(e.message));
  await p.goto(pathToFileURL(resolve(root+'index.html')).href);
  for(const [width,height] of [[1440,900],[390,844],[844,390],[320,720]]){
    await p.setViewportSize({width,height});
    const actual=await p.evaluate(()=>document.documentElement.scrollWidth);
    assert.equal(actual,width);log.sizes.push([width,height]);
  }
  if(process.argv.includes('--t19')){
    await p.setViewportSize({width:1480,height:980});
    const check=()=>p.evaluate(async()=>Promise.all([...document.querySelectorAll('.cast img')].map(async i=>{
      await i.decode();
      return {src:i.getAttribute('src'),size:[i.naturalWidth,i.naturalHeight]};
    })));
    const before=await check();
    assert.equal(new Set(before.map(v=>v.src)).size,20);
    await p.click('#all');const after=await check();
    for(const [i,r] of before.entries()){
      assert.deepEqual(r.size,[560,630]);assert.deepEqual(after[i].size,r.size);
      assert.equal(r.src.replace('.jpg','-hello.jpg'),after[i].src);
    }
    await p.click('#all');assert.deepEqual(await check(),before);
    const cards=p.locator('.cast button');
    for(const index of [1,4,5,8,10,12,14,17])await cards.nth(index).click();
    await p.mouse.move(0,0);
    const mixed=await check();assert.equal(mixed.filter(r=>r.src.includes('-hello')).length,8);
    for(const [key,file] of [['people','街坊'],['animals','动物']]){
      await p.locator('#'+key).screenshot({path:root+file+'.jpg',quality:98});
    }
    log.portraits=before.length+after.length;
    log.walk=await p.evaluate(async()=>Promise.all([...document.querySelectorAll('.walk img')].map(async i=>{
      await i.decode();return [i.naturalWidth,i.naturalHeight,i.currentSrc===i.parentElement.href];
    })));
    assert.equal(log.walk.length,9);for(const row of log.walk)assert.deepEqual(row,[1600,900,true]);
  }
  await p.setViewportSize({width:1240,height:910});
  await p.evaluate(()=>document.querySelector('video').muted=true);
  for(const button of await p.locator('nav button').all()){
    const at=Number(await button.getAttribute('data-at'));
    await button.click();
    await p.waitForFunction(at=>{
      const v=document.querySelector('video');
      return v.readyState>=2&&v.currentTime>at+.08&&v.currentTime<at+2;
    },at);
    await p.evaluate(()=>document.querySelector('video').pause());
    log.clips.push(await button.innerText());
  }
  for(const button of await p.locator('aside button').all()){
    await button.click();
    const sizes=await p.evaluate(async()=>Promise.all([...document.querySelectorAll('article figure img')].map(async i=>{
      await i.decode();return [i.naturalWidth,i.naturalHeight];
    })));
    assert.deepEqual(sizes,[[1440,810],[390,844]]);
    log.pairs.push(await button.innerText());
  }
  assert.deepEqual(log.errors,[]);
  console.log(log);writeFileSync(root+'gallery.json',JSON.stringify(log,null,2));
}finally{await browser.close()}
