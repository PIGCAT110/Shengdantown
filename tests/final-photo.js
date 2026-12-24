import {chromium} from 'playwright-core';
import {serve} from '../server/t04.js';
import {preview,neighboursNight} from '../scripts/try-t26.js';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';

const {data,seats}=neighboursNight();
const app=await serve({recital:true,port:0,path:':memory:',preview:Object.assign((html,db)=>{
  db.save(data);return html;
},preview)});
const browser=await chromium.launch({channel:'msedge',headless:true});
const out='tmp/t39/';
mkdirSync(out,{recursive:true});
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  // The first request for the selected photo receives the normal missing
  // photo response. All other requests go through without modification.
  await p.addInitScript(()=>{
    const send=WebSocket.prototype.send;
    window.attempts=0;
    WebSocket.prototype.send=function(data){
      const msg=JSON.parse(data);
      if(msg.type==='memories'&&msg.op==='photo'&&msg.photo===window.targetPhoto&&++window.attempts===1){
        return send.call(this,JSON.stringify({...msg,photo:'missing-test-photo'}));
      }
      return send.call(this,data);
    };
  });
  await p.addInitScript(t=>localStorage.setItem('cedar.v1.'+t.handle,JSON.stringify(t)),seats[0]);
  await p.goto(app.url+'#return='+seats[0].handle);
  await p.waitForFunction(()=>window.duet?.().connected&&window.corner?.().frames>3,null,{timeout:65000});
  await p.evaluate(()=>document.querySelector('#arrival31')?.click());
  await p.click('#ticket');await p.click('#rideTicket');
  const photo=await p.evaluate(()=>window.targetPhoto=document.querySelector('#preference').options[1].value);
  assert.ok(photo);
  await p.selectOption('#preference',photo);
  await p.waitForFunction(()=>document.querySelector('#still span').textContent.includes('暂未'));
  await p.selectOption('#preference','');
  await p.selectOption('#preference',photo);
  await p.waitForSelector('#still img:visible',{timeout:24000});
  const size=await p.locator('#still img').evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight];});
  const attempts=await p.evaluate(()=>window.attempts);
  assert.equal(attempts,2);assert.ok(size.every(v=>v>0));assert.deepEqual(errors,[]);
  const result={first:'missing',retry:'decoded',attempts,size,errors};
  console.log(result);
  writeFileSync(out+'photo.json',JSON.stringify(result,null,2));
}finally{await browser.close();await app.close();}
