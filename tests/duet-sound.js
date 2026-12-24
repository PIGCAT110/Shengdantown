import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';

// Tap the game's master bus only. No microphone and no device settings.
export async function installAudio(p){
  await p.addInitScript(()=>{
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(destination,...args){
      if(destination===this.context.destination){
        window.mix=this.context.createMediaStreamDestination();
        connect.call(this,window.mix);
      }
      return connect.call(this,destination,...args);
    };
  });
}
export async function recordAudio(p){
  await p.evaluate(()=>{
    const recorder=window.rec=new MediaRecorder(mix.stream,{mimeType:'audio/webm;codecs=opus'});
    const pieces=[],times=window.onsets=[];
    recorder.ondataavailable=e=>pieces.push(e.data);
    window.result=new Promise(resolve=>recorder.onstop=()=>resolve(new Blob(pieces).arrayBuffer()));
    const start=mix.context.currentTime;let tones=corner().audio.tones;
    function frame(){
      const n=corner().audio.tones;
      if(n!==tones){times.push(mix.context.currentTime-start);tones=n;}
      if(recorder.state==='recording')requestAnimationFrame(frame);
    }
    recorder.start();frame();
  });
  await p.waitForTimeout(390);
}
export async function sampleAudio(p,root,notes){
  const data=await p.evaluate(async()=>{
    rec.stop();const bytes=await window.result;
    const clip=await mix.context.decodeAudioData(bytes.slice(0)),x=clip.getChannelData(0),rate=clip.sampleRate;
    function measure(t,hz){
      const start=Math.round((t+.048)*rate),n=Math.round(.135*rate),d=2*Math.PI*hz/rate;
      let a=0,b=0;
      for(let i=0;i<n;i++){a+=x[start+i]*Math.cos(i*d);b+=x[start+i]*Math.sin(i*d);}
      return +(Math.hypot(a,b)*2/n).toFixed(6);
    }
    const freq=[523.25,587.33,659.25,783.99];
    const windows=onsets.map(t=>{
      const levels=freq.map(hz=>measure(t,hz));
      return {t,levels,peakHz:freq[levels.indexOf(Math.max(...levels))]};
    });
    let bytes64='';const raw=new Uint8Array(bytes);
    for(let i=0;i<raw.length;i+=49152)bytes64+=btoa(String.fromCharCode(...raw.subarray(i,i+49152)));
    return {rate,seconds:clip.duration,windows,bytes64};
  });
  writeFileSync(root+'/bells.webm',Buffer.from(data.bytes64,'base64'));delete data.bytes64;
  assert.deepEqual(data.windows.map(w=>w.peakHz),notes.map(n=>[523.25,587.33,659.25,783.99][n.bell]));
  return data;
}
