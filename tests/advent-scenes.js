import {run,out,sleep,baseline} from './device-edge.js';
import {nightRoom} from '../scripts/try-t15.js';
import assert from 'node:assert/strict';

assert.ok(process.argv.includes('--t15')&&!baseline);
const state=p=>p.evaluate(()=>{
  const {light,place,mode,weather,residents,audio,camera,tilt,yaw,frames,low,reduce}=corner();
  return {light,place,mode,weather,residents,audio,camera,tilt,yaw,frames,low,reduce};
});
const actor=(p,id)=>p.evaluate(id=>corner().residents.visible.find(v=>v.id===id),id);
const screen=(p,name)=>p.screenshot({path:out+name+'.jpg',quality:97});
const ui=(p,hidden)=>p.evaluate(h=>document.querySelector('#ui').hidden=h,hidden);
async function set(p,id,checked){
  await p.evaluate(([key,v])=>{
    const b=document.getElementById(key);
    if(b.checked!==v){b.checked=v;b.dispatchEvent(new Event('change'));}
  },[id,checked]);
  await sleep(260);
}
async function go(p,place,mode='first',time){
  await p.evaluate(([place,mode,time])=>{
    if(corner().mode==='map'&&mode!=='map')document.getElementById('map').click();
    document.getElementById('place-'+place).click();
    if(mode!==corner().mode)document.getElementById(mode==='map'?'map':'view').click();
    if(time!=null)document.querySelector('[data-time="'+time+'"]').click();
  },[place,mode,time]);
  await p.waitForFunction(([place,mode,time])=>corner().place===place&&corner().mode===mode&&!corner().changing&&
    (time==null||corner().light===time),[place,mode,time],{timeout:10400});
  await sleep(180);
}
const crystal=p=>p.waitForFunction(()=>{
  const k=corner().weather.crystal;return k?.inFrame&&Math.abs(k.ndc[0])<.829&&k.age>.321&&k.age<.51&&k.alpha>.85;
},null,{timeout:16000});
const star=p=>p.waitForFunction(()=>corner().weather.meteor>.130&&corner().weather.meteor<.36,null,{timeout:18000});

async function hello(p,id,touch=false){
  const target=await actor(p,id);assert.ok(target?.pixel.inFront,id);
  const {x,y}=target.pixel,prior=await state(p);
  if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
  await p.waitForFunction(n=>corner().residents.interactions===n+1,prior.residents.interactions,{timeout:2600});
  await sleep(331);
  const after=await state(p),a=after.residents.visible.find(v=>v.id===id);
  const message=await p.locator('#toast').textContent();
  assert.ok(a?.reply>.8||after.reduce,id);assert.ok(message);
  assert.equal(prior.audio.tones,after.audio.tones);
  return {id,message,reply:a.reply,distance:a.distance,newSounds:after.audio.visitorSounds-prior.audio.visitorSounds};
}

