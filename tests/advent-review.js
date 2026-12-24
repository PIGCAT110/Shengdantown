// Cross-check archived outputs, without starting either user-facing room.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync, mkdirSync, statSync} from 'node:fs';

const root='evidence/T15/';
const output=process.argv.includes('--record')?root:'tmp/t15/';
mkdirSync(output,{recursive:true});
const hash=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
const source=version=>'output/雪松镇-T'+version+'.html';
const sha256=hash(source(15)), previous=hash(source(13));
const results={sha256,previous,bytes:statSync(source(15)).size,reports:{},films:[]};
const json=name=>JSON.parse(readFileSync(root+name+'.json','utf8'));
function report(name){
  const file=root+name+'.json', data=json(name);
  assert.equal(data.sha256,name.startsWith('before/')?previous:sha256,'版本不同 · '+file);
  if('errors' in data)assert.deepEqual(data.errors,[],file);
  if('external' in data)assert.equal(data.external,0,file);
  results.reports[name]=hash(file);
  return data;
}
const old=report('before/draw').cost, now=report('after/draw').cost;
assert.equal(old.length,15);assert.equal(now.length,15);
assert.equal(new Set(now.map(r=>[r.place,r.quality].join('/'))).size,15);
const round=(v,n=2)=>+v.toFixed(n);
const mean=(values,key)=>values.reduce((n,v)=>n+v[key].mean,0)/values.length;
function compare(a,b){
  const from=mean(a,'triangles'),to=mean(b,'triangles');
  const calls=mean(a,'draws'),next=mean(b,'draws');
  return {oldTriangles:Math.round(from),triangles:Math.round(to),triangleDeltaPct:round(100*(to/from-1)),
    oldCalls:round(calls),calls:round(next),callDeltaPct:round(100*(next/calls-1))};
}
results.draw=now.map((row,i)=>{
  const fixed=({interval,draws,triangles,memory,...rest})=>rest;
  assert.deepEqual(fixed(row),fixed(old[i]),'视角或采样不同 · '+row.quality+'/'+row.place);
  assert.equal(row.samples,144);
  return {quality:row.quality,place:row.place,...compare([old[i]],[row])};
});
results.quality=['fine','standard','low'].map(quality=>{
  const select=v=>v.quality===quality;
  assert.equal(now.filter(select).length,5);
  return {quality,...compare(old.filter(select),now.filter(select))};
});
results.overall=compare(old,now);
console.table(results.quality);
console.log('triangles %',Math.min(...results.draw.map(v=>v.triangleDeltaPct)),Math.max(...results.draw.map(v=>v.triangleDeltaPct)));
for(const variant of ['before','after']){
  const {shots}=report(variant+'/light');
  assert.equal(new Set(shots.map(v=>v.file)).size,54);
  for(const {file} of shots)assert.ok(statSync(root+variant+'/'+file).size>10000);
}
const {stations,seats}=report('entry');
assert.equal(stations[0].sha256,sha256);
assert.equal(stations[0].temporary,false);
assert.equal(stations[1].temporary,true);
assert.equal(seats.length,2);
assert.ok(seats.every(s=>s.phase==='night'&&s.place===5&&s.light===2));
const {views}=report('loading');
assert.deepEqual(views.map(v=>v.reduce),[false,true]);
assert.ok(views.every(v=>v.captions.at(-1).visible===false&&v.captions.every(c=>c.readable)));
const pearl=report('after/pearl');
assert.deepEqual(pearl.seats.map(v=>v.low),[false,true]);
assert.ok(pearl.seats.every(v=>v.readable&&v.source===0&&v.notes===6&&v.after===6));
results.firstSecond=pearl.seats.map(v=>v.firstSecond);
const tour=report('tour'),stroll=json('after/stroll').video;
assert.equal(tour.source,hash(root+'after/stroll.webm'));
assert.equal(tour.copy,hash(root+'after/stroll.mp4'));
assert.equal(tour.poster,hash(root+'after/stroll.jpg'));
assert.deepEqual([tour.width,tour.height,tour.frames],[1600,900,stroll.frames]);
assert.ok(tour.audio.correlation>.92&&tour.images.every(s=>s.delta<5));
assert.ok(stroll.square>33000&&stroll.finale>=stroll.square&&stroll.residents.length>=6);
const phone=report('phone');
assert.equal(phone.source,hash(root+'after/portrait-night.webm'));
assert.equal(phone.copy,hash(root+'after/portrait-night.mp4'));
assert.deepEqual([phone.width,phone.height,phone.frames],[1080,1920,json('after/portrait-night').video.frames]);
assert.ok(phone.audio.correlation>.92&&phone.images.every(s=>s.delta<5));
const gallery=report('gallery');
assert.equal(gallery.gallery,hash(root+'index.html'));
assert.equal(gallery.pairs,54);
assert.equal(gallery.films.length,6);
assert.ok(gallery.touchJump>=42.55);
assert.equal(gallery.cues.stroll.length,4);
assert.equal(gallery.cues['portrait-night'].length,4);
assert.deepEqual(gallery.swipes,['corgi','station','robin-lake']);
assert.deepEqual(gallery.pageButtons,['station','corgi','station']);
assert.equal(gallery.other.length,3);
results.exposure=gallery.exposure;
for(const {name,frames,sha256:digest,samples,audio} of gallery.films){
  const {video}=report('after/'+name);
  assert.equal(digest,hash(root+'after/'+video.file),name);
  assert.equal(video.sha256,digest);
  assert.equal(video.frames,frames);
  assert.ok(audio.rms>0&&samples.every(s=>s.sd>8));
  assert.ok(video.gap<=150,name+' 有过长的录制间隔 '+video.gap+' ms');
  const trace=json('after/'+name+'-frames');
  assert.ok(trace.length>0&&Math.abs(trace.at(-1).ms-video.ms)<250);
  results.films.push({name,digest,ms:video.ms,frames,decoded:samples.length});
}
for(const {name,sha256:digest} of gallery.other)assert.equal(hash(root+'after/'+name+'.webm'),digest);
const weather=report('after/weather'),night=report('after/night');
assert.equal(weather.day.after.meteor,-1);
assert.ok(night.sky.weather.meteor>=0);
const {people,dogs,wildlife,total}=night.sky.residents;
assert.deepEqual([people,dogs,wildlife,total],[9,2,6,17]);
results.residents={people,dogs,wildlife,total};
for(const n of ['friends','friends-portrait']){
  const {hello,muted}=report('after/'+n);
  assert.deepEqual(hello.map(v=>v.id),['corgi','spaniel']);
  assert.ok(hello.every(v=>v.reply>0&&v.newSounds===1));
  assert.equal(muted.newSounds,0);
}
const neighbors=report('after/neighbors'),portraits=report('after/portraits');
assert.deepEqual(neighbors.final,{visits:17,notes:0,tones:0});
assert.equal(new Set(neighbors.visits.map(v=>v.id)).size,17);
assert.equal(portraits.visits.length,4);
assert.ok(gallery.views.length===4&&gallery.views.every(v=>v.photos===17));
for(const v of gallery.views){
  assert.ok(!v.full.overflow&&v.full.error<1.5);
  assert.equal(v.full.across,v.width>760);
  assert.equal(v.full.down,v.width<=760);
}
for(const name of ['street-1440.jpg','street-390.jpg'])assert.ok(statSync(root+name).size>10000);
for(const item of [...neighbors.visits,...portraits.visits])assert.ok(statSync(root+'after/'+item.file).size>10000);
const pair=report('after/pair');
assert.ok(pair.end.every(v=>v.live.every(Boolean)&&v.notes===6&&v.tones===0));
assert.equal(pair.gaze.length,2);
results.gaze=pair.gaze.map(v=>round(Math.abs(v.expected-v.actual),5));
const {route}=report('after/walk');
assert.equal(route.samples,json('after/walk-frames').rows.length);
results.walk=route;
const cold=report('after/cold'),portrait=report('after/portrait');
assert.equal(cold.rounds.length,3);assert.equal(portrait.rounds.length,3);
assert.ok(portrait.restored.every(Boolean));
results.startup={desktopMs:round(cold.medianMs),maximumMs:round(cold.maxMs),
  portraitMs:round(portrait.median),portraitMaximumMs:round(portrait.slowest)};
