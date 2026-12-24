import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
import {preview} from '../scripts/try-t17.js';
import {out} from './device-edge.js';

assert.ok(process.argv.includes('--t17'));
const bytes=readFileSync('output/雪松镇-T17.html');
const digest=b=>createHash('sha256').update(b).digest('hex');
const report={sha256:digest(bytes),errors:[],tabs:[]};
const app=await serve({play:true,preview,path:':memory:',port:0});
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
    await links.nth(i).click();
    const q=await created;
    pages.push(q);
    await q.waitForFunction(()=>window.duet&&duet().connected&&corner().frames>15&&corner().residents?.scene?.synced,null,{timeout:90000});
    const s=await q.evaluate(()=>({seat:duet().seat,at:corner().place,people:corner().residents.people,
      tally:corner().residents.total,dogs:corner().residents.dogs,stage:corner().residents.scene.kids}));
    report.tabs.push(s);
    assert.equal(s.seat,i);assert.equal(s.at,21);assert.equal(s.dogs,3);assert.equal(s.people,10);assert.equal(s.tally,19);
  }
  const q=pages[1];
  q.setDefaultTimeout(10000);
  await q.waitForFunction(()=>corner().residents.visible.some(v=>v.id==='pippin'&&v.pixel.inFront));
  const {x,y}=await q.evaluate(()=>corner().residents.visible.find(v=>v.id==='pippin').pixel);
  await q.mouse.click(x,y);
  await q.waitForFunction(()=>document.getElementById('play-target')?.textContent.includes('冬豆'));
  await q.click('#play-chat');
  await q.click('#play-hello');
  await Promise.all(pages.map(tab=>tab.waitForFunction(()=>corner().residents.scene.chats.some(c=>c.role==='pippin'&&c.seat===1))));
  report.picked='pippin';
  await q.click('#ticket');
  for(const id of ['kids','dogs','chat'])assert.ok(await q.locator('#find-'+id).isVisible());
  await q.screenshot({path:out+'ticket.jpg',quality:95});
  await q.click('#find-dogs');await q.waitForFunction(()=>corner().place===22);
  await q.keyboard.press('m');await q.click('#place-23');await q.waitForFunction(()=>corner().place===23);
  assert.deepEqual(report.errors,[]);
  report.buttons=true;
  console.log(report);
  writeFileSync(out+'preview.json',JSON.stringify(report,null,2));
}finally{await browser.close();await app.close();}
