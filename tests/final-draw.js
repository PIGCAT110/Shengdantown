import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
import {preview} from '../scripts/try-t26.js';

// Supply a previous, trusted local build to compare it on the same station.
// The preview adapter only replaces HTML. The seats and town are new.
const previous=process.argv[2],out='tmp/t39/';
mkdirSync(out,{recursive:true});
const result=[];
for(const file of [previous,'output/雪松镇-T26.html'].filter(Boolean)){
  const html=readFileSync(file);
  const report={sha256:createHash('sha256').update(html).digest('hex'),views:[],errors:[]};
  const app=await serve({recital:true,path:':memory:',port:0,preview:Object.assign(()=>html,preview)});
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:1280,height:720}});
    p.on('pageerror',e=>report.errors.push(e.message));
    await p.goto(app.url);
    await p.fill('#nickname','初雪');await p.click('#enter');
    await p.waitForFunction(()=>window.duet?.().connected&&window.corner?.().frames>3,null,{timeout:65000});
    await p.evaluate(()=>document.querySelector('#arrival31')?.click());
    await p.waitForFunction(()=>!document.body.classList.contains('inArrival')&&!corner().changing);
    for(const key of ['','v','b']){
      if(key)await p.keyboard.press(key);
      await p.waitForTimeout(1400);
      const sample=await p.evaluate(async()=>{
        const rows=[];
        let prev;
        while(rows.length<480){
          await new Promise(done=>requestAnimationFrame(done));
          const {frame,triangles,calls}=corner().render;
          if(frame===prev)continue;
          prev=frame;rows.push({triangles,calls});
        }
        const metric=k=>{
          const v=rows.map(r=>r[k]).sort((a,b)=>a-b);
          return {min:v[0],p50:v[239],p95:v[455],max:v.at(-1),mean:Math.round(v.reduce((a,b)=>a+b,0)/v.length)};
        };
        const {mode,camera,sampling,light,shadowSize,hdr}=corner();
        return {mode,camera,sampling,light,shadowSize,hdr,frames:rows.length,triangles:metric('triangles'),calls:metric('calls')};
      });
      console.log(sample.mode,sample.triangles,sample.calls);
      report.views.push(sample);
    }
    assert.deepEqual(report.errors,[]);result.push(report);
    writeFileSync(out+'draw.json',JSON.stringify(result,null,2));
  }finally{await browser.close();await app.close();}
}
if(result.length===2)for(const [i,v] of result[0].views.entries()){
  const w=result[1].views[i];
  for(const k of ['mode','sampling','light','shadowSize','hdr'])assert.deepEqual(v[k],w[k]);
  assert.ok(Math.hypot(...v.camera.map((x,j)=>x-w.camera[j]))<.05);
}
