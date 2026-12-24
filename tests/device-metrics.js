// Derive all timing tables from saved traces. Re-running this file does not
// start the game, alter a room or replace a baseline video.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const root='evidence/T13/',load=s=>JSON.parse(readFileSync(root+s+'.json','utf8'));
const data={sha256:createHash('sha256').update(readFileSync('output/雪松镇-T13.html')).digest('hex'),
  units:'ms',compiled:new Date().toISOString(),versions:{},ack:{},recovery:[]};
function summary(ms){
  assert.ok(ms.length);
  const s=ms.slice().sort((a,b)=>a-b);
  return {n:s.length,p50:s[Math.ceil(s.length*.5)-1],p95:s[Math.ceil(s.length*.95)-1],max:s.at(-1),
    over100:s.filter(m=>m>100).length,over16_7:s.filter(m=>m>16.7).length};
}
const list=(rows,stage,lo=-1e8,hi=1e8)=>summary(rows.filter(([key,t])=>key===stage&&t>=lo&&t<hi).map(r=>r[2]));
for(const release of ['before','after']){
  const read=n=>load(release+'/'+n);
  const cold=read('cold'),trip=read('journey'),r=cold.rounds[0];
  // The second T13 build changes only touch cancellation in the crate.
  // Keep each rendering record tied to the binary that produced it.
  if(release==='before')assert.equal(cold.sha256,trip.sha256);
  if(release==='after')assert.equal(cold.sha256,data.sha256);
  const v=data.versions[release]={sha256:cold.sha256,journeyBuild:trip.sha256,
    encodedBytes:r.pageBytes+r.coverBytes,medianMs:cold.medianMs,maxMs:cold.maxMs,seats:[]};
  for(let i=0;i<2;i++){
    const plain=read('journey-frames-'+i),film=read('recording-frames-'+i),trace=read('forest-'+i);
    const render=rows=>({
      tower:list(rows,'tower'),train:list(rows,'train'),forest:list(rows,'train',26,34),
      glass:list(rows,'glass'),inside:list(rows,'glass',0,15.7),outside:list(rows,'glass',15.7,32),
      title:list(rows,'glass',32)
    });
    const intervals=trace.slice(1).map((s,i)=>[s.seconds,s.time-trace[i].time]);
    const seat={low:trip.seats[i].low,withoutRecording:render(plain),withRecording:render(film),
      captureAll:summary(intervals.map(x=>x[1])),
      captureForest:summary(intervals.filter(x=>x[0]>=26&&x[0]<34).map(x=>x[1])),
      station:trip.returns.map(pair=>{
        const {memory,audio,scenes,heap,dom}=pair[i];
        return {...memory,scenes,heap,listeners:dom.jsEventListeners,voices:audio.live};
      })};
    assert.equal(seat.station.length,4);
    v.seats.push(seat);
    console.log(release,i,'forest: plain / film / capture',seat.withoutRecording.forest.max,seat.withRecording.forest.max,seat.captureForest.max,'all',seat.captureAll.max,
      'glass inner/outer P95',seat.withoutRecording.inside.p95,seat.withoutRecording.outside.p95);
  }
}
if(existsSync(root+'after/controls.json')&&existsSync(root+'after/recovery.json')){
  for(const id of ['controls','journey','recovery']){
    const a=load('after/'+id);
    assert.equal(a.sha256,id==='controls'?data.sha256:data.versions.after.journeyBuild);
    const samples=a.ack.filter(v=>v.type!=='memories');
    data.ack[id]={delay:a.delay,all:summary(a.ack.map(o=>o.ms)),actions:summary(samples.map(o=>o.ms)),
      byType:Object.fromEntries([...new Set(a.ack.map(o=>o.type))].map(k=>[k,summary(a.ack.filter(o=>o.type===k).map(o=>o.ms))]))};
    if(id==='recovery')data.recovery=a.faults.map(({name,kind,detectionMs,recoverMs,elapsedMs})=>({name,kind,detectionMs,recoverMs,elapsedMs}));
  }
  console.log('acks',Object.values(data.ack).map(v=>v.actions),'restored',data.recovery.map(v=>v.recoverMs));
}
writeFileSync(root+'performance.json',JSON.stringify(data,null,2));
