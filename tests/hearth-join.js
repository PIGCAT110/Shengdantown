import assert from 'node:assert/strict';
import {run,baseline,sleep} from './device-edge.js';
import {preview as previous} from '../scripts/try-t21.js';
import {preview as current} from '../scripts/try-t22.js';

assert.ok(process.argv.includes('--t22'));
const desktop=process.argv.includes('--desk');
const opt=desktop?{width:1440,height:810,touch:false}:{};
await run({scenario:desktop?'join-desktop':'join',preview:baseline?previous:current},async({open,both,all,report})=>{
  const a=await open(opt);
  await a.waitForFunction(()=>corner().residents.scene.synced&&corner().light>1.999);
  await sleep(640);
  await a.evaluate(()=>{
    const log=window.duringJoin={gaps:[]};
    let prev=performance.now();
    log.start=prev+performance.timeOrigin;
    function frame(){
      const now=performance.now();
      log.gaps.push(+(now-prev).toFixed(2));prev=now;
      if(!log.done)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
  const b=await open(opt);
  await both(()=>duet().live.every(Boolean)&&corner().residents.scene.synced&&corner().light>1.999);
  await sleep(500);
  const {gaps,start}=await a.evaluate(()=>{window.duringJoin.done=true;return window.duringJoin});
  const origin=await b.evaluate(()=>performance.timeOrigin);
  const sorted=gaps.slice().sort((x,y)=>x-y);
  let ms=start-origin;
  report.samples=gaps;
  report.slow=[];
  for(const gap of gaps){
    if(gap>50)report.slow.push({at:+ms.toFixed(1),gap});ms+=gap;
  }
  report.startMs=+(start-origin).toFixed(1);
  report.frames={n:gaps.length,median:sorted[Math.floor(.5*gaps.length)],p95:sorted[Math.ceil(.95*gaps.length)-1],
    peak:sorted.at(-1),over50:report.slow.length,over100:report.slow.filter(e=>e.gap>100).length};
  report.seats=await all(p=>p.evaluate(()=>{
    const c=corner(),m=townMeter();
    return {seat:duet().seat,place:c.place,live:duet().live,low:c.low,hdr:c.hdr,sampling:c.sampling,shadow:c.shadowSize,size:c.size,
      render:c.render,quality:m.quality,warm:m.warmMs,first:m.firstFrameMs,memory:c.memory};
  }));
  assert.ok(report.seats.every((s,i)=>s.place===5&&s.seat===i&&s.low===!desktop&&s.live.every(Boolean)));
  console.log(report.frames,report.slow,'B',report.seats[1]);
});
