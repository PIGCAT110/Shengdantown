import {run,out,sleep} from './device-edge.js';
import {snowDay} from '../scripts/try-t17.js';
import assert from 'node:assert/strict';

const clay=process.argv.includes('--t19')||process.argv.includes('--t20')||(process.argv.includes('--t22')||process.argv.includes('--t21'));
assert.ok(clay||process.argv.includes('--t17'));
const state=p=>p.evaluate(()=>{
  const c=corner(),{t,snow,fetch,chats,play,chatShown}=c.residents.scene;
  const poses=c.residents.visible.filter(r=>r.distance<11).map(({id,expression,gesture,x,z})=>({id,expression,gesture,x,z}));
  return {t,snow,fetch,chats,play,chatShown,poses,place:c.place,low:c.low,reduce:c.reduce,
    text:document.getElementById('playBar').innerText,notes:duet().notes,revision:duet().revision};
});
await run({scenario:'play',fixture:()=>snowDay().data,delay:23},async({open,all,both,report,app})=>{
  const a=await open({width:1440,height:810,touch:false});
  const initial=await state(a);
  const b=await open({width:390,height:844});
  for(const p of [a,b])p.setDefaultTimeout(10500);
  await both(()=>duet().live.every(Boolean)&&corner().residents.scene.synced);
  await b.evaluate(()=>{
    for(const id of ['low','reduce']){const e=document.getElementById(id);if(!e.checked)e.click();}
    const local=Date.now.bind(Date);Date.now=()=>local()+3600000;
  });
  const snap=async(label,shot=true)=>{
    const seats=await all(state),[x,y]=seats;
    const skew=Math.abs(x.t-y.t);
    console.log(label,x.t.toFixed(2),Math.round(skew*1000),x.snow?.step,x.fetch?.stage,x.chats?.[0]?.text);
    assert.ok(skew<.15);assert.deepEqual(x.play,y.play);
    for(const s of seats){assert.deepEqual(s.notes,initial.notes);assert.equal(s.revision,initial.revision);}
    if(clay)for(const p of x.poses){
      const q=y.poses.find(v=>v.id===p.id);
      if(!q)continue;
      assert.ok(p.expression&&q.expression,p.id);
      assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.06+skew*11,p.id);
    }
    assert.equal(x.snow.step,y.snow.step);
    if(x.fetch&&y.fetch){
      assert.equal(x.fetch.seat,y.fetch.seat);
      assert.ok(Math.hypot(...['x','y','z'].map(k=>x.fetch.ball[k]-y.fetch.ball[k]))<.045+12*skew);
    }
    if(shot)await all((p,i)=>p.screenshot({path:out+(clay&&label==='carry'?'retrieve':label)+'-'+i+'.jpg',quality:96}));
    report.samples.push({label,skew,seats});
    return seats;
  };
  const ticket=async (p,id)=>{await p.hit('#ticket');await p.hit('#find-'+id);};
  const go=async(p,id)=>{await p.keyboard.press('m');await p.hit('#place-'+id);};
  const waitSnow=async(n)=>bothFor(n=>{const s=corner().residents.scene;return s.snow?.step===n&&s.t>s.snow.busyUntil;},n);
  const bothFor=(fn,arg)=>all(p=>p.waitForFunction(fn,arg,{timeout:15000}));
  const hit=(p,id)=>p.hit('#play-'+id);
  report.samples=[];
  await sleep(800);
  await snap('arrival');
  await all(p=>hit(p,'build'));
  await bothFor(()=>corner().residents.scene.snow?.seats.length===2);
  await sleep(815);
  const helped=await snap('join');
  assert.equal(helped[0].snow.shots.length,2);
  await waitSnow(1);await hit(b,'build');
  await bothFor(()=>corner().residents.scene.snow?.step===2);
  await sleep(1530);await snap('lift');
  await waitSnow(2);await hit(a,'build');await hit(a,'berry');
  await waitSnow(3);await sleep(260);
  const built=await snap('made');
  assert.equal(built[1].snow.choice,'berry');
  await all(p=>hit(p,'throw'));
  await bothFor(()=>corner().residents.scene.snow.shots.filter(s=>!s.back).length===2);
  await sleep(285);
  const throws=await snap('cross');
  assert.equal(new Set(throws[0].snow.shots.map(s=>s.role)).size,2);
  await bothFor(()=>corner().residents.scene.snow.shots.filter(s=>s.back&&s.u>0).length===2);
  await sleep(230);
  await snap('return');
  await all(p=>ticket(p,'dogs'));await sleep(420);
  await hit(a,'fetch');
  await bothFor(()=>corner().residents.scene.fetch?.stage==='throw');
  await snap('toss');
  await b.context().setOffline(true);
  await b.evaluate(()=>window.dispatchEvent(new Event('offline')));
  await a.waitForFunction(()=>!duet().live[1]);await sleep(740);
  await b.context().setOffline(false);
  await b.evaluate(()=>window.dispatchEvent(new Event('online')));
  await bothFor(()=>duet().live.every(Boolean)&&corner().residents.scene.synced);
  await bothFor(()=>corner().residents.scene.fetch?.stage==='carry');
  await sleep(370);
  const carry=await snap('carry');
  assert.equal(carry[1].fetch.role,'spaniel');assert.equal(carry[1].fetch.seat,0);
  await hit(b,'target');await hit(b,'fetch');
  await bothFor(()=>corner().residents.scene.play.relay?.role==='husky');
  await bothFor(()=>corner().residents.scene.fetch?.stage==='drop');await sleep(330);
  await snap('offer');
  await bothFor(()=>corner().residents.scene.fetch?.seat===1);
  await bothFor(()=>corner().residents.scene.fetch?.stage==='pick');
  const picked=await snap('husky');
  assert.equal(picked[0].fetch.role,'husky');assert.equal(picked[0].fetch.seat,1);
  await bothFor(()=>corner().residents.scene.fetch?.stage==='drop');await sleep(290);await snap('second');
  await all(p=>go(p,24));await sleep(490);
  await hit(a,'hello');await bothFor(()=>corner().residents.scene.chats?.[0]?.speaker==='player');
  await sleep(550);await snap('greet');
  await hit(b,'chat');await hit(b,'ask-a');
  await bothFor(()=>corner().residents.scene.chats?.[0]?.reply);
  await sleep(510);
  const greeting=await snap('greeting');
  assert.ok(greeting[1].chats[0].queued);
  await bothFor(()=>corner().residents.scene.chats?.[0]?.seat===1);
  await sleep(530);await snap('question');
  await hit(a,'chat');await hit(a,'ask-a1');
  await bothFor(()=>corner().residents.scene.chats?.[0]?.seat===1&&corner().residents.scene.chats[0].reply);
  await sleep(410);
  const spoken=await snap('reply');
  assert.ok(spoken.every(v=>v.chats[0].text===spoken[0].chats[0].text&&v.chatShown==='baker'));
  app.disconnect();
  await bothFor(()=>!duet().connected);
  await bothFor(()=>duet().live.every(Boolean)&&corner().residents.scene.synced);
  await bothFor(()=>corner().residents.scene.chats?.[0]?.choice==='a1');
  await sleep(610);
  const final=await snap('follow');
  assert.equal(final[1].chats[0].seat,0);
  await all(p=>go(p,23));await sleep(360);
  await hit(b,'hello');await bothFor(()=>corner().residents.scene.chats.some(s=>['post','lantern'].includes(s.role)));
  await sleep(410);await snap('street');
  await all(p=>ticket(p,'kids'));
  await sleep(550);await snap('home',false);
  report.maxSkew=Math.round(1000*Math.max(...report.samples.map(s=>s.skew)));
});
