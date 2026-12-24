const {assert,launch,root,fs,hash,file,delay}=require('./corner-env.cjs');
const {pathToFileURL}=require('node:url');
const load=name=>JSON.parse(fs.readFileSync(root+'/'+name+'.json','utf8'));
const sha256=hash(file);
const actions=load('actions'),views=load('views'),movie=root+'/chimes.webm';
assert.equal(actions.video.sha256,hash(movie));
// Chrome streams WebM with an unknown segment length. Add the measured duration to
// Segment Info only when this exact recorder layout is present. Leave clusters intact.
function duration(){
  const raw=fs.readFileSync(movie),id=raw.indexOf(Buffer.from('1549a966','hex'));
  assert(id>0&&id<128);
  const start=id+5,n=raw[id+4]&127,end=start+n;
  assert(raw[id+4]&128);assert.equal(raw.readUInt32BE(end),0x1654ae6b);
  const info=raw.subarray(start,end);
  if(info.includes(Buffer.from('448988','hex')))return;
  assert(info.includes(Buffer.from('2ad7b1830f4240','hex'))&&n+11<127);
  const extra=Buffer.alloc(11);extra.writeUInt16BE(0x4489);extra[2]=0x88;extra.writeDoubleBE(actions.video.elapsed,3);
  const header=Buffer.from(raw.subarray(0,end));header[id+4]+=extra.length;
  fs.writeFileSync(movie,Buffer.concat([header,extra,raw.subarray(end)]));
  actions.video.streamHash=actions.video.sha256;actions.video.sha256=hash(movie);
  actions.video.bytes=fs.statSync(movie).size;
  fs.writeFileSync(root+'/actions.json',JSON.stringify(actions,null,2)+'\n');
}
async function gallery(b){
  const p=await b.newPage({offline:true,viewport:{width:1440,height:960}});
  const errors=[],requests=[];p.setDefaultTimeout(9000);
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  await p.goto(pathToFileURL(root+'/index.html').href);
  const report={sha256,webm:hash(movie),edge:b.version(),errors,requests,windows:[]};
  const check=()=>p.evaluate(async()=>{
    await Promise.all([...document.images].filter(i=>!i.hidden).map(i=>i.decode()));
    return {width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth-innerWidth,
      view:document.querySelector('#after').getAttribute('src'),before:document.querySelector('#before').getAttribute('src')};
  });
  for(const [width,height] of [[1440,960],[844,390],[390,844]]){
    await p.setViewportSize({width,height});await p.reload();
    const start=await check();assert.equal(start.overflow,0);assert.equal(start.before,'../T03-light/platform-follow-0.jpg');
    if(width===1440)await p.screenshot({path:root+'/gallery.jpg',type:'jpeg',quality:91});
    await p.focus('#split');await p.keyboard.press('ArrowRight');
    assert.equal(await p.inputValue('#split'),'49');
    await p.click('#roll button:nth-child(2)');await p.click('#viewer button:nth-child(2)');
    await p.click('#light button:nth-child(3)');await p.click('#compare button:nth-child(2)');
    const low=await check();assert.equal(low.overflow,0);assert.equal(low.before,'bells-follow-2-low.jpg');
    await p.selectOption('#site','7');assert.equal((await check()).view,'snow-first-2.jpg');
    await p.selectOption('#site','8');await p.click('#viewer button:nth-child(2)');
    assert.equal((await check()).view,'platform-follow-2.jpg');
    await p.selectOption('#site','13');assert.equal((await check()).view,'tower-follow-2.jpg');
    await p.selectOption('#site','18');await p.click('#light button:nth-child(1)');
    assert.equal((await check()).before,'slope-follow-0-low.jpg');
    await p.selectOption('#site','19');await p.click('#viewer button:first-child');
    assert.equal((await check()).view,'kitten-first-0.jpg');
    assert(await p.locator('#compare button:nth-child(3)').isDisabled());
    await p.selectOption('#site','0');await p.click('#compare button:nth-child(4)');
    assert.equal((await check()).before,'../T03/station-first-0.jpg');
    report.windows.push({start,low});
  }
  const paths=Object.values(views.views).map(s=>s.image);
  for(const s of Object.values(views.views))assert.equal(s.sha256,hash(root+'/'+s.image));
  for(const directory of ['T03','T03-light']){
    const previous=JSON.parse(fs.readFileSync('evidence/'+directory+'/views.json','utf8'));
    for(const [key,shot] of Object.entries(previous.views))if(!key.endsWith('-low')){
      assert.equal(hash('evidence/'+directory+'/'+shot.image),shot.sha256);
      paths.push('../'+directory+'/'+shot.image);
    }
  }
  report.stills=await p.evaluate(async paths=>{
    for(const path of paths){
      const im=new Image();im.src=path;await im.decode();
      if(im.naturalWidth!==1440||im.naturalHeight!==900)throw Error(path);
    }
    return paths.length;
  },paths);
  assert.equal(report.stills,339);
  await p.setViewportSize({width:1250,height:880});
  report.video=await p.evaluate(async()=>{
    const v=document.querySelector('video');
    if(v.readyState<1)await new Promise(resolve=>v.onloadedmetadata=resolve);
    v.muted=true;await v.play();await new Promise(resolve=>setTimeout(resolve,300));v.pause();
    const result={width:v.videoWidth,height:v.videoHeight,duration:v.duration,advanced:v.currentTime,samples:[]};
    v.controls=false;
    return result;
  });
  const video=report.video;
  assert(video.advanced>0);assert(Math.abs(video.duration-actions.video.elapsed/1000)<.12);
  assert.deepEqual([video.width,video.height],[1280,800]);
  const times=[.4,...actions.hits.map(h=>h.t/1000+.04),actions.video.elapsed/1000-2,.001*actions.video.elapsed-.26];
  await p.locator('video').scrollIntoViewIfNeeded();
  // Decode forward through the stream. Seeking in a MediaRecorder WebM
  // without a cue index can return the previous video frame after seeked.
  for(const [i,t] of times.entries()){
    const {at,shown}=await p.locator('video').evaluate((v,t)=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('decode '+t)),6500);
      function snapshot(now,meta){
        if(meta.mediaTime<t-.04){v.requestVideoFrameCallback(snapshot);return;}
        v.pause();clearTimeout(timer);
        resolve({at:v.currentTime,shown:meta.mediaTime});
      }
      v.requestVideoFrameCallback(snapshot);v.play().catch(reject);
    }),t);
    assert(Math.abs(shown-t)<.14,'video gap near '+t+' at '+shown);
    await delay(95);
    const buf=await p.locator('video').screenshot({path:root+'/frame-'+i+'.jpg',type:'jpeg',quality:93});
    assert(buf.length>4500);
    video.samples.push({at,shown,bytes:buf.length});
  }
  // Decode the recorded soundtrack. Measure candidate fundamentals near each contact,
  // comparing the same window length to the 120 ms before the strike.
  const data=fs.readFileSync(movie);
  await p.evaluate(()=>window.mediaBytes=[]);
  for(let i=0;i<data.length;i+=262144)await p.evaluate(s=>mediaBytes.push(Uint8Array.from(atob(s),x=>x.charCodeAt(0))),
    data.subarray(i,i+262144).toString('base64'));
  report.sound=await p.evaluate(async hits=>{
    const ctx=new AudioContext();
    const clip=await ctx.decodeAudioData(await new Blob(window.mediaBytes).arrayBuffer());
    const x=clip.getChannelData(0),sr=clip.sampleRate,freq=[523.25,587.33,659.25,783.99];
    function measure(t,hz){
      const n=Math.floor(sr*.105),index=Math.round(t*sr),step=2*Math.PI*hz/sr;
      let a=0,b=0;
      for(let j=0;j<n;j++){a+=x[index+j]*Math.cos(step*j);b+=x[index+j]*Math.sin(step*j);}
      return 2*Math.hypot(a,b)/n;
    }
    const windows=hits.map(({i,t})=>{
      const levels=freq.map(f=>measure(t/1000+.045,f));
      const prior=measure(t/1000-.18,freq[i]);
      return {expected:freq[i],loudest:freq[levels.indexOf(Math.max(...levels))],levels,prior};
    });
    let peak=0;for(const y of x)peak=Math.max(peak,Math.abs(y));
    await ctx.close();return {sampleRate:sr,duration:clip.duration,channels:clip.numberOfChannels,peak,windows};
  },actions.hits);
  console.log(video,report.sound);
  assert(report.sound.peak>0&&report.sound.peak<1);
  for(const w of report.sound.windows)assert.equal(w.expected,w.loudest);
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  fs.writeFileSync(root+'/playback.json',JSON.stringify(report,null,2)+'\n');
}
(async()=>{
  assert.equal(sha256,actions.sha256);assert.equal(sha256,views.sha256);
  duration();
  const b=await launch();try{await gallery(b);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
