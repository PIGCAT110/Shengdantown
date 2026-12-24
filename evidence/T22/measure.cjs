// Run with node evidence/T22/measure.cjs from the project root.
const fs=require('fs'),assert=require('node:assert/strict'),root='evidence/T22/';
const read=path=>JSON.parse(fs.readFileSync(path+'.json','utf8'));
const summary={clock:'ms',context:'Edge on this PC. Two browser processes. Dedicated join results include browser launch. Boarding uses the same standard / reduced simulated input sequence.',profiles:{}};
for(const key of ['join-desktop','join']){
  const rows=summary.profiles[key]={};
  for(const side of ['before','after']){
    const d=read(root+side+'/'+key);
    assert.ok(d.seats.every(s=>s.live.every(Boolean)&&s.place===5));
    const quality=d.seats.map(({size,low,hdr,shadow,sampling,quality})=>({size,low,hdr,shadow,sampling,quality}));
    rows[side]={sha256:d.sha256,frames:d.frames,arrivingSeatMs:d.seats[1].first,quality};
  }
  assert.deepEqual(rows.before.quality,rows.after.quality);
  console.log(key, Object.values(rows).map(r=>[r.frames.peak,r.frames.over100,r.arrivingSeatMs]));
}
const gate=summary.gate={};
for(const [key,path] of Object.entries({previousShort:root+'before/boarding',newShort:root+'after/boarding',previousFull:'evidence/T21/after/journey',newFull:root+'after/journey'})){
 const r=read(path);
 gate[key]=r.seats.map((s,i)=>{
   const f=read(path+'-frames-'+i);
   const back=f.findIndex(v=>v[0]==='town'&&v[1]===15),train=f.findIndex(v=>v[0]==='train');
   assert.ok(back>0&&train>back);
   // Start halfway through the 800 ms hold after the bell cut, include the
   // first 100 ms in the train. The rail state may change before desk.close.
   let last=train,first=back,elapsed=0;
   while(first<train&&elapsed<400)elapsed+=f[++first][2];
   elapsed=0;while(last+1<f.length&&elapsed<100)elapsed+=f[++last][2];
   const gaps=f.slice(first,last+1).map(q=>q[2]);
   const span=s.stats.transitions.filter(e=>e.from==='检票'||e.to==='检票');
   assert.ok(span.some(e=>e.to==='检票')&&span.some(e=>e.from==='检票'&&e.to==='夜车'));
   return {seat:i,quality:s.stats.quality,first,train,last,peak:Math.max(...gaps),over50:gaps.filter(n=>n>=50).length,over100:gaps.filter(n=>n>100).length,returning:f[back][2],show:span[0].ms,dispatch:span.at(-1).ms,load:s.stats.firstFrameMs,allOver100:f.filter(v=>v[2]>100).length,allPeak:Math.max(...f.map(v=>v[2])),allP95:f.map(v=>v[2]).sort((a,b)=>a-b)[Math.ceil(f.length*.95)-1]};
 });
 console.log(key,gate[key].map(s=>[s.peak,s.over50,s.allOver100,s.show,s.dispatch,s.returning]));
}
fs.writeFileSync(root+'timing.json',JSON.stringify(summary,null,2)+'\n');
