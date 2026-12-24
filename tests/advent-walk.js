import {run,out,write,sleep,baseline} from './device-edge.js';
import {nightRoom} from '../scripts/try-t15.js';
import {routes,segmentDistance} from '../src/world.js';
import assert from 'node:assert/strict';

assert.ok(process.argv.includes('--t15')&&!baseline);
const only=process.argv.includes('--only');
const actor=(p,id)=>p.evaluate(id=>corner().residents.visible.find(v=>v.id===id),id);
const snap=(p,k)=>p.screenshot({path:out+k+'.jpg',quality:95});
const actionCount=p=>p.evaluate(()=>({
  visits:corner().residents.interactions,sounds:corner().audio.visitorSounds,
  notes:duet().notes.length,tones:corner().audio.tones
}));
async function enter(p,place){
  await p.evaluate(id=>document.getElementById('place-'+id).click(),place);
  await p.waitForFunction(id=>corner().place===id&&corner().mode==='first'&&!corner().changing,place);
  await sleep(290);
}
async function greet(p,id,touch=false){
  const before=await actionCount(p);
  const a=await actor(p,id),{x,y,inFront}=a.pixel;
  assert.ok(inFront&&x>=0&&y>=0&&x<p.viewportSize().width&&y<p.viewportSize().height,JSON.stringify(a));
  if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
  await p.waitForFunction(id=>corner().residents.visible.some(v=>v.id===id&&v.reply>.86),id,{timeout:2900});
  const after=await actionCount(p),message=await p.locator('#toast').textContent();
  assert.equal(before.visits+1,after.visits);
  assert.equal(before.tones,after.tones);assert.equal(before.notes,after.notes);
  return {id,message,before,after,position:{x,y},distance:a.distance};
}

