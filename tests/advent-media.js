import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const root='evidence/T15/',out=process.argv.includes('--record')?root:'tmp/t15/';
mkdirSync('tmp/t15/',{recursive:true});
const hash=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
const json=path=>JSON.parse(readFileSync(root+path+'.json','utf8'));
const run={at:new Date().toISOString(),sha256:hash('output/雪松镇-T15.html'),
  gallery:hash(root+'index.html'),pairs:0,films:[],views:[],errors:[],external:0};
const old=json('before/light'),now=json('after/light');
assert.equal(old.sha256,hash('output/雪松镇-T13.html'));
assert.equal(now.sha256,run.sha256);
assert.equal(new Set(now.shots.map(x=>x.file)).size,54);
assert.equal(old.shots.length,54);
for(let i=0;i<54;i++){
  const comparable=({clipped,dark,luma,...rest})=>rest;
  assert.deepEqual(comparable(old.shots[i]),comparable(now.shots[i]));
}
run.exposure=[old,now].map(({sha256,shots})=>({sha256,maxClip:Math.max(...shots.map(s=>s.clipped)),
  maxDark:Math.max(...shots.map(s=>s.dark)),avgLuma:[0,1,2].map(t=>
    +(shots.filter(v=>v.light===t).reduce((n,s)=>n+s.luma,0)/18).toFixed(2))}));

// File videos can be played directly in the gallery. Use a Blob of those exact bytes
// for pixel and sound measurements without allowing cross-origin file reads.
async function decode(input,times){
  const file=input.files[0],url=URL.createObjectURL(file);
  const v=document.createElement('video');v.muted=true;
  try{
    await new Promise((ok,fail)=>{v.onloadeddata=ok;v.onerror=()=>fail(Error(v.error.message));v.src=url});
    const d=v.duration,canvas=document.createElement('canvas');
    canvas.width=v.videoWidth<v.videoHeight?54:96;canvas.height=v.videoWidth<v.videoHeight?96:54;
    const ctx=canvas.getContext('2d',{willReadFrequently:true}),samples=[];
    if(!Number.isFinite(d)||d<=1||d>260)throw Error('duration '+file.name+' '+d);
    const stamps=[...times,d-.15];
    for(let t=.32;t<d;t+=1)stamps.push(t);
    let prev;
    for(const time of stamps.sort((a,b)=>a-b)){
      await new Promise((ok,fail)=>{
        const timer=setTimeout(()=>fail(Error('seek '+time)),5000);
        v.onseeked=()=>{clearTimeout(timer);ok()};v.currentTime=time;
      });
      ctx.drawImage(v,0,0,canvas.width,canvas.height);
      const b=ctx.getImageData(0,0,canvas.width,canvas.height).data,n=b.length/4;
      let sum=0,sq=0,delta=0;
      for(let i=0;i<b.length;i+=4){
        const l=(b[i]+2*b[i+1]+b[i+2])/4;
        sum+=l;sq+=l*l;
        if(prev)delta+=Math.abs(b[i+1]-prev[i+1]);
      }
      prev=b;
      samples.push({time:+time.toFixed(3),sd:+Math.sqrt(sq/n-(sum/n)**2).toFixed(2),diff:+(delta/n).toFixed(2)});
    }
    if(file.name.startsWith('controls-')){
      return {width:v.videoWidth,height:v.videoHeight,duration:d,end:v.duration,samples};
    }
    const ctxAudio=new OfflineAudioContext(2,1,48000);
    const audio=await ctxAudio.decodeAudioData(await file.arrayBuffer());
    let peak=0,sum=0;
    const a=audio.getChannelData(0);
    for(const s of a){peak=Math.max(peak,Math.abs(s));sum+=s*s;}
    return {width:v.videoWidth,height:v.videoHeight,duration:d,end:v.duration,samples,
      audio:{channels:audio.numberOfChannels,seconds:audio.duration,peak:+peak.toFixed(5),rms:+Math.sqrt(sum/a.length).toFixed(6)}};
  }finally{v.removeAttribute('src');v.load();URL.revokeObjectURL(url)}
}

