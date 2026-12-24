import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {preview} from '../scripts/try-t12.js';
import {serve} from '../server/t04.js';

const dir=process.argv.includes('--record')?'evidence/T12/':'tmp/t12/';
mkdirSync(dir,{recursive:true});
const file='output/雪松镇-T12.html',sha=b=>createHash('sha256').update(b).digest('hex');
const run={date:new Date().toISOString(),sha256:sha(readFileSync(file)),errors:[],external:0,stations:[]};
const opts={fair:true,path:':memory:',port:0};
for(const bad of [{port:4182},{path:'data/t12.sqlite'},{fair:false,keepsake:true},{host:'0.0.0.0'}]){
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
  assert.ok(run.file.includes('启动雪松镇-T12.cmd'));
  const url=port=>'http://127.0.0.1:'+port+'/';
  async function check(origin,temp){
    const response=await page.goto(origin);
    const links=page.locator('#returns a');
    const entry={origin,sha256:sha(await response.body()),temporary:!!await page.locator('meta[name=t12-preview]').count(),
      type:await page.locator('#passType').innerText(),names:await links.allTextContents(),
      targets:await links.evaluateAll(as=>as.map(a=>a.target)),canClaim:await page.locator('#begin').isVisible()};
    run.stations.push(entry);console.log(entry);
    assert.equal(entry.temporary,temp);assert.equal(entry.canClaim,!temp);
    if(temp){
      assert.deepEqual(entry.names,['打开甲座 · 小满','另开乙座 · 阿岚']);
      assert.deepEqual(entry.targets,['_blank','_blank']);
      assert.equal(entry.type,'临时样本');
    }else{
      assert.equal(entry.names.length,0);assert.equal(entry.sha256,run.sha256);
    }
  }
  if(process.argv.includes('--live')){
    // Read the local lobbies only. Never take over a player's open seat.
    await check(url(4182),false);await check(url(4192),true);
  }
  await check(live.url,false);await check(demo.url,true);
  if(process.argv.includes('--live'))assert.equal(run.stations[1].sha256,run.stations[3].sha256);
  await page.screenshot({path:dir+'preview-entry.jpg',quality:95});
  const seats=[];
  for(let i=0;i<2;i++){
    const opened=ctx.waitForEvent('page');
    await page.locator('#returns a').nth(i).click();
    const p=await opened;
    await p.waitForFunction(()=>window.yard&&duet().connected&&duet().notes.length===6&&yard().items?.length===2);
    assert.equal(await p.evaluate(()=>duet().seat),i);seats.push(p);
  }
  await Promise.all(seats.map(p=>p.waitForFunction(()=>duet().live.every(Boolean))));
  run.seats=await Promise.all(seats.map(p=>p.evaluate(()=>({seat:duet().seat,items:yard().items.map(o=>o.kind),notes:duet().notes.length}))));
  for(const row of run.seats)assert.deepEqual(row.items,['stage','cocoa']);
  for(const seat of seats)await seat.click('#prep');
  await seats[0].click('[data-op=start][data-arg=stage]');
  await seats[1].click('#market [data-op=yes]');
  await Promise.all(seats.map(p=>p.waitForSelector('[data-op=beat]')));
  run.roles=await Promise.all(seats.map(p=>p.locator('#role').innerText()));
  assert.match(run.roles[0],/打鼓/);assert.match(run.roles[1],/接铃/);
  assert.deepEqual(run.errors,[]);assert.equal(run.external,0);
  writeFileSync(dir+'window.json',JSON.stringify(run,null,2));
  console.log('pass',run.seats.map(s=>[s.seat,s.notes,s.items]));
}finally{
  await browser.close();await live.close();await demo.close();
}
