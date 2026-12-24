// Independent readback for the two constant-rate AVC files written by movie.cjs.
// Read each stored sample once, including frames between the native seek tests.
const {launch,root,fs,hash,assert,file,record}=require('./corner-env.cjs');
const {pathToFileURL}=require('node:url');
const id=process.argv.includes('--journey')?'journey':'stride';
const video=root+'/'+id+'.mp4',bytes=fs.readFileSync(video);
const nameplate=hash(video),split=id==='stride',fps=60;
const decodePage='tmp/rig/movie-reader.html';
fs.mkdirSync('tmp/rig',{recursive:true});
fs.writeFileSync(decodePage,'<!doctype html><meta charset="utf-8"><title>雪松镇 · 录像逐帧检查</title>');
// The writer has one media-data box, a single video chunk and no reordering.
function box(name){
  const i=bytes.indexOf(name,'ascii');
  assert(i>=4,name);
  const size=bytes.readUInt32BE(i-4);assert(i+size-4<=bytes.length);
  return bytes.subarray(i+4,i+size-4);
}
function table(name,start){
  const b=box(name),count=b.readUInt32BE(start);
  assert.equal(b.length,start+4+count*4);
  return Array.from({length:count},(_,i)=>b.readUInt32BE(start+4+i*4));
}
const sizes=table('stsz',8),keyframes=new Set(table('stss',4).map(v=>v-1));
const content=box('mdat'),description=box('avcC');
assert.equal(sizes.reduce((a,b)=>a+b,0),content.length);
assert.equal(sizes.length,split?750:2760);
(async()=>{
  const browser=await launch();
  try{
    const page=await browser.newPage({offline:true});
    await page.goto(pathToFileURL(decodePage).href);
    const report={sha256:hash(file),mp4:nameplate,edge:browser.version(),id,frames:sizes.length,fps};
    await page.evaluate(async({avcc,split})=>{
      const image=document.createElement('canvas');image.width=160;image.height=90;
      const ctx=image.getContext('2d',{willReadFrequently:true});
      const width=split?64:116,columns=split?[8,88]:[22];
      const source=b=>Uint8Array.from(atob(b),ch=>ch.charCodeAt(0));
      const config={codec:'avc1.64002A',description:source(avcc),optimizeForLatency:true};
      if(!(await VideoDecoder.isConfigSupported(config)).supported)throw Error('AVC decode unavailable');
      let frames=0,error;
      const halves=columns.map(()=>({minRange:255,at:null,blank:[],differences:[],repeats:0,longest:0})),prior=[];
      const decoder=new VideoDecoder({output(f){
        try{
          if(f.timestamp!==Math.round(frames*1e6/60))throw Error('Unexpected timestamp at '+frames);
          if(f.displayWidth!==1920||f.displayHeight!==1080)throw Error('Wrong output size');
          ctx.drawImage(f,0,0,160,90);
          const pixels=ctx.getImageData(0,0,160,90).data;
          for(const [i,start] of columns.entries()){
            const vals=new Uint8Array(66*width),row=halves[i];
            let k=0,difference=0,lo=255,hi=0;
            for(let y=16;y<82;y++)for(let x=start;x<start+width;x++){
              const v=pixels[(y*160+x)*4+1];
              lo=Math.min(lo,v);hi=Math.max(hi,v);vals[k]=v;
              if(frames)difference+=Math.abs(v-prior[i][k]);k++;
            }
            if(hi-lo<row.minRange){row.minRange=hi-lo;row.at=frames;}
            if(hi-lo<56)row.blank.push(frames);
            if(frames){
              row.differences.push(difference);row.repeats=difference===0?row.repeats+1:0;
              row.longest=Math.max(row.longest,row.repeats);
            }
            prior[i]=vals;
          }
          frames++;
        }catch(e){error=String(e);}finally{f.close();}
      },error(e){error=String(e);}});
      decoder.configure(config);
      window.feed=async rows=>{
        for(const {isKey,time,data} of rows){
          while(decoder.decodeQueueSize>16&&!error)await new Promise(r=>setTimeout(r,2));
          if(error)throw Error(error);
          decoder.decode(new EncodedVideoChunk({type:isKey?'key':'delta',timestamp:time,data:source(data)}));
        }
      };
      window.finishRead=async()=>{
        await decoder.flush();decoder.close();if(error)throw Error(error);
        return {frames,halves:halves.map(({minRange,at,blank,differences,longest})=>({
          minRange,at,blank,longest,changed:differences.filter(d=>d>0).length,
          meanChange:differences.reduce((a,b)=>a+b,0)/differences.length
        }))};
      };
    },{avcc:description.toString('base64'),split});
    let at=0,rows=[];
    for(const [i,n] of sizes.entries()){
      rows.push({isKey:keyframes.has(i),time:Math.round(i*1e6/fps),data:content.subarray(at,at+n).toString('base64')});at+=n;
      if(rows.length>=24||i===sizes.length-1){
        await page.evaluate(r=>feed(r),rows);rows=[];
      }
    }
    report.readback=await page.evaluate(()=>finishRead());
    console.log(JSON.stringify(report.readback));
    assert.equal(report.readback.frames,sizes.length);
    for(const r of report.readback.halves){
      assert.deepEqual(r.blank,[]);assert(r.longest<fps*2);assert(r.changed>sizes.length*.7);
    }
    assert.equal(hash(video),nameplate);
    if(record){
      const stamps=JSON.parse(fs.readFileSync(root+'/'+id+'.json','utf8'));
      assert.equal(stamps.sha256,report.sha256);
      assert.equal(stamps.mp4,nameplate);
    }
    fs.writeFileSync(root+'/'+id+'-decode.json',JSON.stringify(report,null,2)+'\n');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
