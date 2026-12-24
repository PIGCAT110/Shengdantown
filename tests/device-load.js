import {run,sleep,write,out,dense} from './device-edge.js';
import {film,cut} from './ride-film.js';
import assert from 'node:assert/strict';

const scenario='load';
assert.ok(dense,'use --dense for the 96-piece fixture');
await run({scenario},async({open,all,both,report})=>{
  const a=await open({touch:false}),b=await open({width:844,height:390,dpr:2});
  await both(()=>duet().live.every(Boolean));
  report.items=a.state.town.items.length;
  assert.equal(report.items,96);
  await a.hit('#gear');await a.uncheck('#fine');await a.hit('#close');
  await b.hit('#gear');await b.hit('#close');await b.hit('#sound');
  const stable=()=>both(()=>!corner().changing);
  const shots=async key=>all((p,i)=>p.screenshot({path:out+key+'-'+i+'.jpg',quality:91}));
  const sample=()=>all(p=>p.evaluate(()=>{
    const c=corner();
    return {frame:c.frames,position:c.position,mode:c.mode,rate:c.sampling,visible:c.render,
      parts:c.memory,heap:performance.memory?.usedJSHeapSize,stats:townMeter()};
  }));
  await all(p=>p.hit('#openBuild'));await stable();
  await all(p=>p.hit('#locate'));await stable();
  report.start=await sample();
  console.log('east',await a.evaluate(()=>yard().aim));
  await shots('east');
  const fast=process.argv.includes('--short');
  const start=performance.now();
  report.steps=[];
  for(let i=0;i<(fast?2:18);i++){
    await all(async p=>{
      if(i%6===5)return p.hit('#nextPlot');
      return await p.locator('#spinMap').isVisible()?p.hit('#spinMap'):p.keyboard.press('f');
    });await stable();
    await sleep(fast?400:3100);
    report.steps.push(await all(p=>p.evaluate(()=>({aim:yard().aim,heap:performance.memory?.usedJSHeapSize}))));
  }
  if(!fast)await sleep(Math.max(0,62500+start-performance.now()));
  report.end=await sample();write(scenario,report);
  for(const v of report.end){
    const build=v.stats.samples['建造 · '+v.stats.quality];
    console.log('map',v.stats.quality,build);
    if(!fast)assert.ok(build.seconds>=60);
  }
  await all(p=>p.hit('#finishBuild'));await stable();
  await all(async p=>{
    await p.keyboard.press('m');await p.hit('#place-11');
    if(await p.evaluate(()=>corner().mode==='first'))await p.hit('#view');
  });
  await stable();await sleep(600);
  await film(a);
  await all(p=>p.keyboard.down('w'));
  await sleep(1610);
  await all(p=>p.waitForFunction(()=>corner().pose.action==='ice',null,{timeout:5000}));
  const skate=()=>all(p=>p.evaluate(()=>{
    const {position,pose,friendPose}=corner();
    return {position,pose,partner:friendPose.action};
  }));
  report.ice=[await skate()];await shots('lake');await sleep(880);
  await all(p=>p.keyboard.up('w'));await sleep(690);
  report.ice.push(await skate());
  for(const seat of report.ice[0])assert.ok(seat.pose.legs.every(l=>l.blade)&&seat.pose.velocity>0);
  console.log('skate',report.ice[0].map(s=>s.position));
  await a.keyboard.down('d');await sleep(980);await a.keyboard.up('d');await sleep(820);
  await all(p=>p.hit('#way'));await both(()=>eve().deck.every(Boolean));
  await a.hit('#tug');await sleep(1250);await b.hit('#tug');await both(()=>eve().playing);
  await sleep(1450);await shots('ropes');
  report.ropes=await all(p=>p.evaluate(()=>eve().gaps));
  await both(()=>eve().phase==='night');await sleep(950);
  await shots('night');
  report.night=await sample();
  report.clip=await cut(a,'ice-tower',out);
  write(scenario,report);
  console.log('night',report.night.map(v=>v.stats.samples['钟楼 · '+v.stats.quality]));
});
