import {run,baseline,video,write,out,sleep} from './device-edge.js';
import {film,cut} from './ride-film.js';
import assert from 'node:assert/strict';
const runCurrent=process.argv.includes('--t22')||!baseline;
const boarding=(process.argv.includes('--t26')||process.argv.includes('--t25')||process.argv.includes('--t24')||process.argv.includes('--t23')||process.argv.includes('--t22')||process.argv.includes('--t21'))&&process.argv.includes('--boarding')&&!video;
const scenario=video?'recording':boarding?'boarding':'journey';
async function trace(p){
  await p.evaluate(short=>{
    const data=window.measures={rows:[],spikes:[],longTasks:[],peak:{},rope:[0,0],contacts:[0,0]};
    let last=0,index=0;
    new PerformanceObserver(list=>{
      for(const v of list.getEntries())data.longTasks.push([Math.round(v.startTime),Math.round(v.duration)]);
    }).observe({type:'longtask'});
    if(short){
      data.inputs=[];
      for(const name of ['pointerdown','pointerup','click'])document.addEventListener(name,event=>{
        const target=event.target.closest('button')?.id;
        if(target)data.inputs.push({name,target,at:Math.round(performance.now()),event:Math.round(event.timeStamp)});
      },true);
    }
    function frame(){
      const t=performance.now(),e=eve(),r=ride(),g=reveal();
      const phase=r.active?'train':g.active?'glass':e.onDeck?'tower':'town';
      const s=r.active?r.seconds:g.active?g.seconds:e.seconds;
      if(last){
        const ms=t-last;
        data.rows.push([phase,+s.toFixed(3),+ms.toFixed(2)]);
        if(ms>50){
          const c=corner();
          data.spikes.push({at:Math.round(t),ms:+ms.toFixed(2),phase,s,scene:r.active?r.scene:e.shot,memory:c.memory,render:c.render});
        }
      }
      if(e.onDeck)for(const [i,d] of e.gaps.entries())if(d!==null){data.contacts[i]++;data.rope[i]=Math.max(data.rope[i],d);}
      if(index++%8===0){
        const c=corner(),q=data.peak[phase]??={};
        const {triangles,calls}=c.render;
        if(c.weather){
          const d=data.winter??={cab:0,cinema:0,prematureStar:0,stray:0,leaks:0};
          if(e.playing&&e.seconds<12.13&&e.star>.001)d.prematureStar++;
          if(r.active&&r.scene==='靠窗的座位'&&r.seconds>0.21&&r.seconds<4.55){
            d.cab++;
            if(c.weather.flakes.length)d.leaks++;
          }
          if((e.onDeck&&e.playing)||(r.active&&r.playing&&r.seconds>0&&r.seconds<84)){
            d.cinema++;
            if(c.weather.meteor>=0||c.weather.crystal||c.residents.seen)d.stray++;
          }
        }
        for(const [k,value] of Object.entries({...c.memory,triangles,calls,audio:c.audio.live,heap:performance.memory?.usedJSHeapSize||0}))
          q[k]=Math.max(q[k]||0,value);
      }
      last=t;
      if(!data.done)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  },boarding);
}
function stats(rows){
  const frames=rows.map(a=>a[2]).sort((a,b)=>a-b);
  assert.ok(frames.length>5);
  const sum=frames.reduce((a,b)=>a+b,0);
  return {n:frames.length,seconds:+(sum/1000).toFixed(3),p50:frames[Math.floor(.5*frames.length)],
    p95:frames[Math.ceil(.95*frames.length)-1],max:frames.at(-1),over100:frames.filter(x=>x>100).length};
}
async function retained(p){
  await p.waitForFunction(()=>!corner().audio.live&&!corner().changing);
  await p.cdp.send('HeapProfiler.collectGarbage');
  await sleep(220);
  const snap=await p.evaluate(()=>{
    const {memory,audio,position,place,mode}=corner();
    return {memory,audio,position,place,mode,scenes:window.townMeter?.()?.scenes};
  });
  return {...snap,dom:await p.cdp.send('Memory.getDOMCounters'),heap:(await p.cdp.send('Runtime.getHeapUsage')).usedSize};
}
await run({delay:18,scenario},async({open,report,all,both})=>{
  const a=await open(),b=await open();
  await both(()=>duet().live.every(Boolean));
  report.kinds=a.state.town.items.map(o=>o.kind);report.song=a.state.notes.map(n=>n.bell);
  // A pre-issued ticket skips the form gesture that starts Web Audio.
  // Use an actual settings gesture before muting seat B.
  if(video||runCurrent)await all(async p=>{
    await p.tap('#gear');
    if(runCurrent&&p===a)await p.tap('#low');
    await p.tap('#close');
  });
  if(runCurrent)assert.deepEqual(await all(p=>p.evaluate(()=>corner().low)),[false,true]);
  await b.tap('#sound');
  await all(trace);
  await all(p=>p.tap('#way'));await both(()=>eve().deck.every(Boolean));
  await a.tap('#tug');await sleep(1200);await b.tap('#tug');
  await both(()=>eve().playing);console.log('tower');
  await both(()=>eve().phase==='night');
  await sleep(800);
  await all(p=>p.tap('#way'));await both(()=>document.querySelector('#dispatch').open);
  if(video)await all(film);
  await a.tap('#punchIn');await both(()=>ride().checked[0]);await b.tap('#punchIn');await both(()=>ride().playing);
  console.log('train');
  report.shots=a.state.ride.plan.shots.map(s=>s.kind);
  assert.deepEqual(report.shots.slice(0,2),['cocoa','stage']);
  if(boarding)await both(()=>ride().seconds>=0);
  else{
    await both(()=>reveal().waiting);
    await a.tap('#snowPearl');
    console.log('glass');
    if(video)report.clips=await all((p,i)=>cut(p,'forest-'+i,out));
    await both(()=>keepsake().opened&&keepsake().saved);
  }
  report.seats=await all(async(p,i)=>{
    const {rows,...data}=await p.evaluate(()=>{
      measures.done=true;
      return {...measures,song:reveal().notes.map(n=>n.bell),grip:ride().maxGrip,low:corner().low,stats:window.townMeter?.(),tolls:corner().audio.tolls};
    });
    write(scenario+'-frames-'+i,rows);
    data.intervals={};
    for(const k of boarding?['tower','town','train']:['tower','train','forest','glass']){
      const segment=rows.filter(([phase,t])=>k==='forest'?phase==='train'&&t>=26&&t<34:phase===k);
      data.intervals[k]=stats(segment);
    }
    console.log(i,data.intervals,data.rope,data.grip);
    if(boarding){
      assert.ok(data.intervals.train.seconds>=4.9&&data.intervals.tower.seconds>=15);
      assert.ok(data.contacts.every(n=>n>0));
      assert.equal(data.winter.prematureStar+data.winter.stray,0);
      if(runCurrent)assert.ok(data.stats.transitions.some(e=>e.to==='检票'));
      delete data.song;
      return data;
    }
    assert.deepEqual(data.song,report.song);
    if((process.argv.includes('--t15')||process.argv.includes('--t16')||process.argv.includes('--t17')||process.argv.includes('--t18')||process.argv.includes('--t19')||process.argv.includes('--t20')||(process.argv.includes('--t24')||process.argv.includes('--t23')||process.argv.includes('--t22')||process.argv.includes('--t21')))&&runCurrent){
      const {cab,cinema,prematureStar,stray,leaks}=data.winter;
      assert.ok(cab>0&&cinema>cab);assert.equal(prematureStar+stray+leaks,0,JSON.stringify(data.winter));
    }
    assert.ok(data.intervals.train.seconds>90&&data.intervals.glass.seconds>32);
    return data;
  });
  write(scenario,report);
  if(video||boarding)return;
  report.returns=[];
  for(let j=0;j<=3;j++){
    await all(p=>p.tap('#enterTown'));await both(()=>keepsake().town);
    await all(async p=>{await p.tap('#ticket');await p.tap('#toBell');});
    await sleep(1350);
    const pair=await all(retained);report.returns.push(pair);
    console.log('station',j,pair.map(x=>[x.memory,x.dom.jsEventListeners,x.heap]));
    write(scenario,report);
    if(j===3)break;
    await all(p=>p.tap('#way'));await both(()=>keepsake().opened&&!keepsake().town);
    await a.tap('#turn');await b.tap('#shake');await sleep(1250);
  }
});
