import {run,out,sleep} from './device-edge.js';
import {snowDay} from '../scripts/try-t16.js';
import assert from 'node:assert/strict';

assert.ok(process.argv.includes('--t16'));
const quick=(p,id)=>p.evaluate(id=>document.getElementById(id).click(),id);
const frame=p=>p.evaluate(()=>{
  const c=corner(),{scene,visible}=c.residents;
  const {t,street,lines,bubble,kids,dogs,body,head,shot,visits,waves,cat,dogTime}=scene;
  return {place:c.place,t,street,lines,bubble,kids,dogs,body,head,shot,visits,waves,cat,dogTime,
    actors:visible.filter(v=>!v.id.startsWith('robin-')).map(({id,x,z,yaw,walk,reply,visit,rest,action})=>
      ({id,x,z,yaw,walk,reply,visit,rest,action})),catPose:c.catPose.position,low:c.low,reduce:c.reduce,
    notes:duet().notes,revision:duet().revision};
});
await run({scenario:'pair',fixture:()=>snowDay().data,delay:32},async({open,report,all,both,app})=>{
  const a=await open({width:1440,height:810,touch:false});
  const initial=await frame(a);
  const b=await open({width:390,height:844});
  await both(()=>duet().live.every(Boolean)&&corner().residents.scene.synced);
  await b.evaluate(()=>{
    for(const id of ['low','reduce']){
      const q=document.getElementById(id);
      if(!q.checked)q.click();
    }
    // A clock on the second device set six hours ahead must not drive NPCs.
    const wall=Date.now.bind(Date);Date.now=()=>wall()+21600000;
  });
  report.pairs=[];
  const enter=async sel=>{
    await all(async p=>{await p.hit('#ticket');await p.hit('#find-'+sel);});
    await sleep(520);
  };
  async function compare(label,ids,screen=false){
    const seats=await all(frame);
    const [l,r]=seats,skew=Math.abs(l.t-r.t);
    console.log(label,l.place,r.place,l.t.toFixed(3),r.t.toFixed(3),'skew',Math.round(skew*1000),l.kids,l.dogs,l.street);
    assert.ok(skew<.155);
    for(const s of seats)assert.deepEqual(s.notes,initial.notes);
    assert.deepEqual(l.visits,r.visits);assert.deepEqual(l.waves,r.waves);
    for(const id of ids){
      const [u,v]=seats.map(s=>s.actors.find(m=>m.id===id));
      assert.ok(u&&v,id);
      assert.ok(Math.hypot(u.x-v.x,u.z-v.z)<.03+3*skew,id);
    }
    report.pairs.push({label,skew,seats});
    if(screen)await all((p,i)=>p.screenshot({path:out+label+'-'+i+'.jpg',quality:95}));
    return seats;
  }
  await sleep(1050);
  const arrivals=await compare('late',['child','pippin','spaniel','husky'],true);
  assert.ok(arrivals[0].t>5&&arrivals[1].low&&arrivals[1].reduce);
  assert.equal(arrivals[0].place,21);
  assert.notEqual(arrivals[0].low,arrivals[1].low);
  await a.waitForFunction(()=>{const q=corner().residents.scene.shot;return q&&q.u>.23&&q.u<.48;});
  const ball=await compare('ball',['child','pippin'],true);
  assert.ok(ball.every(v=>v.shot&&v.shot.index===ball[0].shot.index&&v.shot.u>0&&v.shot.u<1));
  await enter('dogs');
  await a.waitForFunction(()=>{const t=corner().residents.scene.dogTime;return t>3.6&&t<8||t>13.6&&t<18;});
  await compare('run',['spaniel','husky'],true);
  const target=await a.evaluate(()=>corner().residents.visible.find(v=>v.id==='husky').pixel);
  await a.mouse.click(target.x,target.y);
  await both(()=>corner().residents.visible.some(v=>v.id==='husky'&&v.reply>.6));
  const wave=await compare('pat',['spaniel','husky']);
  assert.ok(wave.every(v=>v.waves.husky.seat===0));
  await quick(b,'place-10');await sleep(450);assert.equal((await frame(b)).place,10);
  await quick(a,'meet-spaniel');
  await a.waitForFunction(()=>!!corner().residents.scene.visits?.spaniel,null,{timeout:4000});
  await sleep(750);await quick(b,'place-22');await sleep(320);
  const call=await compare('approach',['spaniel','husky']);
  assert.ok(call.every(s=>s.actors.find(v=>v.id==='spaniel').visit));
  await b.context().setOffline(true);
  await b.evaluate(()=>window.dispatchEvent(new Event('offline')));
  await a.waitForFunction(()=>!duet().live[1]);await sleep(1200);
  await b.context().setOffline(false);
  await b.evaluate(()=>window.dispatchEvent(new Event('online')));
  await both(()=>duet().live.every(Boolean)&&corner().residents.scene.synced);
  await sleep(700);
  await both(()=>corner().residents.visible.some(v=>v.id==='spaniel'&&v.rest));
  const rejoin=await compare('reconnect',['spaniel','husky'],true);
  assert.deepEqual(rejoin[1].visits.spaniel,call[0].visits.spaniel);
  await quick(a,'place-22');
  await both(()=>corner().residents.scene.dogs!=='visit');
  await sleep(530);
  await compare('resume',['spaniel','husky']);
  await enter('chat');
  await all(p=>quick(p,'place-23'));
  await a.waitForFunction(()=>{const t=corner().residents.scene.t%42;return t>4.6&&t<5.2||t>7.6&&t<8.6||t>10.9&&t<11.8;});
  const chat=await compare('chat',['post','lantern'],true);
  assert.ok(chat.every(s=>s.bubble&&s.lines[0]?.text===chat[0].lines[0]?.text));
  await all(p=>quick(p,'place-24'));
  await a.waitForFunction(()=>{const t=corner().residents.scene.t%42;return t>19.8&&t<21;});
  const bakery=await compare('bakery',['post','baker'],true);
  assert.ok(bakery.every(s=>s.bubble&&s.lines[0]?.text===bakery[0].lines[0]?.text));
  await all(p=>quick(p,'place-19'));await sleep(330);
  await quick(a,'activity');await sleep(2050);
  const cats=await compare('cat',[]);
  assert.ok(cats[1].cat>0&&cats[0].cat===cats[1].cat);
  assert.ok(Math.hypot(...cats[0].catPose.map((x,i)=>x-cats[1].catPose[i]))<.08);
  app.disconnect();
  await both(()=>!duet().connected);
  await both(()=>duet().live.every(Boolean)&&corner().residents.scene.synced);
  await enter('kids');
  const back=await compare('bothBack',['child','pippin']);
  assert.ok(back[0].t>cats[0].t);
  // Check the opposite orientation and the other viewing spot.
  await a.setViewportSize({width:390,height:844});
  await b.setViewportSize({width:1280,height:720});
  await sleep(510);
  await all(p=>quick(p,'place-21'));await sleep(610);
  await compare('swap',['child','pippin'],true);
  await all(p=>quick(p,'place-22'));await sleep(650);
  await compare('swapDogs',['spaniel','husky'],true);
  report.maxSkewMs=Math.round(Math.max(...report.pairs.map(p=>p.skew))*1000);
});
