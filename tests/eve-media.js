import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const dir='evidence/T08/';
const json=name=>JSON.parse(readFileSync(dir+name+'.json'));
const hash=name=>createHash('sha256').update(readFileSync(name)).digest('hex');
const [trip,recovery,popup]=['journey','recovery','window'].map(json);
const sha256=hash('output/雪松镇-T08.html');
for(const run of [trip,recovery,popup]){
  assert.equal(run.sha256,sha256);assert.deepEqual(run.errors,[]);assert.equal(run.external,0);
}
const fields=trip.layout.flatMap(l=>l.fields);
assert.equal(fields.length,15);
assert.ok(trip.layout.every(l=>l.overflow===0)&&fields.every(([,w,h,hit])=>w>=44&&h>=44&&hit));
const shotNames=['both','street','shop','lake','snow','tiers','dark','star'];
const deltaMs=shotNames.map(name=>{
  const [a,b]=trip.steps.find(s=>s.name===name).rows;
  assert.equal(a.step,b.step);assert.equal(a.rev,b.rev);
  return +Math.abs(1000*(a.seconds-b.seconds)).toFixed(2);
});
const images=[...trip.screens,...recovery.screens];
const report={date:new Date().toISOString(),sha256,fields:fields.length,shotNames,deltaMs,films:[],views:[],errors:[],external:0};
const edge=await chromium.launch({channel:'msedge',headless:true});
report.edge=edge.version();
try{
  const p=await edge.newPage({offline:true,viewport:{width:1440,height:950}});
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>report.errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.external++;});
  await p.goto(pathToFileURL(resolve(dir+'index.html')).href);
  await p.waitForFunction(()=>Array.from(document.querySelectorAll('video')).every(v=>v.readyState>=2));
  await p.screenshot({path:dir+'gallery.jpg',quality:93});
  await p.evaluate(()=>{const i=document.createElement('input');i.type='file';i.hidden=true;document.body.append(i);});
  for(const [i,clip] of trip.clips.entries()){
    const path=dir+clip.name+'.webm',trace=json(clip.name);
    assert.equal(hash(path),clip.sha256);
    assert.deepEqual([...new Set(trace.map(v=>v.step))],[-1,0,1,2,3,4]);
    const at=f=>+trace.find(f).seconds.toFixed(3);
    const sequence=[at(v=>v.street>0),at(v=>v.lake>0),at(v=>v.line>0),at(v=>v.snow),at(v=>v.tiers>0),at(v=>v.tiers===6),at(v=>v.star>0)];
    assert.ok(sequence.every((t,k)=>!k||t>sequence[k-1]));
    assert.ok(sequence.at(-1)>12&&trace.every(v=>v.star===0||v.tiers===6));
    const end=trace.at(-1);
    assert.deepEqual([end.tolls,end.street,end.lake,end.line,end.star],[3,34,78,88,1]);
    const handMaxCm=+(Math.max(...trace.flatMap(o=>o.gaps).filter(Number.isFinite))*100).toFixed(3);
    assert.ok(trace.some(o=>o.gaps.every(Number.isFinite))&&handMaxCm<=5.5);
    const video=await p.locator('video').nth(i).evaluate(v=>[v.videoWidth,v.videoHeight,v.duration]);
    assert.deepEqual(video.slice(0,2),[1280,720]);assert.ok(Math.abs(video[2]*1000-clip.ms)<80);
    const input=p.locator('input[type=file]');
    await input.setInputFiles(resolve(path));
    // Read the actual muxed track from disk, independently from the event callbacks.
    const audio=await input.evaluate(async(input,times)=>{
      const ctx=new AudioContext();
      try{
        const decoded=await ctx.decodeAudioData(await input.files[0].arrayBuffer());
        const f=decoded.sampleRate,ch=decoded.getChannelData(0),n=Math.round(f*.15);
        function amplitude(t,hz){
          let x=0,y=0;
          for(let i=0;i<n;i++){
            const w=2*Math.PI*hz*i/f,sample=ch[Math.round(t*f)+i];
            x+=Math.cos(w)*sample;y+=Math.sin(w)*sample;
          }
          return +(2*Math.hypot(x,y)/n).toFixed(5);
        }
        const tones=times.map((ms,i)=>{
          const hz=[196,246.94,293.66][i];
          return {ms,hz,before:amplitude(ms/1000-.24,hz),strike:amplitude(ms/1000+.04,hz)};
        });
        return {duration:decoded.duration,rate:f,tones};
      }finally{await ctx.close();}
    },clip.cues);
    console.log(clip.name,audio);
    assert.ok(Math.abs(audio.duration-video[2])<.3);
    assert.ok(audio.tones.every(t=>t.strike>.018&&t.strike>3*t.before));
    report.films.push({name:clip.name,video,audio,handMaxCm,sequence,frames:clip.frames,maxGap:clip.gap});
  }
  for(const [width,height] of [[1440,950],[844,390],[390,844]]){
    await p.setViewportSize({width,height});
    const imageCount=await p.evaluate(async names=>{
      document.querySelector('details').open=true;
      const urls=new Set(Array.from(document.querySelectorAll('img,a[href$=".jpg"]'),i=>i.src||i.href));
      for(const name of names){
        const img=new Image();img.src=name+'.jpg';
        if(!urls.has(img.src))throw Error('missing '+name);
        await img.decode();
      }
      return urls.size;
    },images);
    assert.equal(imageCount,28);
    const overflow=[];
    for(const mode of [0,1,2]){
      await p.locator('.tools button').nth(mode).click();
      overflow.push(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
      assert.equal(await p.locator('video:visible').count(),mode===2?2:1);
    }
    assert.deepEqual(overflow,[0,0,0]);
    await p.click('#rate');
    await p.locator('nav button').nth(6).click();
    await p.waitForFunction(()=>Array.from(document.querySelectorAll('video')).every(v=>v.currentTime>17.7&&v.playbackRate===.5&&!v.paused&&!v.seeking));
    await p.click('#play');
    await p.click('#sound');
    const frames=await p.locator('video').evaluateAll(vs=>vs.map(v=>[v.paused,v.muted,v.currentTime]));
    assert.ok(frames.every(([paused,muted])=>paused&&muted));assert.ok(Math.abs(frames[0][2]-frames[1][2])<.21);
    await p.click('#sound');await p.click('#rate');
    report.views.push({width,height,imageCount,overflow,frames});
  }
  assert.deepEqual(report.errors,[]);assert.equal(report.external,0);
  writeFileSync(dir+'media.json',JSON.stringify(report,null,2));
  console.log('OK',report.deltaMs,report.views);
}finally{await edge.close();}
