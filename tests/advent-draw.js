import {run,sleep} from './device-edge.js';
import assert from 'node:assert/strict';

assert.ok(process.argv.includes('--t15'),'请使用 --t15，可加 --baseline 对照原 T13 成品');
await run({seed:false,scenario:'draw'},async({open,report})=>{
  const p=await open({touch:false,width:1440,height:810});
  report.cost=[];
  for(const quality of ['fine','standard','low'])for(const place of [10,5,0,15,18]){
    await p.evaluate(([place,q])=>{
      document.getElementById('place-'+place).click();
      for(const key of ['low','fine']){
        const o=document.getElementById(key);
        if(o.checked!==(q===key)){o.checked=q===key;o.dispatchEvent(new Event('change'));}
      }
    },[place,quality]);
    await p.waitForFunction(()=>!corner().changing);
    await sleep(680);
    // Renderer counters reset once per displayed frame, before all passes.
    // Include a mix of shadow refresh and reuse instead of sampling one frame.
    const result=await p.evaluate(()=>new Promise(resolve=>{
      const stamps=[],draws=[],tri=[],frames=[];
      let prior;
      function probe(t){
        const c=corner();
        if(prior){
          stamps.push(t-prior);draws.push(c.render.calls);
          tri.push(c.render.triangles);frames.push(c.frames);
        }
        prior=t;
        if(stamps.length<144)return requestAnimationFrame(probe);
        function range(a){
          const b=a.slice().sort((u,v)=>u-v),mean=b.reduce((u,v)=>u+v,0)/b.length;
          return {min:b[0],mean:+mean.toFixed(2),p50:+b[71].toFixed(2),
            p95:+b[136].toFixed(2),max:+b.at(-1).toFixed(2)};
        }
        resolve({interval:range(stamps),draws:range(draws),triangles:range(tri),samples:new Set(frames).size,
          memory:c.memory,low:c.low,sampling:c.sampling,position:c.position,camera:c.camera,light:c.light,mode:c.mode,size:c.size});
      }
      requestAnimationFrame(probe);
    }));
    assert.equal(result.samples,144);assert.equal(result.mode,'first');assert.equal(result.low,quality==='low');
    assert.ok(result.triangles.min>0&&result.interval.p50>0);
    report.cost.push({quality,place,...result});
    console.log(quality,place,result.triangles.mean,result.interval.p50,result.interval.p95);
  }
});
