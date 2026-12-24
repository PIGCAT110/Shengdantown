import {run,out,write} from './device-edge.js';
import {recordAudio,sampleAudio} from './duet-sound.js';
import assert from 'node:assert/strict';
import {home} from './reveal-room.js';
import {key} from './winter-room.js';
import * as module from '../server/polish.js';
import {finale} from '../src/reveal/score.js';

const scenario='audio';
function sealed(){
  const x=home({after(){}},false,module);
  try{
    x.both('ready');x.act(0,'touch');
    for(let k=0;k<finale;k++)x.pass();
    const state=x.snap(0);
    x.send(0,{type:'keepsake',op:'seal',id:key(17020),pair:state.pair,serial:state.keepsake.serial,key:null});
    assert.ok(x.state().firstNight);
    return x.state();
  }finally{x.db.close();}
}
await run({scenario,fixture:sealed},async({open,both,all,report})=>{
  const a=await open(),b=await open();
  await both(()=>keepsake().saved&&keepsake().opened&&duet().live.every(Boolean));
  // Unlock audio with a harmless gesture in both windows.
  await all(p=>p.mouse.click(12,12));
  await a.waitForFunction(()=>window.mix&&mix.context.state==='running');
  await b.evaluate(()=>document.getElementById('sound').click());
  report.song=a.state.notes.map(n=>n.bell);
  // Deliberately block the visual main thread across the two outer notes.
  // Listen only to the game's audio bus and match all six fundamentals.
  await a.evaluate(()=>{
    const original=OscillatorNode.prototype.start,notes=window.scheduledTones=[];
    OscillatorNode.prototype.start=function(t){
      const hz=this.frequency.value;
      if([523.25,587.33,659.25,783.99].some(v=>Math.abs(v-hz)<.03))notes.push({hz,t});
      return original.call(this,t);
    };
    const record=MediaRecorder.prototype.start;
    MediaRecorder.prototype.start=function(...args){
      window.recAt=mix.context.currentTime;
      return record.apply(this,args);
    };
  });
  await recordAudio(a);
  await a.tap('#wind');
  await a.waitForFunction(()=>keepsake().playing&&scheduledTones.length>=12);
  await a.evaluate(()=>{
    // The same fundamental has a quiet 112 ms reflection. Compare
    // against the last primary, not the immediately preceding attack.
    const tones=[];
    for(const n of scheduledTones)if(!tones.length||n.t-tones.at(-1).t>.18)tones.push(n);
    if(tones.length!==6)throw Error('scheduled '+JSON.stringify(scheduledTones));
    window.blocks=[];
    for(const {t} of [tones[0],tones[5]])setTimeout(()=>{
      const start=performance.now(),begin=mix.context.currentTime;
      while(performance.now()-start<555){}
      blocks.push({begin,end:mix.context.currentTime,t});
    },Math.max(0,(t-mix.context.currentTime)*1000-85));
    onsets.splice(0,Infinity,...tones.map(n=>n.t-recAt));
  });
  await both(()=>!keepsake().playing);
  report.replay=await a.evaluate(()=>({blocks,notes:keepsake().notes,score:reveal().score}));
  report.replay.muted=await b.evaluate(()=>keepsake().notes);
  console.log(report.replay.blocks,report.replay.notes);
  report.replay.sound=await sampleAudio(a,out,a.state.notes);
  console.log(report.replay.sound.windows);
  write(scenario,report);
  assert.equal(report.replay.blocks.length,2);
  assert.ok(report.replay.notes.every(n=>n.scheduled&&n.enabled));
  assert.ok(report.replay.muted.every(n=>!n.enabled));
  assert.deepEqual(report.replay.notes.map(n=>n.bell),report.song);
  assert.deepEqual(report.replay.muted.map(n=>n.bell),report.song);

  assert.ok(report.replay.blocks.every(v=>v.begin<v.t&&v.end>v.t+.33));
});
