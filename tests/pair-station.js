import {run,sleep,out} from './device-edge.js';
import assert from 'node:assert/strict';
assert.ok(process.argv.includes('--t18'));
await run({seed:false,scenario:'platform',delay:43},async({open,both,all,report})=>{
  const a=await open({width:1440,height:810,touch:false});
  await a.click('#ticket');const invite=await a.getAttribute('#another','href');await a.click('#close');
  const b=await open({width:390,height:844,invite});
  for(const p of [a,b])p.setDefaultTimeout(6000);
  await both(()=>duet().live.every(Boolean));
  await sleep(1940);
  const shot=async n=>all((p,i)=>p.screenshot({path:out+n+'-'+i+'.jpg',quality:96}));
  async function separate(){
    const overlap=await b.evaluate(()=>{
      const [x,y]=['duetBar','forTwo'].map(id=>document.getElementById(id).getBoundingClientRect());
      return Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);
    });
    assert.ok(overlap<=0,'station controls overlap by '+overlap);
  }
  await separate();await shot('platform');
  await b.hit('#pairMenu');await shot('options');
  await b.hit('#pair-hug');await a.waitForSelector('#pair-accept');await shot('meet');await a.hit('#pair-accept');
  await both(()=>{const q=corner().pair;return q.active&&q.t>q.state.start+1;});
  await shot('station-hug');
  await both(()=>!corner().pair.state);await sleep(440);
  report.hugs=await all(p=>p.evaluate(()=>corner().audio.pairCues.hug));
  assert.deepEqual(report.hugs,[1,1]);
  await b.setViewportSize({width:320,height:680});await b.hit('#pairMenu');await separate();await shot('small');
  await b.hit('#pair-close');await a.hit('#pairMenu');await a.hit('#pair-snow');await b.waitForSelector('#pair-accept');await separate();await shot('request');
  await b.hit('#pair-decline');await a.waitForSelector('#pairMenu');
  assert.equal(await a.evaluate(()=>duet().notes.length),0);
});
