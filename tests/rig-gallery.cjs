// Test the same local files opened by players, including native file:// seeks.
const {fileURLToPath,pathToFileURL}=require('node:url');
const {assert,file,fs,hash,launch,record}=require('./corner-env.cjs');
const dir='evidence/T03-rig/',dest=record?dir:'tmp/rig/';
const read=name=>JSON.parse(fs.readFileSync(dir+name+'.json','utf8'));
const sha256=hash(file),linkedGames={'steps-light/positions':hash('output/雪松镇-T03-光影版.html')};
const pages=['motion','photos','index'];
const videos=read('journey'),shots=read('photographs').shots;
const checked=['assets','rig-motion','steps-fine/positions','steps-light/positions','photographs','journey','stride','journey-decode','stride-decode','photographs-uhd','winter-cost-uhd'];
if(record)checked.push('controls','actions','views','comparison','playback','cold-1','cold-2','cold-3','standard','economy','winter-cost','retained','onset');
const report={sha256,checked,layouts:[],images:{},errors:[],network:[]};
for(const id of checked)assert.equal(read(id).sha256,linkedGames[id]||sha256,id+' 版本');
assert.equal(hash(dir+'journey.mp4'),videos.mp4);
const strides=read('stride');
assert.equal(strides.previous,linkedGames['steps-light/positions']);
assert.equal(strides.mp4,hash(dir+'stride.mp4'));
assert.equal(strides.frames,750);assert.equal(strides.decoded.duration,12.5);
for(const [name,clip] of [['journey',videos],['stride',strides]]){
  const audit=read(name+'-decode');
  assert.equal(audit.mp4,clip.mp4);
  assert.equal(audit.readback.frames,clip.frames);
  assert.equal(audit.readback.halves.length,name==='journey'?1:2);
  for(const half of audit.readback.halves)assert.deepEqual(half.blank,[]);
}
assert.equal(videos.frames,2760);assert.equal(videos.decoded.duration,46);
assert.equal(videos.fps,60);assert.equal(Object.keys(shots).length,17);
for(const [k,v] of Object.entries(shots))assert.equal(hash(dir+'photo-'+k+'.png'),v.sha256);
for(const pack of ['light','fine']){
  const frames=read('steps-'+pack+'/positions').frames;
  assert.equal(frames.length,pack==='fine'?72:36);
  for(const f of frames){
    const path='steps-'+pack+'/'+f.im;
    report.images[path]=hash(dir+path);
  }
}
async function verifyLinks(p){
  const urls=await p.locator('a[href]').evaluateAll(as=>as.map(a=>[a.href,a.getAttribute('href')]));
  for(const [url,ref] of urls){
    assert(url.startsWith('file:'),ref);
    assert(fs.existsSync(fileURLToPath(url)),ref);
  }
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
  return urls.length;
}
async function replay(p,entry){
  const video=p.locator('#journey');
  await p.waitForFunction(()=>document.querySelector('#journey').readyState>=1);
  const size=await video.evaluate(v=>[v.videoWidth,v.videoHeight,v.duration]);
  assert.deepEqual(size,[1920,1080,46]);
  assert.equal(await p.locator('#chapters button').count(),9);
  await p.selectOption('#speed','.25');
  assert.equal(await video.evaluate(v=>v.playbackRate),.25);
  for(const [i,c] of videos.chapters.entries()){
    const launch=p.locator('#chapters button').nth(i);
    await launch.click();
    await p.waitForFunction(at=>{
      const v=document.querySelector('#journey');
      return v.readyState>=2&&!v.seeking&&!v.paused&&v.currentTime>at&&v.currentTime<at+.9;
    },c.at);
    const time=await video.evaluate(v=>{v.pause();return v.currentTime;});
    await p.waitForFunction(i=>document.querySelectorAll('#chapters button')[i].getAttribute('aria-pressed')==='true',i);
    const still=await p.getAttribute('#still','href');
    assert(fs.existsSync(dir+still));
    entry.seek.push({name:c.id,at:c.at,time,still});
  }
  const frame=async()=>{
    await p.waitForFunction(()=>{const v=document.querySelector('video');return !v.seeking&&v.paused&&v.readyState>=2;});
    return video.evaluate(v=>Math.floor(v.currentTime*60+.0001));
  };
  const before=await frame();
  await p.click('#next');assert.equal(await frame(),before+1);
  await p.click('#back');assert.equal(await frame(),before);
  await p.keyboard.press('Period');assert.equal(await frame(),before+1);
  await p.keyboard.press('Comma');assert.equal(await frame(),before);
  await p.selectOption('#speed','.5');assert.equal(await video.evaluate(v=>v.playbackRate),.5);
  const side=p.locator('#stride');
  assert.deepEqual(await side.evaluate(s=>[s.videoWidth,s.videoHeight,s.duration]),[1920,1080,12.5]);
  assert.equal(await p.locator('#strideMoves button').count(),4);
  await p.click('a[href="#compare"]');
  await p.selectOption('#sSpeed','.25');assert.equal(await side.evaluate(v=>v.playbackRate),.25);
  entry.comparisons=[];
  for(const [i,c] of strides.chapters.entries()){
    const b=p.locator('#strideMoves button').nth(i);
    await b.click();
    await p.waitForFunction(t=>{
      const film=document.querySelector('#stride');
      return film.readyState>=2&&!film.seeking&&!film.paused&&film.currentTime>t&&film.currentTime<t+.7;
    },c.at);
    const time=await side.evaluate(v=>{v.pause();return v.currentTime;});
    assert(await video.evaluate(v=>v.paused));
    await p.waitForFunction(i=>document.querySelectorAll('#strideMoves button')[i].getAttribute('aria-pressed')==='true',i);
    entry.comparisons.push({name:c.title,time});
  }
  const still=async()=>{
    await p.waitForFunction(()=>{const v=document.querySelector('#stride');return !v.seeking&&v.paused&&v.readyState>=2;});
    return side.evaluate(v=>Math.floor(v.currentTime*60+.0001));
  };
  const iceFrame=await still();
  await p.click('#sNext');assert.equal(await still(),iceFrame+1);
  await p.click('#sBack');assert.equal(await still(),iceFrame);
  await p.keyboard.press('Period');assert.equal(await still(),iceFrame+1);
  await p.keyboard.press('Comma');assert.equal(await still(),iceFrame);
  await p.selectOption('#sSpeed','.5');
  assert.equal(await side.evaluate(v=>v.playbackRate),.5);
  if(entry.width===1440){
    await p.locator('#compare').screenshot({path:dest+'stride-desktop.jpg',quality:92,type:'jpeg'});
  }
  entry.nudgedAt=before;entry.steps=0;
  for(const [i,kind] of ['walk','turn','ice','run','ski','kitten'].entries()){
    await p.locator('#takes button').nth(i).click();
    assert.equal(await p.isVisible('#old'),i<3);assert(await p.isVisible('#new'));
    const selected=await p.evaluate(async all=>{
      const slider=document.querySelector('#step'),items=[];
      for(const j of all){
        slider.value=j;slider.dispatchEvent(new Event('input',{bubbles:true}));
        const imgs=Array.from(document.querySelectorAll('#steps figure:not([hidden]) img'));
        await Promise.all(imgs.map(img=>img.decode()));
        items.push({j,label:document.querySelector('#sample').textContent,
          overflow:document.documentElement.scrollWidth-innerWidth,
          pictures:imgs.map(img=>[img.getAttribute('src'),img.naturalWidth,img.naturalHeight,img.src===img.parentElement.href])});
      }
      return items;
    },entry.width===1440?Array.from({length:12},(_,j)=>j):[0,5,11]);
    for(const d of selected){
      const expected=(i<3?['light','fine']:['fine']).map(label=>['steps-'+label+'/'+kind+'-'+d.j+'.jpg',1120,700,true]);
      assert.equal(d.overflow,0);assert.equal(d.label,String(d.j+1).padStart(2,'0')+' / 12');
      assert.deepEqual(d.pictures,expected);entry.steps+=expected.length;
    }
    await p.click('#later');assert.equal(await p.inputValue('#step'),'0');
    await p.click('#earlier');assert.equal(await p.inputValue('#step'),'11');
  }
}
(async()=>{
  const b=await launch();
  try{
    report.edge=b.version();
    for(const [width,height] of [[1440,960],[844,390],[390,844]]){
      const p=await b.newPage({offline:true,viewport:{width,height},hasTouch:width<1000});
      p.setDefaultTimeout(12000);
      p.on('pageerror',e=>report.errors.push(e.message));
      p.on('request',r=>{if(/^https?:/i.test(r.url()))report.network.push(r.url());});
      const entry={width,height,seek:[],links:{}};report.layouts.push(entry);
      for(const page of pages){
        await p.goto(pathToFileURL(dir+page+'.html').href);
        entry.links[page]=await verifyLinks(p);
        if(page==='motion'){
          if(width===1440)await p.screenshot({path:dest+'motion-desktop.jpg',quality:92});
          await replay(p,entry);
        }else if(page==='photos'){
          const extra=await p.locator('#extra img').evaluateAll(async imgs=>{
            for(const img of imgs)img.loading='eager';
            await Promise.all(imgs.map(img=>img.decode()));
            return imgs.filter(img=>img.src===img.parentElement.href&&img.naturalWidth===2560&&img.naturalHeight===1440).length;
          });
          assert.equal(extra,8);entry.extra=extra;
        }
      }
      console.log(width,height,entry.seek.length,'chapters',entry.steps,'poses',entry.links);
      await p.close();
    }
    assert.equal(report.layouts[0].steps,108);
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.network,[]);
    assert.equal(sha256,hash(file));
    fs.writeFileSync(dest+'rig-gallery.json',JSON.stringify(report,null,2)+'\n');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
