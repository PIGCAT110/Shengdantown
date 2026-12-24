'use strict';
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const {capture}=require('./walk.cjs');
const {chromium}=require('playwright-core');

const record=process.argv.includes('--record');
const root=record?'evidence/T02':'tmp/t02-quick';
const file='output/雪松镇-T02.html';
const hash=path=>createHash('sha256').update(fs.readFileSync(path)).digest('hex');
const sha256=hash(file);
const url=pathToFileURL(file).href;
const args=process.argv.slice(2).filter(s=>!s.startsWith('--'));
const state=p=>p.evaluate(()=>window.visit());
const ready=p=>p.waitForFunction(()=>window.visit?.().frames>4&&!window.visit().changing);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const pause=ms=>wait(record?ms:65);
const center=async(p,selector)=>{
  const b=await p.locator(selector).boundingBox();assert(b,selector);
  return {x:b.x+b.width/2,y:b.y+b.height/2};
};
const button=key=>'[data-do="'+key+'"]';
const visitSpot=async(p,i)=>{await p.click('#location');await p.click(button('spot-'+i));await ready(p);};
function restored(a,b){
  assert.equal(a.mode,b.mode);assert.deepEqual(a.look,b.look);
  assert.deepEqual(a.position,b.position);
  assert(Math.hypot(...a.camera.map((n,i)=>n-b.camera[i]))<.001,'camera position changed');
}
async function visibleControls(p){
  return p.evaluate(()=>{
    const rect=el=>el.getBoundingClientRect();
    const panel=document.querySelector('dialog[open]');
    const controls=[...(panel||document).querySelectorAll('button')].filter(el=>rect(el).width>0);
    const misses=[];
    for(const el of controls){
      const r=rect(el),name=el.id||el.dataset.do;
      if(r.width<43.99||r.height<43.99||r.top<0||r.bottom>innerHeight+.1||r.left<0||r.right>innerWidth+.1)misses.push([name,'bounds',r.toJSON()]);
      if(!el.disabled&&!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))misses.push([name,'covered']);
    }
    const b=rect(document.querySelector('#friend')),face=visit().friendFace;
    const overlap=face.inFront&&face.x>b.left&&face.x<b.right&&face.y>b.top&&face.y<b.bottom;
    return {count:controls.length,misses,overlap,overflow:document.documentElement.scrollWidth-innerWidth};
  });
}
async function inspect(p,log,key){
  const data=await visibleControls(p);log.layout[key]=data;
  assert.deepEqual(data.misses,[],key+' '+JSON.stringify(data.misses));assert.equal(data.overflow,0);
  assert(!data.overlap,key+' badge covers face');
}
async function snap(p,name){
  await ready(p);await pause(320);
  const s=await state(p);
  await p.screenshot({path:root+'/'+name+'.png'});
  return s;
}
async function recordPage(p,log,name){
  if(!record)return async()=>{};
  const end=await capture(p,'T02-'+name,p.viewportSize());
  const start=performance.now();
  return async()=>{
    const elapsedMs=performance.now()-start;
    const {tmp,...info}=await end();
    assert(Math.abs(info.duration-elapsedMs/1000)<1.25);
    const video=root+'/'+name+'.webm';
    fs.renameSync(tmp,video);
    log.video[name]={...info,elapsedMs,dimensions:p.viewportSize(),sha256:hash(video)};
  };
}
async function shots(p,log){
  log.views={};log.transitions=[];
  const list=['station','plaza','lake','forest','tower'];
  const finish=await recordPage(p,log,'cameras');
  try{
    for(const [i,key] of list.entries()){
      if(i)await visitSpot(p,i);
      const steps={};log.views[key]=steps;
      for(const mode of ['first','follow','map']){
        if(mode!=='first'){
          const span=await p.evaluate(async id=>{
            const samples=[],t=performance.now();
            document.getElementById(id).click();
            do{
              await new Promise(requestAnimationFrame);
              const s=visit();samples.push([performance.now()-t,...s.camera,s.arm,s.body,s.gloves]);
            }while(visit().changing);
            return {ms:performance.now()-t,samples};
          },mode==='follow'?'view':'build');
          assert(span.ms>=430&&span.ms<1150&&span.samples.length>3);
          assert(span.samples.every(a=>a[2]>.30),'camera below ground');
          assert(span.samples.every(a=>!a[5]||a[4]>1.42));
          log.transitions.push({key,mode,...span});
        }
        const s=await snap(p,key+'-'+mode);steps[mode]=s;
        assert.equal(s.mode,mode);
        assert.equal(s.avatarM,1.55);assert.equal(s.otherM,1.55);
        assert.deepEqual(s.position,steps.first.position);
        if(mode==='first'){
          assert(!s.body&&s.gloves);assert.equal(s.vFov,62);
          assert(Math.abs(s.camera[1]-s.position[1]-1.32)<.0001);
        }
        if(mode==='follow')assert(s.body&&s.heightFraction>=.25&&s.heightFraction<=.33);
        if(mode==='map'){
          assert(s.tilt>=Math.PI/4&&s.tilt<=Math.PI*55/180);
          assert(!s.corners.some(Boolean));assert(s.streetM>=45&&s.streetM<=65);
        }
        await inspect(p,log,key+'-'+mode);
      }
      await p.keyboard.press('Escape');await ready(p);
      restored(steps.follow,await state(p));await p.keyboard.press('v');await ready(p);
      restored(steps.first,await state(p));
      console.log(key,steps.follow.heightFraction,steps.map.buildings);
    }
  }finally{await finish();}
  for(const [i,name] of [[8,'street'],[5,'lane']]){
    await visitSpot(p,i);await p.keyboard.press('b');
    const s=await snap(p,name+'-map');
    assert(s.buildings>=4&&s.buildings<=5);log.views[name]={map:s};
    await p.keyboard.press('Escape');await ready(p);
  }
  await visitSpot(p,0);await p.keyboard.press('b');await ready(p);
  for(let i=0;i<3;i++)await p.click('#minus');
  const whole=await snap(p,'town');log.whole=whole;
  assert(whole.whole&&whole.corners.every(Boolean));assert.equal(whole.buildings,30);
  await p.click('#leave');await ready(p);
  await visitSpot(p,4);
  log.upward=await p.evaluate(async()=>{
    const heights=[];
    for(const id of ['build','leave']){
      document.getElementById(id).click();
      do{
        await new Promise(requestAnimationFrame);heights.push(visit().camera[1]);
      }while(visit().changing);
    }
    return {frames:heights.length,minY:Math.min(...heights),maxY:Math.max(...heights)};
  });
  assert(log.upward.minY>=.3199);
}
async function touchEvents(p){
  const cdp=await p.context().newCDPSession(p);
  return async(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(({x,y},id)=>({x,y,id}))});
}
async function inputs(p,log,name){
  const touch=log.input==='touch-emulated';
  const tap=selector=>touch?p.tap(selector):p.click(selector);
  const viewport=p.viewportSize(),cx=viewport.width/2,cy=viewport.height/2;
  const send=await touchEvents(p);
  const drag=async(x,y,dx,dy)=>{
    if(touch){
      await send('touchStart',[{x,y}]);
      for(let i=1;i<=6;i++)await send('touchMove',[{x:x+dx*i/6,y:y+dy*i/6}]);
      await send('touchEnd',[]);
    }else{
      await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:8});await p.mouse.up();
    }
  };
  const data=log.steps={},finish=await recordPage(p,log,name);
  try {
    data.initial=await snap(p,name+'-first');await inspect(p,log,'entry');
    await tap('#ticket');await inspect(p,log,'ticket');await pause(320);
    await tap(button('invite'));data.invitation=await snap(p,name+'-invite');await inspect(p,log,'invitation');
    await p.keyboard.press('w');await p.keyboard.press('v');await p.keyboard.press('b');
    await p.mouse.wheel(0,-110);
    assert.equal((await state(p)).sheet,'invitation');restored(data.initial,await state(p));
    await tap(button('decline'));assert(!(await state(p)).agreed);await pause(320);
    await tap('#friend');await pause(440);await tap(button('accept'));
    assert((await state(p)).agreed);restored(data.initial,await state(p));
    if(touch){
      const s=await center(p,'#stick'),finger={x:cx,y:cy};
      await send('touchStart',[s,finger]);
      await send('touchMove',[{x:s.x,y:s.y-29},{x:cx-25,y:cy+5}]);
      await wait(535);
      data.twoFingers=await state(p);
      assert(data.twoFingers.moving&&data.twoFingers.yaw>.1);
      await send('touchCancel',[]);
    }else{
      await p.keyboard.down('w');await wait(540);await p.keyboard.up('w');
      await drag(cx,cy,-40,10);
    }
    await wait(140);data.walk=await state(p);assert(data.walk.position[2]<115.45);
    await wait(140);assert.deepEqual((await state(p)).position,data.walk.position);
    await (touch?tap('#view'):p.keyboard.press('v'));await ready(p);
    await drag(cx,cy,45,6);await wait(125);
    if(!touch){await p.mouse.wheel(0,-100);await wait(130);}
    data.before=await snap(p,name+'-follow');
    assert.equal(data.before.mode,'follow');await inspect(p,log,'follow');
    if(!touch)assert(data.before.look.arm<4.74);
    await (touch?tap('#build'):p.keyboard.press('b'));await ready(p);
    data.plan=await snap(p,name+'-map');await inspect(p,log,'build');
    assert.equal(data.plan.mode,'map');assert.equal(data.plan.flag,null);
    const mark=data.plan.mark;
    await drag(mark.x,mark.y,19,12);await wait(110);
    data.movedFlag=await state(p);
    assert.notEqual(data.movedFlag.draft.x,data.plan.draft.x);
    assert.deepEqual(data.movedFlag.plan,data.plan.plan);
    await drag(cx*1.3,cy*.74,26,18);
    await wait(100);
    assert.notDeepEqual((await state(p)).plan,data.plan.plan);
    await tap('#turnRight');await ready(p);await tap('#plus');await ready(p);
    assert.equal((await state(p)).plan.level,1);
    if(touch){
      const y=cy-80;
      const start=[{x:cx-65,y},{x:cx+65,y}];
      assert.deepEqual(await p.evaluate(ps=>ps.map(a=>document.elementFromPoint(a.x,a.y).id),start),['town','town']);
      await send('touchStart',start);
      await send('touchMove',[{x:cx-40,y},{x:cx+40,y}]);
      await send('touchEnd',[]);await ready(p);
    }else{await p.mouse.move(cx,cy);await p.mouse.wheel(0,130);await wait(150);await ready(p);}
    data.zoom=await state(p);assert.equal(data.zoom.plan.level,2);
    await tap('#rotate');
    for(let i=0;i<3;i++)await tap('#minus');
    data.whole=await snap(p,name+'-town');await inspect(p,log,'whole');
    assert(data.whole.whole&&data.whole.corners.every(Boolean));
    assert(await p.isDisabled('#confirm'));
    await p.keyboard.press('Enter');assert.equal((await state(p)).flag,null);
    if(touch)await p.touchscreen.tap(cx+70,cy-15);else await p.mouse.click(cx+70,cy-15);
    await ready(p);assert(!(await state(p)).whole);
    await (touch?tap('#leave'):p.keyboard.press('Escape'));await ready(p);
    data.after=await snap(p,name+'-back');restored(data.before,data.after);assert.equal(data.after.flag,null);
    await tap('#build');await ready(p);
    if(touch)await p.touchscreen.tap(cx-34,cy-25);else await p.mouse.click(cx-34,cy-25);
    await tap('#rotate');await pause(390);data.draft=await state(p);
    assert(!data.draft.draft.error,data.draft.draft.error);assert(data.draft.draft.yaw>1);
    await tap('#confirm');await ready(p);data.flag=await state(p);
    restored(data.before,data.flag);assert.equal(data.flag.flag.x,data.draft.draft.x);
    await tap('#bag');await pause(370);await tap(button('take'));assert.equal((await state(p)).flag,null);
    await tap('#settings');await inspect(p,log,'settings');await pause(370);
    await tap('#reduce');await tap(button('first'));await wait(100);
    assert((await state(p)).reduce&&!(await state(p)).changing);
    await tap('#build');await wait(110);assert(!(await state(p)).changing);
    await tap('#leave');await wait(110);assert.equal((await state(p)).mode,'first');
    await tap('#photo');await pause(520);assert(await p.isHidden('#hud'));await tap('#exitPhoto');
    await tap('#emote');await tap(button('wave-0'));await pause(580);
  }finally{await finish();}
}
async function rotation(p,log){
  await p.tap('#settings');await p.tap('#large');
  await inspect(p,log,'large');await p.tap('#close');
  await inspect(p,log,'landscape');
  log.before=await state(p);await p.tap('#build');await ready(p);
  await p.setViewportSize({width:390,height:844});await wait(250);
  await inspect(p,log,'portrait');
  await p.tap('#leave');await ready(p);
  log.after=await state(p);restored(log.before,log.after);
  await p.tap('#view');await ready(p);await inspect(p,log,'follow');
  await p.tap('#photo');assert(await p.isHidden('#hud'));
  const [download]=await Promise.all([p.waitForEvent('download'),p.tap('#shutter')]);
  const bytes=fs.readFileSync(await download.path());
  log.photo={name:download.suggestedFilename(),bytes:bytes.length,width:bytes.readUInt32BE(16),
    height:bytes.readUInt32BE(20),type:bytes.toString('ascii',1,4),hudHidden:await p.isHidden('#hud'),
    dpr:await p.evaluate(()=>devicePixelRatio)};
  assert.deepEqual([log.photo.type,log.photo.width,log.photo.height,log.photo.dpr],['PNG',390,844,1]);
  if(record)fs.writeFileSync(root+'/photo.png',bytes);
  await p.tap('#exitPhoto');await p.reload();await ready(p);
  log.resume=(await state(p)).mode;assert.equal(log.resume,'follow');
}
async function independent(a,log,context){
  await a.click('#ticket');
  const [b]=await Promise.all([context.waitForEvent('page'),a.click(button('pair'))]);
  await ready(b);await a.waitForFunction(()=>window.visit().paired);
  assert((await state(b)).paired);
  const endA=await recordPage(a,log,'pair-a'),endB=await recordPage(b,log,'pair-b');
  const data=log.steps={};
  try{
    await a.click('#ticket');await a.click(button('invite'));await b.waitForFunction(()=>visit().pending);
    await b.click('#friend');await pause(500);await b.click(button('accept'));
    await a.waitForFunction(()=>visit().agreed);assert((await state(b)).agreed);
    await pause(570);data.bInitial=await state(b);
    await a.click('#build');await ready(a);await a.click('#turnRight');await ready(a);
    data.aMap=await state(a);restored(data.bInitial,await state(b));
    await visitSpot(b,5);await b.keyboard.press('v');await ready(b);
    const walk=async(code,goal)=>{
      await b.keyboard.down(code);
      try{await b.waitForFunction(goal,null,{timeout:9000});}
      finally{await b.keyboard.up(code);}
      await wait(140);
    };
    await walk('w',()=>visit().position[2]>87.87);
    data.lane=await snap(b,'pair-lane');assert(Math.abs(data.lane.position[0]+50)<.02);
    await walk('d',()=>visit().position[0]<-65.39);
    data.corner=await state(b);assert(Math.abs(data.corner.position[0]+65.5)<.52);
    await b.mouse.move(900,315);await b.mouse.down();await b.mouse.move(900-Math.PI/.005,315,{steps:26});await b.mouse.up();
    await wait(180);
    data.turn=await state(b);assert(Math.cos(data.turn.yaw)>.999);
    await b.evaluate(()=>{
      window.wallTrace=[];
      function tick(){
        const s=visit();
        wallTrace.push({z:s.position[2],arm:s.arm,cam:s.camera,cut:s.occluded,body:s.body});
        if(s.position[2]>80.8&&wallTrace.length<1100)requestAnimationFrame(tick);
      }
      tick();
    });
    await walk('w',()=>visit().position[2]<80.74);
    data.inside=await snap(b,'pair-room');assert(data.inside.inside);
    await b.keyboard.press('v');data.roomFirst=await snap(b,'pair-room-first');
    await b.mouse.move(900,315);await b.mouse.down();await b.mouse.move(900-Math.PI/.005,315,{steps:24});await b.mouse.up();
    await wait(180);data.back=await snap(b,'pair-turn');assert(Math.cos(data.back.yaw)<-.999);
    await b.keyboard.press('v');data.wall=await snap(b,'pair-wall');assert(data.wall.occluded);
    await walk('w',()=>visit().position[2]>88.5);
    data.outside=await snap(b,'pair-exit');assert(!data.outside.inside);
    data.retract=await b.evaluate(()=>window.wallTrace);
    assert(data.retract.some(s=>s.cut));assert(data.retract.every(s=>!s.body||s.arm>1.42));
    data.aAfter=await snap(a,'pair-map');restored(data.aMap,data.aAfter);
    assert.deepEqual(data.aMap.plan,data.aAfter.plan);assert.deepEqual(data.aMap.draft,data.aAfter.draft);
    assert.deepEqual(data.aAfter.other,[data.outside.position[0],data.outside.position[2]]);
    await a.click('#leave');await ready(a);restored(data.outside,await state(b));
  }finally{await Promise.all([endA(),endB()]);}
  await b.close();await a.waitForFunction(()=>!visit().paired);
}
async function run(browser,name,width,height,touch,fn){
  const log={name,sha256,edge:browser.version(),offline:true,started:new Date().toISOString(),viewport:{width,height},
    input:touch?'touch-emulated':'keyboard/mouse',layout:{},video:{},errors:[],network:[]};
  const context=await browser.newContext({viewport:log.viewport,offline:true,hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
  context.setDefaultTimeout(8500);
  context.on('page',p=>{
    p.on('pageerror',e=>log.errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,230));});
  });
  context.on('request',r=>{if(/^https?:/.test(r.url()))log.network.push(r.url());});
  const p=await context.newPage();
  try{
    await p.goto(url);await ready(p);await fn(p,log,name,context);
    assert.deepEqual(log.errors,[]);assert.deepEqual(log.network,[]);assert.equal(sha256,hash(file));
    fs.writeFileSync(root+'/'+name+'.json',JSON.stringify(log,null,2)+'\n');
    console.log('PASS',name,Object.keys(log.video),log.errors.length);
  }catch(e){
    console.error('FAIL',name,log.errors,e);
    fs.writeFileSync('tmp/visit-'+name+'-failure.json',JSON.stringify(log,null,2));
    for(const [i,page] of context.pages().entries()){
      console.error(i,await state(page).catch(()=>null));
      await page.screenshot({path:'tmp/visit-'+name+'-failure-'+i+'.png'}).catch(()=>{});
    }
    process.exitCode=1;
  }finally{await context.close();}
}
(async()=>{
  fs.mkdirSync(root,{recursive:true});
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try{
    for(const spec of [
      ['shots',1440,900,false,shots],['desktop',1440,900,false,inputs],
      ['landscape',844,390,true,inputs],['portrait',390,844,true,inputs],
      ['pair',1280,720,false,(p,log,name,c)=>independent(p,log,c)],['extra',844,390,true,rotation]
    ])if(!args.length||args.includes(spec[0]))await run(browser,...spec);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
