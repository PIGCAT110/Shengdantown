// Compare retained counters only. No collection during the separate timed benchmark.
const {launch,open,state,stable,spot,time,quality,assert,delay}=require('./corner-env.cjs');
(async()=>{
  const browser=await launch();
  try{
    const {p,log,cdp,goto,write}=await open(browser);
    await goto();log.returns=[];
    for(let i=0;i<4;i++){
      await spot(p,1);await quality(p,true);await time(p,2);
      await p.keyboard.press('v');await stable(p);await p.keyboard.press('2');await stable(p);
      await p.keyboard.press('b');await stable(p);await spot(p,5);await p.keyboard.press('v');await stable(p);
      await quality(p,false);await spot(p,18);
      await p.keyboard.down('w');await delay(330);await p.keyboard.up('w');
      await spot(p,19);await p.keyboard.press('c');await delay(380);
      await spot(p,11);await spot(p,15);await spot(p,0);await time(p,0);
      await p.waitForFunction(()=>!corner().audio.live);
      await cdp.send('HeapProfiler.collectGarbage');await delay(110);
      const s=await state(p);
      const r={round:i,memory:s.memory,audio:s.audio,camera:s.camera,low:s.low,
        counters:await cdp.send('Memory.getDOMCounters'),heap:await cdp.send('Runtime.getHeapUsage')};
      log.returns.push(r);console.log(i,r.counters,r.memory,r.heap.usedSize);
    }
    const a=log.returns.at(-1);
    for(const r of log.returns.slice(1)){
      assert.deepEqual(r.camera,a.camera);assert.equal(r.low,false);
      assert.deepEqual(r.memory,a.memory);assert.equal(r.audio.live,0);
      assert.equal(r.counters.jsEventListeners,a.counters.jsEventListeners);
      assert.equal(r.counters.documents,1);
    }
    write('retained');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
