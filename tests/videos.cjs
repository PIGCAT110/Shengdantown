// Check a recording against its independent browser trace and the delivered build.
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const dir='evidence/T01/';
const checksum=name=>createHash('sha256').update(fs.readFileSync(name)).digest('hex');
const sha256=checksum('output/雪松镇-T01.html');
const keys=['entry','loop','lake','forest','rail'];
const args=process.argv.slice(2);
(async()=>{
  const checks={sha256,tracks:{}};
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:960,height:540},offline:true});
    p.setDefaultTimeout(12000);
    for(const key of args.length?args:keys){
      assert(keys.includes(key));
      const base=dir+key;
      const r=JSON.parse(fs.readFileSync(base+'.json','utf8'));
      assert.equal(r.artifactSha256,sha256);
      assert.equal(r.final.mode,'done');assert.equal(r.final.speed,1);
      assert.equal(r.final.hit,null);assert.deepEqual(r.errors,[]);assert.deepEqual(r.web,[]);
      await p.goto(pathToFileURL(base+'.webm').href);
      await p.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
      const meta=await p.evaluate(()=>{
        const v=document.querySelector('video');v.pause();v.controls=false;
        return {width:v.videoWidth,height:v.videoHeight,seconds:v.duration};
      });
      assert.deepEqual([meta.width,meta.height],[1280,720]);
      assert(Math.abs(meta.seconds-r.video.duration)<.06);
      const extra=meta.seconds-r.trace.elapsedMs/1000;
      assert(extra>=0&&extra<2.5,'视频应包含完整计时，另含首尾短暂停留');
      const shots=[];
      for(const f of [.035,.5,.9995]){
        await p.evaluate(f=>new Promise((resolve,reject)=>{
          const v=document.querySelector('video');
          v.addEventListener('seeked',()=>resolve(),{once:true});
          v.addEventListener('error',()=>reject(new Error('视频解码失败')),{once:true});
          v.currentTime=f*v.duration;
        }),f);
        await p.waitForTimeout(110);
        const png=await p.screenshot({path:'tmp/frame-'+key+'-'+f+'.png'});
        assert(png.length>10000);
        shots.push(createHash('sha256').update(png).digest('hex'));
      }
      assert.equal(new Set(shots).size,3);
      const rec={...meta,wallSeconds:r.trace.elapsedMs/1000,metres:r.final.metres,clock:r.clock,
        frameSamples:r.video.samples,decodedDistinctFrames:shots.length,sha256:checksum(base+'.webm')};
      console.log(key,meta.seconds,rec.wallSeconds,rec.clock,rec.decodedDistinctFrames);
      checks.tracks[key]=rec;
    }
    if(!args.length)fs.writeFileSync(dir+'playback.json',JSON.stringify(checks,null,2)+'\n');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
