// Export the unmodified WebGL canvas, sampled on a 60 Hz simulation clock.
// This reproducible motion study is separate from live frame-time testing.
const {launch,assert,fs,hash,root,file,record}=require('./corner-env.cjs');
const {pathToFileURL}=require('node:url');
const movie=require('./movie.cjs');
const demo=process.argv.includes('--demo'),short=process.argv.includes('--short');
const focus=process.argv.find(x=>x.startsWith('--focus='))?.slice(8);
assert(!(record&&(short||demo||focus)));
const width=record?1920:960,height=record?1080:540,fps=record?60:30;
const scenes=[
  ['platform','暖阳下的四只铃',10,'follow',0,0,4.3,[[.61,'Digit2'],[.69,'-Digit2']]],
  ['steps','起步、折返和小跑',0,'follow',0,3,5.4,[[.23,'KeyD'],[2.58,'-KeyD'],[2.58,'KeyA'],[2.61,'ShiftLeft'],[4.49,'-KeyA'],[4.49,'-ShiftLeft']]],
  ['paws','小橘起身，绕一圈再坐好',19,'first',0,0,9.4,[[.32,'KeyC'],[.45,'-KeyC'],[5.08,'KeyV'],[5.18,'-KeyV']]],
  ['ice','冰面交替蹬伸',11,'follow',1,1,4.4,[[.24,'KeyW'],[1.15,'KeyA'],[1.72,'-KeyA'],[2.12,'KeyD'],[2.65,'-KeyD'],[3.37,'-KeyW']]],
  ['ski','侧跟起滑、换刃和制动',18,'follow',0,1,9.2,[[.33,'KeyW'],[2.41,'ShiftLeft'],[3.02,'KeyA'],[3.68,'-KeyA'],[4.15,'KeyD'],
    [5.22,'-KeyD'],[5.62,'KeyA'],[6.5,'-KeyA'],[6.78,'KeyD'],[7.43,'-KeyD'],[7.64,'-KeyW'],[7.64,'-ShiftLeft'],[7.64,'KeyS'],[8.85,'-KeyS']]],
  ['wood','蓝调松林与提灯',12,'follow',1,3,3.5,[[.21,'KeyW'],[2.76,'-KeyW']]],
  ['bake','看姜饼和炉火',15,'first',1,0,3.5,[[1.87,'KeyV'],[1.98,'-KeyV']]],
  ['garland','和阿岚牵住灯串',17,'follow',1,0,2.8,[]],
  ['tower','钟楼试光',16,'follow',2,0,3.5,[]]
];
const url=f=>pathToFileURL(f).href;
const base=root+'/'+(focus?'study-'+focus:'journey'),video=base+'.mp4';
(async()=>{
  const browser=await launch(),chunks=[],errors=[],requests=[];
  let avcc;
  const report={sha256:hash(file),edge:browser.version(),width,height,fps,
    inputHz:60,codec:'avc1.64002A',chapters:[],errors,requests};
  try{
    const page=await browser.newPage({viewport:{width,height},offline:true});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300));});
    page.on('request',req=>{if(/^https?:/.test(req.url()))requests.push(req.url());});
    await page.exposeFunction('appendFrames',rows=>{
      for(const [key,time,bytes,description] of rows){
        if(description)avcc=Buffer.from(description,'base64');
        chunks.push({key,time,data:Buffer.from(bytes,'base64')});
      }
    });
    await page.exposeFunction('orbitView',async()=>{
      await page.mouse.move(width*.66,height*.5);await page.mouse.down();
      await page.mouse.move(width*.66-311,height*.5-23,{steps:16});await page.mouse.up();
    });
    await page.addInitScript(()=>{
      const queue=new Map();let at=10,id=0;
      window.requestAnimationFrame=cb=>{queue.set(++id,cb);return id;};
      window.cancelAnimationFrame=n=>queue.delete(n);
      window.step=(n=1)=>{for(let j=0;j<n;j++){
        const frame=[...queue.values()];queue.clear();
        at+=1000/60;for(const cb of frame)cb(at);
      }};
      performance.now=()=>at;
    });
    await page.goto(url(file));assert.deepEqual(errors,[]);
    await page.evaluate(async({width,height,codec,fps})=>{
      const canvas=document.querySelector('#town');
      const key=code=>{
        const down=code[0]!=='-';
        canvas.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:down?code:code.slice(1),bubbles:true,cancelable:true}));
      };
      if(!window.corner)step(2);
      document.getElementById('sound').click();key('KeyH');key('-KeyH');step(2);
      const config={codec,width,height,framerate:fps,bitrate:fps===60?20500000:5500000,
        latencyMode:'realtime',avc:{format:'avc'}};
      const check=await VideoEncoder.isConfigSupported(config);
      if(!check.supported)throw Error('No supported AVC encoder');
      function base64(bytes){
        let raw='';
        for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
        return btoa(raw);
      }
      const out=[];let error;
      const encoder=new VideoEncoder({output(chunk,meta){
        const buf=new Uint8Array(chunk.byteLength);chunk.copyTo(buf);
        const data=meta.decoderConfig?.description;
        out.push([chunk.type==='key',chunk.timestamp,base64(buf),data?base64(new Uint8Array(data)):null]);
      },error(e){error=String(e);}});
      encoder.configure(config);
      let n=0;
      async function drain(){
        if(error)throw Error(error);
        if(out.length)await window.appendFrames(out.splice(0));
      }
      window.renderShot=async([id,name,place,mode,light,zoom,duration,events])=>{
        const expect=Math.round(duration*fps),initial=n;
        if(corner().mode!==mode){key('KeyV');key('-KeyV');step(29);}
        document.getElementById('ticket').click();
        document.getElementById('place-'+place).click();
        document.querySelector('[data-time="'+light+'"]').click();
        for(let i=0;i<zoom;i++)canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:-100,cancelable:true}));
        if(id==='ski')await window.orbitView();
        step(66);
        const c=corner();if(c.mode!==mode||c.place!==place||c.changing||c.low||c.light!==light)throw Error('bad scene '+id);
        const sample=[],moves=new Set();let cursor=0,maxAnkle=0,contact=0,least=9;
        if(id==='ski'&&Math.abs(Math.cos(c.yaw-Math.PI))>.18)throw Error('Profile rotation failed');
        for(let i=0;i<expect;i++){
          while(cursor<events.length&&events[cursor][0]<=i/fps)key(events[cursor++][1]);
          step(60/fps);
          const timestamp=Math.round(n*1e6/fps),frame=new VideoFrame(canvas,{timestamp,duration:Math.round((n+1)*1e6/fps)-timestamp});
          encoder.encode(frame,{keyFrame:i%fps===0});frame.close();n++;
          const s=corner();moves.add(s.pose.action);
          for(const f of s.pose.legs)maxAnkle=Math.max(maxAnkle,f.error);
          contact+=s.pose.legs.some(f=>f.plant)?1:0;least=Math.min(least,s.arm);
          if(i%Math.round(fps/5)===0)sample.push({i,position:s.position,arm:s.arm,body:s.body,action:s.pose.action,
            lean:s.pose.lean,bank:s.pose.bank,feet:s.pose.legs.map(f=>f.plant),seat:s.catPose.seat,steps:s.steps});
          if(i%16===15||encoder.encodeQueueSize>8){
            while(encoder.encodeQueueSize>6&&!error)await new Promise(r=>setTimeout(r,2));
            await drain();
          }
        }
        await encoder.flush();await drain();
        return {id,name,place,mode,light,at:initial/fps,duration:expect/fps,frames:expect,actions:[...moves],
          least,contact,maxAnkle,sample,seat:corner().catPose.seat,strikes:corner().strikes};
      };
      window.closeStream=()=>encoder.close();
    },report);
    for(const scene of focus?scenes.filter(s=>s[0]===focus):short?scenes.slice(0,1):scenes){
      const desc=await page.evaluate(a=>renderShot(a),scene);
      console.log(desc.id,desc.actions,desc.frames,desc.least,desc.maxAnkle,chunks.length);
      assert.deepEqual(errors,[]);
      report.chapters.push(desc);
      assert.equal(chunks.length,report.chapters.reduce((n,c)=>n+c.frames,0));
      assert(avcc);
      if(desc.id==='platform')assert.equal(desc.strikes,1);
      if(desc.id==='steps')assert(desc.actions.includes('walk')&&desc.actions.includes('run'));
      if(desc.id==='paws'){
        assert(desc.seat>.999&&desc.sample.some(s=>s.seat===0));
        assert(!desc.sample[0].body&&desc.sample.at(-1).body);
      }
      if(desc.id==='ski')assert(desc.least>3&&desc.contact===desc.frames);
    }
    await page.evaluate(()=>closeStream());await page.close();
    const data=movie(avcc,chunks,width,height,fps);fs.writeFileSync(video,data);
    const player=await browser.newPage({offline:true});
    // File URLs may have unique opaque origins. Load the local bytes into a
    // Blob owned by the validator, without disabling the browser's policies.
    await player.setContent('<style>*{margin:0}video{width:100%}</style><video muted playsinline></video>');
    await player.evaluate(()=>window.parts=[]);
    for(let i=0;i<data.length;i+=1048576){
      await player.evaluate(bytes=>{parts.push(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)));},
        data.subarray(i,i+1048576).toString('base64'));
    }
    await player.evaluate(()=>document.querySelector('video').src=URL.createObjectURL(new Blob(parts,{type:'video/mp4'})));
    await player.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
    report.decoded=await player.evaluate(async chapters=>{
      const v=document.querySelector('video');v.pause();
      const c=document.createElement('canvas');c.width=96;c.height=54;
      const ctx=c.getContext('2d',{willReadFrequently:true}),out=[];
      for(const part of chapters){
        let old,change=0;
        for(let j=0;j<5;j++){
          const t=part.at+part.duration*(j+.5)/5;
          await new Promise((yes,no)=>{v.onseeked=yes;v.onerror=no;v.currentTime=t;});
          ctx.drawImage(v,0,0,96,54);
          const d=ctx.getImageData(0,0,96,54).data;let sum=0;
          for(let k=0;k<d.length;k+=4){
            sum+=d[k]+d[k+1]+d[k+2];
            if(old)change+=Math.abs(d[k]-old[k]);
          }
          if(sum<96*54*23)throw Error('Blank at '+t);old=d;
        }
        out.push(change);
      }
      return {duration:v.duration,width:v.videoWidth,height:v.videoHeight,change:out};
    },report.chapters);
    assert.equal(report.decoded.width,width);assert.equal(report.decoded.height,height);
    assert(Math.abs(report.decoded.duration-chunks.length/fps)<.01);
    assert(report.decoded.change.every(n=>n>450));
    assert.equal(report.sha256,hash(file));assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
    report.mp4=hash(video);report.bytes=data.length;report.frames=chunks.length;
    fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
    console.log(report.decoded,report.bytes);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
