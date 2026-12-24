import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir='evidence/T13/',folder=dir+'after/';
const read=id=>JSON.parse(readFileSync(folder+id+'.json'));
const sha=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
const sha256=sha('output/雪松镇-T13.html');
// The first byte-identical archive predates the touch-only fix.
const first=sha(dir+'first/initial.html'),builds={};
assert.equal(first,'4a1a11a943fda349faf02a530ed3b14ad5fdd5502f5ad4bc93012a2df73866eb');
for(const id of ['cold','portrait','light','controls','load','recovery','journey','recording','audio']){
  const report=read(id);
  builds[id]=report.sha256;
  if(['cold','portrait','controls'].includes(id))assert.equal(report.sha256,sha256);
  else assert.ok(report.sha256===first||report.sha256===sha256);
  assert.deepEqual(report.errors??[],[]);assert.equal(report.external??0,0);
}
const local=read('local');
assert.ok(local.touch&&local.low&&local.version===13);
assert.doesNotMatch(JSON.stringify(local),/小满|阿岚|secret|ticket|handle|inbox|invite|127\.0\.0|[a-f\d]{32}/);
const acts=read('controls'),c=acts.cues,rec=read('recording'),dense=read('load');
assert.ok(acts.windows.every(row=>row.rects.every(v=>v.ok)));
const audioCheck=read('audio');
assert.deepEqual(audioCheck.replay.notes.map(n=>n.bell),rec.song);
assert.equal(acts.cancels.length,6);
assert.ok(acts.cancels.every(c=>c.ack&&!c.preview&&c.ms<2000));
const info={sha256,builds,views:[],buttons:acts.windows.flatMap(v=>v.rects).length,
  light:[],clips:[],external:0,errors:[]};
