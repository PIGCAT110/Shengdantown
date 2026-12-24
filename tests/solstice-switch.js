import assert from 'node:assert/strict';
import {run,baseline,sleep} from './device-edge.js';
import {preview as t20} from '../scripts/try-t20.js';
import {preview as t21} from '../scripts/try-t21.js';

import {preview as t22} from '../scripts/try-t22.js';
const hearth=process.argv.includes('--t22');
assert.ok(hearth||process.argv.includes('--t21'));
const route=[2,13,10,5,14,8,12,11,19,21,22,24,5];
await run({scenario:'switch',preview:hearth?(baseline?t21:t22):(baseline?t20:t21)},async({open,report})=>{
  const p=await open({width:1440,height:810,touch:false});
  await p.waitForFunction(()=>corner().light>1.999&&corner().residents.scene.synced);
  await sleep(420);
  report.entry=await p.evaluate(()=>({ready:corner().readyMs,memory:corner().memory}));
  report.samples=await p.evaluate(async route=>{
    const previous=[],now=()=>performance.now(),frame=()=>new Promise(ok=>requestAnimationFrame(()=>ok(now())));
    for(let round=1;round<=2;round++)for(const place of route){
      const trigger=document.getElementById('place-'+place);
      const before=corner().memory,start=await frame();
      trigger.click();
      const handler=now()-start;
      const ticks=[start];
      do ticks.push(await frame());while(ticks.at(-1)-start<530||ticks.length<6);
      const gaps=ticks.slice(1).map((v,i)=>+(v-ticks[i]).toFixed(2));
      const state=corner();
      previous.push({round,place,seen:state.place,mode:state.mode,low:state.low,
        handler:+handler.toFixed(2),first:gaps[0],peak:Math.max(...gaps),
        over100:gaps.filter(v=>v>100).length,over50:gaps.filter(v=>v>50).length,
        newTextures:state.memory.textures-before.textures,
        newPrograms:state.memory.programs-before.programs,
        triangles:state.render.triangles,gaps});
    }
    return previous;
  },route);
  for(const r of report.samples)assert.equal(r.seen,r.place);
  report.totals=[1,2].map(round=>{
    const rows=report.samples.filter(r=>r.round===round);
    const worst=rows.toSorted((a,b)=>b.peak-a.peak)[0];
    const sorted=rows.map(r=>r.first).sort((a,b)=>a-b);
    return {round,peak:worst.peak,where:worst.place,median:sorted[6],
      over50:rows.reduce((s,r)=>s+r.over50,0),over100:rows.reduce((s,r)=>s+r.over100,0)};
  });
  console.log(report.entry,report.totals);
});
