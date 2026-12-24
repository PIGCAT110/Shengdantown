import {chromium} from 'playwright-core';
import {cues} from '../src/reveal/score.js';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir='evidence/T10/';
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex');
const json=f=>JSON.parse(readFileSync(dir+f+'.json','utf8'));
const report={date:new Date().toISOString(),sha256:hash('output/雪松镇-T10.html'),runs:{},views:[],errors:[],external:0};
const files={},freq=[523.25,587.33,659.25,783.99];
for(const region of ['east','west']){
  const log=json(region+'/journey');
  assert.equal(log.sha256,report.sha256);assert.deepEqual(log.errors,[]);assert.equal(log.external,0);
  const notes=log.original.map(n=>[n.seat,n.bell]);
  const result=report.runs[region]={notes,recordings:[],restart:log.restartMs,delta:{}};
  const gallery=files[region]={notes,seats:[]};
  const samples=log.steps.filter(o=>o.rows.every(r=>r.playing&&r.step>=0||r.show));
  result.transitions=[];
  for(const [idx,{name,rows:[a,b]}] of samples.entries()){
    if(a.step!==b.step){
      // The two page evaluations are independent. At a shared endpoint one
      // socket can have the commit while both still render the exact cue.
      const [old,next]=[a,b].sort((l,r)=>l.step-r.step);
      assert.ok(old.playing&&next.playing);
      assert.equal(next.step,old.step+1);assert.equal(next.rev,old.rev+1);
      assert.equal(a.seconds,b.seconds);assert.equal(a.seconds*1000,cues[next.step]);
      for(const row of samples[idx+1].rows){
        assert.equal(row.rev,next.rev);assert.equal(row.step,next.step);
      }
      result.transitions.push({name,at:a.seconds,step:next.step,revisions:[a.rev,b.rev],frames:[]});
    }else assert.equal(a.rev,b.rev);
    result.delta[name]=+Math.abs(1000*(a.seconds-b.seconds)).toFixed(1);
  }
  result.maxDelta=Math.max(...Object.values(result.delta));
  assert.ok(log.steps.at(-1).rows[1].strokeCount>1);
  for(const [i,clip] of log.clips.entries()){
    const k=region+'/'+clip.name,trace=json(k),silent=region==='east'&&!!i;
    assert.equal(hash(dir+k+'.webm'),clip.sha256);
    for(const crossing of result.transitions){
      const j=trace.findIndex(o=>o.step===crossing.step);
      assert.ok(j>0);
      const before=trace[j-1],after=trace[j];
      assert.equal(before.step,crossing.step-1);
      assert.equal(before.seconds,crossing.at);
      assert.ok(after.seconds>=crossing.at&&after.seconds<crossing.at+.24);
      assert.ok(after.time-before.time<240);
      crossing.frames.push([before,after].map(o=>[o.step,o.seconds,o.time]));
    }
    const times=[0,...clip.cues.map(t=>t/1000)];
    assert.ok(times.every((v,j)=>!j||v>times[j-1]));
    const tones=notes.map((_,idx)=>trace.find(o=>o.count===idx+1)?.time);
    assert.ok(tones.every((v,j)=>v>times[5]*1000&&(!j||v>tones[j-1])));
    const shown=trace.find(o=>o.title);
    assert.ok(shown.seconds>=32&&shown.time>tones[5]+2100);
    assert.ok(trace.every(o=>o.title===(o.step===5)));
    assert.equal(trace.at(-1).audio,silent?0:6);
    assert.ok(Math.abs(trace.at(-1).angle-trace.find(o=>o.seconds>=22.55).angle-Math.PI)<.001);
    const flashes=tones.map(t=>Math.max(...trace.filter(o=>o.time>=t&&o.time<t+171).map(o=>o.energy)));
    assert.ok(flashes.every(n=>n>.34),JSON.stringify(flashes));
    const steps=[...new Set(trace.filter(o=>o.step>=0).map(o=>o.step))];
    assert.deepEqual(steps,[0,1,2,3,4,5]);
    const retries=trace.filter((o,j)=>j>0&&o.seconds<trace[j-1].seconds-.5);
    if(region==='west'){
      assert.ok(trace.some(o=>o.paw>.5));assert.ok(retries.some(o=>o.seconds===16));
    }else assert.equal(retries.length,0);
    const name=region==='west'?i?'乙座 · 栗子　/　减少动态':'甲座 · 冬青　/　精简画质':
      i?'乙座 · 阿岚　/　静音看灯':'甲座 · 小满　/　原声';
    gallery.seats.push({name,times,tones:tones.map(t=>t/1000)});
    result.recordings.push({...clip,tones,silent,flashes,firstTitle:shown.time,rewind:retries.map(o=>o.seconds)});
  }
}
writeFileSync(dir+'stops.js','const files='+JSON.stringify(files,null,2)+';\n');
async function decode(input,{tones,freq,reduced}){
  const ctx=new AudioContext(),file=input.files[0],url=URL.createObjectURL(file);
  const video=document.createElement('video');video.muted=true;
  try{
    const a=await ctx.decodeAudioData(await file.arrayBuffer()),f=a.sampleRate,x=a.getChannelData(0);
    function level(ms,hz){
      const first=Math.round(f*ms/1000),n=Math.round(f*.115);
      let re=0,im=0,sum=0;
      for(let j=0;j<n;j++){
        const s=x[first+j],w=2*Math.PI*hz*j/f;
        re+=s*Math.cos(w);im+=s*Math.sin(w);sum+=s*s;
      }
      return +(hz?Math.hypot(re,im)*2/n:Math.sqrt(sum/n)).toFixed(6);
    }
    const peaks=tones.map(t=>{
      const levels=freq.map(hz=>Math.max(...[5,45,85,125].map(k=>level(t+k,hz))));
      return {t,levels,hz:freq[levels.indexOf(Math.max(...levels))],rms:level(t+55,0)};
    });
    await new Promise((ok,no)=>{video.onloadeddata=ok;video.onerror=()=>no(Error(video.error.message));video.src=url;});
    const duration=video.duration;
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=72;
    const g=canvas.getContext('2d',{willReadFrequently:true});
    const contrast=[];
    async function seek(t){
      await new Promise((ok,fail)=>{
        const timer=setTimeout(()=>fail(Error('seek '+t)),4900);
        video.onseeked=()=>{clearTimeout(timer);ok();};video.currentTime=t;
      });
    }
    for(let t=.3;t<duration-.08;t+=.5){
      await seek(t);
      g.drawImage(video,0,0,128,72);
      const bytes=g.getImageData(0,0,128,72).data;
      let sum=0,sq=0;
      for(let j=0;j<bytes.length;j+=4){
        const l=(bytes[j]+2*bytes[j+1]+bytes[j+2])*.25;
        sum+=l;sq+=l*l;
      }
      const n=bytes.length/4;
      contrast.push(+Math.sqrt(Math.max(0,sq/n-(sum/n)**2)).toFixed(1));
    }
    // Measure the actual six lamp centres in both 16:9 compositions, separately
    // from the animation trace. Average a small patch to avoid codec noise.
    const sockets=reduced?[[.436,.703],[.454,.706],[.474,.708]]:[[.425,.824],[.447,.828],[.469,.831]];
    const points=sockets.concat(sockets.map(([x,y])=>[1-x,y]).reverse());
    async function lamps(t){
      await seek(t/1000);
      return points.map(([x,y])=>{
        g.drawImage(video,Math.round(x*video.videoWidth)-3,Math.round(y*video.videoHeight)-3,6,6,0,0,6,6);
        const bytes=g.getImageData(0,0,6,6).data;
        return [0,1,2].map(c=>Math.round(bytes.reduce((sum,v,j)=>sum+(j%4===c?v:0),0)/36));
      });
    }
    const darkSockets=await lamps(tones[0]-190),lights=[];
    for(const [j,t] of tones.entries())lights.push((await lamps(t+170))[j]);
    const litSockets=await lamps(tones.at(-1)+850);
    const gain=lights.map((rgb,j)=>Math.round(rgb.reduce((n,v,c)=>n+v-darkSockets[j][c],0)/3));
    return {darkSockets,lights,gain,litSockets,width:video.videoWidth,height:video.videoHeight,duration,afterSeek:video.duration,
      audioDuration:a.duration,rate:f,peaks,samples:contrast.length,minSD:Math.min(...contrast),
      dark:contrast.flatMap((n,j)=>n<10?[.3+j*.5]:[])};
  }finally{video.removeAttribute('src');video.load();URL.revokeObjectURL(url);await ctx.close();}
}
const browser=await chromium.launch({channel:'msedge',headless:true});
report.browser=browser.version();
try{
  const p=await browser.newPage({offline:true,viewport:{width:1440,height:950}});
  p.on('pageerror',e=>report.errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))report.external++;});
  p.setDefaultTimeout(13000);
  await p.goto(pathToFileURL(resolve(dir+'index.html')).href);
  const ready=()=>p.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>v.readyState>=2));
  await ready();
  await p.evaluate(()=>{const i=document.createElement('input');i.type='file';i.hidden=true;document.body.append(i);});
  for(const region of ['east','west']){
    await p.click('[data-run='+region+']');await ready();
    const input=p.locator('input[type=file]'),run=report.runs[region];
    for(const [i,clip] of run.recordings.entries()){
      await input.setInputFiles(resolve(dir+region+'/'+clip.name+'.webm'));
      const v=clip.decoded=await input.evaluate(decode,{tones:clip.tones,freq,reduced:region==='west'&&!!i});
      console.log(region,clip.name,'lamp gains',v.gain,'colours',v.litSockets);
      assert.ok(v.gain.every(n=>n>45));
      assert.deepEqual(v.litSockets.map(([r,g])=>Number(g>r)),run.notes.map(([seat])=>seat));
      console.log(region,clip.name,v.width,v.samples,v.minSD,v.dark,clip.gap,v.peaks.map(o=>[o.hz,o.rms]));
      assert.deepEqual([v.width,v.height],region==='west'&&!i?[1024,576]:[1280,720]);
      assert.ok(Math.abs(v.duration*1000-clip.ms)<2&&Math.abs(v.duration-v.audioDuration)<.32);
      if(clip.silent)assert.ok(v.peaks.every(n=>n.rms<.00001));
      else assert.deepEqual(v.peaks.map(n=>n.hz),run.notes.map(o=>freq[o[1]]));
      if(region==='east'||!i)assert.ok(v.minSD>10);
    }
    await p.click('[data-view=pair]');await p.locator('#cuts button').nth(5).click();
    await p.waitForFunction(()=>Array.from(document.querySelectorAll('video')).every(v=>!v.paused&&v.currentTime>20));
    await p.waitForTimeout(470);
    await p.evaluate(()=>document.querySelector('video').pause());
    await p.waitForFunction(()=>Array.from(document.querySelectorAll('video')).every(v=>v.paused));
    await p.click('[data-view=b]');await p.click('[data-view=a]');
    await p.locator('#cuts button').last().click();await p.waitForFunction(()=>document.querySelector('video').currentTime>30);
    await p.evaluate(()=>document.querySelector('video').pause());
  }
  for(const [width,height] of [[1440,900],[390,844],[844,390]]){
    await p.setViewportSize({width,height});
    for(const m of ['pair','a','b']){
      await p.click('[data-view='+m+']');
      const row=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,
        visible:[...document.querySelectorAll('video')].filter(v=>v.clientWidth).length,
        buttons:document.querySelectorAll('button').length}));
      report.views.push({width,height,m,...row});
      assert.equal(row.overflow,0);assert.equal(row.visible,m==='pair'?2:1);
    }
  }
  assert.deepEqual(report.errors,[]);assert.equal(report.external,0);
  writeFileSync(dir+'media.json',JSON.stringify(report,null,2));
}finally{await browser.close();}