const marks={
  'controls-0':[['递杯',c.cup[0]],['拥抱',c.hug[0]],['试摆',c[1440]]],
  'controls-1':[['收到邀请',Math.max(0,c.cup[1]-2)],['竖屏',c[390]],['横屏',c[844]],['窄屏',c[320]]],
  'ice-tower':[['冰湖',.2],['拉灯',1.8],['钟声',4.7]]
};
for(const {name,cues} of rec.clips){
  marks[name]=[['登车',.1],['林间夜行',cues[4]/1000],['烟花',cues[8]/1000],['回站',cues[11]/1000]];
}
writeFileSync(dir+'cues.js','window.cues='+JSON.stringify(marks)+';\n');
const edge=await chromium.launch({channel:'msedge',headless:true});
info.edge=edge.version();
async function decode(input,options){
  const f=input.files[0],report={};
  if(options.audio){
    const ac=new AudioContext();
    try{
      const wave=await ac.decodeAudioData(await f.arrayBuffer());
      let peak=0;
      for(let k=0;k<wave.numberOfChannels;k++)for(const v of wave.getChannelData(k))peak=Math.max(peak,Math.abs(v));
      report.peak=peak;report.audioSeconds=wave.duration;
    }finally{await ac.close();}
  }
  if(!options.video)return report;
  const v=document.createElement('video'),url=URL.createObjectURL(new Blob([await f.arrayBuffer()],{type:'video/webm'}));
  v.muted=true;
  try{
    await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=()=>no(Error(v.error?.message));v.src=url;});
    report.duration=v.duration;report.size=[v.videoWidth,v.videoHeight];
    const surface=document.createElement('canvas');surface.width=96;surface.height=54;
    const ctx=surface.getContext('2d',{willReadFrequently:true});
    report.samples=0;report.uniform=[];
    for(let s=.25;s<v.duration-.18;s+=1){
      await new Promise((ok,no)=>{
        const bail=setTimeout(()=>no(Error('cannot seek '+s)),4500);
        v.onseeked=()=>{clearTimeout(bail);ok();};v.currentTime=s;
      });
      ctx.drawImage(v,0,0,96,54);
      const pix=ctx.getImageData(0,0,96,54).data;
      let min=255,max=0;
      for(let n=1;n<pix.length;n+=4){min=Math.min(min,pix[n]);max=Math.max(max,pix[n]);}
      if(max-min<25)report.uniform.push(s);
      report.samples++;
    }
    return report;
  }finally{v.removeAttribute('src');v.load();URL.revokeObjectURL(url);}
}
try{
  const p=await edge.newPage({offline:true});
  p.on('pageerror',e=>info.errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))info.external++;});
  const url=pathToFileURL(resolve(dir+'index.html')).href;
  for(const [width,height] of [[1440,950],[844,390],[390,844],[320,568]]){
    await p.setViewportSize({width,height});await p.goto(url);
    const layout=await p.evaluate(async()=>{
      await Promise.all(Array.from(document.images,i=>i.decode()));
      return {overflow:document.documentElement.scrollWidth-innerWidth,images:document.images.length,
        files:Array.from(document.links,l=>l.getAttribute('href')).filter(s=>s&&!s.startsWith('#'))};
    });
    assert.equal(layout.overflow,0);assert.equal(layout.images,9);
    for(const f of layout.files)assert.ok(statSync(resolve(dir,f)).size);
    info.views.push({width,height,...layout});
    if(width===1440||width===390)await p.screenshot({path:dir+'review-'+width+'.jpg',quality:90});
  }
  await p.setViewportSize({width:1280,height:800});
  for(const place of [0,1,2])for(const angle of [0,1,2])for(const time of [0,1,2]){
    const pair=await p.evaluate(async choices=>{
      for(const [id,i] of Object.entries(choices))document.getElementById(id).children[i].click();
      return Promise.all(['fine','low'].map(async id=>{
        const el=document.getElementById(id);await el.decode();
        return {file:el.getAttribute('src'),size:[el.naturalWidth,el.naturalHeight]};
      }));
    },{place,angle,clock:time});
    for(const row of pair){assert.deepEqual(row.size,[1280,720]);info.light.push(row.file);}
  }
  assert.equal(new Set(info.light).size,54);
  await p.evaluate(()=>{const input=document.createElement('input');input.type='file';input.hidden=true;document.body.append(input);});
  const input=p.locator('input');
  for(const [index,key] of ['forest-0','forest-1','ice-tower','controls-0','controls-1','bells'].entries()){
    console.log('decode',key);
    const path=folder+key+'.webm',video=key!=='bells',audio=!key.startsWith('controls');
    const clip={key,sha256:sha(path),jumps:0};
    if(video){
      await p.locator('#source button').nth(index).click();
      await p.waitForFunction(name=>{const v=document.querySelector('video');return v.currentSrc.endsWith(name+'.webm')&&v.readyState>=1;},key);
      for(const [j,[name,t]] of marks[key].entries()){
        await p.locator('#cue button').nth(j).click();
        await p.waitForFunction(t=>{const v=document.querySelector('video');return !v.paused&&!v.seeking&&v.currentTime>=t-.1&&v.currentTime<t+2;},t,{timeout:5000});
        await p.evaluate(()=>document.querySelector('video').pause());clip.jumps++;
      }
    }
    await input.setInputFiles(resolve(path));
    Object.assign(clip,await input.evaluate(decode,{audio,video}));
    info.clips.push(clip);console.log(clip);
    if(audio)assert.ok(key==='forest-1'?clip.peak<.0001:clip.peak>.001);
    if(video){
      const expected=key==='ice-tower'?dense.clip:rec.clips.find(v=>v.name===key);
      assert.ok(clip.samples>8&&clip.size.every(Boolean));
      if(expected){
        assert.equal(expected.sha256,clip.sha256);assert.deepEqual(clip.uniform,[]);
        assert.ok(Math.abs(clip.duration*1000-expected.ms)<150);
      }
    }
  }
  assert.deepEqual(info.errors,[]);assert.equal(info.external,0);
  writeFileSync(dir+'media.json',JSON.stringify(info,null,2));
}finally{await edge.close();}
