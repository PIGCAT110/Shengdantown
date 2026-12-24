import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const dir='evidence/T11/',read=name=>readFileSync(dir+name),json=n=>JSON.parse(read(n+'.json'));
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex');
const report=json('journey'),normal=json('journey/journey'),cues={};
const results={time:new Date().toISOString(),sha256:hash('output/雪松镇-T11.html'),tracks:[],layouts:[],errors:[],external:0};
for(const run of [normal,report]){
  assert.equal(run.sha256,results.sha256);assert.deepEqual(run.errors,[]);assert.equal(run.external,0);
}
assert.ok(normal.sealed.every(k=>k.saved&&!k.town));
assert.ok(report.versions.slice(1).every(r=>r.hash===report.versions[1].hash));
for(const c of report.cards)assert.equal(c.hash,hash(dir+c.id+'.png'));
for(const {name,sha256,ms,cues:times} of report.clips){
  const samples=json(name);
  assert.equal(hash(dir+name+'.webm'),sha256);
  assert.equal(samples.at(-1).count,6);
  const point=scene=>samples.find(s=>s.scene===scene).time/1000;
  cues[name]={station:point('station'),music:(times[0]-1780)/1000,shop:point('shop'),pot:point('pot')};
  assert.ok(cues[name].pot<ms/1000-1);
  assert.equal(samples.at(-1).snow,2);
  assert.ok(samples.some(s=>Math.abs(s.rotation)>.6));
  for(const [n,t] of times.entries()){
    const at=samples.find(s=>s.count===n+1);
    assert.equal(at.time,t);
    assert.ok(samples.some(o=>o.time>=t&&o.time<t+160&&o.energy>.28));
  }
}
writeFileSync(dir+'cues.js','const cues='+JSON.stringify(cues)+';\n');
async function inspect(input,times){
  const file=input.files[0],url=URL.createObjectURL(file),ctx=new AudioContext();
  try{
    const buffer=await ctx.decodeAudioData(await file.arrayBuffer()),rate=buffer.sampleRate;
    const data=buffer.getChannelData(0);
    function energy(at,hz){
      const start=Math.round(rate*at/1000),count=Math.round(.12*rate);
      let x=0,y=0,n=0;
      for(let j=0;j<count;j++){
        const a=hz*2*Math.PI*j/rate,s=data[start+j];
        x+=s*Math.cos(a);y+=s*Math.sin(a);n+=s*s;
      }
      return +(hz?2*Math.hypot(x,y)/count:Math.sqrt(n/count)).toFixed(6);
    }
    const freq=[523.25,587.33,659.25,783.99];
    const peaks=times.map(t=>{
      const levels=freq.map(hz=>Math.max(...[10,50,90,130].map(k=>energy(t+k,hz))));
      const rms=energy(t+45,0);
      return {t,levels,tone:rms<.00001?null:freq[levels.indexOf(Math.max(...levels))],rms};
    });
    const v=document.createElement('video');v.muted=true;
    await new Promise((yes,no)=>{v.onloadeddata=yes;v.onerror=()=>no(Error('decode'));v.src=url;});
    const c=document.createElement('canvas');c.width=160;c.height=90;
    const g=c.getContext('2d',{willReadFrequently:true});
    async function seek(t){
      await new Promise((yes,no)=>{
        const timeout=setTimeout(()=>no(Error('seek '+t)),4500);
        v.onseeked=()=>{clearTimeout(timeout);yes();};v.currentTime=t;
      });
    }
    const contrast=[],seconds=v.duration;
    for(let t=.21;t<seconds-.1;t+=.5){
      await seek(t);g.drawImage(v,0,0,c.width,c.height);
      const px=g.getImageData(0,0,c.width,c.height).data;
      let total=0,sq=0;
      for(let k=0;k<px.length;k+=4){
        const a=(px[k]+px[k+1]*2+px[k+2])*.25;total+=a;sq+=a*a;
      }
      contrast.push(Math.sqrt(sq/14400-(total/14400)**2));
    }
    // Centres measured in the 1280 × 720 inspection composition. Probe
    // each physical gem in the decoded frame independently of game state.
    const points=[[560,517],[583,519],[608,521],[672,521],[697,519],[720,517]];
    async function lamps(ms){
      await seek(ms/1000);
      return points.map(([x,y])=>{
        g.drawImage(v,x-3,y-3,6,6,0,0,6,6);
        const p=g.getImageData(0,0,6,6).data;
        return [0,1,2].map(k=>Math.round(p.reduce((s,n,i)=>s+(i%4===k?n:0),0)/36));
      });
    }
    const dark=await lamps(times[0]-360),lit=await lamps(times.at(-1)+980),gain=[];
    for(const [j,t] of times.entries()){
      const color=(await lamps(t+158))[j];
      gain.push(Math.round(color.reduce((s,n,k)=>s+n-dark[j][k],0)/3));
    }
    return {width:v.videoWidth,height:v.videoHeight,seconds,afterSeek:v.duration,rate,audioSeconds:buffer.duration,peaks,
      samples:contrast.length,minimumContrast:Math.min(...contrast),dark,lit,gain};
  }finally{URL.revokeObjectURL(url);await ctx.close();}
}
const b=await chromium.launch({headless:true,channel:'msedge'});
try{
  results.browser=b.version();
  const p=await b.newPage({offline:true});
  p.on('pageerror',e=>results.errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))results.external++;});
  await p.goto(pathToFileURL(resolve(dir+'index.html')).href);
  const links=await p.evaluate(()=>[...document.querySelectorAll('[href],[src]')].map(e=>e.getAttribute('href')||e.getAttribute('src')));
  for(const link of links)if(link!=='media.json')assert.ok(existsSync(resolve(dir,link)),link);
  results.links=links.length;
  await p.evaluate(()=>{const f=document.createElement('input');f.type='file';f.hidden=true;document.body.append(f);});
  const input=p.locator('input');
  for(const [i,clip] of report.clips.entries()){
    await input.setInputFiles(resolve(dir+clip.name+'.webm'));
    const d=await input.evaluate(inspect,clip.cues);
    results.tracks.push({...clip,...d});
    console.log(clip.name,d.seconds,d.afterSeek,d.gain,d.peaks.map(n=>[n.tone,n.rms]),d.minimumContrast);
    assert.ok(d.width===1280&&d.height===720&&Math.abs(d.seconds*1000-clip.ms)<2);
    assert.ok(Math.abs(d.audioSeconds-d.seconds)<.32&&d.minimumContrast>10);
    assert.ok(d.gain.every(v=>v>50));
    assert.deepEqual(d.lit.map(([r,g])=>+(g>r)),[0,0,0,1,1,1]);
    if(i)assert.ok(d.peaks.every(n=>n.rms<.00001));
    else assert.deepEqual(d.peaks.map(n=>n.tone),[523.25,659.25,783.99,659.25,587.33,523.25]);
  }
  await p.evaluate(()=>Promise.all([...document.images].map(n=>{n.loading='eager';return n.decode();})));
  for(const [width,height] of [[1440,940],[390,844],[844,390]]){
    await p.setViewportSize({width,height});
    await p.click('[data-seat=a]');await p.click('[data-seek=music]');
    await p.waitForFunction(()=>!movie.paused&&movie.currentTime>5);
    await p.click('[data-seat=b]');await p.waitForFunction(()=>!movie.paused&&movie.currentTime>5&&movie.src.endsWith('/b.webm'));
    await p.click('[data-seek=pot]');await p.waitForFunction(()=>movie.currentTime>=cues.b.pot-.1);
    const check=await p.evaluate(()=>{
      movie.pause();return {width:innerWidth,height:innerHeight,overflow:document.body.scrollWidth-innerWidth,
        images:[...document.images].filter(e=>e.naturalWidth).length,paused:movie.paused};
    });
    assert.equal(check.overflow,0);assert.ok(check.paused);results.layouts.push(check);
  }
  assert.deepEqual(results.errors,[]);assert.equal(results.external,0);
  writeFileSync(dir+'media.json',JSON.stringify(results,null,2));
  for(const link of links)assert.ok(existsSync(resolve(dir,link)),link);
}finally{await b.close();}
