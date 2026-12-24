import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdirSync,writeFileSync} from 'node:fs';
import {serve} from '../server/t04.js';
import * as ext from '../server/polish.js';
import {home} from './reveal-room.js';
import {key} from './winter-room.js';
import {preview} from '../scripts/try-t41.js';
import {installAudio,recordAudio} from './duet-sound.js';

const dir=process.argv.includes('--record')?'evidence/T43':'tmp/t43';
mkdirSync(dir,{recursive:true});
// Only this in-memory fixture resumes an isolated pair directly at the
// fireworks shot. The two windows then take the regular train controls.
function night(html,db){
  const page=preview(html,db);
  const x=home({after(){}},false,ext);
  try{
    const s=x.state();
    s.ride.step=8;db.save(s);
  }finally{x.db.close();}
  return page;
}
Object.assign(night,preview);
const app=await serve({path:':memory:',port:0,recital:true,preview:night});
const browser=await chromium.launch({channel:'msedge',headless:true});
const pages=[],report={errors:[],seats:[]};
try{
  for(let j=0;j<2;j++){
    const p=await browser.newPage({viewport:{width:1080,height:675}});
    p.on('pageerror',e=>{report.errors.push(e.message);console.log(e.message);});
    pages.push(p);
    if(!j)await installAudio(p);
    await p.goto(app.url+'#return='+key(30+j));
  }
  const both=fn=>Promise.all(pages.map(fn));
  await both(p=>p.waitForFunction(()=>window.corner?.().frames>4&&window.ride?.().step===8&&duet().connected,null,{timeout:65000}));
  const [a,b]=pages;
  await a.click('#resumeBoth');await recordAudio(a);await b.click('#resumeBoth');
  await both(p=>p.waitForFunction(()=>ride().playing&&ride().seconds>59.46));
  await a.screenshot({path:dir+'/train.jpg',quality:85});
  await both(p=>p.waitForFunction(()=>ride().step===9,null,{timeout:15000}));
  report.seats=await both(p=>p.evaluate(()=>({seconds:ride().seconds,totals:ride().counts,bank:corner().audio.winter})));
  const audio=await a.evaluate(async()=>{
    rec.stop();const a=new Uint8Array(await window.result);let data='';
    for(let j=0;j<a.length;j+=49152)data+=btoa(String.fromCharCode(...a.subarray(j,j+49152)));
    return data;
  });
  writeFileSync(dir+'/night.webm',Buffer.from(audio,'base64'));
  for(const {totals,bank} of report.seats){
    assert.equal(totals.fireworks,7);
    assert.equal(bank.counts.bloom,2);
    assert.equal(bank.counts.lift,1);
    assert.equal(bank.playing,0);
  }
  assert.deepEqual(report.errors,[]);
}catch(e){
  report.errors.push(e.message);console.error(e.stack);
  for(const p of pages)console.error(await p.evaluate(()=>[window.ride?.(),document.body.innerText.slice(-180)]));
  process.exitCode=1;
}finally{
  console.log(JSON.stringify(report));
  writeFileSync(dir+'/night.json',JSON.stringify(report,null,2));
  await browser.close();await app.close();
}
