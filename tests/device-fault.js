import {run,sleep,out,write} from './device-edge.js';
import assert from 'node:assert/strict';
import {archive} from '../server/rooms.js';
const scenario='recovery';
const op=(p,k,arg)=>p.hit('#market [data-op="'+k+'"]'+(arg==null?'':'[data-arg="'+arg+'"]')+':visible');
const has=(p,s,re)=>p.locator(s).filter({hasText:re}).waitFor();
const stable=()=>duet().connected&&duet().live.every(Boolean);
const delay=85;
await run({seed:false,scenario,delay},async({open,both,all,report,app,path})=>{
  const a=await open({touch:false}),inv=async()=>{
    await a.click('#ticket');const url=await a.getAttribute('#another','href');await a.click('#close');return url;
  };
  const b=await open({invite:await inv(),width:844,height:390,dpr:2});
  await both(stable);await sleep(1400);
  const snapshot=()=>all(p=>p.evaluate(()=>({
    rev:duet().revision,seat:duet().seat,notes:duet().notes.map(n=>n.bell),
    version:yard().version,held:yard().previews.map(Boolean),ropes:eve().held,
    checked:ride().checked,ride:ride().step,scene:reveal().step,saved:keepsake().saved
  })));
  report.faults=[];
  const drop=async(name,kind='offline')=>{
    const before=await snapshot(),at=performance.now();
    if(kind==='offline')await b.context().setOffline(true);else app.disconnect();
    if(kind==='offline')await a.waitForFunction(()=>!duet().live[1]);
    await b.waitForFunction(()=>!duet().connected);
    const detected=performance.now();
    if(kind==='offline'){await sleep(670);await b.context().setOffline(false);}
    const from=performance.now();
    await both(stable);
    const restored=performance.now(),after=await snapshot();
    const row={name,kind,before,after,detectionMs:Math.round(detected-at),recoverMs:Math.round(restored-from),
      elapsedMs:Math.round(restored-at),balance:a.state.festival.ledger.map(o=>o.balance)};
    report.faults.push(row);console.log(name,row.recoverMs,row.balance);
    write(scenario,report);
    assert.deepEqual(after.map(o=>o.seat),[0,1]);
    assert.equal(after[0].rev,after[1].rev);
    assert.deepEqual(after[0].notes,before[0].notes);
    assert.equal(after[0].version,before[0].version);
    return row;
  };
  await b.tap('[data-bell="0"]');await both(()=>duet().notes.length===1);
  await drop('合奏');
  for(const [n,p] of [b,a].entries()){
    await p.hit('#assist');await both(n===0?()=>duet().notes.length===3:()=>duet().notes.length===6);
  }
  await both(()=>document.querySelector('#panel').open);
  await all(p=>p.hit('#close'));
  await b.tap('#openBuild');await b.tap('[data-kind="lamp"]');await both(()=>!!yard().previews[1]);
  const lease=await drop('占用');
  assert.ok(lease.after.every(o=>o.held.every(v=>!v)));
  await all(p=>p.hit('#prep'));
  await op(a,'start','wire');await op(b,'yes');
  for(const p of [a,b]){await op(p,'assist');await op(p,'plug','join');}
  await has(a,'#reward',/第 1 枚/);
  await all(p=>op(p,'album'));
  await op(b,'start','sled');await op(a,'yes');await op(b,'spend');await op(b,'pass');
  await a.locator('#market [data-op="yes"]:visible').waitFor();
  const card=await drop('用卡');
  assert.deepEqual(card.balance,[1]);
  for(const p of [a,b]){
    if(await p.locator('#market[open]').isVisible())await p.hit('#returnTown');
    await p.hit('#prep');
  }
  await op(b,'start','sled');await op(a,'yes');await op(b,'spend');await op(b,'pass');await op(a,'yes');
  await has(a,'#reward',/第 2 枚/);await all(p=>p.hit('#returnTown'));
  await a.click('#openBuild');await a.click('[data-kind="shop"]');await a.click('#commit');
  await b.waitForFunction(()=>yard().previews[0]?.offer);await b.tap('#seeOther');await b.tap('#commit');
  await both(()=>yard().version===1&&!yard().busy);
  await all(async p=>{await p.hit('#finishBuild');await p.hit('#prep');});
  await op(a,'start','bake');await op(b,'yes');
  for(let j=1;j<=3;j++){
    await op(a,'snap');await op(b,'snap');
    if(j<3)await has(a,'#counter',new RegExp(j+' / 3'));else await a.locator('[data-op="eye"]').first().waitFor();
  }
  await op(a,'eye',1);await op(b,'eye',2);
  for(const p of [a,b]){await has(p,'#reward',/第 3 枚/);await p.hit('#returnTown');}
  assert.deepEqual(a.state.festival.ledger.map(o=>o.balance),[1,0,1]);
  await a.click('#way');await a.click('#tug');await both(()=>eve().held[0]);
  const rope=await drop('拉绳');assert.ok(rope.after.every(o=>!o.ropes.some(Boolean)));
  await b.tap('#way');await both(()=>eve().deck.every(Boolean));
  await all(p=>p.hit('#tug'));await both(()=>eve().phase==='night');
  console.log('night');
  await all(p=>p.hit('#way'));await a.click('#punchIn');await both(()=>ride().checked[0]);
  const ticket=await drop('检票');assert.ok(ticket.after.every(o=>!o.checked.some(Boolean)&&o.ride===-1));
  for(const p of [a,b])if(!await p.locator('#dispatch[open]').isVisible())await p.hit('#way');
  await all(p=>p.hit('#punchIn'));await both(()=>ride().playing);
  await both(()=>ride().seconds>28);
  const stop=await drop('林间夜行','socket');
  assert.ok(stop.after.every(o=>o.ride===4));
  await a.click('#resumeBoth');await sleep(520);
  assert.equal(await a.evaluate(()=>ride().playing),false);
  await b.tap('#resumeBoth');await both(()=>ride().playing);await both(()=>reveal().waiting);
  await a.click('#snowPearl');await both(()=>reveal().seconds>17);
  const revealFault=await drop('揭晓');
  assert.ok(revealFault.after.every(o=>o.scene===3));
  await a.click('#resumeSnow');await sleep(480);assert.equal(await a.evaluate(()=>window.reveal().playing),false);
  await b.tap('#resumeSnow');await both(()=>window.reveal().seconds>30);
  // Interrupt after the server has committed the first seal but before the
  // display tools open. Check the persisted object across a second reconnect.
  await both(()=>keepsake().saved);
  const id=await a.evaluate(()=>JSON.parse(localStorage.getItem('cedar.v1.'+location.hash.slice(8))).room);
  const state=()=>{const db=archive(path);try{return db.read(id);}finally{db.close();}};
  const s=state();assert.ok(s.firstNight);
  await drop('保存','socket');await both(()=>keepsake().saved&&keepsake().opened);
  const resumed=state();
  assert.deepEqual(s.firstNight,resumed.firstNight);
  assert.deepEqual(resumed.festival.ledger.map(o=>o.balance),[1,0,1]);
  report.saved={same:true,receipts:resumed.keptReceipts.length,notes:resumed.firstNight.notes.map(n=>n.bell)};
  assert.equal(report.saved.receipts,1);
  await b.screenshot({path:out+'recovered.jpg'});
});
