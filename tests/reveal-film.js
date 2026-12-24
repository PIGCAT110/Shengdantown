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
        const r=reveal(),c=corner(),k=window.keepsake?.();
        trace.push({time,seconds:r.seconds,step:r.step,view:r.shot,waiting:r.waiting,playing:r.playing,
          title:!!document.getElementById('credits').textContent,energy:r.energy,angle:r.angle,radius:r.radius,
          count:k?.opened?k.notes.length:r.notes.length,audio:c.audio.plucks,paw:r.paw,phase:r.phase,frames:c.frames,
          ...(k?.opened&&{scene:k.scene,snow:k.shakes,rotation:k.angle})});
      }
      requestAnimationFrame(capture);
    }
    rec.start(600);requestAnimationFrame(capture);
  });
}
export async function cut(p,name,out){
  const trace=await p.evaluate(async()=>{film.stop();return await saved;});
  const {data,...video}=trim(Buffer.concat(p.pieces));
  const samples=trace.filter(v=>v.time>=video.offset).map(v=>({...v,time:Math.round(v.time-video.offset)}));
  video.name=name;video.sha256=createHash('sha256').update(data).digest('hex');
  video.cues=samples[0]?.scene?[1,2,3,4,5,6].map(n=>samples.find(o=>o.count===n)?.time):
    [0,4,9,16,23,30,34].map(t=>samples.find(o=>o.seconds>=t&&o.step>=0)?.time);
  writeFileSync(out+name+'.webm',data);writeFileSync(out+name+'.json',JSON.stringify(samples));
  console.log('film',name,video);return video;
}
