import assert from 'node:assert/strict';
import {run,baseline,sleep} from './device-edge.js';
import {preview as t20} from '../scripts/try-t20.js';
import {preview as t21} from '../scripts/try-t21.js';

import {preview as t22} from '../scripts/try-t22.js';
const hearth=process.argv.includes('--t22');
assert.ok(hearth||process.argv.includes('--t21'));
// Include opening the ticket, scrolling the list and dismissing it.
// This is complementary to timing a direct jump without the ticket UI.
await run({scenario:'touch',preview:hearth?(baseline?t21:t22):(baseline?t20:t21)},async({open,all,both,report})=>{
  const a=await open();
  await open();
  await both(()=>duet().live.every(Boolean)&&corner().light>1.999&&corner().residents.scene.synced);
  await a.tap('#gear');await a.tap('#low');await a.tap('#close');
  assert.deepEqual(await all(p=>p.evaluate(()=>corner().low)),[false,true]);
  await sleep(500);
  await all(p=>p.evaluate(()=>{
    const log=window.touchLog={actions:[],frames:[]};
    function frame(){
      log.frames.push(performance.now());
      if(!log.done)requestAnimationFrame(frame);
    }
    frame();
    document.addEventListener('click',e=>{
      const id=e.target.closest('button')?.id;
      if(id==='ticket'||id==='placesMenu'||id?.startsWith('place-'))
        log.actions.push([id,performance.now()]);
    },true);
  }));
  const route=[2,10,14,12,13,5,2,5];
  for(const id of route){
    await all(p=>p.tap('#ticket'));
    await all(p=>p.tap('#placesMenu'));
    await all(p=>p.tap('#place-'+id));
    await all(p=>p.waitForFunction(i=>corner().place===i&&!corner().changing,id));
    await sleep(570);
    await both(()=>duet().live.every(Boolean)&&corner().residents.scene.synced);
  }
  report.seats=await all(p=>p.evaluate(()=>{
    const log=window.touchLog;
    log.done=true;
    const {frames,actions}=log;
    const gaps=frames.slice(1).map((t,i)=>+(t-frames[i]).toFixed(2));
    const samples=actions.map(([id,t],k)=>{
      const first=frames.findIndex(q=>q>=t);
      const next=actions[k+1];
      const end=next?frames.findIndex(q=>q>=next[1]):frames.length;
      const part=gaps.slice(first-1,end-1);
      return {id,first:part[0],peak:Math.max(...part),over50:part.filter(n=>n>50).length,
        over100:part.filter(n=>n>100).length,gaps:part};
    });
    return {seat:duet().seat,quality:townMeter().quality,samples};
  }));
  for(const {seat,quality,samples} of report.seats){
    assert.deepEqual(samples.map(x=>x.id),route.flatMap(id=>['ticket','placesMenu','place-'+id]));
    assert.ok(samples.every(x=>x.gaps.length>0));
    for(const category of ['ticket','placesMenu','place-']){
      const rows=samples.filter(x=>x.id.startsWith(category));
      console.log(seat,quality,category,Math.max(...rows.map(x=>x.peak)),rows.reduce((s,x)=>s+x.over100,0));
    }
  }
});
