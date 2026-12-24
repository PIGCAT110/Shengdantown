// Real wall-clock browser walk. --record captures at 1x. Quick checks use the visible 4x control.
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const os=require('node:os');
const {createHash}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const cache=path.resolve('tmp/pw-video');
if(!process.env.PLAYWRIGHT_BROWSERS_PATH&&fs.existsSync(cache))process.env.PLAYWRIGHT_BROWSERS_PATH=cache;
const {chromium}=require('playwright-core');
const record=process.argv.includes('--record');
const selected=process.argv.slice(2).filter(x=>!x.startsWith('--'));
const book='output/雪松镇-T01.html';
const out=record?'evidence/T01':'tmp/t01-quick';
const viewport={width:1280,height:720};
const sha=()=>createHash('sha256').update(fs.readFileSync(book)).digest('hex');
const hash=sha();

// Quantize cumulative capture time (not each consecutive frame interval).
// The samples are live browser frames, with the previous frame held until the next arrives.
async function capture(page,key,dimensions=viewport){
  const dir=process.env.PLAYWRIGHT_BROWSERS_PATH||path.join(process.env.LOCALAPPDATA||path.join(os.homedir(),'.cache'),'ms-playwright');
  const bin=process.env.FFMPEG_PATH||path.join(dir,'ffmpeg-1011',process.platform==='win32'?'ffmpeg-win64.exe':'ffmpeg-linux');
  assert(fs.existsSync(bin),'请安装 Playwright ffmpeg 组件或指定 FFMPEG_PATH');
  const tmp='tmp/observe-'+key+'.webm';
  const child=spawn(bin,['-loglevel','error','-f','image2pipe','-avioflags','direct','-fpsprobesize','0','-probesize','32',
    '-analyzeduration','0','-c:v','mjpeg','-i','pipe:0','-y','-an','-r','25','-c:v','vp8','-qmin','0','-qmax','48',
    '-crf','8','-deadline','realtime','-speed','8','-b:v','1600k','-threads','2',tmp],
    {stdio:['pipe','ignore','inherit'],windowsHide:true});
  const exited=once(child,'close');
  const receiver=await page.context().newCDPSession(page);
  let origin,last,frames=0,samples=0,maxGapMs=0,buffer;
  function flush(ms){
    if(!buffer)return;
    while(frames<Math.round((ms-origin)*.025)){
      child.stdin.write(buffer);frames++;
    }
  }
  receiver.on('Page.screencastFrame',event=>{
    const now=performance.now();
    if(!buffer)origin=now;
    else maxGapMs=Math.max(maxGapMs,now-last);
    flush(now);
    buffer=Buffer.from(event.data,'base64');last=now;samples++;
    receiver.send('Page.screencastFrameAck',{sessionId:event.sessionId}).catch(()=>{});
  });
  await receiver.send('Page.startScreencast',{format:'jpeg',quality:88,maxWidth:dimensions.width,maxHeight:dimensions.height,everyNthFrame:3});
  return async()=>{
    await receiver.send('Page.stopScreencast');
    await receiver.detach();
    flush(performance.now());
    child.stdin.end();
    const [status]=await exited;
    assert.equal(status,0);assert(samples>20);
    return {tmp,frames,samples,maxGapMs,duration:frames/25};
  };
}

async function run(browser,route){
  const key=route.id;
  const errors=[],web=[];
  const page=await browser.newPage({viewport,offline:true});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',req=>{if(/^https?:/.test(req.url()))web.push(req.url())});
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,180))});
  console.log(key,'opening',new Date().toISOString());
  await page.goto(pathToFileURL(book).href);
  await page.waitForFunction(()=>window.survey?.().frames>4);
  if(key!=='entry'){
    await page.click('#route');
    await page.click('#routeList [data-route="'+key+'"]');
  }
  if(!record){await page.click('#speed');await page.click('#speed');}
  const init=await page.evaluate(()=>window.survey());
  assert.equal(init.route,key);assert.equal(init.mode,'ready');assert.equal(init.speed,record?1:4);
  const finish=record?await capture(page,key):null;
  await page.waitForTimeout(480);
  await page.evaluate(()=>{
    const start=performance.now();
    let last=start,count=0,worst=0,slow=0,split=0;
    window.trace={start,checkpoints:[]};
    function tick(){
      const now=performance.now(),dt=now-last;
      last=now;count++;worst=Math.max(worst,dt);if(dt>100)slow++;
      const s=window.survey();
      if(s.splits.length>split){
        split=s.splits.length;
        window.trace.checkpoints.push({index:split,elapsedMs:+(now-start).toFixed(1),distanceM:s.metres,position:s.position});
      }
      if(s.mode==='running')requestAnimationFrame(tick);
      else Object.assign(window.trace,{elapsedMs:+(now-start).toFixed(1),count,worstMs:+worst.toFixed(1),over100ms:slow});
    }
    document.getElementById('play').click();requestAnimationFrame(tick);
  });
  await page.waitForFunction(()=>window.trace.elapsedMs!=null,null,{timeout:Math.ceil(route.length/route.speed/init.speed*1300)+25000});
  const result=await page.evaluate(()=>({trace:window.trace,final:window.survey(),clock:document.getElementById('timer').innerText}));
  console.log(key,result.final.mode,result.final.metres,result.final.seconds,result.trace.elapsedMs);
  await page.waitForTimeout(750);
  if(finish)result.video=await finish();
  await page.screenshot({path:out+'/'+key+'-finish.png'});
  await page.close();
  const {trace,final}=result;
  assert.equal(sha(),hash,'请勿在步测过程中改动受测成品');
  if(result.video){
    assert(result.video.duration>=trace.elapsedMs/1000);
    assert(result.video.duration<trace.elapsedMs/1000+2.5);
    fs.renameSync(result.video.tmp,out+'/'+key+'.webm');
    delete result.video.tmp;
  }
  fs.writeFileSync(out+'/'+key+'.json',JSON.stringify({
    artifactSha256:hash,edge:browser.version(),viewport,offline:true,init,...result,web,errors
  },null,2)+'\n');
  assert.equal(final.mode,'done');assert.equal(final.hit,null);
  assert.equal(trace.checkpoints.length,route.points.length-1);
  assert(Math.abs(final.metres-route.length)<.01);
  assert(Math.abs(final.seconds-route.length/route.speed)<.01);
  assert(Math.abs(trace.elapsedMs/1000-final.seconds/init.speed)<1.5);
  assert.deepEqual(errors,[]);assert.deepEqual(web,[]);
}
module.exports={capture};
if(require.main===module)(async()=>{
  const {routes}=await import('../src/world.js');
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try{
    const list=routes.filter(r=>!selected.length||selected.includes(r.id));
    assert(list.length);
    for(const r of list)await run(browser,r);
  } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
