import {checkIn} from './lake-walk.js';
import {run,sleep,record} from './device-edge.js';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const old=process.argv.includes('--t25'),edition=old?'t25':'t26';
const {preview}=await import('../scripts/try-'+edition+'.js');
const base=(record?'evidence/T26/':'tmp/t26/')+(old?'before/':'after/');
mkdirSync(base,{recursive:true});
const shot=process.argv.includes('--quick');
const name=shot?'inspect':'frames';
await run({scenario:name,preview},async({open,report})=>{
  const p=await open({touch:false});
  const results=report.windows={};
  const sameCanvas=await p.evaluateHandle(()=>document.getElementById('town'));
  await p.evaluate(()=>{
    window.gaps=[];
    let end=performance.now();
    function monitor(){
      const start=performance.now();
      if(start-end>35)gaps.push({ms:+(start-end).toFixed(1),mode:document.body.classList.contains('ridge')?'ridge':document.body.classList.contains('rink')?'rink':'town'});
      end=start;requestAnimationFrame(monitor);
    }
    requestAnimationFrame(monitor);
  });
  async function capture(key){
    await p.screenshot({path:base+key+'.jpg',quality:94});
  }
  async function sample(key){
    await sleep(640);
    assert.equal(await p.evaluate(el=>el===document.getElementById('town'),sameCanvas),true);
    const data=results[key]=await p.evaluate(span=>new Promise(ok=>{
      const at=performance.now(),samples=[],steps=[],positions=[],packets=[];
      let last=at;
      function poll(){
        const state=corner(),now=performance.now();
        if(state.sport.run){
          if(state.sport.rink?.world&&state.sport.rink.contact){
            positions.push(state.sport.rink.contact.positions[0].join('/'));
            steps.push(state.sport.rink.sampleTime);
          }
          if(state.sampling.focus)positions.push(state.sampling.focus.join('/'));
          packets.push(state.sport.run.elapsed);
          if(state.sampling.time!=null)steps.push(state.sampling.time);
        }
        samples.push(now-last);last=now;
        if(now-at<span)return requestAnimationFrame(poll);
        samples.sort((a,b)=>a-b);
        const q=k=>+samples[Math.floor((samples.length-1)*k)].toFixed(2);
        ok({fps:+(samples.length*1000/(now-at)).toFixed(2),frames:samples.length,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),
          over50:samples.filter(s=>s>50).length,over100:samples.filter(s=>s>100).length,
          positions:new Set(positions).size,movementFrames:new Set(steps).size,posePackets:new Set(packets).size,
          sampling:state.sampling,gl:state.render,shadows:state.shadowSize,low:state.low,hdr:state.hdr,light:state.light});
      }
      requestAnimationFrame(poll);
    }),shot?800:5600);
    console.log(key,data.fps,data.p95,data.max,data.gl.calls,data.movementFrames,data.posePackets);
    await capture(key);
  }
  await sleep(640);await capture('menu');
  if(old){await p.hit('#rink-classic');await p.waitForSelector('#frost-rink');}
  await sample('town');
  if(old){await p.hit('#frost-rink');await p.hit('#rink-dance');}
  else {await checkIn(p);await p.hit('#rink-practice');}
  await p.waitForFunction(()=>corner().sport.run?.elapsed>.12);
  if(old){
    for(const key of ['Space','Enter'])await p.keyboard.press(key);
    await p.waitForFunction(()=>corner().sport.run?.linked&&!corner().sport.run.move);
  }
  await p.keyboard.down('KeyW');if(old)await p.keyboard.down('ArrowUp');
  await sample('ice');
  await p.keyboard.up('KeyW');if(old)await p.keyboard.up('ArrowUp');
  await p.hit('#rink-exit');
  if(!old){await p.waitForFunction(()=>!corner().sport.run);await checkIn(p,true);}
  await p.hit('#rink-ski');
  await p.waitForSelector('#ridge-race');await sleep(700);await capture('ridge');
  for(const mode of ['solo','race']){
    await p.hit('#ridge-'+mode);
    await p.waitForFunction(()=>corner().sport.run?.elapsed>.1);
    await sample(mode);
    await p.hit('#ridge-exit');await p.waitForSelector('#ridge-solo');
  }
  await p.hit('#ridge-ice');if(old)await p.hit('#rink-classic');await sleep(750);await capture('return');
  if(!old){
    const {town,ice,solo,race}=results;
    for(const v of [ice,solo,race]){
      assert.equal(v.sampling.scale,town.sampling.scale);
      assert.equal(v.sampling.msaa,town.sampling.msaa);
      assert.equal(v.shadows,town.shadows);
      assert.equal(v.sampling.views,v===race?2:1);
      assert.ok(v.movementFrames>v.frames*.8&&v.positions>v.frames*.8);
    }
    assert.equal((await p.evaluate(()=>corner().sampling)).views,1);
  }
  report.gapsIncludingScreens=await p.evaluate(()=>gaps);
  report.sameCanvas=true;
  assert.deepEqual(report.errors,[]);
  writeFileSync(base+name+'.json',JSON.stringify(report,null,2));
});
