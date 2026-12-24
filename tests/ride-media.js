import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const dir='evidence/T09/';
const json=name=>JSON.parse(readFileSync(dir+name+'.json'));
const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
const sha256=hash('output/雪松镇-T09.html');
const labels={
  ticket:'两人选照','ticket-tall':'竖屏检票','ticket-wide':'横屏检票',one:'等同伴检票',
  lost:'同伴离线',paused:'两人续乘',enter:'上车',ramp:'扶栏',inside:'窗边',mail:'乙座拆信',
  depot:'出站',west:'西街',point:'同伴指窗',memory1:'第一处回忆','first-mid':'第一处近景',
  'first-end':'第一处远景',north:'林间',bend:'北坡',memory2:'第二处回忆',sound:'汽笛',
  'second-mid':'冰湖',extra:'沿途补景','extra-end':'离开补景',plaza:'广场',spark:'烟花',
  glow:'余光',home:'溪桥',station:'回站',stop:'停车',out:'下坡',walk:'落地',bell:'四只铃',
  album:'沿途相册',first:'第一人称',map:'俯瞰','seat-tall':'竖屏车窗','seat-wide':'横屏车窗',
  'back-to-build':'回站后建造','partner-bell':'乙座回到四只铃'
};
const trips={labels,images:{},films:{}};
const report={date:new Date().toISOString(),sha256,runs:{},films:[],views:[],errors:[],external:0};
const names=['enter','ramp','inside','depot','west','memory1','first-mid','north','bend','memory2','sound',
  'second-mid','extra','spark','glow','home','station','out','walk'];
for(const region of ['east','west','pair']){
  const run=json(region+'/journey');
  assert.equal(run.sha256,sha256);assert.deepEqual(run.errors,[]);assert.equal(run.external,0);
  assert.deepEqual(run.shot,[1280,720]);
  const fields=run.layout.flatMap(r=>r.fields);
  assert.ok(run.layout.every(r=>!r.overflow)&&fields.every(([,w,h,ok])=>w>=44&&h>=44&&ok),JSON.stringify(fields));
  const deltaMs={};
  for(const name of names){
    const [a,b]=run.steps.find(o=>o.name===name).rows;
    assert.equal(a.step,b.step);assert.equal(a.rev,b.rev);
    deltaMs[name]=+Math.abs(1000*(a.seconds-b.seconds)).toFixed(2);
  }
  const last=run.steps.at(-1).rows;
  assert.ok(last.every(o=>o.step===12&&!o.active&&o.place===10));
  report.runs[region]={fields:fields.length,screens:run.screens.length,deltaMs,
    maxDeltaMs:Math.max(...Object.values(deltaMs)),maxGrip:last.map(o=>o.maxGrip)};
  assert.ok(run.screens.every(n=>labels[n]));
  trips.images[region]=run.screens;
  assert.equal(run.clips.length,region==='pair'?0:2);
  for(const clip of run.clips){
    const key=region+'/'+clip.name,trace=json(key),end=trace.at(-1);
    assert.equal(clip.sha256,hash(dir+key+'.webm'));
    assert.deepEqual([...new Set(trace.map(o=>o.step))],Array.from({length:14},(_,k)=>k-1));
    assert.ok(Math.abs(end.d-264*Math.PI)<.001&&end.horn===1&&end.fireworks===1);
    const handMaxCm=+(Math.max(...trace.flatMap(o=>o.gaps).filter(Number.isFinite))*100).toFixed(3);
    assert.ok(handMaxCm>0&&handMaxCm<5);
    const times=[0,...clip.cues.map(t=>t/1000)];
    // The first eight seconds are shared. Jump across west's repeated segment in compare mode.
    if(region==='west')times[3]=trace.filter(o=>o.step===2&&o.seconds<=8.05).at(-1).time/1000;
    assert.ok(times.every((t,i)=>!i||t>times[i-1]));
    trips.films[key]={times};
    const movingSpanMs=clip.cues[11]-clip.cues[1];
    assert.ok(movingSpanMs>=79900&&movingSpanMs<(region==='west'?95000:82000));
    report.films.push({key,frames:clip.frames,gapMs:clip.gap,ms:clip.ms,movingSpanMs,meters:end.d,
      handMaxCm,horn:clip.horn,flare:clip.flare,sha256:clip.sha256});
  }
}
writeFileSync(dir+'trips.js','const trips='+JSON.stringify(trips,null,2)+';\n');