async function day(){
  await run({seed:false,scenario:'weather'},async({open,report})=>{
    const p=await open({width:1920,height:1080,touch:false});
    await ui(p,true);await go(p,5,'first',0);
    const before=await state(p);
    assert.deepEqual(before.weather.flakes,[3290,830,65,68]);
    assert.equal(before.weather.meteor,-1);
    await screen(p,'clouds-a');await sleep(3960);
    await screen(p,'clouds-b');const next=await state(p);
    assert.ok(next.weather.wind-before.weather.wind>2.3);
    assert.equal(next.weather.meteor,-1);assert.deepEqual(next.camera,before.camera);
    report.day={before:before.weather,after:next.weather};
    await go(p,0,'first',1);await screen(p,'street-dusk');
    assert.equal((await state(p)).weather.meteor,-1);
    await go(p,5,'first',2);await star(p);
    const lit=await state(p);
    await p.mouse.move(940,438);await p.mouse.down();await p.mouse.move(1030,404,{steps:3});await p.mouse.up();
    const pan=await state(p);
    assert.ok(Math.abs(lit.yaw-pan.yaw)>.02);
    assert.deepEqual(lit.weather.bearing,pan.weather.bearing);
    assert.ok(pan.weather.meteor>lit.weather.meteor&&pan.weather.meteor<1);
    report.pan={from:lit.yaw,to:pan.yaw,atStrike:lit.weather,afterTurn:pan.weather};
    await go(p,5,'first',2);await crystal(p);const ca=(await state(p)).weather.crystal;
    await sleep(280);const cb=(await state(p)).weather.crystal;
    assert.ok(cb.age>ca.age&&cb.point[1]<ca.point[1]);
    report.fall=[ca,cb];
    await set(p,'reduce',true);
    const frozen=await state(p);await sleep(690);const frozen2=await state(p);
    assert.equal(frozen.weather.wind,frozen2.weather.wind);
    assert.equal(frozen2.weather.meteor,-1);assert.equal(frozen2.weather.crystal,null);
    assert.deepEqual(frozen2.weather.flakes,[3290,830,0,0]);
    assert.deepEqual(frozen.residents.visible.map(v=>[v.x,v.z]),frozen2.residents.visible.map(v=>[v.x,v.z]));
    report.reduced=frozen2.weather;
    await set(p,'reduce',false);await set(p,'low',true);
    const low=await state(p);
    assert.deepEqual(low.weather.flakes,[1130,339,26,27]);assert.ok(low.weather.wind>frozen2.weather.wind);
    await star(p);report.low=(await state(p)).weather;
    await go(p,5,'map');const map=await state(p);
    assert.deepEqual(map.weather.flakes,[]);assert.equal(map.weather.meteor,-1);assert.equal(map.residents.seen,0);
    report.map=map.weather;
    await set(p,'low',false);await go(p,15,'first',1);const inside=await state(p);
    assert.deepEqual(inside.weather.flakes,[]);assert.equal(inside.weather.meteor,-1);
    report.indoor=inside.weather;await screen(p,'gingerbread');
    await go(p,10,'follow',1);
    await p.mouse.move(960,540);await p.mouse.down();await p.mouse.move(1110,532,{steps:6});await p.mouse.up();
    await sleep(450);await screen(p,'station');
    await go(p,8,'first',1);
    report.taps=[await hello(p,'baker')];await screen(p,'bakery');
    await go(p,12,'first',0);report.taps.push(await hello(p,'hare'));
    await screen(p,'hare');await go(p,14,'follow',2);await screen(p,'bridge');
    await go(p,11,'follow',0);
    await p.waitForFunction(()=>corner().residents.visible.some(v=>v.id==='skate'&&v.distance<7&&v.pixel.inFront),null,{timeout:19000});
    await screen(p,'skate');
    report.ledger=await p.evaluate(()=>({notes:duet().notes.length,tones:corner().audio.tones}));
    assert.deepEqual(report.ledger,{notes:0,tones:0});
  });
}