const edge=await chromium.launch({channel:'msedge',headless:true});run.browser=edge.version();
try{
  const p=await edge.newPage({offline:true,viewport:{width:1440,height:900}});
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>run.errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))run.external++});
  await p.goto(pathToFileURL(resolve(root+'index.html')).href);
  await p.evaluate(()=>Promise.all([...document.images].filter(i=>i.src).map(i=>{i.loading='eager';return i.decode()})));
  assert.equal(await p.locator('a.phone-link').getAttribute('href'),'after/portrait-night.mp4');
  assert.equal(hash(root+'after/portrait-night.mp4'),json('phone').copy);
  assert.equal(await p.locator('#stroll a').getAttribute('href'),'after/stroll.mp4');
  assert.equal(hash(root+'after/stroll.mp4'),json('tour').copy);
  const hide=async key=>{
    if(key)await p.keyboard.press('Escape');else await p.click('#exit');
    await p.waitForFunction(()=>!document.getElementById('viewer').open&&!document.getElementById('movie').getAttribute('src'));
  };
  for(const [width,height] of [[1440,900],[844,390],[390,844],[320,568]]){
    await p.setViewportSize({width,height});
    await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    const view=await p.evaluate(()=>({
      width:innerWidth,height:innerHeight,scroll:document.documentElement.scrollWidth,
      minTarget:Math.min(...[...document.querySelectorAll('main button')].map(b=>b.getBoundingClientRect().height)),
      files:[...document.images].filter(i=>i.src).map(i=>i.naturalWidth)
    }));
    assert.equal(view.scroll,width);assert.ok(view.minTarget>=43&&view.files.every(x=>x>0));
    run.views.push(view);
    await p.screenshot({path:'tmp/t15/gallery-'+width+'.jpg',quality:94,fullPage:true});
    if(width===1440)await p.screenshot({path:out+'gallery.jpg',quality:95});
    await p.click('[data-film=starfall]');
    await p.waitForFunction(()=>document.querySelector('#movie').currentTime>.08);
    const box=await p.locator('#viewer').boundingBox();
    assert.ok(box.x>=0&&box.y>=0&&box.width<=width&&box.height<=height);
    await hide(false);
    for(const who of ['corgi','sleigh','hare','robin','station','bakery','skate','bridge','spaniel']){
      await p.click('[data-who='+who+']');
      await p.locator('#neighbor').evaluate(i=>i.decode());
      assert.ok((await p.locator('#neighbor').getAttribute('src')).endsWith(who+'.jpg'));
    }
    await p.click('#portrait');await p.locator('#photo').evaluate(i=>i.decode());
    await hide(true);
    for(const el of await p.locator('[data-photo]').all()){
      await el.click();await p.locator('#photo').evaluate(i=>i.decode());
      assert.equal(await p.locator('#photo').getAttribute('src'),'after/'+await el.getAttribute('data-photo')+'.jpg');
      await hide(false);
    }
    for(const [key,v] of [['Home',0],['End',100],['Home',0]]){
      await p.locator('#scrub').press(key);
      assert.equal(await p.locator('#slide').evaluate(s=>s.style.getPropertyValue('--split')),v+'%');
    }
    await p.click('#twoFrames');
    view.full=await p.locator('#slide').evaluate(s=>{
      const a=document.getElementById('before').getBoundingClientRect();
      const b=document.getElementById('after').getBoundingClientRect();
      return {across:b.left>a.left+2,down:b.top>a.top+2,
        error:Math.max(...[a,b].map(r=>Math.abs(r.width-r.height*16/9))),
        overflow:document.documentElement.scrollWidth>innerWidth};
    });
    assert.ok(!view.full.overflow&&view.full.error<1.5);
    assert.equal(view.full.across,width>760);
    assert.equal(view.full.down,width<=760);
    if(width===1440||width===390)await p.locator('#slide').screenshot({path:out+'street-'+width+'.jpg',quality:96});
    await p.click('#twoFrames');
    assert.equal(await p.locator('#scrub').isVisible(),true);
    assert.equal(await p.locator('#scrub').inputValue(),'0');
    const roster=json('after/neighbors').visits;
    assert.equal(roster.length,17);
    await p.click('#streetBook');
    const photos=[];
    for(const [index,character] of roster.entries()){
      if(index)await p.keyboard.press('ArrowRight');
      const details=await p.locator('#photo').evaluate(async i=>{
        await i.decode();const bar=document.getElementById('viewer');
        return {file:i.getAttribute('src'),name:i.alt,quote:document.getElementById('hello').textContent,
          width:i.naturalWidth,overflow:bar.scrollWidth>bar.clientWidth||bar.scrollHeight>bar.clientHeight+2};
      });
      assert.equal(details.width,1600);
      assert.ok(!details.overflow,JSON.stringify({width,details}));
      assert.ok(details.file.endsWith('/'+character.id+'.jpg')&&details.name.includes(character.name));
      assert.equal(character.name+' · '+details.quote,character.message);
      photos.push(details.file);
      if([1,5,15].includes(index))await p.screenshot({path:'tmp/t15/book-'+width+'-'+index+'.jpg',quality:92});
    }
    assert.equal(new Set(photos).size,17);view.photos=photos.length;
    await p.click('#nextPage');
    assert.equal(await p.locator('#photo').getAttribute('src'),photos[0]);
    await p.click('#lastPage');
    assert.equal(await p.locator('#photo').getAttribute('src'),photos.at(-1));
    await hide(false);
    console.log('view',width);
  }

  // Open the album through a local file link on a touch-sized viewport.
  const touch=await edge.newPage({offline:true,hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
  touch.on('pageerror',e=>run.errors.push(e.message));
  touch.on('request',r=>{if(/^https?:/.test(r.url()))run.external++});
  await touch.goto(pathToFileURL(resolve(root+'index.html')).href+'#streetBook');
  await touch.waitForSelector('#pages',{state:'visible',timeout:6000});
  await touch.locator('#photo').evaluate(i=>i.decode());
  const session=await touch.context().newCDPSession(touch);
  const swipe=async direction=>{
    const box=await touch.locator('#photo').boundingBox();
    const point=(u)=>[{x:box.x+box.width*(.5+direction*(u-.5)*.55),y:box.y+box.height*.5}];
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:point(0)});
    for(const u of [.15,.35,.6,.8,1])await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:point(u)});
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  run.swipes=[];
  for(const [direction,id] of [[-1,'corgi'],[1,'station'],[1,'robin-lake']]){
    await swipe(direction);
    await touch.waitForFunction(id=>document.getElementById('photo').src.endsWith('/'+id+'.jpg'),id,{timeout:2800});
    await touch.locator('#photo').evaluate(i=>i.decode());
    run.swipes.push(id);
  }
  run.pageButtons=[];
  for(const [key,id] of [['nextPage','station'],['nextPage','corgi'],['lastPage','station']]){
    await touch.tap('#'+key);
    await touch.waitForFunction(id=>document.getElementById('photo').src.endsWith('/'+id+'.jpg'),id,{timeout:2800});
    await touch.locator('#photo').evaluate(i=>i.decode());
    run.pageButtons.push(id);
  }
  await touch.tap('#exit');
  await touch.waitForFunction(()=>!document.getElementById('viewer').open&&document.getElementById('pages').hidden,null,{timeout:2800});
  await touch.tap('#stroll button');
  await touch.waitForFunction(()=>document.getElementById('movie').currentTime>.06,null,{timeout:8000});
  await touch.tap('#chapters button:last-child');
  await touch.waitForFunction(()=>document.getElementById('movie').currentTime>=42.55&&
    document.querySelector('#chapters button:last-child[aria-current]'),null,{timeout:4500});
  run.touchJump=await touch.locator('#movie').evaluate(v=>v.currentTime);
  await touch.tap('#exit');await touch.waitForFunction(()=>!document.getElementById('viewer').open,null,{timeout:2800});
  await touch.close();
  await p.setViewportSize({width:1440,height:900});
  for(const s of now.shots){
    const widths=await p.evaluate(async s=>{
      const fields=['place','mode','time','low'].map(k=>document.getElementById(k));
      [s.id,s.mode,s.light,+s.low].forEach((x,i)=>{fields[i].value=x;});
      fields[0].dispatchEvent(new Event('change'));
      const images=['before','after'].map(k=>document.getElementById(k));
      for(let n=0;n<180&&!images.every(i=>i.src.endsWith(i.id+'/'+s.file));n++){
        await new Promise(requestAnimationFrame);
      }
      return Promise.all(images.map(async i=>{
        await i.decode();
        if(!i.src.endsWith(i.id+'/'+s.file))throw Error(s.file);
        return i.naturalWidth;
      }));
    },s);
    assert.deepEqual(widths,[1280,1280]);
    run.pairs++;
  }
  console.log('pairs',run.pairs);
  await p.evaluate(()=>{const el=document.createElement('input');el.type='file';el.hidden=true;document.body.append(el);});
  const input=p.locator('input[type=file]');
  for(const [name,times] of Object.entries({stroll:[2.3,8.6,16.4,26.7,35.1,(json('after/stroll').video.finale+100)/1000,(json('after/stroll').video.ice+120)/1000],cloudscape:[3,12],starfall:[3.5,6.64],paw:[7.6,10.15],sleigh:[3.8,10.25],'portrait-night':[3.52,6.68,11.92,21.07]})){
    const path=root+'after/'+name+'.webm',meta=json('after/'+name);
    assert.equal(meta.sha256,run.sha256);assert.equal(hash(path),meta.video.sha256);
    await p.locator('[data-film='+name+']').last().click();
    await p.waitForFunction(name=>{
      const v=document.querySelector('#movie');return v.currentSrc.endsWith(name+'.webm')&&v.currentTime>.14&&!v.paused;
    },name);
    if(name==='stroll'||name==='portrait-night'){
      const tests=run.cues??={};
      tests[name]=[];
      for(const b of await p.locator('#chapters button').all()){
        const [label,t]=await b.evaluate(e=>[e.textContent,+e.dataset.seconds]);
        await b.click();
        await p.waitForFunction(t=>{
          const v=document.querySelector('#movie');
          return !v.seeking&&!v.paused&&v.currentTime>=t-.05&&v.currentTime<t+1.5&&
            +document.querySelector('#chapters [aria-current]')?.dataset.seconds===t;
        },t,{timeout:5000});
        tests[name].push([label,t]);
      }
      assert.equal(tests[name].length,4);
      if(name==='stroll'){
        const t=meta.video.finale/1000;
        assert.ok(t>=tests[name][3][1]&&t-tests[name][3][1]<3);
      }else for(const [k,field] of ['ice','star','nod','paw'].entries()){
        const dt=meta.video[field]/1000-tests[name][k][1];
        assert.ok(dt>=0&&dt<3.3,field+' '+dt);
      }
    }else assert.equal(await p.locator('#chapters').isVisible(),false);
    await p.locator('#movie').evaluate(v=>v.pause());
    for(const t of times){
      await p.locator('#movie').evaluate(async (v,t)=>{
        await new Promise(ok=>{v.addEventListener('seeked',ok,{once:true});v.currentTime=t;});
      },t);
      await p.locator('#movie').screenshot({path:'tmp/t15/gallery-'+name+'-'+t+'.jpg',quality:94});
    }
    await hide(true);
    await input.setInputFiles(resolve(path));
    const data=await input.evaluate(decode,times);
    console.log(name,data.duration,data.audio,data.samples.length,Math.min(...data.samples.map(s=>s.sd)));
    assert.deepEqual([data.width,data.height],name==='portrait-night'?[1080,1920]:[1600,900]);
    assert.ok(Math.abs(data.duration*1000-meta.video.ms)<140);
    assert.ok(data.samples.every(s=>s.sd>8)&&data.samples.some(s=>s.diff>.3));
    assert.ok(data.audio.rms>.00001&&Math.abs(data.duration-data.audio.seconds)<.3);
    run.films.push({name,sha256:meta.video.sha256,frames:meta.video.frames,...data});
  }
  // Additional QA captures are not listed as short films in the gallery.
  run.other=[];
  for(const name of ['controls-0','controls-1','ice-tower']){
    const path=root+'after/'+name+'.webm';
    const meta=json('after/'+(name==='ice-tower'?'load':'controls'));
    assert.equal(meta.sha256,run.sha256);
    await input.setInputFiles(resolve(path));
    const data=await input.evaluate(decode,[]);
    const usable=data.samples.filter(s=>s.sd>8);
    assert.ok(data.duration>12&&usable.length>data.samples.length*.85);
    if(name==='ice-tower'){
      assert.ok(data.audio.rms>0);
      assert.equal(hash(path),meta.clip.sha256);
      assert.ok(Math.abs(data.duration*1000-meta.clip.ms)<160);
    }
    run.other.push({name,sha256:hash(path),...data});
    console.log(name,data.duration,usable.length,data.samples.length);
  }
  assert.deepEqual(run.errors,[]);assert.equal(run.external,0);
  writeFileSync(out+'gallery.json',JSON.stringify(run,null,2)+'\n');
  console.log('ok',run.gallery);
}finally{await edge.close()}
