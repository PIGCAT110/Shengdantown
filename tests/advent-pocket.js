// Offline phone-friendly copy of a game capture. No second live playback,
// external binaries or microphone. Read the WebM format produced by eve-film.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright-core';

const solstice=process.argv.includes('--t21'),noel=solstice||process.argv.includes('--t20'),clay=noel||process.argv.includes('--t19'),together=clay||process.argv.includes('--t18'),play=together||process.argv.includes('--t17'),life=play||process.argv.includes('--t16'),stroll=life||process.argv.includes('--stroll');
const root=solstice?'evidence/T21/':noel?'evidence/T20/':clay?'evidence/T19/':together?'evidence/T18/':play?'evidence/T17/':life?'evidence/T16/':'evidence/T15/',name=noel?'lights':clay?'neighbours':together?'together':play?'snowday':life?'village':stroll?'stroll':'portrait-night', source=root+'after/'+name;
const meta=JSON.parse(readFileSync(source+'.json','utf8'));
const digest=b=>createHash('sha256').update(b).digest('hex');
const bytes=readFileSync(source+'.webm');
assert.equal(digest(bytes),meta.video.sha256);
assert.equal(digest(readFileSync(solstice?'output/雪松镇-T21.html':noel?'output/雪松镇-T20.html':clay?'output/雪松镇-T19.html':together?'output/雪松镇-T18.html':play?'output/雪松镇-T17.html':life?'output/雪松镇-T16.html':'output/雪松镇-T15.html')),meta.sha256);

function packets(data){
  const cluster=Buffer.from('1f43b67501ffffffffffffff','hex'),video=[];
  const first=data.indexOf(cluster);
  assert.ok(first>0&&first<1024&&data.subarray(0,first).includes('V_VP8'));
  let base=0;
  for(let i=first;i<data.length;){
    if(data[i]===31){
      assert.ok(data.subarray(i,i+cluster.length).equals(cluster));i+=cluster.length;continue;
    }
    const width=Math.clz32(data[i+1])-23,j=i+1+width;
    assert.ok(width>0&&width<=6);
    let n=data[i+1]&((1<<(8-width))-1);
    for(let k=2;k<=width;k++)n=n*256+data[i+k];
    assert.ok(j+n<=data.length);
    if(data[i]===0xe7)base=data.readUIntBE(j,n);
    else{
      assert.equal(data[i],0xa3);
      if(data[j]===129){
        const ms=base+data.readInt16BE(j+1);
        video.push({ms,at:j+4,size:n-4,type:(data[j+3]&128)?'key':'delta'});
      }
    }
    i=j+n;
  }
  assert.equal(video[0].type,'key');assert.equal(video[0].ms,0);
  assert.equal(video.length,meta.video.frames);
  return video;
}

// Browser-owned VP8 decoder and AVC / AAC encoders. Keep original PTS.
async function transcode(input,{frames,width,height,rate}){
  const webm=await input.files[0].arrayBuffer();
  let error;
  const problem=e=>{error=e};
  const check=()=>{if(error)throw error;};
  const options={codec:'avc1.640028',width,height,framerate:30,bitrate:rate,
    hardwareAcceleration:'prefer-software',latencyMode:'quality',avc:{format:'avc'}};
  const opts={codec:'mp4a.40.2',numberOfChannels:2,sampleRate:48000,bitrate:160000};
  const config={},video=[],audio=[],payload=[];
  function add(track,samples){
    return (chunk,meta)=>{
      if(meta?.decoderConfig?.description)config[track]=Array.from(new Uint8Array(meta.decoderConfig.description));
      const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);
      samples.push({ms:Math.round(chunk.timestamp/1000),key:chunk.type==='key',size:data.length,index:payload.length});
      payload.push(data);
    };
  }
  const enc=new VideoEncoder({output:add('v',video),error:problem});
  enc.configure(options);
  let last=-2000,decoded=0;
  const dec=new VideoDecoder({output:f=>{
    try{
      const time=f.timestamp/1000,keyFrame=time-last>=965;
      if(keyFrame)last=time;
      enc.encode(f,{keyFrame});decoded++;
    }finally{f.close()}
  },error:problem});
  dec.configure({codec:'vp8',codedWidth:width,codedHeight:height,hardwareAcceleration:'prefer-software'});
  for(let i=0;i<frames.length;i++){
    const {ms,at,size,type}=frames[i];
    check();
    dec.decode(new EncodedVideoChunk({timestamp:ms*1000,type,data:new Uint8Array(webm,at,size)}));
    if(frames[i+1]?.type==='key'){await dec.flush();await enc.flush();}
    while(enc.encodeQueueSize+dec.decodeQueueSize>10&&!error)await new Promise(ok=>setTimeout(ok,2));
  }
  await dec.flush();await enc.flush();check();
  dec.close();enc.close();
  const context=new OfflineAudioContext(2,1,48000);
  const sound=await context.decodeAudioData(webm);
  const channels=[sound.getChannelData(0),sound.getChannelData(1)];
  const aac=new AudioEncoder({output:add('a',audio),error:problem});aac.configure(opts);
  for(let i=0;i<sound.length;i+=1024){
    const plane=new Float32Array(2048);
    channels.forEach((ch,k)=>plane.set(ch.subarray(i,i+1024),1024*k));
    const block=new AudioData({format:'f32-planar',data:plane,numberOfChannels:2,numberOfFrames:1024,
      sampleRate:48000,timestamp:Math.round(i*1e6/48000)});
    aac.encode(block);block.close();check();
    if(aac.encodeQueueSize>28)await new Promise(ok=>setTimeout(ok,3));
  }
  await aac.flush();aac.close();check();
  // Move encoded bytes back to Node in bounded pieces.
  const packed=new Uint8Array(await new Blob(payload).arrayBuffer());
  for(let i=0;i<packed.length;i+=49152)
    await receive(btoa(String.fromCharCode(...packed.subarray(i,i+49152))));
  return {video,audio,decoded,samples:sound.length,config};
}

