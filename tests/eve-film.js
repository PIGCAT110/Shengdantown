import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

// Capture the real game render and the existing Web Audio mix. Both seats
// run in real time. No microphone, speed change or private DOM text.
export async function film(p,life=false){
  const bytes=p.pieces=[];
  await p.exposeFunction('collectFilm',s=>bytes.push(Buffer.from(s,'base64')));
  await p.evaluate(life=>{
    const source=document.getElementById('town'),canvas=document.createElement('canvas');
    canvas.width=source.width;canvas.height=source.height;
    const g=canvas.getContext('2d',{alpha:false});
    const stream=canvas.captureStream(0),[track]=stream.getVideoTracks();
    stream.addTrack(mix.stream.getAudioTracks()[0]);
    const rec=window.film=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',
      videoBitsPerSecond:life?9900000:5300000,videoKeyFrameIntervalDuration:950});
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
        if(life==='pair'){
          const c=corner(),p=c.pair,s=p.state;
          trace.push({time,t:p.t,kind:p.active?s.kind:null,age:p.active?p.t-s.start:null,
            x:p.points[0].x,z:p.points[0].z,throws:s?.shots?.length,hits:s?.shots?.filter(q=>q.hit).length,
            lift:p.lift,sounds:{...c.audio.pairCues},render:c.frames});
          requestAnimationFrame(capture);return;
        }
        if(life){
          const c=corner(),s=c.residents.scene;
          const clay=life==='clay'?{fov:c.vFov,faces:c.residents.visible.filter(r=>r.distance<10).map(r=>[r.id,r.expression,r.gesture]),cat:c.catPose.expression,catTime:s.cat}:null;
          const play=life==='play'||clay?{...clay,build:s.snow.step,joined:s.snow.seats.length,throws:s.snow.shots.map(r=>r.back?'back':r.build?'build':'out'),
            fetch:s.fetch?.stage,speaker:s.chats?.[0]?.speaker,sentence:s.chats?.[0]?.text}:null;
          trace.push({time,t:s.t,place:c.place,...play,street:s.street,line:s.bubble?s.lines[0].text:null,
            kids:s.kids,shot:s.shot?.u,dogs:s.dogs,sounds:c.audio.snowSounds,render:c.frames});
          requestAnimationFrame(capture);return;
        }
        const {seconds,step,tolls,star,tiers,snow,street,lake,line,gaps,held,shot}=eve();
        trace.push({time,seconds,step,tolls,star,tiers,snow,street,lake,line,gaps,held,shot});
      }
      requestAnimationFrame(capture);
    }
    rec.start(600);requestAnimationFrame(capture);
  },life);
}

// Keep both original VP8 and Opus packet streams starting at a common
// keyframe after encoder warm-up. WebM times are millisecond ticks.
export function trim(data){
  const cluster=Buffer.from('1f43b67501ffffffffffffff','hex');
  const first=data.indexOf(cluster);
  assert(first>0&&first<1024);
  function size(i){
    const width=Math.clz32(data[i])-23;
    assert(width>=1&&width<=6);
    let n=data[i]&((1<<(8-width))-1);
    for(let j=1;j<width;j++)n=n*256+data[i+j];
    return [i+width,n];
  }
  const pieces=[],stamps=[];
  let base=0,offset=null,frameBase=0;
  for(let i=first;i<data.length;){
    if(data[i]===31){assert(data.subarray(i,i+cluster.length).equals(cluster));i+=cluster.length;continue;}
    const type=data[i],[j,n]=size(i+1);assert(j+n<=data.length);
    if(type===0xe7)base=data.readUIntBE(j,n);
    else{
      assert.equal(type,0xa3);
      const time=base+data.readInt16BE(j+1),video=data[j]===129,key=video&&(data[j+3]&128);
      if(offset===null&&key&&time>3200)offset=time;
      if(offset!==null&&time>=offset){
        if(video)stamps.push(time-offset);
        if(key){
          frameBase=time;
          const stamp=Buffer.from([0xe7,0x84,0,0,0,0]);stamp.writeUInt32BE(time-offset,2);
          pieces.push(cluster,stamp);
        }
        const packet=Buffer.from(data.subarray(i,j+n));packet.writeInt16BE(time-frameBase,j-i+1);
        pieces.push(packet);
      }
    }
    i=j+n;
  }
  assert(offset>0&&offset<5300);assert(stamps.length>270);
  const ms=stamps.at(-1),info=data.indexOf(Buffer.from('1549a966','hex'));
  assert(info>0&&info<first);
  const [body,sizeInfo]=size(info+4);assert.equal(body,info+5);assert(sizeInfo+11<127);
  const duration=Buffer.alloc(11);duration.set([0x44,0x89,0x88]);duration.writeDoubleBE(ms,3);
  const header=Buffer.concat([data.subarray(0,body),duration,data.subarray(body,first)]);
  header[info+4]+=duration.length;
  const gaps=stamps.slice(1).map((t,n)=>t-stamps[n]);
  return {data:Buffer.concat([header,...pieces]),ms,offset,frames:stamps.length,gap:Math.max(...gaps)};
}
export async function cut(p,name,out){
  const trace=await p.evaluate(async()=>{film.stop();return await saved;});
  const raw=Buffer.concat(p.pieces);writeFileSync('tmp/t08-'+name+'.webm',raw);
  const {data,...video}=trim(raw);
  const samples=trace.filter(v=>v.time>=video.offset).map(v=>({...v,time:Math.round(v.time-video.offset)}));
  const track=out+name+'.webm';
  writeFileSync(track,data);writeFileSync(out+name+'.json',JSON.stringify(samples));
  video.sha256=createHash('sha256').update(data).digest('hex');
  video.name=name;
  video.cues=[1,2,3].map(k=>samples.find(o=>o.tolls===k).time);
  video.apex=samples.find(o=>o.star>.5).time;
  console.log('film',name,video);
  return video;
}
