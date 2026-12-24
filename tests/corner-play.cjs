// Capture the actual canvas and its Web Audio master. The UI and microphone
// never enter this recording. No changes to speed or simulation time.
const {assert,fs,hash,root,launch,open,delay,stable,state,time,spot}=require('./corner-env.cjs');
// This Edge recorder pauses its video output after frame 11, then resumes
// after about 3 s. Wait at the station before walking and start the file at
// the first complete keyframe after that warm-up. Keep both tracks together
// and leave their encoded payloads, intervals and relative timing intact.
function cutLeadIn(data){
  const cluster=Buffer.from('1f43b67501ffffffffffffff','hex');
  const start=data.indexOf(cluster);assert(start>0&&start<512);
  function size(i){
    const width=Math.clz32(data[i])-23;assert(width>0&&width<=6);
    let n=data[i]&((1<<(8-width))-1);
    for(let j=1;j<width;j++)n=n*256+data[i+j];
    return [i+width,n];
  }
  const pieces=[data.subarray(0,start)];
  let base=0,offset=null,blockBase=0,previous=null,maxMs=0,frames=0;
  for(let i=start;i<data.length;){
    if(data[i]===31){
      assert(data.subarray(i,i+cluster.length).equals(cluster));i+=cluster.length;continue;
    }
    const id=data[i],[j,n]=size(i+1);assert(j+n<=data.length);
    if(id===0xe7)base=data.readUIntBE(j,n);
    else{
      assert.equal(id,0xa3);
      const t=base+data.readInt16BE(j+1),video=data[j]===129,key=video&&(data[j+3]&128);
      if(offset===null&&key&&t>3070){offset=t;assert(t<4620);}
      if(offset!==null&&t>=offset){
        if(video){
          if(previous!==null)maxMs=Math.max(maxMs,t-previous);
          previous=t;frames++;
        }
        if(key){
          blockBase=t;
          const stamp=Buffer.from([0xe7,0x84,0,0,0,0]);stamp.writeUInt32BE(t-offset,2);
          pieces.push(cluster,stamp);
        }
        const packet=Buffer.from(data.subarray(i,j+n));
        packet.writeInt16BE(t-blockBase,j-i+1);pieces.push(packet);
      }
    }
    i=j+n;
  }
  assert(offset&&frames>290,'no valid recorder keyframe');
  assert(maxMs<280,'capture gap '+maxMs);
  return {data:Buffer.concat(pieces),offset,frames,maxMs};
}
async function capture(p){
  await p.evaluate(()=>{
    // Copy the last draw in the same RAF. A direct WebGL capture stream can
    // skip the opening walk when the compositor reuses its first surface.
    const game=document.getElementById('town'),copy=document.createElement('canvas');
    copy.width=game.width;copy.height=game.height;
    const g=copy.getContext('2d',{alpha:false}),stream=copy.captureStream(0);
    const videoTrack=stream.getVideoTracks()[0];
    let nextFrame=0;
    const [track]=window.mix.stream.getAudioTracks();
    stream.addTrack(track);
    const rec=window.capture=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:5800000,videoKeyFrameIntervalDuration:1010});
    const pieces=[];
    rec.ondataavailable=e=>pieces.push(e.data);
    window.finished=new Promise(resolve=>rec.onstop=async()=>{
      const blob=new Blob(pieces,{type:'video/webm'});
      const arr=new Uint8Array(await blob.arrayBuffer());
      for(let start=0;start<arr.length;start+=49152){
        await window.sendPiece(btoa(String.fromCharCode(...arr.subarray(start,start+49152))));
      }
      resolve();
    });
    window.takeStart=performance.now();rec.start(500);
    window.motion=[];window.edges=[];let count=corner().strikes;
    window.logMotion=()=>{
      const s=corner();
      const now=performance.now();
      if(now>=nextFrame&&rec.state==='recording'){
        g.drawImage(game,0,0);videoTrack.requestFrame();
        nextFrame=Math.max(now,nextFrame)+1000/30;
      }
      // Sample the actual render presenting the strike, before a later CDP
      // round trip can cross the end of the camera move.
      if(s.strikes>count){
        window.edges.push({i:s.i,t:performance.now()-window.takeStart,pose:s.lastHit,
          mode:s.mode,changing:s.changing,tones:s.audio.tones,contacts:s.contacts});
        count=s.strikes;
      }
      window.motion.push([performance.now()-window.takeStart,s.mode,s.i,s.seconds,s.strikes,s.audio.tones,
        s.steps,s.contacts,s.lastHit?.gapM,s.changing,...s.position,s.arm,s.body,s.head]);
      if(rec.state==='recording')requestAnimationFrame(window.logMotion);
    };
    window.logMotion();
  });
}
async function run(){
  const browser=await launch();
  try{
    const {p,log,goto,write}=await open(browser,{width:1280,height:800});
    const pieces=[];
    await p.exposeFunction('sendPiece',s=>{pieces.push(Buffer.from(s,'base64'));});
    await p.addInitScript(()=>{
      const connect=AudioNode.prototype.connect;
      AudioNode.prototype.connect=function(destination,...args){
        if(destination===this.context.destination){
          window.mix=this.context.createMediaStreamDestination();
          connect.call(this,window.mix);
        }
        return connect.call(this,destination,...args);
      };
    });
    await goto();await p.keyboard.press('v');await stable(p);
    await p.waitForFunction(()=>window.mix&&corner().audio.context==='running');
    // Capture after rehearsing the shot once. The cold-start, first strike
    // and unrecorded route are measured independently by cost and onset.
    await p.keyboard.press('2');await p.waitForFunction(()=>corner().seconds>.155);
    await p.keyboard.press('v');await stable(p);
    await spot(p,10);await p.keyboard.press('v');await stable(p);
    await p.waitForFunction(()=>!corner().audio.live);
    log.beforeRecording=await state(p);
    await capture(p);await delay(4790);
    log.hits=[];
    async function ring(i,interrupt){
      const before=await state(p);await p.keyboard.press(String(i+1));
      if(interrupt){
        await p.waitForFunction(()=>corner().seconds>.155);await p.keyboard.press('v');
        await p.keyboard.press(String((i+1)%4+1));
      }
      await p.waitForFunction(n=>corner().strikes>n,before.strikes);
      await p.waitForFunction(n=>window.edges.length===n,i+1);
      const hit=await p.evaluate(i=>window.edges[i],i);
      assert.equal(hit.i,i);assert.equal(hit.pose.i,i);assert.equal(hit.pose.t,.39);assert(hit.pose.gapM<.054);
      assert.equal(hit.tones,before.audio.tones+1);assert(hit.contacts>before.contacts);
      log.hits.push(hit);
      await stable(p);assert.equal((await state(p)).strikes,before.strikes+1);
      await delay(440);
    }
    await ring(0);await time(p,1);await ring(1,true);
    await ring(2);await p.keyboard.press('v');await stable(p);
    await time(p,2);await ring(3);await delay(440);
    await p.keyboard.press('b');await stable(p);await delay(990);
    await p.keyboard.press('Escape');await stable(p);await delay(490);
    const elapsed=await p.evaluate(async()=>{
      const ms=performance.now()-window.takeStart;
      window.capture.stop();await window.finished;return ms;
    });
    const file=root+'/chimes.webm';
    const {data,offset,frames,maxMs}=cutLeadIn(Buffer.concat(pieces));
    fs.writeFileSync(file,data);
    log.video={elapsed:elapsed-offset,leadInMs:offset,frames,maxMs,bytes:fs.statSync(file).size,sha256:hash(file)};
    for(const hit of log.hits)hit.t-=offset;
    log.samples=await p.evaluate(ms=>window.motion.filter(s=>s[0]>=ms).map(s=>[s[0]-ms,...s.slice(1)]),offset);
    const gaps=log.samples.slice(1).map((a,i)=>a[0]-log.samples[i][0]);
    log.longestPageGapMs=Math.max(...gaps);
    fs.writeFileSync('tmp/t03-camera-events.json',JSON.stringify({hits:log.hits,
      moving:log.samples.filter(s=>s[9]&&s[3]>.01),gap:log.longestPageGapMs}));
    assert(log.hits[1].changing);assert(log.samples.some(s=>s[1]==='map'));
    const shoulder=log.samples.filter(s=>s[9]&&s[3]>.01&&s[13]>.12&&s[13]<1.42);
    assert(shoulder.length&&shoulder.every(s=>s[14]),'arm has no supporting body during the move');
    assert(shoulder.some(s=>!s[15]),'head must clear the lens ahead of the coat');
    assert(log.samples.some(s=>s[1]==='first'&&s[3]>=.39));
    await spot(p,0);const before=await state(p);
    await p.keyboard.press('1');await delay(310);await p.keyboard.press('Escape');
    await stable(p);const cancel=await state(p);assert.equal(cancel.strikes,before.strikes);
    await p.keyboard.press('3');await delay(240);await p.keyboard.down('a');await delay(120);await p.keyboard.up('a');
    assert.equal((await state(p)).active,false);
    await spot(p,1);await p.keyboard.press('3');await p.waitForFunction(()=>corner().seconds>.1);
    await p.keyboard.press('Escape');await delay(620);
    assert.equal((await state(p)).strikes,before.strikes);
    await p.keyboard.press('3');await stable(p);await p.keyboard.press('3');
    await p.waitForFunction(n=>corner().strikes>n,before.strikes+1);await p.keyboard.press('Escape');
    await delay(530);const end=await state(p);
    assert.equal(end.strikes,before.strikes+2);assert.equal(end.audio.tones,end.strikes);
    log.interruptions={before:before.strikes,afterWalkCancel:cancel.strikes,afterTwoRepeats:end.strikes,voices:end.audio.tones};
    write('actions');console.log(log.video,log.interruptions,log.hits,log.longestPageGapMs);
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
