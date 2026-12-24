import {run,sleep,out,video,baseline} from './device-edge.js';
import {preview} from '../scripts/try-t23.js';
const {preview:rinkPreview}=await import(process.argv.includes('--t26')?'../scripts/try-t26.js':'../scripts/try-t25.js');
import {preview as ridgePreview} from '../scripts/try-t24.js';
import {preview as earlier} from '../scripts/try-t22.js';
import {film} from './ride-film.js';
import {heart,flags} from '../src/frost/course.js';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Read the same public telemetry used by the QA panel. The driver sends
// directional keys only, never coordinates, score messages or game state.
async function skate(p,i,kind){
  const ski=kind==='ski';
  const targets=ski?flags(0).map(q=>({x:q.lanes[i],z:q.z,jump:q.jump})):heart(true,i,0);
  return p.evaluate(({targets,ski,i})=>new Promise((resolve,reject)=>{
    const keys=new Set(),trace=[];
    const key=(code,on)=>{
      if(on===keys.has(code))return;
      if(on)keys.add(code);else keys.delete(code);
      document.getElementById('town').dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
    };
    const clear=()=>{for(const code of keys)key(code,false);};
    const tap=()=>{key('Space',true);key('Space',false);};
    const launch=performance.now();
    let last=0,x0,z0,t0,vx=0,vz=0,fired=-1,settle=-1;
    function frame(){
      const c=corner(),s=c.sport,r=s.run,now=performance.now();
      if(s.result){clear();return resolve({result:s.result,trace});}
      if(!r||now-launch>64000){
        clear();return reject(Error(JSON.stringify({r,x0,z0,i,last:trace.slice(-2)})));
      }
      const tick=s.now-r.start;
      const [x,,z]=c.position,a=r.people[i],b=r.people[1-i],j=a.index;
      if(now-last>125){
        trace.push([+tick.toFixed(3),+x.toFixed(2),+z.toFixed(2),j,a.hits,r.sync,r.score,+s.speed.toFixed(2),
          +(s.trick?.air||0).toFixed(2),+(s.remote?.air||0).toFixed(2),s.trick?.turn??null,s.remote?.turn??null,c.frames]);
        last=now;
      }
      if(t0!=null&&tick>t0){
        vx=vx*.4+.6*(x-x0)/(tick-t0);vz=vz*.4+.6*(z-z0)/(tick-t0);
      }
      x0=x;z0=z;t0=tick;
      if(tick>=0&&!a.done&&j<targets.length){
        const q=targets[j],dx=q.x-x,dz=q.z-z;
        if(ski){
          const err=dx-vx*(s.trick?.ski?.44:.185);
          key('KeyA',err>.25);key('KeyD',err<-.25);
          if(q.jump&&dz<2.65&&dz>1.5&&fired!==j){
            if(!keys.size&&dz>2.3)key(i?'KeyD':'KeyA',true);
            else {tap();fired=j;}
          }
          if(s.trick?.u>.81&&settle!==fired){tap();settle=fired;}
        }else{
          const d=Math.hypot(dx,dz),inside=q.spin&&d<1.44;
          const active=j<=b.index&&!inside;
          const ax=dx-vx*.165,az=dz-vz*.165;
          key('KeyA',active&&ax<-.48);key('KeyD',active&&ax>.48);
          key('KeyW',active&&az<-.48);key('KeyS',active&&az>.48);
          if(inside&&j<=b.index&&!s.trick&&fired!==j){tap();fired=j;}
        }
      }else clear();
      requestAnimationFrame(frame);
    }
    frame();
  }),{targets,ski,i});
}
async function photo(p,name){
  await p.screenshot({path:out+name+'.jpg',quality:90,timeout:9000});
}
async function controls(p){
  return p.evaluate(()=>[...document.querySelectorAll('#frost button,#frost a,#stick,#view,#ticket')].filter(e=>e.offsetWidth).map(e=>{
    const b=e.getBoundingClientRect(),top=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
    return {id:e.id,ok:e===top||e.contains(top),x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)};
  }));
}
const rink=process.argv.includes('--t26')||process.argv.includes('--t25'),ridge=rink||process.argv.includes('--t24');
await run({scenario:'sports',preview:rink?baseline?ridgePreview:rinkPreview:ridge?baseline?preview:ridgePreview:baseline?earlier:preview},async({open,both,report,all,app})=>{
  const a=await open({width:1280,height:720,touch:false});
  const goto=async(p,i)=>{await p.keyboard.press('m');await p.hit('#place-'+i);await sleep(540);};
  await goto(a,18);await photo(a,'slope');
  if(baseline){
    await goto(a,11);await photo(a,'lake');return;
  }
  if(ridge)await a.hit('#ridge-short');
  await a.waitForSelector('#frost-mate');
  const b=await open({width:390,height:844,touch:true});
  if(rink)await goto(b,18);
  if(ridge)await b.hit('#ridge-short');
  await both(()=>duet().live.every(Boolean)&&corner().residents.scene.synced);
  await sleep(730);
  report.hits={};report.rounds={};
  const snapshot=async label=>{
    report.hits[label]=await all(controls);
    await all((p,i)=>photo(p,label+'-'+i));
  };
  await snapshot('ready');
  await a.hit('#frost-invite');await b.hit('#frost-decline');
  await both(()=>!corner().sport.offer&&!corner().sport.run);
  const balance=a.state.festival.balance;
  for(const kind of ['ski','ice']){
    if(kind==='ice'){
      await a.hit('#frost-switch');await b.hit('#frost-switch');
      await both(()=>corner().sport.kind==='ice');
      if(rink)await all(p=>p.hit('#rink-classic'));
      await sleep(470);await snapshot('lake');
    }
    await a.hit('#frost-invite');
    await b.waitForSelector('#frost-accept');
    if(video&&kind==='ski'){await film(a);await sleep(3880);}
    await b.hit('#frost-accept');
    await both(()=>corner().sport.run?.duo);
    const rides=all((p,i)=>skate(p,i,kind));
    await sleep(560);await snapshot(kind+'-start');
    await a.waitForFunction(name=>name==='ski'?corner().sport.trick?.air>.24:corner().sport.trick?.weight>.3,kind,{timeout:18000});
    await sleep(130);await snapshot(kind+'-trick');
    const results=await rides;
    report.rounds[kind]=results;
    const r=results[0].result;
    console.log(kind,r.score,r.sync,r.elapsed,r.people.map(q=>[q.hits,q.perfect,q.spins]));
    assert.deepEqual(r,results[1].result);
    assert.ok(r.sync>=3&&r.stars>=2);
    assert.ok(results.every(x=>x.trace.some(row=>row[11]!=null)));
    if(kind==='ice')await sleep(1130);
    await snapshot(kind+'-end');
    if(kind==='ski'){
      await a.hit('#frost-retry');await b.hit('#frost-accept');
      await both(()=>corner().sport.run?.variant===1);
      await b.hit('#frost-exit');await both(()=>!corner().sport.run);
      if(ridge)await both(()=>corner().sport.ridge.short&&!corner().sport.ridge.active);
      await a.hit('#frost-solo');await a.waitForFunction(()=>corner().sport.run);
      await a.hit('#frost-exit');await a.waitForFunction(()=>!corner().sport.run);
    }
  }
  if(video){
    const data=await a.evaluate(async()=>{window.film.stop();return (await saved).length;});
    const {trim}=await import('./eve-film.js');
    const {data:clip,...info}=trim(Buffer.concat(a.pieces));
    writeFileSync(out+'glide.webm',clip);
    report.video={...info,captured:data};
  }
  assert.equal(balance,a.state.festival.balance);
  const [image]=await Promise.all([a.waitForEvent('download'),a.hit('#frost-save')]);
  await image.saveAs(out+'heart.png');
  await all(p=>p.hit('#frost-exit'));
  await b.setViewportSize({width:844,height:390});await sleep(500);
  await snapshot('landscape');
  const stick=await b.locator('#stick').boundingBox();
  const xy={x:stick.x+stick.width/2,y:stick.y+stick.height*.23,id:4};
  const press=(type,points)=>b.cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  const button=await b.locator('#frost-skill').boundingBox();
  await press('touchStart',[xy]);await sleep(530);
  await press('touchStart',[xy,{x:button.x+button.width/2,y:button.y+button.height/2,id:7}]);await sleep(180);
  report.touch=await b.evaluate(()=>({speed:corner().sport.speed,turn:corner().sport.trick?.turn}));
  await press('touchEnd',[]);
  assert.ok(report.touch.speed>.3&&report.touch.turn);
  await b.hit('#frost-fold');await b.waitForSelector('#frost-open');
  await b.hit('#frost-open');
  await a.hit('#frost-invite');await b.hit('#frost-accept');
  await both(()=>corner().sport.run?.kind==='ice');
  app.disconnect();await sleep(1600);
  await both(()=>duet().live.every(Boolean)&&!corner().sport.run&&corner().sport.kind==='ice');
  report.reconnected=true;
  const misses=Object.values(report.hits).flat(2).filter(v=>!v.ok);
  assert.deepEqual(misses,[]);
});
