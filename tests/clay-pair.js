import {run,out,sleep} from './device-edge.js';
import {neighboursNight} from '../scripts/try-t19.js';
import assert from 'node:assert/strict';
assert.ok(process.argv.includes('--t19')||process.argv.includes('--t20')||(process.argv.includes('--t22')||process.argv.includes('--t21')));
await run({scenario:'cast',delay:24,fixture:()=>neighboursNight().data},async({open,all,both,report,app})=>{
  const a=await open({width:1440,height:810,touch:false}),b=await open({width:390,height:844});
  await both(()=>duet().live.every(Boolean)&&corner().residents.scene.synced);
  for(const p of [a,b])p.setDefaultTimeout(8100);
  await b.evaluate(()=>{const r=document.querySelector('#reduce');if(!r.checked)r.click();});
  const go=async k=>{
    await all(p=>p.evaluate(i=>document.querySelector('#place-'+i).click(),k));
    await sleep(915);
  };
  const wait=(p,f,arg)=>p.waitForFunction(f,arg,{timeout:10500});
  const shot=n=>all((p,i)=>p.screenshot({path:out+n+'-'+i+'.jpg',quality:97}));
  const get=(p,role)=>p.evaluate(k=>{
    const c=corner(),q=c.residents,scene=q.scene,r=q.visible.find(v=>v.id===k);
    const {position,seat,expression,phase}=c.catPose;
    return {t:scene.t,place:c.place,fov:c.vFov,low:c.low,reduce:c.reduce,cast:[q.total,q.people,q.dogs,q.wildlife],
      cat:{position,seat,expression,phase,start:scene.cat},wave:scene.waves?.[k],r};
  },role);
  report.samples=[];
  async function same(n,k,strict=true){
    const seats=await all(p=>get(p,k)),[x,y]=seats;
    const skew=Math.abs(x.t-y.t);
    console.log(n,k,skew.toFixed(3),x.r?.expression,y.r?.expression,x.r?.gesture,y.r?.gesture,x.cat.expression);
    assert.deepEqual(x.cast,[19,10,3,6]);assert.deepEqual(x.cast,y.cast);assert.ok(y.low&&y.reduce);
    assert.ok(skew<.16);
    if(k==='tabby'){
      assert.ok(x.cat.start>0);assert.equal(x.cat.start,y.cat.start);
      assert.equal(x.cat.expression,y.cat.expression);
      assert.ok(Math.hypot(...x.cat.position.map((v,j)=>v-y.cat.position[j]))<.01+.4*skew);
    }else{
      assert.ok(x.r?.expression&&y.r?.expression);
      assert.deepEqual(x.wave,y.wave);
      assert.ok(Math.hypot(x.r.x-y.r.x,x.r.z-y.r.z)<.06+7*skew);
      if(strict){assert.equal(x.r.expression,y.r.expression);assert.equal(x.r.gesture,y.r.gesture);}
    }
    report.samples.push({n,k,skew,seats});await shot(n);
    return x;
  }
  async function tap(role){
    const {r}=await get(a,role);assert.ok(r.pixel.inFront);
    await a.mouse.click(r.pixel.x,r.pixel.y);
    await all(p=>wait(p,k=>corner().residents.visible.find(r=>r.id===k)?.reply>.82,role));
  }
  await sleep(925);
  await b.setViewportSize({width:320,height:720});await sleep(230);
  report.narrow=await b.evaluate(()=>[...document.querySelectorAll('#playActions button')].map(el=>{
    const {x,y,width:w,height:h}=el.getBoundingClientRect();
    return [el.id,x,w,h,x>=0&&x+w<=innerWidth&&el.contains(document.elementFromPoint(x+w/2,y+h/2))];
  }));
  assert.ok(report.narrow.every(a=>a.at(-1)),JSON.stringify(report.narrow));
  await b.setViewportSize({width:390,height:844});await sleep(410);
  await a.hit('#play-focus');await sleep(818);
  const child=await same('portrait','child',false);
  assert.ok(child.fov<37&&report.samples[0].seats[1].fov>48);
  await a.hit('#play-chat');await a.hit('#play-hello');
  await wait(a,()=>corner().residents.scene.chats?.some(v=>v.reply));await sleep(440);
  await same('wave-child','child');
  await go(19);await a.hit('#activity');
  await wait(a,()=>corner().catPose.expression==='grin');
  await sleep(30);await same('cat-paw','tabby');
  await sleep(1580);await same('cat-walk','tabby');
  await go(12);await tap('hare');await same('hare','hare');
  await a.hit('#play-focus');await sleep(690);await same('pine','keeper',false);
  await go(20);await tap('deer');await same('deer','deer');
  await go(22);await b.hit('#play-pat');
  await all(p=>wait(p,()=>corner().residents.visible.some(r=>r.id==='spaniel'&&r.reply>.84)));
  const dog=await same('pet','spaniel');assert.equal(dog.wave.seat,1);
  await go(24);await a.hit('#play-focus');await sleep(540);await a.hit('#play-hello');
  await wait(a,()=>corner().residents.scene.chats?.some(v=>v.role==='baker'&&v.reply));await sleep(499);
  const chef=await same('chef','baker');assert.equal(chef.r.gesture,'talk');
  await a.hit('#play-focus');await sleep(530);
  await go(23);
  await a.waitForFunction(()=>{const t=corner().residents.scene.t%42;return t>7.5&&t<8.6;},null,{timeout:48000});
  await same('chat','post',false);
  app.disconnect();
  await all(p=>wait(p,()=>!duet().connected));
  await both(()=>duet().connected&&duet().live.every(Boolean)&&corner().residents.scene.synced);
  await go(21);await same('again','pippin',false);
  report.recovered=true;
});
