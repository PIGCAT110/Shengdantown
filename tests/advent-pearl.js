import {run,out,sleep,baseline} from './device-edge.js';
import {home} from './reveal-room.js';
import * as fair from '../server/fair.js';
import assert from 'node:assert/strict';

// Both players have finished the train. Run the actual station controls
// on isolated tickets, without restoring or advancing a player's game.
function fixture(){
  const x=home({after(){}},false,fair);
  try{
    const data=x.state();
    data.players[0].name='小满';data.players[1].name='阿岚';
    return data;
  }finally{x.db.close()}
}
assert.ok(process.argv.includes('--t15')&&!baseline);
await run({scenario:'pearl',delay:18,fixture},async({open,both,all,report})=>{
  const a=await open(),b=await open();
  await both(()=>duet().live.every(Boolean));
  await a.tap('#gear');await a.tap('#low');await a.tap('#close');await b.tap('#sound');
  await a.click('#way');await a.waitForFunction(()=>reveal().ready[0]);
  await b.click('#ticket');await b.click('#returnRack');await both(()=>reveal().waiting);
  await sleep(630);
  await a.screenshot({path:out+'window-ice.jpg',quality:95});
  await sleep(280);
  await all(p=>p.evaluate(()=>{
    const stamp=document.querySelector('#loading canvas');
    const readable=stamp.getContext('2d').getContextAttributes().willReadFrequently;
    const stats=window.melt={readable,low:corner().low,rows:[],notes:duet().notes.length};
    let prev;
    function frame(){
      const r=reveal(),now=performance.now();
      if(prev)stats.rows.push([r.step,+r.seconds.toFixed(4),+(now-prev).toFixed(2)]);
      prev=now;
      if(r.seconds<2.85)requestAnimationFrame(frame);else stats.done=true;
    }
    requestAnimationFrame(frame);
  }));
  await sleep(420);await a.tap('#snowPearl');
  await both(()=>melt.done);
  report.seats=await all(async p=>{
    const data=await p.evaluate(()=>({...melt,source:reveal().source,after:duet().notes.length}));
    const first=data.rows.filter(([step,t])=>step===0&&t<1).map(r=>r[2]).sort((a,b)=>a-b);
    data.firstSecond={n:first.length,p95:first[Math.ceil(.95*first.length)-1],max:first.at(-1),over100:first.filter(t=>t>100).length};
    console.log(data.low,data.firstSecond,data.source);
    assert.ok(data.readable&&data.rows.some(([step])=>step===-1));
    assert.ok(data.rows.at(-1)[1]>=2.85&&first.length>5);
    assert.equal(data.notes,6);assert.equal(data.after,6);assert.equal(data.source,0);
    return data;
  });
  assert.deepEqual(report.seats.map(s=>s.low),[false,true]);
});