async function friends(touch){
  const suffix=touch?'-portrait':'';
  await run({seed:false,scenario:'friends'+suffix},async({open,report})=>{
    const p=await open(touch?{width:390,height:844,dpr:2,touch}:{width:1600,height:900,touch});
    const start=await state(p);
    assert.deepEqual([start.residents.total,start.residents.people,start.residents.dogs,start.residents.wildlife],[17,9,2,6]);
    report.hello=[];report.motion=[];
    for(const [i,id] of ['corgi','spaniel'].entries()){
      const name=i?'可可':'小栗';
      if(i)await p.evaluate(()=>document.querySelector('[data-time="2"]').click());
      if(touch||i===0){
        await p.hit('#ticket');
        const b=p.locator('#find-'+id);await b.scrollIntoViewIfNeeded();
        const target=await b.evaluate(el=>{
          const {x,y,width:w,height:h}=el.getBoundingClientRect();
          return {w,h,center:document.elementFromPoint(x+w*.5,y+h*.5)===el};
        });
        assert.ok(target.center&&target.w>=44&&target.h>=44,JSON.stringify(target));
        if(i===0)await screen(p,'ticket'+suffix);
        await p.hit('#find-'+id);
      }else{
        await p.keyboard.press('m');await screen(p,'places');await p.hit('#meet-'+id);
      }
      await p.waitForFunction(id=>corner().residents.visible.some(v=>v.id===id&&v.visit),id);
      const early=await actor(p,id);
      await p.waitForFunction(id=>corner().residents.visible.some(v=>v.id===id&&v.rest),id,{timeout:12000});
      const close=await actor(p,id);
      assert.ok(Math.abs(close.distance-1.483)<.001);
      assert.ok(early.distance>close.distance+.4);
      await sleep(320);
      await screen(p,id+'-ui'+suffix);
      if(i===0&&!touch){
        await p.keyboard.press('m');await p.hit('#meet-'+id);
        await sleep(530);const renewed=await actor(p,id);
        assert.ok(renewed.rest&&Math.hypot(renewed.x-close.x,renewed.z-close.z)<.001);
      }
      report.motion.push({early,close});
      const reaction=await hello(p,id,touch);report.hello.push(reaction);
      assert.ok(reaction.message.includes(name));assert.equal(reaction.newSounds,1);
      await ui(p,true);await screen(p,id+suffix);await ui(p,false);
      if(!touch){
        await p.keyboard.down('a');await sleep(360);await p.keyboard.up('a');
        await p.waitForFunction(()=>!corner().residents.visible.some(v=>v.rest),null,{timeout:1500});
      }
    }
    await p.hit('#ticket');await p.hit('#find-deer');
    await p.waitForFunction(()=>corner().place===20&&!corner().changing);
    await p.evaluate(()=>document.querySelector('[data-time="1"]').click());
    await p.waitForFunction(()=>corner().light===1);await sleep(300);
    await screen(p,'sleigh-ui'+suffix);
    report.sleigh=await hello(p,'deer',touch);
    assert.ok(report.sleigh.message.includes('松果'));assert.equal(report.sleigh.newSounds,1);
    await ui(p,true);
    await screen(p,'sleigh-nod'+suffix);await sleep(1570);
    await screen(p,'sleigh'+suffix);
    if(!touch){
      await p.evaluate(()=>document.querySelector('[data-time="2"]').click());
      await p.waitForFunction(()=>corner().light===2);await sleep(300);
      await screen(p,'sleigh-night');
    }
    await ui(p,false);await p.hit('#sound');await sleep(660);
    assert.equal((await state(p)).audio.enabled,false);
    await set(p,'reduce',true);
    await p.hit('#ticket');await p.hit('#find-corgi');await sleep(320);
    const still=await hello(p,'corgi',touch);assert.equal(still.newSounds,0);assert.equal(still.reply,0);
    report.muted=still;
    assert.deepEqual(await p.evaluate(()=>[corner().audio.tones,duet().notes.length]),[0,0]);
  });
}

async function night(){
  await run({seed:true,scenario:'night',fixture:()=>nightRoom().data},async({open,report})=>{
    const p=await open({width:1920,height:1080,touch:false});
    await p.waitForFunction(()=>eve().phase==='night'&&corner().light===2);
    await ui(p,true);await go(p,5,'first',2);
    await crystal(p);
    if((await state(p)).weather.crystal?.ndc[0]>0){
      await p.waitForFunction(()=>!corner().weather.crystal);
      await crystal(p);
    }
    report.near=(await state(p)).weather;
    assert.ok(report.near.crystal?.inFrame);
    await screen(p,'crystal');
    await p.waitForFunction(()=>corner().weather.meteor===-1);
    await star(p);report.sky=await state(p);await screen(p,'shooting-star');
    report.tree=await p.evaluate(()=>({star:eve().star,tiers:eve().tiers}));
    assert.equal(report.tree.star,1);assert.equal(report.tree.tiers,6);
    await go(p,17);await screen(p,'glass-baubles');
    await go(p,0,'follow');await screen(p,'town-night');
    await go(p,10,'first');await screen(p,'bells-night');
    await go(p,5,'follow');await sleep(260);await screen(p,'square');
    const last=await state(p);assert.ok(last.residents.tracks>0);
    report.tracks=last.residents.tracks;
  });
}
const only=process.argv.includes('--only');
if(!only||process.argv.includes('--day'))await day();
if(!only||process.argv.includes('--friends'))await friends(false);
if(!only||process.argv.includes('--phone'))await friends(true);
if(!only||process.argv.includes('--night'))await night();
