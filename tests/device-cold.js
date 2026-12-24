import {chromium} from 'playwright-core';
import {createHash} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
const baseline=process.argv.includes('--baseline'),record=process.argv.includes('--record');
const advent=process.argv.includes('--t15');
const dir=(advent?(record?'evidence/T15/':'tmp/t15/'):(record?'evidence/T13/':'tmp/t13/'))+(baseline?'before/':'after/');
mkdirSync(dir,{recursive:true});
const app=await serve({fair:true,advent:advent&&!baseline,polish:advent||!baseline,path:':memory:',port:0});
const info={sha256:createHash('sha256').update(Buffer.from(await (await fetch(app.url)).arrayBuffer())).digest('hex'),rounds:[]};
try{
  for(let i=0;i<3;i++){
    const browser=await chromium.launch({channel:'msedge',headless:true});
    try{
      const p=await browser.newPage({viewport:{width:1440,height:900}});
      const c=await p.context().newCDPSession(p);
      await c.send('Network.enable');await c.send('Network.setCacheDisabled',{cacheDisabled:true});
      p.on('pageerror',e=>console.error(e.message));
      await p.goto(app.url);
      await p.fill('#nickname','初雪');
      await p.evaluate(()=>{window.go=performance.now();document.getElementById('enter').click();});
      await p.waitForFunction(()=>window.duet&&duet().connected&&corner().frames>1);
      await p.evaluate(()=>{window.originPos=corner().position;window.keyAt=performance.now();});
      await p.keyboard.down('w');
      await p.waitForFunction(()=>Math.hypot(...corner().position.map((v,k)=>v-originPos[k]))>.015);
      await p.keyboard.up('w');
      const row=await p.evaluate(()=>{
        const now=performance.now(),{firstReady,render,sampling,low,memory}=corner();
        const gl=document.getElementById('town').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
        const [page,image]=['navigation','resource'].map(type=>performance.getEntriesByType(type).find(v=>!v.name.includes('favicon')));
        return {now,go,firstReady,fromEntryMs:now-go,keyToMotionMs:now-keyAt,low,sampling,memory,render,
          gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),pageBytes:page.encodedBodySize,coverBytes:image?.encodedBodySize};
      });
      console.log(i,browser.version(),row);
      info.browser=browser.version();info.rounds.push(row);
      if(!i){
        await p.keyboard.press('r');await p.waitForTimeout(840);
        for(const [w,h] of [[1440,900],[844,390],[390,844],[667,320],[320,568]]){
          await p.setViewportSize({width:w,height:h});await p.waitForTimeout(360);
          await p.screenshot({path:dir+'station-'+w+'.jpg',quality:90});
        }
      }
    }finally{await browser.close();}
  }
  const values=info.rounds.map(o=>o.now).sort((a,b)=>a-b);
  assert.ok(info.rounds.every(s=>s.firstReady>0&&s.fromEntryMs>0));
  info.medianMs=values[1];info.maxMs=values[2];
  writeFileSync(dir+'cold.json',JSON.stringify(info,null,2));
}finally{await app.close();}
