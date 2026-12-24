import {run,out,sleep} from './device-edge.js';
import {togetherNight} from '../scripts/try-t18.js';
import assert from 'node:assert/strict';
assert.ok(process.argv.includes('--t18')||process.argv.includes('--t19')||process.argv.includes('--t20')||(process.argv.includes('--t22')||process.argv.includes('--t21')));
await run({scenario:'duo',fixture:()=>togetherNight().data},async({open,all,both,app,report})=>{
  const a=await open({width:1440,height:810,touch:false}),b=await open({width:390,height:844});
  for(const p of [a,b]){p.setDefaultTimeout(8400);await p.keyboard.press('v');}
  const wait=(p,fn,arg)=>p.waitForFunction(fn,arg,{timeout:9700});
  const act=(p,k)=>p.hit('#pair-'+k);
  const shot=async n=>all((p,i)=>p.screenshot({path:out+n+'-'+i+'.jpg',quality:97}));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const at=(s,p=a)=>wait(p,s=>{const q=corner().pair;return q.active&&q.t-q.state.start>=s;},s);
  report.samples={};
  async function sample(n,kind){
    const q=await all(p=>p.evaluate(()=>{
      const {state:s,t,points,lift,palms,arm}=corner().pair;
      return {t,kind:s?.kind,lead:s?.lead,age:t-s?.start,ticket:s?.ticket,points,lift,arm,
        grip:palms?.every(Boolean)?Math.hypot(...palms[0].map((v,i)=>v-palms[1][i])):null,
        shots:s?.shots?.map(({seat,start,impact,hit})=>({seat,start,impact,hit})),audio:{...corner().audio.pairCues}};
    }));
    const [x,y]=q,delta=Math.abs(x.t-y.t),offset=Math.max(...x.points.map((pt,i)=>dist(pt,y.points[i])));
    console.log(n,x.kind,x.lead,delta.toFixed(3),offset.toFixed(3),x.grip?.toFixed(3));
    assert.equal(x.kind,kind);assert.equal(y.ticket,x.ticket);assert.equal(x.lead,y.lead);
    assert.ok(delta<.35&&offset<.35+delta*2);
    if(kind==='hold'||kind==='five')for(const p of q)assert.ok(Math.abs(p.grip-(kind==='hold'?.142:.116))<.018);
    if(kind==='carry')for(const p of q)assert.ok(p.lift[1-p.lead]>.25&&p.lift[p.lead]===0);
    report.samples[n]={delta,offset,q};
    return x;
  }
  async function invite(k,p=a,accept=true){
    const other=p===a?b:a;
    await p.hit('#pairMenu');if(!accept)await shot('menu');await act(p,k);
    await other.waitForSelector('#pair-accept');
    if(!accept){await shot('invitation');await act(other,'decline');return;}
    await act(other,'accept');await at(0);
  }
  const end=async()=>{await all(p=>wait(p,()=>!corner().pair.state));await sleep(465);};
  await invite('hug',a,false);await end();
  await invite('hug');await at(1.13);await sample('hug','hug');await shot('hug');await end();
  await invite('five',b);await at(.584);await sample('five','five');await shot('five');await end();
  await invite('hold');await at(.88);const h=await sample('hold','hold');await shot('hold');
  await a.keyboard.down('s');await sleep(1430);const w=await sample('walk','hold');await shot('walk');await a.keyboard.up('s');
  assert.ok(dist(h.points[0],w.points[0])>1);
  await sleep(540);await act(a,'swap');await wait(b,()=>corner().pair.state?.lead===1);
  await b.keyboard.down('d');await sleep(1350);const v=await sample('swap','hold');await b.keyboard.up('d');
  assert.equal(v.lead,1);assert.ok(dist(v.points[1],w.points[1])>.65);
  await act(a,'stop');await end();
  await invite('carry');await at(1.21);const c=await sample('carry','carry');await shot('carry');
  await a.keyboard.down('s');await sleep(1520);const d=await sample('ride','carry');await a.keyboard.up('s');
  assert.ok(dist(c.points[0],d.points[0])>.75);await act(b,'stop');await end();
  await invite('snow',b);await at(.33);
  await Promise.all([a.keyboard.press('Space'),act(b,'throw')]);
  await wait(a,()=>corner().pair.state?.shots?.length===2);
  await wait(a,()=>{const q=corner().pair;return q.t>q.state.shots[1].release+.075;});
  await shot('snow');
  await all(p=>wait(p,()=>corner().pair.state?.shots?.filter(v=>v.hit).length===2));
  const hit=await sample('hit','snow');await shot('hit');
  assert.deepEqual(hit.shots,report.samples.hit.q[1].shots);
  await act(a,'stop');await end();
  console.log('cues',hit.audio);
  for(const p of report.samples.hit.q)for(const cue of ['hug','hold','five','carry','boot','step','pack','fly','hit'])assert.ok(p.audio[cue]>0,cue);
  for(const {audio} of report.samples.hit.q){
    for(const k of ['hug','hold','five','carry','down'])assert.equal(audio[k],1,k);
    for(const k of ['pack','fly','hit'])assert.equal(audio[k],2,k);
  }
  await invite('carry',b);await at(1.26);await sample('return','carry');await shot('reverse');
  app.disconnect();await end();
  await both(()=>duet().connected&&duet().live.every(Boolean)&&!corner().pair.active&&corner().residents.scene.synced);
  await all(p=>p.waitForSelector('#pairMenu'));
  await invite('hug',b);await at(1);await sample('reconnected','hug');await end();
  report.rejoined=true;
});
