import {checkIn} from './lake-walk.js';
import {run,sleep} from './device-edge.js';
import {preview} from '../scripts/try-t26.js';
import assert from 'node:assert/strict';

await run({scenario:'switch',preview},async({open,report})=>{
  const a=await open({touch:false});
  await sleep(900);
  await a.evaluate(()=>{
    window.slowTasks=[];
    new PerformanceObserver(entries=>{
      for(const v of entries.getEntries())slowTasks.push([Math.round(v.startTime),Math.round(v.duration)]);
    }).observe({type:'longtask'});
  });
  if(process.argv.includes('--gear')){
    await a.hit('#gear');await sleep(600);await a.hit('#close');await sleep(450);
  }
  if(process.argv.includes('--ui')){
    report.ui=await a.evaluate(async()=>{
      const b=document.body,wait=()=>new Promise(ok=>requestAnimationFrame(ok));
      const times=[];
      for(const enabled of [false,true]){
        b.classList.toggle('rink',enabled);
        let prior=performance.now(),max=0;
        for(let i=0;i<55;i++){await wait();const now=performance.now();max=Math.max(now-prior,max);prior=now;}
        times.push(+max.toFixed(1));
      }
      return times;
    });
    console.log('ui only',report.ui);
  }
  report.first=await a.evaluate(()=>townMeter());
  report.route=[];
  for(const id of ['rink-ski','ridge-ice','rink-ski','ridge-ice','rink-classic']){
    if(id.startsWith('rink-'))await checkIn(a);
    const before=await a.evaluate(()=>performance.now());
    await a.hit('#'+id);await sleep(720);
    const step=await a.evaluate(at=>{
      const m=townMeter();
      return {place:corner().place,frames:m.transitions.filter(k=>k.at>at),
        scenes:m.scenes,peak:m.peak,ms:Math.round(performance.now()-at)};
    },before);
    report.route.push([id,step]);
    console.log(id,step.frames.map(x=>[x.ms,x.gap,x.update,x.submit,x.delta.programs]));
  }
  assert.equal(report.route.at(-1)[1].place,11);
  report.tasks=await a.evaluate(()=>slowTasks);
  report.last=await a.evaluate(()=>townMeter());
  const rounds=report.route.filter(([key])=>key==='rink-ski');
  assert.ok(rounds.every(([,data])=>data.frames.every(s=>!s.delta.programs)));
  assert.equal(report.first.scenes,report.last.scenes);
  console.log(report.last.firstFrameMs,report.last.samples);
});
