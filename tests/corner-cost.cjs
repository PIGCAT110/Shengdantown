const os=require('node:os');
const {assert,root,fs,record,launch,state,open,delay,stable,spot,time,quality}=require('./corner-env.cjs');
const args=process.argv.slice(2).filter(x=>!x.startsWith('--'));
function describe(samples){
  const sorted=[...samples].sort((a,b)=>a-b);
  const percentile=p=>sorted[Math.ceil(p*sorted.length)-1];
  const total=samples.reduce((a,b)=>a+b);
  return {intervals:samples.length,totalMs:total,fps:1000*samples.length/total,
    p50:percentile(.5),p95:percentile(.95),max:sorted.at(-1),over100:samples.filter(x=>x>100).length};
}
async function cold(){
  const rows=[];
  for(let i=0;i<(record?3:1);i++){
    const browser=await launch();
    try{
      const {p,log,goto,write}=await open(browser);
      const cdp=await browser.newBrowserCDPSession();
      const hw=await cdp.send('SystemInfo.getInfo');
      log.system={platform:os.platform(),release:os.release(),cpu:os.cpus()[0].model,ramBytes:os.totalmem(),
        gpu:hw.gpu.auxAttributes.glRenderer,accelerated:hw.gpu.featureStatus.webgl2};
      await goto();
      await p.keyboard.down('w');
      const x0=(await state(p)).position[0];
      await p.waitForFunction(x=>corner().position[0]>x+.01,x0);
      log.controlledMs=await p.evaluate(()=>performance.now());await p.keyboard.up('w');
      log.firstWalk=await state(p);
      await p.keyboard.press('1');
      await p.waitForFunction(()=>corner().strikes===1);
      log.firstNote=await state(p);
      assert.equal(log.firstNote.audio.tones,1);
      assert(log.firstNote.lastHit.gapM<.054);
      write('cold-'+(i+1));
      rows.push(log.controlledMs);console.log('COLD',i+1,log.system,log.controlledMs,log.firstWalk.readyMs);
    }finally{await browser.close();}
  }
  console.log('cold times in ms',rows);
}
async function benchmark(low){
  const browser=await launch();
  try{
    const {p,log,cdp,goto,write}=await open(browser);
    await goto();await quality(p,low);
    const name=low?'economy':'standard';log.name=name;log.cycles=[];
    function sampleState(){
      return p.evaluate(()=>{
        const s=corner();
        return {frames:s.frames,render:s.render,memory:s.memory,size:s.size,sampling:s.sampling,audio:s.audio,position:s.position,
          camera:s.camera,strikes:s.strikes,steps:s.steps,low:s.low,light:s.light,mode:s.mode,trees:s.trees};
      });
    }
    const resources=async()=>({
      scene:await sampleState(),counters:await cdp.send('Memory.getDOMCounters'),heap:await cdp.send('Runtime.getHeapUsage')
    });
    // Sample the complete route, including UI switches, without running a recorder or forcing GC.
    await p.evaluate(()=>{
      const d=window.cost={times:[],samples:[],stop:false};
      let prev;
      function frame(t){
        if(d.stop)return;
        if(prev!==undefined)d.times.push(Math.round((t-prev)*1000)/1000);
        if(d.times.length%20===0){
          const s=corner();
          d.samples.push([t,s.render.triangles,s.render.calls,s.memory.geometries,s.memory.textures,s.audio.live,
            s.render.points,s.render.lines,performance.memory?.usedJSHeapSize??0]);
        }
        prev=t;requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    log.begin=await resources();
    for(let i=0;i<3;i++){
      const start=performance.now(),cycle={before:await sampleState()};
      const holdUntil=async ms=>{if(record)await delay(Math.max(0,start+ms-performance.now()));};
      const mark=async label=>{
        cycle[label]=await resources();
        cycle[label].elapsed=performance.now()-start;
      };
      await p.keyboard.press('v');await stable(p);
      await p.keyboard.press(String(i+1));await p.waitForFunction(n=>corner().strikes===n,i+1);
      await mark('ring');await stable(p);
      await time(p,1);await holdUntil(7500);await mark('dusk');
      await p.keyboard.press('b');await stable(p);await time(p,2);
      await mark('district');await holdUntil(10900);
      await p.keyboard.press('Escape');await stable(p);
      await spot(p,5);await mark('plaza');await holdUntil(13700);
      await spot(p,2);await p.keyboard.press('v');await stable(p);await mark('bakery');
      await holdUntil(16700);await spot(p,10);await time(p,0);await holdUntil(20100);
      await mark('returned');
      const end=cycle.returned.scene;
      assert.deepEqual(end.camera,log.begin.scene.camera);assert.equal(end.low,low);
      assert.equal(end.audio.live,0);assert.equal(end.strikes,i+1);assert.equal(end.audio.tones,i+1);
      log.cycles.push(cycle);console.log(name,'cycle',i+1,end.memory,cycle.returned.counters);
    }
    const {times,samples}=await p.evaluate(()=>{window.cost.stop=true;return window.cost;});
    log.stats=describe(times);
    if(record)assert(log.stats.totalMs>=60000);
    log.peak=Object.fromEntries(['triangles','calls','geometries','textures','oneShots','points','lines','heapSampleBytes']
      .map((key,i)=>[key,Math.max(...samples.map(s=>s[i+1]))]));
    log.budget=log.stats.p95<=1000/60;
    log.elapsedMs=times;
    log.sceneSamples=samples;
    // Forced collections happen after the timing window. Keep browser counters separate from objects in Three.
    await cdp.send('HeapProfiler.collectGarbage');log.afterGC=await resources();
    write(name);console.log(name,log.stats,log.peak,'saved in',root);
  }finally{await browser.close();}
}
(async()=>{
  for(const part of ['cold','standard','economy']){
    if(args.length&&!args.includes(part))continue;
    if(part==='cold')await cold();else await benchmark(part==='economy');
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