const {windows,cancels}=report('after/controls');
assert.equal(cancels.length,6);
assert.ok(cancels.every(s=>s.ack&&!s.preview&&s.ms<2000));
results.cancels=cancels.map(s=>s.ms);
const controls=windows.flatMap(v=>v.rects);
assert.ok(controls.every(v=>v.ok));
results.controls={groups:windows.length,hits:controls.length,sizes:[...new Set(windows.map(v=>v.size.width+' × '+v.size.height))]};
const load=report('after/load');
assert.equal(load.items,96);
assert.equal(load.clip.sha256,hash(root+'after/ice-tower.webm'));
results.items=load.items;
const journey=report('after/journey');
assert.equal(journey.seats.length,2);
assert.equal(journey.returns.length,4);
results.ride=journey.seats.map(({intervals,song,winter,low},i)=>{
  assert.deepEqual(song,journey.song);
  assert.equal(winter.prematureStar+winter.stray+winter.leaks,0);
  const rows=json('after/journey-frames-'+i);
  // The forest is part of the train sequence. Count each long frame once.
  const phases=['tower','train','glass'];
  for(const phase of phases){
    const frames=rows.filter(r=>r[0]===phase);
    assert.equal(frames.length,intervals[phase].n);
    assert.equal(frames.filter(r=>r[2]>100).length,intervals[phase].over100);
  }
  const spikes=rows.filter(r=>phases.includes(r[0])&&r[2]>100).map(r=>r[2]);
  const other=rows.filter(r=>!phases.includes(r[0])&&r[2]>100);
  const visits=journey.returns.map(v=>({memory:v[i].memory,handlers:v[i].dom.jsEventListeners,live:v[i].audio.live}));
  return {low,winter,intervals,over100:spikes.length,worstLongFrameMs:Math.max(0,...spikes),otherLongFrames:other,visits};
});
writeFileSync(output+'checks.json',JSON.stringify(results,null,2)+'\n');
console.log('ok',Object.keys(results.reports).length,'reports',sha256);
