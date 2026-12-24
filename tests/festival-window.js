// Two seats in the same browser. Check the real 45 s grace period without changing the clock.
import {chromium} from 'playwright-core';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
const file='output/雪松镇-T06.html',out=process.argv.includes('--record')?'evidence/T06/':'tmp/festival/';
mkdirSync(out,{recursive:true});
const hash=()=>createHash('sha256').update(readFileSync(file)).digest('hex');
const app=await serve({path:':memory:',festival:true,port:0});
const browser=await chromium.launch({channel:'msedge',headless:true});
const log={sha256:hash(),browser:browser.version(),errors:[],screens:[],time:new Date().toISOString()};
const ctx=await browser.newContext({viewport:{width:1100,height:728},hasTouch:true});
ctx.setDefaultTimeout(18000);
ctx.on('page',p=>{
  p.on('pageerror',e=>{log.errors.push(e.message);console.log(e.message);});
  p.on('websocket',ws=>ws.on('framereceived',evt=>{
    const m=JSON.parse(evt.payload);
    if(m.state?.festival)p.f=m.state.festival;
    if(m.animation)p.animation=m.animation;
  }));
});
const a=await ctx.newPage();
const go=(p,op,arg)=>p.locator('#market [data-op="'+op+'"]'+(arg==null?'':'[data-arg="'+arg+'"]')+':visible').tap();
async function board(p,seat){
  await p.fill('#nickname',seat?'灯灯':'松松');await p.click('#enter');
  await p.waitForFunction(()=>window.yard&&duet().connected&&corner().frames>4);
  assert.equal(await p.evaluate(()=>duet().seat),seat);
}
async function snap(id){
  await a.waitForTimeout(260);await a.screenshot({path:out+id+'.jpg',quality:92});log.screens.push(id);
}
const expect=(p,selector,pattern,timeout=15000)=>p.locator(selector).filter({hasText:pattern}).waitFor({state:'visible',timeout});
try{
  await a.goto(app.url);await board(a,0);
  await a.click('#assist');const tab=ctx.waitForEvent('page');await a.click('#another');const b=await tab;await board(b,1);
  await a.waitForFunction(()=>duet().live.every(Boolean));
  await a.click('#assist');await b.waitForFunction(()=>duet().notes.length===3);await b.click('#assist');
  await a.click('#ticketBuild');await b.click('#close');
  await a.click('[data-kind=shop]');await a.click('#commit');await b.click('#seeOther');await b.click('#commit');
  for(const p of [a,b]){
    await p.waitForFunction(()=>yard().version===1&&!yard().busy);await p.click('#finishBuild');
    await p.waitForFunction(()=>!corner().changing);await p.click('#prep');
  }
  await a.setViewportSize({width:390,height:844});await snap('same-window');
  await go(a,'start','bake');await go(b,'yes');
  const start=performance.now();
  await go(a,'snap');await go(b,'snap');await expect(a,'#counter',/1 \/ 3/);
  assert.equal(a.f.balance,0);console.log('waiting for automatic help');
  await expect(a,'#counter',/慢速吸附中/,53000);await snap('timeout');
  log.elapsedMs=Math.round(performance.now()-start);log.frame=a.animation;
  assert.ok(a.animation.elapsed>=45000);assert.equal(a.f.rounds.bake.count,1);
  await go(a,'nudge',1);await go(b,'nudge',-1);
  await expect(a,'#counter',/2 \/ 3/);await snap('snapped');
  await go(a,'snap');await go(b,'snap');await expect(a,'#counter',/选糖霜/);
  await go(a,'eye',0);await go(b,'eye',1);await expect(a,'#reward',/第 1 枚/);
  assert.deepEqual(a.f.stamps,['bake']);assert.equal(a.f.ledger[0].flour,false);assert.equal(a.f.balance,1);
  await go(a,'album');await go(b,'album');await go(a,'start','wire');await go(b,'yes');
  await go(a,'spend');await go(a,'pass',1);await expect(b,'#decision',/绕过雪人/);
  await snap('pending-card');const old=b.url();await b.close();
  await a.waitForFunction(()=>!duet().live[1]);assert.equal(a.f.balance,1);assert.ok(!a.f.offer&&!a.f.active);
  const c=await ctx.newPage();await c.goto(old);
  await c.waitForFunction(()=>window.yard&&duet().live.every(Boolean)&&duet().connected);
  await c.click('#prep');await go(a,'start','wire');await go(c,'yes');await expect(c,'#counter',/挂点/);
  assert.equal(c.f.balance,1);assert.ok(!c.f.offer);
  await go(c,'spend');await go(c,'pass',1);await go(a,'yes');
  await expect(a,'#reward',/第 2 枚/);await expect(c,'#reward',/第 2 枚/);
  assert.deepEqual(a.f,c.f);assert.ok(a.f.route.some(h=>h.hook==='snow'));
  assert.deepEqual(a.f.ledger.map(e=>e.balance),[1,0]);assert.deepEqual(log.errors,[]);
  log.stamps=a.f.stamps;log.route=a.f.route;log.ledger=a.f.ledger;
  await snap('resigned');assert.equal(hash(),log.sha256);
  writeFileSync(out+'window.json',JSON.stringify(log,null,2)+'\n');console.log('passed',log.elapsedMs,log.stamps);
}catch(e){
  for(const [n,p] of ctx.pages().entries())await p.screenshot({path:'tmp/failure-window-'+n+'.jpg'}).catch(()=>{});
  throw e;
}finally{
  await browser.close();await app.close();
}