if(!only||process.argv.includes('--walk'))await run({seed:false,scenario:'walk'},async({open,report})=>{
  const p=await open({touch:false,width:1440,height:810});
  await enter(p,10);
  const station=await greet(p,'station');
  assert.ok(station.message.includes('松木站长'));
  await enter(p,19);
  await p.waitForFunction(()=>{
    const v=corner().residents.visible.find(v=>v.id==='robin-station');
    return v?.walk===0&&v.z>121.65&&v.pixel.inFront&&v.pixel.x>150&&v.pixel.x<1300&&v.pixel.y>116&&v.pixel.y<675;
  },null,{timeout:12000});
  const bird=await greet(p,'robin-station');
  assert.ok(bird.message.includes('红胸鸟'));assert.equal(bird.after.sounds-bird.before.sounds,1);
  report.replies=[station,bird];console.log(report.replies);
  await snap(p,'robin');
  await enter(p,0);await p.keyboard.press('h');
  await p.evaluate(()=>document.querySelector('[data-time="1"]').click());
  await p.waitForFunction(()=>corner().light===1);
  const start=await p.evaluate(()=>corner().position);
  assert.deepEqual([start[0],start[2]],[0,116]);
  // Browser-side frame log, independent of Playwright's screenshot polling.
  await p.evaluate(()=>{
    const rows=window.boulevard=[];
    const origin=performance.now();let prev,frame;
    function sample(t){
      const s=corner(),[x,,z]=s.position;
      if(frame!==s.frames)rows.push([+(t-origin).toFixed(2),s.frames,+(prev?t-prev:0).toFixed(2),
        +x.toFixed(3),+z.toFixed(3),s.render.triangles,s.render.calls,s.residents.tracks,
        s.residents.visible.map(a=>a.id).join(' '),s.weather.crystal?.inFrame?1:0,
        +s.weather.wind.toFixed(3),s.weather.meteor]);
      prev=t;frame=s.frames;
      if(z>22.9&&t<origin+58000)requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  await p.keyboard.down('Shift');await p.keyboard.down('w');
  report.stops=[];
  try{
    // The entrance bends around a cabin. Turn with a drag at each
    // junction while keeping both walking keys held down.
    const route=routes.find(r=>r.id==='entry').points;
    for(const z of [109,95,86,72,65,52,43,36,26]){
      await p.waitForFunction(z=>corner().position[2]<z,z,{timeout:16500});
      const {position,yaw}=await p.evaluate(()=>({position:corner().position,yaw:corner().yaw}));
      const turn=route.findIndex(v=>v[1]===z);
      if(turn>=0){
        const [x2,z2]=route[turn+1];
        const delta=Math.atan2(x2-position[0],position[2]-z2)-yaw;
        await p.mouse.move(720,400);await p.mouse.down();
        await p.mouse.move(720-delta/.005,400,{steps:4});await p.mouse.up();
      }else await snap(p,'stroll-'+z);
      report.stops.push({z,actual:position,yaw});
    }
    await p.waitForFunction(()=>corner().position[2]<22.88,null,{timeout:5300});
  }finally{await p.keyboard.up('w');await p.keyboard.up('Shift')}
  const rows=await p.evaluate(()=>window.boulevard);
  write('walk-frames',{fields:['ms','frame','dt','x','z','triangles','draws','tracks','locals','crystal','wind','meteor'],rows});
  const d=rows.map(f=>f[2]).slice(1).sort((a,b)=>a-b);
  const locals=[...new Set(rows.flatMap(f=>f[8].split(' ')).filter(Boolean))];
  report.route={start,end:rows.at(-1).slice(3,5),samples:rows.length,ms:rows.at(-1)[0],
    p50:d[Math.floor(d.length*.5)],p95:d[Math.floor(d.length*.95)],max:d.at(-1),over100:d.filter(x=>x>100).length,
    firstTrack:rows[0][7],lastTrack:rows.at(-1)[7],crystals:rows.filter(x=>x[9]===1).length,locals};
  console.log(report.route);
  assert.ok(rows.at(-1)[4]<23&&rows.length>400);
  const road=routes.find(r=>r.id==='entry').points;
  report.route.maxDeviation=Math.max(...rows.map(r=>Math.min(...road.slice(1).map((q,i)=>segmentDistance([r[3],r[4]],road[i],q)))));
  assert.ok(report.route.maxDeviation<1.1,report.route.maxDeviation+' m');
  assert.ok(rows.every((r,i)=>r[11]===-1&&(i===0||r[4]<=rows[i-1][4]+.004)));
  assert.ok(report.route.lastTrack>report.route.firstTrack&&report.route.crystals>0);
  for(const id of ['post','lantern','deer','child','spaniel'])assert.ok(locals.includes(id),id);
  assert.equal((await actionCount(p)).notes,0);
});


if(!only||process.argv.includes('--pair'))await run({seed:true,scenario:'pair',fixture:()=>nightRoom().data},async({open,both,all,report})=>{
  const a=await open({touch:false,width:1440,height:810});
  const b=await open({touch:true,width:844,height:390});
  await both(()=>duet().live.every(Boolean)&&eve().phase==='night'&&corner().light===2);
  const initial=await all(actionCount);
  const call=async(p,id)=>{
    await p.hit('#ticket');await p.hit('#find-'+id);
    await p.waitForFunction(id=>corner().residents.visible.some(v=>v.id===id&&v.visit),id);
  };
  await call(a,'spaniel');
  await a.waitForFunction(()=>corner().residents.visible.some(v=>v.id==='spaniel'&&v.rest));
  const idle=await actor(b,'spaniel');
  assert.ok(idle&&!idle.visit&&!idle.rest);
  report.first=await greet(a,'spaniel');
  assert.equal((await actionCount(b)).visits,initial[1].visits);
  await Promise.all([call(b,'corgi'),call(a,'spaniel')]);
  await both(()=>corner().residents.visible.filter(v=>v.visit&&v.rest).length===1);
  report.mutual=await Promise.all([greet(a,'spaniel'),greet(b,'corgi',true)]);
  await Promise.all([snap(a,'pair-square'),snap(b,'pair-station')]);
  report.end=await all(async p=>p.evaluate(()=>({
    seat:duet().seat,live:duet().live,phase:eve().phase,star:eve().star,place:corner().place,
    rested:corner().residents.visible.filter(v=>v.rest).map(v=>v.id),
    notes:duet().notes.length,tones:corner().audio.tones,sounds:corner().audio.visitorSounds
  })));
  console.log(report.end);
  await all(async p=>{await p.hit('#ticket');await p.hit('#find-deer');});
  await both(()=>corner().place===20&&!corner().changing&&corner().residents.visible.some(v=>v.id==='deer'));
  await sleep(690);
  const paired=await all(p=>p.evaluate(()=>({x:corner().position[0],z:corner().position[2],other:corner().other,seat:duet().seat})));
  for(const s of paired){
    const other=paired[1-s.seat];assert.ok(Math.hypot(s.other[0]-other.x,s.other[1]-other.z)<.04);
  }
  report.clearing=paired;
  report.deer=await Promise.all([greet(a,'deer'),greet(b,'deer',true)]);
  assert.ok(report.deer.every(r=>r.message.includes('松果')&&r.after.notes===6));
  await sleep(265);
  report.gaze=await all(async p=>p.evaluate(()=>{
    const [x,,z]=corner().position,v=corner().residents.visible.find(v=>v.id==='deer');
    return {expected:Math.atan2(x-v.x,z-v.z)-v.yaw,actual:v.look,reply:v.reply};
  }));
  for(const v of report.gaze)assert.ok(v.reply>.86&&Math.abs(v.expected-v.actual)<.091,JSON.stringify(v));
  await Promise.all([snap(a,'pair-deer-a'),snap(b,'pair-deer-b')]);
  await b.reload();
  await b.waitForFunction(()=>window.corner&&window.duet&&duet().connected&&corner().place===20&&corner().frames>3);
  report.restored=await b.evaluate(()=>corner().position);
  assert.ok(Math.hypot(report.restored[0]-paired[1].x,report.restored[2]-paired[1].z)<.02);
  assert.deepEqual(report.end.map(r=>r.rested),[['spaniel'],['corgi']]);
  for(const [i,s] of report.end.entries()){
    assert.equal(s.seat,i);assert.equal(s.phase,'night');assert.ok(s.live.every(Boolean));
    assert.equal(s.tones,initial[i].tones);assert.equal(s.notes,initial[i].notes);
    assert.equal(s.sounds-initial[i].sounds,i?1:2);
  }
});
