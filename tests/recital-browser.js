import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {run,out,video,sleep} from './device-edge.js';
import {preview} from '../scripts/try-t26.js';
import {checkIn} from './lake-walk.js';
import {routine,soloRoutine} from '../src/rink/recital.js';
import {film} from './ride-film.js';
import {trim} from './eve-film.js';

const pair=process.argv.includes('--pair'),quick=process.argv.includes('--quick');
const scenario=quick?'opening':pair?'stage-pair':'stage';
function play({ids,sheet,touch,pair}){
  const canvas=document.getElementById('town');
  const events=[],checks=[],seen=new Set();
  let last=-1;
  const keys={tap:['Space','Enter'],turn:['KeyF','KeyL'],alt:['ShiftLeft','ShiftRight']};
  return new Promise((ok,fail)=>{
    const timeout=setTimeout(()=>fail(Error('music timeout')),65000);
    function frame(){
      const state=corner(),{now,run:r,result}=state.sport;
      if(result){
        clearTimeout(timeout);ok({events,checks,result,sound:state.audio.concert});return;
      }
      if(!r)return fail(Error('unexpected exit'));
      const t=now-r.start;
      if(t-last>.19){checks.push([+t.toFixed(3),r.index,r.move?.kind,state.audio.concert.scheduled,
        state.sport.rink.contact?.heights,r.score]);last=t;}
      for(const [j,q] of sheet.entries())for(const i of ids){
        const k=j+'-'+i;
        if(seen.has(k)||t<q.targets[i]+(pair&&i===1&&j===1?.176:0))continue;
        seen.add(k);
        if(pair&&i===1&&j===4)continue;
        if(touch){
          const button=document.getElementById('rink-show'+q.key);
          button.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,pointerType:'touch'}));
        }else for(const type of ['keydown','keyup']){
          canvas.dispatchEvent(new KeyboardEvent(type,{code:keys[q.key][pair?0:i],bubbles:true,cancelable:true}));
        }
        events.push({i,j,t:+t.toFixed(3),q:q.key});
      }
      requestAnimationFrame(frame);
    }
    frame();
  });
}
await run({scenario,preview,delay:pair?14:0},async({open,both,all,report})=>{
  const a=await open({touch:false});
  const b=pair?await open({width:390,height:844,touch:true}):null;
  if(b)await both(()=>duet().live.every(Boolean));
  const snap=async key=>all((p,i)=>p.screenshot({path:out+scenario+'-'+key+i+'.jpg',quality:94}));
  const at=t=>a.waitForFunction(v=>corner().sport.run?.elapsed>=v,t,{timeout:61000});
  await sleep(580);await snap('menu');
  await a.hit('#gear');await a.hit('#close');await a.waitForFunction(()=>window.mix!=null);
  if(video)await film(a);
  await checkIn(a);await a.hit(pair?'#rink-recital':'#rink-encore');
  if(b)await b.hit('#rink-accept');
  await both(()=>corner().sport.run?.route==='recital');
  if(video)report.start=await a.evaluate(()=>trace.at(-1).time+1000*(corner().sport.run.start-corner().sport.now));
  await snap('intro');
  const flight=all((p,i)=>p.evaluate(play,{sheet:pair?routine[0]:soloRoutine,pair,ids:[i],touch:i===1}));
  flight.catch(()=>{});
  await at(1.66);await snap('count');
  await at(3.61);await snap('join');
  await at(5.97);await snap('turn');
  await at(9.17);await snap('lead');
  await at(11.82);await snap('rise');
  await at(12.35);await snap('lift');
  if(quick){
    console.log(await a.evaluate(()=>[corner().sport.run.history,corner().audio]));
    await a.hit('#rink-exit');return; // short visual check
  }
  await at(22.74);await snap('swap');
  await at(40.66);await snap('wings');
  await at(46.37);await snap('bow');
  report.play=await flight;
  report.timing=await all(p=>p.evaluate(()=>townMeter().samples));
  await snap('result');
  if(video){
    await a.evaluate(async()=>{window.film.stop();await saved;});
    const {data,...meta}=trim(Buffer.concat(a.pieces));report.video={...meta,zero:Math.round(report.start-meta.offset)};
    writeFileSync(out+'recital.webm',data);
  }
  const r=report.play[0].result;
  console.log(scenario,r.hits,r.score,r.perfect,r.tech,r.harmony,r.stars);
  if(pair)assert.deepEqual(r,report.play[1].result);
  assert.equal(r.hits,pair?12:13);assert.ok(r.history[1].harmony<=(pair?36:40));
  assert.ok(r.stars>=(pair?2:3));assert.ok(r.score===r.harmony+r.tech);
  for(const s of report.play){
    assert.equal(s.sound.voices,0);
    assert.ok(s.checks.at(-1)[3]>=79);
  }
  await a.hit('#rink-retry');if(b)await b.hit('#rink-accept');
  await both(()=>corner().sport.run?.variant===1);
  report.retry=await a.evaluate(()=>corner().sport.run.best);
  assert.equal(report.retry,r.score);
  await a.hit('#rink-mute');
  await a.waitForFunction(()=>!corner().audio.enabled&&!corner().audio.concert.voices);
  await a.hit('#rink-mute');await a.waitForFunction(()=>corner().audio.concert.voices>0);
  if(b){
    await b.setViewportSize({width:844,height:390});
    await sleep(230);await snap('horizontal');
    const check=await b.evaluate(()=>[...document.querySelectorAll('#rink-show button,#rink-live .ice-bar button')]
      .filter(v=>v.offsetWidth).map(v=>{
        const {x,y,width,height}=v.getBoundingClientRect();
        return [v.id,v.contains(document.elementFromPoint(x+width/2,y+height/2))];
      }));
    assert.ok(check.every(([,ok])=>ok));report.hitTests=check;
  }
  await a.hit('#rink-exit');await both(()=>!corner().sport.run&&!corner().audio.concert.voices);
  report.mutedAndRestored=true;
});
