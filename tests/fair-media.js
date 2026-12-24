import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const dir='evidence/T12/';
const json=name=>JSON.parse(readFileSync(dir+name+'.json'));
const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
const sha256=hash('output/雪松镇-T12.html');
const timing={},report={date:new Date().toISOString(),sha256,films:[],views:[],errors:[],external:0};
for(const name of ['window','extra/checks','friends/journey','classic/journey']){
  const run=json(name);
  assert.equal(run.sha256,sha256,name);assert.deepEqual(run.errors,[]);assert.equal(run.external,0);
  if(!name.includes('journey'))continue;
  const route=name.split('/')[0];
  timing[route]={};
  assert.equal(run.clips.length,2);
  for(const clip of run.clips){
    const key=route+'/'+clip.name,trace=json(key);
    assert.equal(clip.sha256,hash(dir+key+'.webm'));
    const ms=clip.cues[11]-clip.cues[1];
    assert.ok(ms>79400&&ms<82000);
    const cues=[0,17,40,59].map(v=>trace.find(f=>f.seconds>=v));
    const t=cues.map(v=>v.time/1000),scenes=cues.map(v=>v.scene);
    assert.deepEqual(scenes,route==='friends'?['靠窗的座位','可可亭','鼓手谢幕','星光广场']:
      ['靠窗的座位','姜饼店','冰湖','星光广场']);
    assert.deepEqual([...new Set(trace.map(f=>f.step))],Array.from({length:13},(_,i)=>i));
    timing[route][clip.name]=t;
    let largest={ms:0};
    const gaps=[];
    for(let i=1;i<trace.length;i++){
      const d=trace[i].time-trace[i-1].time;
      assert.ok(trace[i].d>=trace[i-1].d-.001,'列车在回放中倒退');
      gaps.push(d);
      if(d>largest.ms)largest={ms:d,scene:trace[i].scene,at:trace[i].time};
    }
    gaps.sort((a,b)=>a-b);
    const sampling={p95:gaps[Math.floor(gaps.length*.95)],over100:gaps.filter(v=>v>100).length};
    assert.equal(trace.at(-1).fireworks,1);
    assert.ok(Math.abs(trace.at(-1).d-Math.PI*264)<.001);
    report.films.push({key,t,scenes,ms,largest,sampling,encodedMax:clip.gap,length:clip.ms,frames:clip.frames,sha256:clip.sha256});
  }
}
writeFileSync(dir+'times.js','const timing='+JSON.stringify(timing)+';\n');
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

  await p.evaluate(()=>{const i=document.createElement('input');i.type='file';i.hidden=true;document.body.append(i);});
  const input=p.locator('input[type=file]');
  for(const film of report.films){
    const [route,seat]=film.key.split('/');
    await p.click('[data-route='+route+']');await p.click('[data-seat='+seat+']');
    await p.waitForFunction(k=>{const v=document.querySelector('video');return v.currentSrc.endsWith(k+'.webm')&&v.readyState>=1;},film.key);
    for(const n of [0,1,2,3]){
      await p.locator('.jump button').nth(n).click();
      await p.waitForFunction(t=>{const v=document.querySelector('video');return !v.paused&&!v.seeking&&v.currentTime>=t&&v.currentTime<t+3;},film.t[n]);
      await p.evaluate(()=>document.querySelector('video').pause());
    }
    await input.setInputFiles(resolve(dir+film.key+'.webm'));
    film.video=await input.evaluate(decodeVideo);
    assert.deepEqual([film.video.width,film.video.height],[1280,720]);
    assert.ok(Math.abs(film.video.duration*1000-film.length)<100);
    assert.deepEqual(film.video.low,[]);
    film.peak=await input.evaluate(async input=>{
      const ctx=new AudioContext();
      try{
        const f=await ctx.decodeAudioData(await input.files[0].arrayBuffer());
        let peak=0;
        for(let i=0;i<f.numberOfChannels;i++)for(const v of f.getChannelData(i))peak=Math.max(peak,Math.abs(v));
        return peak;
      }finally{await ctx.close();}
    });
    console.log(film.key,film.ms,film.largest,film.video.samples,film.peak);
    if(film.key==='classic/a')assert.ok(film.peak>.001);else assert.ok(film.peak<.0001);
  }
  for(const [width,height] of [[1440,950],[844,390],[390,844]]){
    await p.setViewportSize({width,height});await p.goto(pathToFileURL(resolve(dir+'index.html')).href);
    const data=await p.evaluate(async()=>{
      await Promise.all([...document.images].map(i=>i.decode()));
      return {images:document.images.length,overflow:document.documentElement.scrollWidth-innerWidth,
        links:[...document.links].filter(a=>!/^https?:/.test(a.href)).map(a=>a.getAttribute('href'))};
    });
    for(const url of data.links)assert.ok(readFileSync(resolve(dir,url)).length);
    assert.equal(data.overflow,0);assert.equal(data.images,12);
    report.views.push({width,height,...data});
    if(width!==844)await p.screenshot({path:dir+'review-'+width+'.jpg',quality:93});
  }
  assert.deepEqual(report.errors,[]);assert.equal(report.external,0);
  writeFileSync(dir+'media.json',JSON.stringify(report,null,2));
}finally{await edge.close();}
