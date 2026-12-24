import {run,out,sleep,baseline} from './device-edge.js';
import {nightRoom} from '../scripts/try-t15.js';
import {trim} from './eve-film.js';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

assert.ok(process.argv.includes('--t15')&&!baseline);
async function begin(p,walk){
  const chunks=p.parts=[];
  await p.exposeFunction('takeBlock',s=>chunks.push(Buffer.from(s,'base64')));
  await p.evaluate(walk=>{
    const source=document.getElementById('town'),canvas=document.createElement('canvas');
    canvas.width=source.width;canvas.height=source.height;
    const g=canvas.getContext('2d',{alpha:false});
    // Only the game's render target and its own Web Audio bus, never
    // the form, the device's screen, microphone or another window.
    const stream=canvas.captureStream(0),[track]=stream.getVideoTracks();
    stream.addTrack(mix.stream.getAudioTracks()[0]);
    const rec=window.clip=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',
      videoBitsPerSecond:8800000,videoKeyFrameIntervalDuration:880});
    const chunks=[],trace=[];
    rec.ondataavailable=e=>chunks.push(e.data);
    window.complete=new Promise(resolve=>rec.onstop=async()=>{
      const raw=new Uint8Array(await new Blob(chunks).arrayBuffer());
      for(let i=0;i<raw.length;i+=49152)
        await takeBlock(btoa(String.fromCharCode(...raw.subarray(i,i+49152))));
      resolve(trace);
    });
    const start=performance.now();let next=0;
    function frame(){
      if(rec.state!=='recording')return;
      const ms=performance.now()-start;
      if(ms>=next){
        g.drawImage(source,0,0);track.requestFrame();next=Math.max(ms+2,next+1000/30);
        const c=corner(),w=c.weather,animal=c.residents.visible.find(v=>v.id===(c.place===5?'spaniel':'corgi'));
        const deer=c.residents.visible.find(v=>v.id==='deer');
        trace.push({ms:Math.round(ms),place:c.place,frames:c.frames,light:+c.light.toFixed(3),wind:+w.wind.toFixed(3),
          star:+w.meteor.toFixed(3),ice:w.crystal?.inFrame?+w.crystal.age.toFixed(3):null,
          nod:deer&&+deer.reply.toFixed(3),
          dog:animal&&[+animal.distance.toFixed(3),+animal.walk.toFixed(3),+animal.reply.toFixed(3)],
          ...(walk?{x:+c.position[0].toFixed(3),z:+c.position[2].toFixed(3),
            yaw:+c.yaw.toFixed(3),tilt:+c.tilt.toFixed(3),people:c.residents.visible.filter(a=>{
              const q=a.pixel;
              return q?.inFront&&q.x>=0&&q.x<source.width&&q.y>=0&&q.y<source.height;
            }).map(a=>a.id)}:{}),
          tracks:c.residents.tracks,taps:c.residents.interactions,collar:c.audio.visitorSounds});
      }
      requestAnimationFrame(frame);
    }
    rec.start(750);requestAnimationFrame(frame);
  },walk);
}
async function finish(p,name){
  const trace=await p.evaluate(()=>{clip.stop();return complete;});
  const raw=Buffer.concat(p.parts);
  writeFileSync('tmp/t15-'+name+'.webm',raw);
  const {data,...video}=trim(raw);
  const samples=trace.filter(v=>v.ms>=video.offset).map(v=>({...v,ms:v.ms-video.offset}));
  video.sha256=createHash('sha256').update(data).digest('hex');
  video.file=name+'.webm';
  writeFileSync(out+video.file,data);
  writeFileSync(out+name+'-frames.json',JSON.stringify(samples));
  const first=f=>samples.find(f)?.ms??null;
  video.star=first(v=>v.star>=0);
  video.ice=first(v=>v.ice>.27&&v.ice<.63);
  video.paw=first(v=>v.dog?.[2]>.9&&v.dog[0]<1.55);
  video.tap=first(v=>v.taps>0);
  console.log(name,video);
  assert.ok(video.ms>10300&&video.frames>270);
  if(name==='cloudscape'){
    assert.ok(samples[0].light===0&&samples.at(-1).light===1);
    assert.ok(samples.at(-1).wind-samples[0].wind>9);assert.equal(video.star,null);
  }
  if(name==='starfall'){
    assert.ok(video.star!==null&&video.ice!==null);
    assert.ok(samples.filter(v=>v.star>.09&&v.star<.67).length>7);
  }
  if(name==='paw'){
    assert.ok(samples.some(v=>v.dog?.[0]>3&&v.dog[1]>.7));
    assert.ok(video.paw!==null&&video.tap!==null&&samples.at(-1).collar>0);
  }
  if(name==='portrait-night'){
    video.nod=first(v=>v.place===20&&v.nod>.91);
    video.greeting=first(v=>v.place===5&&v.taps===2);
    assert.ok(video.nod>0&&video.greeting>video.nod&&samples.at(-1).collar>=2);
    assert.ok(video.star!==null&&video.ice!==null&&video.paw>video.nod);
    assert.ok(samples.every(v=>v.light===2));
  }
  if(name==='sleigh'){
    video.nod=first(v=>v.nod>.91);
    assert.ok(video.nod>2000&&video.nod<5000);
    assert.ok(samples.at(-1).collar>=2&&samples.at(-1).light===2);
  }
  if(name==='stroll'){
    video.residents=[...new Set(samples.flatMap(s=>s.people))];
    video.square=first(s=>s.z<=21.5);
    video.finale=first(s=>s.z<=21.5&&s.star>=0);
    const last=samples.at(-1);
    assert.ok(samples[0].z>115&&last.z>19&&last.z<21.5&&Math.abs(last.x)<1.3);
    assert.ok(samples.every((s,i)=>s.light===2&&s.place===0&&(!i||Math.abs(s.z-samples[i-1].z)<1)));
    assert.ok(video.ice!==null&&video.residents.length>=6&&video.finale>=video.square&&video.square>33000);
    assert.ok(samples.filter(s=>s.ms>=video.finale&&s.star>=0).length>22);
    console.log('walked',video.residents,video.square,video.finale,last.x,last.z);
  }
  return video;
}
// Follow all three bends continuously with keyboard movement and a mouse.
// Complete the drag approximately one metre beyond each corner, so neither
// the camera nor the walker snaps to a new bearing.
async function walkToTheTree(p){
  const {routes}=await import('../src/world.js');
  const path=routes.find(r=>r.id==='entry').points;
  async function pan(yaw,tilt,ms){
    const look=await p.evaluate(()=>[corner().yaw,corner().tilt]);
    const x=800,y=450,dx=(look[0]-yaw)/.005,dy=(tilt-look[1])/.00415;
    await p.mouse.move(x,y);await p.mouse.down();
    try{
      const start=performance.now();
      for(;;){
        const t=Math.min(1,(performance.now()-start)/ms),k=t*t*(3-2*t);
        await p.mouse.move(x+k*dx,y+k*dy);
        if(t===1)break;
        await sleep(10);
      }
    }finally{await p.mouse.up()}
  }
  const reach=z=>p.waitForFunction(z=>corner().position[2]<z,z,{timeout:21000});
  await sleep(5360);
  await p.keyboard.down('Shift');await p.keyboard.down('w');
  try{
    for(let i=1;i<path.length-1;i++){
      const [x,z]=path[i],[target,u]=path[i+1];
      const yaw=Math.atan2(target-x,z-u);
      const ms=i===2?1540:1180;
      await reach(z+ms*.00118);
      await pan(yaw,.015,ms);
    }
    await reach(31);
    const x=await p.evaluate(()=>corner().position[0]);
    await pan(-Math.atan2(x,31),-.23,2890);
    await reach(21.4);
  }finally{await p.keyboard.up('w');await p.keyboard.up('Shift')}
  // Remain at the square until an entire meteor has crossed the sky.
  await p.waitForFunction(()=>corner().weather.meteor<0);
  await p.waitForFunction(()=>corner().weather.meteor>=0,null,{timeout:16000});
  await sleep(3100);
}
const stroll=process.argv.includes('--stroll');
for(const scenario of stroll?['stroll']:['cloudscape','starfall','paw','sleigh','portrait-night']){
  if(process.argv.includes('--only')&&!process.argv.includes('--'+scenario))continue;
  const portrait=scenario==='portrait-night';
  await run({seed:scenario==='starfall'||portrait||stroll,scenario,fixture:()=>nightRoom().data},async({open,report})=>{
    const p=await open({width:portrait?1080:1600,height:portrait?1920:900,touch:false});
    await p.click('#gear');await p.click('#close');
    await p.waitForFunction(()=>window.mix&&mix.context.state==='running');
    if(stroll){
      await p.keyboard.press('m');await p.click('#place-0');
    }else if(scenario==='sleigh'){
      await p.hit('#ticket');await p.hit('#find-deer');
    }else if(scenario!=='paw'){
      await p.keyboard.press('m');await p.click('#place-5');
    }
    if(scenario!=='starfall'&&!portrait&&!stroll)await p.click('[data-time="'+(scenario==='cloudscape'?0:1)+'"]');
    await p.waitForFunction(()=>!corner().changing&&Number.isInteger(corner().light));
    await p.keyboard.press('h');await sleep(850);
    await begin(p,stroll);
    if(stroll)await walkToTheTree(p);
    if(portrait){
      // One uninterrupted pass through the same public shortcuts, at 9:16.
      const tap=async id=>{
        const {x,y}=await p.evaluate(id=>corner().residents.visible.find(v=>v.id===id).pixel,id);
        await p.mouse.click(x,y);
      };
      await sleep(13300);
      await p.evaluate(()=>document.getElementById('find-deer').click());
      await sleep(1880);await tap('deer');await sleep(3800);
      await p.evaluate(()=>document.getElementById('meet-spaniel').click());
      await p.waitForFunction(()=>corner().residents.visible.some(v=>v.id==='spaniel'&&v.rest),null,{timeout:11400});
      await sleep(1830);await tap('spaniel');await sleep(3530);
    }
    if(scenario==='starfall')await sleep(20400);
    if(scenario==='cloudscape'){
      await sleep(11500);
      await p.evaluate(()=>document.querySelector('[data-time="1"]').click());
      await sleep(7060);
    }
    if(scenario==='sleigh'){
      const greet=async()=>{
        const pt=await p.evaluate(()=>corner().residents.visible.find(v=>v.id==='deer').pixel);
        await p.mouse.click(pt.x,pt.y);
      };
      await sleep(6800);await greet();await sleep(2780);
      await p.evaluate(()=>document.querySelector('[data-time="2"]').click());
      await sleep(3650);await greet();await sleep(4660);
    }
    if(scenario==='paw'){
      await sleep(5100);
      await p.evaluate(()=>document.getElementById('meet-corgi').click());
      await p.waitForFunction(()=>corner().residents.visible.some(v=>v.id==='corgi'&&v.rest),null,{timeout:12200});
      await sleep(2450);
      const {x,y}=await p.evaluate(()=>corner().residents.visible.find(v=>v.id==='corgi').pixel);
      await p.mouse.click(x,y);await sleep(3800);
    }
    report.video=await finish(p,scenario);
  });
}
