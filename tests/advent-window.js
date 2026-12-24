import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {preview} from '../scripts/try-t15.js';
import {serve} from '../server/t04.js';

const dir=process.argv.includes('--record')?'evidence/T15/':'tmp/t15/';
mkdirSync(dir,{recursive:true});
const file='output/雪松镇-T15.html',sha=b=>createHash('sha256').update(b).digest('hex');
const run={date:new Date().toISOString(),sha256:sha(readFileSync(file)),errors:[],external:0,stations:[]};
const opts={advent:true,path:':memory:',port:0};
for(const bad of [{port:4185},{path:'data/t15.sqlite'},{advent:false,polish:true},{host:'0.0.0.0'}]){
  await assert.rejects(serve({...opts,preview,...bad}),/内存库|本机/);
}
const live=await serve(opts),demo=await serve({...opts,preview});
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
  run.browser=browser.version();
  const ctx=await browser.newContext({viewport:{width:1280,height:720}});
  ctx.setDefaultTimeout(35000);
  ctx.on('page',p=>p.on('pageerror',e=>run.errors.push(e.message)));
  ctx.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))run.external++;});
  const page=await ctx.newPage();
  await page.goto(pathToFileURL(resolve(file)).href);
  run.file=await page.locator('#boardingNotice').innerText();
  assert.ok(run.file.includes('启动雪松镇-T15.cmd'));
  const url=port=>'http://127.0.0.1:'+port+'/';
  async function check(origin,temp){
    const response=await page.goto(origin);
    const links=page.locator('#returns a');
    const entry={origin,sha256:sha(await response.body()),temporary:!!await page.locator('meta[name=t15-preview]').count(),
      type:await page.locator('#passType').innerText(),names:await links.allTextContents(),
      targets:await links.evaluateAll(as=>as.map(a=>a.target)),canClaim:await page.locator('#begin').isVisible()};
    run.stations.push(entry);console.log(entry);
    assert.equal(entry.temporary,temp);assert.equal(entry.canClaim,!temp);
    if(temp){
      assert.deepEqual(entry.names,['去看雪 · 小满','另开乙座 · 阿岚']);
      assert.deepEqual(entry.targets,['_blank','_blank']);
      assert.equal(entry.type,'临时车票');
    }else{
      assert.equal(entry.names.length,0);assert.equal(entry.sha256,run.sha256);
    }
  }
  if(process.argv.includes('--live')){
    // Read the local lobbies only. Never take over a player's open seat.
    await check(url(4185),false);await check(url(4195),true);
  }
  await check(live.url,false);await check(demo.url,true);
  if(process.argv.includes('--live'))assert.equal(run.stations[1].sha256,run.stations[3].sha256);
  await page.screenshot({path:dir+'preview-entry.jpg',quality:95});
  const seats=[];
  for(let i=0;i<2;i++){
    const opened=ctx.waitForEvent('page');
    await page.locator('#returns a').nth(i).click();
    const p=await opened;
    await p.waitForFunction(()=>window.keepsake&&duet().connected&&corner().frames>9&&eve().phase==='night'&&corner().light===2);
    assert.equal(await p.evaluate(()=>duet().seat),i);seats.push(p);
  }
  await Promise.all(seats.map(p=>p.waitForFunction(()=>duet().live.every(Boolean))));
  run.seats=await Promise.all(seats.map(p=>p.evaluate(()=>{
    const {place,light,mode,weather,residents}=corner();
    return {seat:duet().seat,place,light,mode,phase:eve().phase,flakes:weather.flakes,
      neighbours:residents.visible.map(v=>v.id),block:document.querySelector('dialog[open]')?.id};
  })));
  console.log(run.seats);
  for(const row of run.seats){
    assert.equal(row.place,5);assert.equal(row.phase,'night');assert.equal(row.light,2);
    assert.ok(row.neighbours.includes('spaniel'));assert.ok(!row.block);
  }
  await seats[0].screenshot({path:dir+'preview-square.jpg',quality:96});
  assert.deepEqual(run.errors,[]);assert.equal(run.external,0);
  writeFileSync(dir+'entry.json',JSON.stringify(run,null,2));
}finally{
  await browser.close();await demo.close();await live.close();
}