// Standard non-fragmented MP4. A single moov at the head permits seeking
// in local albums. The two tracks are interleaved at original sample times.
const cat=(...a)=>Buffer.concat(a);
const str=s=>Buffer.from(s,'ascii');
const zero=n=>Buffer.alloc(n);
const u16=n=>{const b=zero(2);b.writeUInt16BE(n);return b};
const u32=n=>{const b=zero(4);b.writeUInt32BE(n);return b};
function box(kind,...payload){
  const b=cat(...payload);
  return cat(u32(b.length+8),str(kind),b);
}
const full=(kind,flags,...content)=>box(kind,u32(flags),...content);
const matrix=cat(...[65536,0,0,0,65536,0,0,0,0x40000000].map(u32));
function es(tag,...parts){
  const b=cat(...parts);assert.ok(b.length<128);
  return cat(Buffer.from([tag,b.length]),b);
}
function mp4({audio,video,config},{width,height},stream,skip=0){
  const ftyp=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41mp42'));
  const order=[...video,...audio].sort((a,b)=>a.index-b.index);
  let pos=0;
  for(const s of order){s.bytes=stream.subarray(pos,pos+s.size);pos+=s.size;}
  assert.equal(pos,stream.length);
  const data=order.sort((a,b)=>a.ms-b.ms);pos=0;
  for(const s of data){s.offset=pos;pos+=s.size;}
  const duration=video.at(-1).ms+33;
  function track(visual,offset){
    const samples=visual?video:audio,id=visual?1:2,scale=visual?1000:48000;
    const ticks=visual?duration:audio.length*1024;
    const play=visual?duration:Math.min(duration,Math.round((ticks-skip)*1000/scale));
    const tkhd=full('tkhd',7,zero(8),u32(id),u32(0),u32(play),zero(12),
      u16(visual?0:256),u16(0),matrix,u32(visual?width*65536:0),u32(visual?height*65536:0));
    const edit=visual?zero(0):box('edts',full('elst',0,u32(1),u32(play),u32(skip),u32(65536)));
    const mdhd=full('mdhd',0,zero(8),u32(scale),u32(ticks),u16(0x55c4),u16(0));
    const hdlr=full('hdlr',0,u32(0),str(visual?'vide':'soun'),zero(12),str(visual?'Game video':'Game audio'),zero(1));
    const hd=visual?full('vmhd',1,zero(8)):full('smhd',0,zero(4));
    const dinf=box('dinf',full('dref',0,u32(1),full('url ',1)));
    const format=visual?box('avc1',zero(6),u16(1),zero(16),u16(width),u16(height),u32(72*65536),
      u32(72*65536),u32(0),u16(1),zero(32),u16(24),u16(65535),box('avcC',Buffer.from(config.v))):
      box('mp4a',zero(6),u16(1),zero(8),u16(2),u16(16),u32(0),u32(48000*65536),
       full('esds',0,es(3,u16(2),zero(1),es(4,Buffer.from([0x40,0x15,0,8,0]),u32(192000),u32(160000),
         es(5,Buffer.from(config.a??[0x11,0x90]))),es(6,Buffer.from([2])))));
    const runs=[],keys=[];
    samples.forEach((s,i)=>{
      const delta=visual?(samples[i+1]?.ms??duration)-s.ms:1024;
      assert.ok(delta>0);
      if(runs.at(-1)?.delta===delta)runs.at(-1).count++;else runs.push({delta,count:1});
      if(s.key)keys.push(u32(i+1));
    });
    const stbl=box('stbl',full('stsd',0,u32(1),format),
      full('stts',0,u32(runs.length),...runs.map(r=>cat(u32(r.count),u32(r.delta)))),
      visual?full('stss',0,u32(keys.length),...keys):zero(0),
      full('stsc',0,u32(1),u32(1),u32(1),u32(1)),
      full('stsz',0,u32(0),u32(samples.length),...samples.map(s=>u32(s.size))),
      full('stco',0,u32(samples.length),...samples.map(s=>u32(offset+s.offset))));
    return box('trak',tkhd,edit,box('mdia',mdhd,hdlr,box('minf',hd,dinf,stbl)));
  }
  const moov=offset=>box('moov',full('mvhd',0,zero(8),u32(1000),u32(duration),u32(65536),u16(256),
    zero(10),matrix,zero(24),u32(3)),track(true,offset),track(false,offset));
  const start=ftyp.length+moov(0).length+8;
  return cat(ftyp,moov(start),box('mdat',...data.map(s=>s.bytes)));
}

