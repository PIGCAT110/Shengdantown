import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
import {preview} from '../scripts/try-t18.js';
import {out} from './device-edge.js';

assert.ok(process.argv.includes('--t18'));
const bytes=readFileSync('output/雪松镇-T18.html');
const digest=b=>createHash('sha256').update(b).digest('hex');
const report={sha256:digest(bytes),errors:[],tabs:[]};
const app=await serve({together:true,preview,path:':memory:',port:0});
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
    if(i)await pages[0].click('#pair-mate');else await links.first().click();
    const q=await created;
    pages.push(q);
    await q.waitForFunction(()=>window.duet&&duet().connected&&corner().frames>15&&corner().residents?.scene?.synced,null,{timeout:90000});
    const s=await q.evaluate(()=>({seat:duet().seat,at:corner().place,people:corner().residents.people,
      tally:corner().residents.total,dogs:corner().residents.dogs,stage:corner().residents.scene.kids}));
    report.tabs.push(s);
    assert.equal(s.seat,i);assert.equal(s.at,5);assert.equal(s.dogs,3);assert.equal(s.people,10);assert.equal(s.tally,19);
  }
  for(const q of pages)q.setDefaultTimeout(10000);
  await Promise.all(pages.map(q=>q.waitForSelector('#pairMenu')));
  const [a,b]=pages;
  await a.waitForFunction(()=>corner().pair.posed);
  await b.setViewportSize({width:390,height:844});
  await a.waitForTimeout(900);
  const shot=async name=>Promise.all(pages.map((q,i)=>q.screenshot({path:out+name+'-'+i+'.jpg',quality:96})));
  await shot('arrival');
  await b.click('#pairMenu');await b.click('#pair-hug');await a.click('#pair-accept');
  await a.waitForFunction(()=>{const q=corner().pair;return q.active&&q.t>=q.state.start+1;});
  await shot('greeting');
  await b.waitForSelector('#pairMenu');
  await b.click('#pairMenu');await b.click('#pair-carry');await a.click('#pair-accept');
  await b.waitForFunction(()=>{const q=corner().pair;return q.active&&q.t>=q.state.start+1.25;});
  await shot('ride');
  await a.click('#pair-stop');
  await a.waitForSelector('#pairMenu');
  assert.deepEqual(report.errors,[]);
  report.buttons=true;
  console.log(report);
  writeFileSync(out+'preview.json',JSON.stringify(report,null,2));
}finally{await browser.close();await app.close();}
