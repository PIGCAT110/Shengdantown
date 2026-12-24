// Regression for the packaged game client in two isolated Edge contexts.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {serve} from '../output/railway-app/server/game.mjs';

const dir='evidence/T44/';
const app=await serve({port:0,path:':memory:',recital:true});
const browser=await chromium.launch({channel:'msedge',headless:true});
const errors=[],steps=[];
const check=text=>{console.log(text);steps.push(text);};
async function player(width,height,small=false){
  const page=await browser.newPage({viewport:{width,height},isMobile:small,hasTouch:small});
  page.setDefaultTimeout(45000);
  page.on('pageerror',e=>errors.push(e.message.slice(0,180)));
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async link=>{window.invitation=link;}}}));
  return page;
}
const ready=p=>p.waitForFunction(()=>window.duet?.().connected&&window.yard?.().editing&&!corner().changing);
const picture=(p,id)=>p.screenshot({path:dir+id+'.jpg',quality:88});
try{
  const a=await player(1280,800),b=await player(390,844,true);
  await Promise.all([a.goto(app.url),b.goto(app.url)]);
  for(const p of [a,b]){
    for(const id of ['enter','freeBuild','soloFair']){
      const hit=await p.locator('#'+id).evaluate(el=>{
        const r=el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      });
      assert.ok(hit,id);
    }
  }
  await picture(b,'station-390');
  check('Both layouts expose all three start buttons');
  await a.click('#freeBuild');await ready(a);
  await a.click('#items [data-kind=fir]');await a.click('#commit:enabled');
  await a.waitForFunction(()=>yard().version===1&&!yard().busy);
  await a.click('#partnerPlan');await a.waitForSelector('#copyInvite');
  assert.equal(await a.locator('#lanInvite').count(),0);
  assert.equal(await a.innerText('#copyInvite'),'复制好友邀请链接');
  await picture(a,'invite');
  await a.click('#copyInvite');
  const link=await a.evaluate(()=>window.invitation);
  assert.ok(link.startsWith(app.url+'#invite=')&&!link.includes('return'));
  await b.goto(link);await b.waitForFunction(()=>document.getElementById('enter').textContent==='加入建造');
  await b.tap('#enter');await ready(b);
  await a.waitForFunction(()=>duet().live[1]);
  await b.waitForFunction(()=>yard().items.some(i=>i.kind==='fir'));
  await picture(b,'friend-390');
  check('No LAN toggle, same-origin invitation opens reserved second seat and shows fir');
  await b.goto(app.url);
  await b.locator('a.savedTown').first().click();
  await ready(b);await b.waitForFunction(()=>yard().items.some(i=>i.kind==='fir'));
  check('Second player returns using browser ticket');
  assert.deepEqual(errors,[]);
  writeFileSync(dir+'browser.json',JSON.stringify({scope:'Packaged client on loopback, isolated Edge profiles',steps,errors},null,2)+'\n');
}finally{await browser.close();await app.close();}
