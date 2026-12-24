// Profile and rear walking comparison from two frozen, self-contained game files.
// The renderer, controller, frame sequence and animation code of each game stay intact.
// Only the frame clock, inputs, common crop and captions belong to this test.
const {pathToFileURL}=require('node:url');
const {launch,fs,hash,file,assert,root,record}=require('./corner-env.cjs');
const movie=require('./movie.cjs');
const previous='output/雪松镇-T03-光影版.html';
const specifications=[
  ['侧面起停',0,150,[[10,'D'],[100,'-D']]],
  ['转身折返',0,246,[[8,'D'],[80,'-D'],[80,'A'],[217,'-A']]],
  ['向前行走',0,150,[[8,'W'],[121,'-W']]],
  ['冰上蹬伸',11,204,[[5,'W'],[49,'A'],[94,'-A'],[121,'D'],[170,'-D'],[170,'-W']]]
];
const name='stride',fps=60,width=1920,height=1080,side=2160;
const host='tmp/rig/stride-host.html';
const paths=[previous,file];
const output=root+'/'+name;
const quick=process.argv.includes('--quick');
assert(!(record&&quick));
fs.mkdirSync('tmp/rig',{recursive:true});
fs.writeFileSync(host,'<!doctype html><meta charset=utf-8><title>雪松镇 · 同步步态采样</title>');
(async()=>{
  const browser=await launch();
  const report={sha256:hash(file),previous:hash(previous),edge:browser.version(),fps,width,height,side,chapters:[],errors:[],network:[]};
  const chunks=[];let avcc;
  try{
    const p=await browser.newPage({viewport:{width:side,height:side},offline:true});
    p.on('pageerror',e=>report.errors.push(e.message));
    p.on('request',r=>{if(/^https?:/i.test(r.url()))report.network.push(r.url());});
    p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,180));});
    await p.exposeFunction('commitFrames',items=>{
      for(const [key,time,data,description] of items){
        if(description)avcc=Buffer.from(description,'base64');
        chunks.push({key,time,data:Buffer.from(data,'base64')});
      }
    });
    await p.addInitScript(()=>{
      if(window===window.top)return;
      let next=0,now=10;const frames=new Map();
      window.requestAnimationFrame=f=>{frames.set(++next,f);return next;};
      window.cancelAnimationFrame=k=>frames.delete(k);
      window.tick=(n=1)=>{for(let i=0;i<n;i++){
        const list=[...frames.values()];frames.clear();now+=1000/60;
        for(const f of list)f(now);
      }};
      performance.now=()=>now;
    });
    await p.goto(pathToFileURL(host).href);
    await p.evaluate(async({games,side,width,height,fps})=>{
      const pair=[];
      for(const text of games){
        const el=document.createElement('iframe');
        el.width=side;el.height=side;
        el.style='position:absolute;left:0;top:0;border:0';
        const ready=new Promise(resolve=>el.onload=resolve);
        el.srcdoc=text;document.body.append(el);await ready;
        const w=el.contentWindow,d=w.document,game=d.querySelector('#town');
        const click=id=>d.getElementById(id).click();
        if(!w.corner)w.tick(2);
        if(!w.corner)throw Error('No control surface');
        const key=action=>{
          const up=action.startsWith('-');
          game.dispatchEvent(new w.KeyboardEvent(up?'keyup':'keydown',{code:'Key'+action.replace('-',''),bubbles:true,cancelable:true}));
        };
        click('sound');w.tick(2);
        pair.push({w,d,click,key,game});
      }
      const sheet=document.createElement('canvas');
      sheet.width=width;sheet.height=height;
      const ctx=sheet.getContext('2d',{alpha:false});
      const config={codec:'avc1.64002A',width,height,framerate:fps,bitrate:19800000,latencyMode:'realtime',avc:{format:'avc'}};
      const convert=buf=>{
        let result='';const bytes=new Uint8Array(buf);
        for(let i=0;i<bytes.length;i+=16384)result+=String.fromCharCode(...bytes.subarray(i,i+16384));
        return btoa(result);
      };
      const queue=[];let error,sequence=0;
      const encoder=new VideoEncoder({output(chunk,metadata){
        const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);
        const description=metadata.decoderConfig?.description;
        queue.push([chunk.type==='key',chunk.timestamp,convert(bytes),description?convert(description):null]);
      },error(e){error=String(e);}});
      encoder.configure(config);
      async function flush(){
        if(error)throw Error(error);
        if(queue.length)await window.commitFrames(queue.splice(0));
      }
      function caption(text,x,y,bg,color){
        ctx.font='600 30px "Microsoft YaHei",sans-serif';
        const box=ctx.measureText(text).width+52;
        ctx.beginPath();ctx.roundRect(x-box/2,y,box,60,30);ctx.fillStyle=bg;ctx.fill();
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,x,y+31);
      }
      window.roll=async([title,place,n,commands],quick)=>{
        const start=sequence;
        for(const {w,click} of pair){
          click('ticket');click('place-'+place);
          if(w.corner().mode!=='follow')click('view');
          w.tick(54);
          const s=w.corner();
          if(s.changing||s.mode!=='follow'||s.place!==place||s.low||s.light!==0)throw Error(title+' wrong camera or preset');
        }
        // Let both native place dialogs finish restoring focus before the
        // first keydown. No simulated game time passes during this wait.
        document.body.tabIndex=-1;document.body.focus();
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const sample=[],arms=[Infinity,Infinity],begin=pair.map(t=>t.w.corner().frames);
        let cursor=0;
        for(let j=0;j<n;j++){
          while(cursor<commands.length&&commands[cursor][0]===j){
            for(const {key} of pair)key(commands[cursor][1]);
            cursor++;
          }
          const positions=[];
          for(const [i,{w,game}] of pair.entries()){
            w.tick();
            const s=w.corner();
            const ratio=game.width/side;
            if(game.width!==game.height||!s.body)throw Error(title+' invalid close-up '+game.width+'×'+game.height+' body '+s.body);
            // Both subjects stay at the game's true scale, even when their poses change.
            if(s.frames-begin[i]!==j+1)throw Error('Unexpected game time at '+j);
            const scale=place===11?1.2:1,top=place===11?650:710;
            ctx.drawImage(game,(1080-480*scale)*ratio,top*ratio,960*scale*ratio,1080*scale*ratio,i*960,0,960,1080);
            if(j%10===0||j===n-1)positions.push({position:s.position,frames:s.frames,fov:s.vFov,canvas:game.width,feet:s.pose?.legs?.map(l=>l.plant)});
            arms[i]=Math.min(arms[i],Math.hypot(...s.position.map((v,k)=>s.camera[k]-v)));
          }
          if(positions.length)sample.push({j,positions});
          ctx.fillStyle='#fff5dc';ctx.fillRect(958,0,4,height);
          caption('光影版',140,45,'#432b22e6','#fff5dc');
          caption('精细版',1780,45,'#123d36ed','#fff5dc');
          caption(title,960,45,'#fff4ddf5','#163d35');
          const timestamp=Math.round(sequence*1e6/fps);
          const f=new VideoFrame(sheet,{timestamp,duration:Math.round((sequence+1)*1e6/fps)-timestamp});
          encoder.encode(f,{keyFrame:j%fps===0});f.close();sequence++;
          if(j%16===15||encoder.encodeQueueSize>8){
            while(encoder.encodeQueueSize>6&&!error)await new Promise(r=>setTimeout(r,2));
            await flush();
          }
          if(quick&&j===26)break;
        }
        for(const {key} of pair)for(const code of ['W','A','D'])key('-'+code);
        await encoder.flush();await flush();
        return {title,place,at:start/fps,frames:sequence-start,commands,arms,sample};
      };
      window.endStudy=()=>encoder.close();
    },{games:paths.map(f=>fs.readFileSync(f,'utf8')),side,width,height,fps});
    assert.deepEqual(report.errors,[]);
    for(const spec of specifications){
      const stats=await p.evaluate(([v,q])=>roll(v,q),[spec,quick]);
      assert.equal(stats.frames,quick?27:spec[2]);
      assert(stats.arms.every(v=>v>3.3),'camera retracted during '+stats.title);
      report.chapters.push(stats);
      console.log(stats.title,stats.frames,stats.arms,stats.sample.at(-1).positions.map(v=>v.position));
      assert.deepEqual(report.errors,[]);
    }
    await p.evaluate(()=>endStudy());
    await p.close();
    assert(avcc&&chunks.length===(quick?108:750));
    const bytes=movie(avcc,chunks,width,height,fps);
    fs.writeFileSync(output+'.mp4',bytes);
    Object.assign(report,{frames:chunks.length,bytes:bytes.length,mp4:hash(output+'.mp4')});
    const viewer=await browser.newPage({offline:true,viewport:{width:960,height:540}});
    // Decode the local file in a Blob owned by the checking document so
    // the browser can read its pixels without granting access to other files.
    await viewer.setContent('<video width="960" height="540" muted playsinline></video>');
    await viewer.evaluate(()=>window.parts=[]);
    const saved=fs.readFileSync(output+'.mp4');
    for(let i=0;i<saved.length;i+=1048576){
      await viewer.evaluate(b=>parts.push(Uint8Array.from(atob(b),c=>c.charCodeAt(0))),
        saved.subarray(i,i+1048576).toString('base64'));
    }
    await viewer.evaluate(()=>document.querySelector('video').src=URL.createObjectURL(new Blob(parts,{type:'video/mp4'})));
    await viewer.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
    report.decoded=await viewer.evaluate(async list=>{
      const v=document.querySelector('video');v.pause();v.controls=false;
      const patches=[],frame=document.createElement('canvas');frame.width=160;frame.height=90;
      const ctx=frame.getContext('2d',{willReadFrequently:true});
      for(const s of list){
        const frames=[];
        for(const t of [.16,.5,.86]){
          await new Promise((resolve,reject)=>{
            v.onseeked=()=>requestAnimationFrame(()=>requestAnimationFrame(resolve));
            v.onerror=reject;v.currentTime=s.at+t*s.frames/60;
          });
          if(v.readyState<2)throw Error('Video frame is not ready at '+v.currentTime);
          ctx.drawImage(v,0,0,160,90);const data=ctx.getImageData(0,0,160,90).data;
          frames.push([0,80].map(x=>{
            const values=[];
            for(let j=16;j<82;j++)for(let i=x+8;i<x+72;i++)values.push(data[(160*j+i)*4+1]);
            return values;
          }));
        }
        patches.push([0,1].map(i=>{
          const a=frames[0][i],b=frames[1][i],c=frames[2][i];
          const contrast=frames.map(t=>Math.max(...t[i])-Math.min(...t[i]));
          return {range:Math.min(...contrast),contrast,change:b.reduce((n,v,j)=>n+Math.abs(v-a[j])+Math.abs(v-c[j]),0)};
        }));
      }
      return {duration:v.duration,width:v.videoWidth,height:v.videoHeight,patches};
    },report.chapters);
    assert.equal(report.decoded.duration,chunks.length/fps);
    assert.equal(report.decoded.width,width);assert.equal(report.decoded.height,height);
    for(const [i,part] of report.decoded.patches.entries())for(const q of part)
      assert(q.range>55&&q.change>5000,specifications[i][0]+' '+JSON.stringify(q));
    if(!quick){
      const end=report.chapters.map(s=>s.sample.at(-1).positions.map(q=>q.position));
      assert(Math.abs(end[0][0][0]-3.75)<.001&&end[0][1][0]>1.4);
      assert(end[1].every(pos=>pos[0]<-.8));
      assert(end[2].every(pos=>pos[2]<114));
      assert(end[3].every(pos=>pos[2]<-42));
    }
    assert.deepEqual(report.network,[]);assert.deepEqual(report.errors,[]);
    assert.deepEqual(paths.map(hash),[report.previous,report.sha256]);
    fs.writeFileSync(output+'.json',JSON.stringify(report,null,2)+'\n');
    console.log(report.bytes,report.decoded.duration,report.mp4);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
