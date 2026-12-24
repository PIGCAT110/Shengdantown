import {run,out,sleep} from './device-edge.js';
import {preview as t20} from '../scripts/try-t20.js';
import {preview as t21} from '../scripts/try-t21.js';
const preview=process.argv.includes('--t21')?t21:t20;
import {film,trim} from './eve-film.js';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

assert.ok(process.argv.includes('--t20')||process.argv.includes('--t21'));
await run({scenario:'lights',preview},async({open,report})=>{
  const a=await open({width:1600,height:900,touch:false});
  await a.click('#gear');await a.click('#close');
  await a.waitForFunction(()=>window.mix&&mix.context.state==='running'&&corner().residents.scene.synced);
  const go=async i=>{
    await a.evaluate(i=>document.getElementById('place-'+i).click(),i);
    await a.waitForFunction(i=>corner().place===i,i);
  };
  const time=async i=>{
    await a.evaluate(i=>document.querySelector('[data-time="'+i+'"]').click(),i);
    await a.waitForFunction(i=>Math.abs(corner().light-i)<.005,i);
    const lit=await a.evaluate(()=>eve().star);
    assert.equal(lit,i===2?1:0);
  };
  // Record only the in-game framebuffer and the Web Audio mix. Revisit the
  // plaza after the tour at the exact same spawn, leaving the locals in motion.
  await time(0);await a.keyboard.press('h');
  await film(a,'clay');await sleep(5850);
  await time(1);await sleep(1450);await time(2);await sleep(4000);
  await go(13);await sleep(2550);
  await go(2);await sleep(3170);await time(0);await sleep(3490);
  await go(8);await sleep(2910);await time(1);await sleep(1470);
  await go(10);await sleep(2650);await time(2);await sleep(1990);
  await go(5);await sleep(5100);
  const trace=await a.evaluate(()=>{window.film.stop();return saved;});
  const {data,...video}=trim(Buffer.concat(a.pieces));
  const samples=trace.filter(v=>v.time>=video.offset).map(({time,...s})=>({...s,ms:Math.round(time-video.offset)}));
  video.sha256=createHash('sha256').update(data).digest('hex');
  video.file='lights.webm';video.cheer=video.ms-2420;
  video.clips=samples.filter((s,i)=>s.place!==samples[i-1]?.place).map(s=>[s.place,s.ms]);
  assert.deepEqual(video.clips.map(k=>k[0]),[5,13,2,8,10,5]);
  assert.deepEqual(await a.evaluate(()=>corner().size),[1600,900]);
  report.video=video;
  writeFileSync(out+video.file,data);
  writeFileSync(out+'lights-frames.json',JSON.stringify(samples));
  console.log(video);
});