async function readAudio(input,{horn,flare}){
  const ctx=new AudioContext();
  try{
    const decoded=await ctx.decodeAudioData(await input.files[0].arrayBuffer());
    const f=decoded.sampleRate,ch=decoded.getChannelData(0),n=Math.round(f*.09);
    function measure(ms,hz){
      let x=0,y=0,sum=0;
      for(let i=0;i<n;i++){
        const s=ch[Math.round(ms*f/1000)+i],w=2*Math.PI*hz*i/f;
        x+=Math.cos(w)*s;y+=Math.sin(w)*s;sum+=s*s;
      }
      return +(hz?2*Math.hypot(x,y)/n:Math.sqrt(sum/n)).toFixed(6);
    }
    const tones=[349.23,440,523.25].map(hz=>({hz,before:measure(horn-300,hz),
      peak:Math.max(...[60,110,160,210,260].map(i=>measure(horn+i,hz)))}));
    return {duration:decoded.duration,rate:f,tones,flareRms:[-320,-40,35,120,210,310].map(t=>measure(flare+t,0))};
  }finally{await ctx.close();}
}
async function decodeVideo(input){
  // A file:// video is opaque to readback. Decode the very same file as a local Blob.
  const v=document.createElement('video');v.muted=true;
  const url=URL.createObjectURL(input.files[0]);
  try{
    await new Promise((ok,fail)=>{v.onloadeddata=ok;v.onerror=()=>fail(Error(v.error.message));v.src=url;});
    return await sampleVideo();
  }finally{v.removeAttribute('src');v.load();URL.revokeObjectURL(url);}
  async function sampleVideo(){
    // Compare metadata at load. Edge can extend duration to the Opus
    // tail once the final cluster has been read by the seek sweep.
    const duration=v.duration;
    const c=document.createElement('canvas');c.width=64;c.height=36;
    const ctx=c.getContext('2d',{willReadFrequently:true}),deviation=[];
    for(let t=.4;t<duration;t+=1){
      await new Promise((ok,fail)=>{
        const bail=setTimeout(()=>fail(Error('seek '+t)),4000);
        v.onseeked=()=>{clearTimeout(bail);ok()};v.currentTime=t;
      });
      ctx.drawImage(v,0,0,c.width,c.height);
      const bytes=ctx.getImageData(0,0,c.width,c.height).data;
      let sum=0,sq=0;
      for(let j=0;j<bytes.length;j+=4){
        const l=(bytes[j]+bytes[j+1]*2+bytes[j+2])/4;
        sum+=l;sq+=l*l;
      }
      const n=bytes.length/4;
      deviation.push(+Math.sqrt(Math.max(0,sq/n-(sum/n)**2)).toFixed(2));
    }
    return {width:v.videoWidth,height:v.videoHeight,duration,afterSeek:v.duration,samples:deviation.length,
      minSD:Math.min(...deviation),low:deviation.flatMap((sd,i)=>sd<9?[i]:[])};
  }
}

const edge=await chromium.launch({channel:'msedge',headless:true});
report.edge=edge.version();
try{
  const p=await edge.newPage({offline:true,viewport:{width:1440,height:950}});
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>report.errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.external++;});
  await p.goto(pathToFileURL(resolve(dir+'index.html')).href);
  const ready=()=>p.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>v.readyState>=2));
  await ready();
  await p.evaluate(()=>{const i=document.createElement('input');i.type='file';i.hidden=true;document.body.append(i);});
  const input=p.locator('input[type=file]');
  for(const region of ['east','west']){
    await p.click('[data-mode='+region+']');await ready();
    for(const item of report.films.filter(o=>o.key.startsWith(region))){
      const v=p.locator('video').nth(item.key.endsWith('a')?0:1);
      await input.setInputFiles(resolve(dir+item.key+'.webm'));
      item.audio=await input.evaluate(readAudio,item);
      item.video=await input.evaluate(decodeVideo);
      const viaFile=await v.evaluate(o=>[o.videoWidth,o.videoHeight,o.duration]);
      assert.deepEqual(viaFile,[item.video.width,item.video.height,item.video.duration]);
      console.log(item.key,item.video,item.audio);
      const {audio,video}=item;
      // The reduced-quality seat renders at 0.8 device pixels per CSS pixel.
      assert.deepEqual([video.width,video.height],item.key==='west/seat-b'?[1024,576]:[1280,720]);
      assert.ok(video.minSD>1&&video.low.every(t=>t>4&&t<video.duration-4),'核对首尾的站台遮挡');
      assert.ok(Math.abs(video.duration*1000-item.ms)<1&&Math.abs(audio.duration-video.duration)<.3);
      assert.ok(Math.abs(video.afterSeek-audio.duration)<.3);
      if(item.key==='west/seat-b')assert.ok(audio.tones.every(t=>t.peak<.0001)&&audio.flareRms.every(r=>r<.0001));
      else assert.ok(audio.tones.every(t=>t.peak>.003&&t.peak>3*t.before));
    }
  }
  for(const [width,height] of [[1440,950],[844,390],[390,844]]){
    await p.setViewportSize({width,height});
    const images=await p.evaluate(async()=>{
      document.querySelector('details').open=true;
      const imgs=[...document.images];await Promise.all(imgs.map(i=>i.decode()));
      return new Set(imgs.map(i=>i.src)).size;
    });
    assert.equal(images,Object.values(trips.images).flat().length);
    const overflow=[];
    for(const mode of ['east','west','compare']){
      await p.click('[data-mode='+mode+']');await ready();
      overflow.push(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
    }
    assert.deepEqual(overflow,[0,0,0]);
    await p.click('#rate');await p.locator('nav button').nth(7).click();
    await p.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>v.currentTime>65&&v.playbackRate===.5&&!v.paused&&!v.seeking));
    await p.waitForTimeout(380);await p.click('#play');await p.click('#sound');
    const frames=await p.locator('video').evaluateAll(vs=>vs.map(v=>[v.paused,v.muted,v.currentTime]));
    assert.ok(frames.every(([paused,muted])=>paused&&muted));
    const delta=frames.map((f,k)=>f[2]-trips.films[(k?'west':'east')+'/seat-a'].times[9]);
    assert.ok(Math.abs(delta[0]-delta[1])<.24);
    await p.click('#sound');await p.click('#rate');
    if(width===1440){
      await p.locator('nav button').nth(7).click();
      await p.waitForTimeout(2920);await p.click('#play');
      await p.screenshot({path:dir+'gallery.jpg',quality:93});
    }
    report.views.push({width,height,images,overflow,frames,delta});
  }
  assert.deepEqual(report.errors,[]);assert.equal(report.external,0);
  writeFileSync(dir+'media.json',JSON.stringify(report,null,2));
  console.log('OK',report.runs,report.views);
}finally{await edge.close();}