// Compare an independently decoded copy to the original. Check sync using
// the waveform rather than assuming a particular encoder's AAC delay.
async function compare(input,times){
  const movies=await Promise.all([...input.files].map(async file=>{
    const v=document.createElement('video');v.muted=true;v.preload='auto';
    const source=URL.createObjectURL(file);
    await new Promise((ok,fail)=>{v.onloadeddata=ok;v.onerror=()=>fail(Error(v.error.message));v.src=source});
    const ctx=new OfflineAudioContext(2,1,48000);
    const audio=await ctx.decodeAudioData(await file.arrayBuffer());
    return {v,source,a:audio.getChannelData(0),duration:audio.duration,channels:audio.numberOfChannels};
  }));
  const [{a},{v,a:b,duration,channels}]=movies;
  const corr=(shift,stride)=>{
    let aa=0,bb=0,ab=0;
    for(let i=6200;i<Math.min(a.length,b.length)-6200;i+=stride){
      const x=a[i],y=b[i+shift];aa+=x*x;bb+=y*y;ab+=x*y;
    }
    return ab/Math.sqrt(aa*bb);
  };
  let sync=0,best=-1;
  for(let i=-4096;i<=4096;i+=8){
    const c=corr(i,367);
    if(c>best){best=c;sync=i}
  }
  const coarse=sync;
  for(let i=coarse-8;i<=coarse+8;i++){
    const c=corr(i,31);
    if(c>best){best=c;sync=i}
  }
  const surface=document.createElement('canvas');
  const [w,h]=v.videoWidth>v.videoHeight?[240,135]:[135,240];
  surface.width=w;surface.height=h;
  const ctx=surface.getContext('2d',{willReadFrequently:true}),images=[];
  for(const time of times){
    const [left,right]=await Promise.all(movies.map(async({v})=>{
      await new Promise((ok,fail)=>{
        const timer=setTimeout(()=>fail(Error('seek '+time)),7000);
        v.onseeked=()=>{clearTimeout(timer);ok()};v.currentTime=time;
      });
      ctx.drawImage(v,0,0,w,h);
      return ctx.getImageData(0,0,w,h).data;
    }));
    let sum=0;
    for(let i=0;i<left.length;i+=4)for(let j=i;j<i+3;j++)sum+=Math.abs(left[j]-right[j]);
    images.push({time,delta:+(sum/(w*h*3)).toFixed(3)});
  }
  const report={duration:v.duration,width:v.videoWidth,height:v.videoHeight,
    audio:{duration,channels,lag:sync,correlation:+corr(sync,1).toFixed(6)},images};
  for(const {source} of movies)URL.revokeObjectURL(source);
  return report;
}
const dir=solstice?'tmp/t21/':noel?'tmp/t20/':clay?'tmp/t19/':together?'tmp/t18/':play?'tmp/t17/':life?'tmp/t16/':'tmp/t15/';
mkdirSync(dir,{recursive:true});
const path=dir+name+'.mp4';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
  const p=await browser.newPage({offline:true});
  p.setDefaultTimeout(60000);
  const blocks=[];
  await p.exposeFunction('receive',s=>blocks.push(Buffer.from(s,'base64')));
  await p.goto(pathToFileURL(resolve(root+'index.html')).href);
  await p.evaluate(()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.id='upload';document.body.append(i)});
  const input=p.locator('#upload');
  const config={frames:packets(bytes),width:stroll?1600:1080,height:stroll?900:1920,rate:solstice?24500000:noel?18400000:stroll?9800000:13500000};
  await input.setInputFiles(resolve(source+'.webm'));
  const encoded=await input.evaluate(transcode,config);
  const stream=Buffer.concat(blocks);
  console.log('frames',encoded.video.length,encoded.audio.length,stream.length,encoded.config.v?.slice(0,5),encoded.config.a);
  assert.equal(encoded.decoded,meta.video.frames);assert.equal(encoded.video.length,encoded.decoded);
  assert.deepEqual(encoded.video.map(s=>s.ms),config.frames.map(s=>s.ms));
  const times=stroll?Array.from({length:40},(_,k)=>+(meta.video.ms*(k+.5)/40000).toFixed(3)):
    [.25,1.17,2.96,3.45,5.31,6.69,7.1,9.21,10.14,11.66,12.2,13.4,14.9,15.84,17.55,18.74,19.26,20.53,21.96,23.28];
  // Preserve all 40 evenly distributed source frame indices. Independently
  // seeking two containers on a PTS boundary can select adjacent frames.
  const centres=together?times.map(time=>{
    const i=config.frames.findLastIndex(f=>f.ms<=time*1000);
    const centre=(config.frames[i].ms+config.frames[i+1].ms)/2000;
    assert.equal(config.frames.findLastIndex(f=>f.ms<=centre*1000),i);
    return centre;
  }):times;
  async function exportClip(skip){
    writeFileSync(path,mp4(encoded,config,stream,skip));
    await input.setInputFiles([resolve(source+'.webm'),resolve(path)]);
    const info=await input.evaluate(compare,centres);
    console.log('roundtrip',info.duration,info.audio,'max delta',Math.max(...info.images.map(v=>v.delta)));
    if(noel)console.log('largest differences',info.images.toSorted((a,b)=>b.delta-a.delta).slice(0,4));
    await input.setInputFiles([]);
    return info;
  }
  let verified=await exportClip(0);
  if(verified.audio.lag>144)verified=await exportClip(verified.audio.lag);
  assert.deepEqual([verified.width,verified.height],[config.width,config.height]);
  assert.ok(Math.abs(verified.duration-meta.video.ms/1000)<.12);
  assert.ok(Math.abs(verified.audio.duration-verified.duration)<.24);
  assert.ok(Math.abs(verified.audio.lag)<=2048&&verified.audio.correlation>.92);
  assert.ok(verified.images.every(v=>v.delta<5));
  const file=readFileSync(path);
  const checked={sha256:meta.sha256,source:meta.video.sha256,copy:digest(file),bytes:file.length,
    browser:browser.version(),frames:encoded.video.length,...verified};
  if(stroll){
    if(together)checked.sampledFrames=times.map(time=>config.frames.findLastIndex(f=>f.ms<=time*1000));
    // One unretouched video frame from the WebM at its original resolution.
    checked.posterTime=life?meta.video.cheer/1000:+((meta.video.square/1000)*.136).toFixed(3);
    await input.setInputFiles(resolve(source+'.webm'));
    const image=await input.evaluate(async (el,time)=>{
      const v=document.createElement('video'),url=URL.createObjectURL(el.files[0]);
      v.muted=true;
      await new Promise((ok,fail)=>{v.onloadedmetadata=ok;v.onerror=fail;v.src=url;});
      await new Promise(ok=>{v.onseeked=ok;v.currentTime=time;});
      const canvas=document.createElement('canvas');canvas.width=v.videoWidth;canvas.height=v.videoHeight;
      canvas.getContext('2d').drawImage(v,0,0);
      URL.revokeObjectURL(url);
      return canvas.toDataURL('image/jpeg',.96).split(',')[1];
    },checked.posterTime);
    const poster=Buffer.from(image,'base64');
    assert.ok(poster.length>15000);
    checked.poster=digest(poster);
    writeFileSync((process.argv.includes('--record')?source:dir+name)+'.jpg',poster);
  }
  if(process.argv.includes('--record'))writeFileSync(source+'.mp4',file);
  writeFileSync((process.argv.includes('--record')?root:dir)+(stroll?'tour.json':'phone.json'),JSON.stringify(checked,null,2)+'\n');
}finally{await browser.close()}
