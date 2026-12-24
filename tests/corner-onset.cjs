const {assert,fs,root,file,hash,launch,open,stable,delay}=require('./corner-env.cjs');
(async()=>{
  const browser=await launch();
  try{
    const results=[];
    for(const mute of [false,true,true,false,false,true]){
      const {p,log,goto}=await open(browser);
      await goto();if(mute)await p.click('#sound');
      await p.keyboard.press('v');await stable(p);
      await p.evaluate(()=>{
        const s=window.obs={times:[],edges:[],tasks:[],strikes:0};
        new PerformanceObserver(list=>{for(const e of list.getEntries())s.tasks.push([e.startTime,e.duration]);})
          .observe({entryTypes:['longtask']});
        let last;
        function frame(t){
          if(last)s.times.push([t,t-last]);last=t;
          const n=corner().strikes;
          if(n!==s.strikes){s.edges.push(t);s.strikes=n;}
          requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
      for(let i=0;i<2;i++){
        await p.keyboard.press('1');
        await p.waitForFunction(n=>obs.strikes===n,i+1);
        await stable(p);await delay(300);
      }
      const result=await p.evaluate(()=>{
        const {edges,times,tasks}=obs;
        return {tones:corner().audio.tones,windows:edges.map(at=>{
          const list=times.filter(([t])=>Math.abs(t-at)<=320);
          return {at,deltas:list.filter(([,dt])=>dt>=25).map(([t,dt])=>[t-at,dt]),peak:Math.max(...list.map(e=>e[1])),
            longTasks:tasks.filter(([t,d])=>t+d>=at-320&&t<at+320)};
        })};
      });
      assert.equal(result.tones,mute?0:2);assert.equal(log.sha256,hash(file));
      assert.deepEqual(log.errors,[]);assert.deepEqual(log.network,[]);
      results.push({mute,...result});await p.close();
      console.log(mute?'silent':'sound',result.windows.map(w=>w.peak));
    }
    fs.writeFileSync(root+'/onset.json',JSON.stringify({sha256:hash(file),edge:browser.version(),results},null,2)+'\n');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
