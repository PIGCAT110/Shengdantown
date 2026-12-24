import {trim} from './eve-film.js';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

// Capture the real game render and the existing Web Audio mix. Both seats
// run in real time. No microphone, speed change or private DOM text.
export async function film(p){
  const bytes=p.pieces=[];
  await p.exposeFunction('collectFilm',s=>bytes.push(Buffer.from(s,'base64')));
  await p.evaluate(()=>{
    const source=document.getElementById('town'),canvas=document.createElement('canvas');
    canvas.width=source.width;canvas.height=source.height;
    const g=canvas.getContext('2d',{alpha:false});
    const stream=canvas.captureStream(0),[track]=stream.getVideoTracks();
    stream.addTrack(mix.stream.getAudioTracks()[0]);
    const rec=window.film=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',
      videoBitsPerSecond:5300000,videoKeyFrameIntervalDuration:950});
    const chunks=[],trace=window.trace=[];
    rec.ondataavailable=e=>chunks.push(e.data);
    window.saved=new Promise(ok=>rec.onstop=async()=>{
      const encoded=new Uint8Array(await new Blob(chunks).arrayBuffer());
      for(let n=0;n<encoded.length;n+=49152)
        await collectFilm(btoa(String.fromCharCode(...encoded.subarray(n,n+49152))));
      ok(trace);
    });
    const start=performance.now();
    let next=0;
    function capture(){
      if(rec.state!=='recording')return;
      const time=performance.now()-start;
      if(time>=next){
        g.drawImage(source,0,0);track.requestFrame();next=Math.max(time,next)+1000/30;
        const {seconds,step,scene,counts,train,gaps,tracks}=ride();
        trace.push({time,seconds,step,scene,horn:counts.horn,fireworks:counts.fireworks,d:train.distance,gaps,tracks});
      }
      requestAnimationFrame(capture);
    }
    rec.start(600);requestAnimationFrame(capture);
  });
}

export async function cut(p,name,out){
  const trace=await p.evaluate(async()=>{film.stop();return await saved;});
  const raw=Buffer.concat(p.pieces);writeFileSync('tmp/t09-'+name+'.webm',raw);
  const {data,...video}=trim(raw);
  const samples=trace.filter(v=>v.time>=video.offset).map(v=>({...v,time:Math.round(v.time-video.offset)}));
  const track=out+name+'.webm';
  writeFileSync(track,data);writeFileSync(out+name+'.json',JSON.stringify(samples));
  video.sha256=createHash('sha256').update(data).digest('hex');
  video.name=name;
  video.cues=[-4,0,8,16,26,34,39,49,57,66,74,80,85].map(k=>samples.find(o=>o.seconds>=k)?.time);
  video.horn=samples.find(o=>o.horn>0)?.time??null;
  video.flare=samples.find(o=>o.fireworks>0)?.time??null;
  console.log('film',name,video);
  return video;
}
