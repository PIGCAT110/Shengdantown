// A separate real-time run. Never encode video or force GC during sampling.
const {open,launch,assert,delay,spot,stable,time,state,record}=require('./corner-env.cjs');
const uhd=process.argv.includes('--uhd');
function describe(times){
  const sorted=times.slice().sort((a,b)=>a-b);
  const q=k=>sorted[Math.ceil(k*sorted.length)-1],totalMs=times.reduce((s,v)=>s+v,0);
  return {count:times.length,totalMs,fps:1000*times.length/totalMs,p50:q(.5),p95:q(.95),p99:q(.99),
    max:sorted.at(-1),over100:times.filter(v=>v>100).length};
}
(async()=>{
  const browser=await launch();
  try{
    const width=uhd?3840:1920,height=uhd?2160:1080;
    const {goto,p,log,write}=await open(browser,{width,height});
    await goto();assert.deepEqual((await state(p)).size,[width,height]);
    log.sampling=(await state(p)).sampling;
    await p.evaluate(()=>{
      const m=window.trail={active:true,key:'change',intervals:[],samples:[]};
      let last,prior,lastRead=0;
      function sample(t){
        if(!m.active)return;
        if(last!==undefined)m.intervals.push([Math.round((t-last)*1000)/1000,m.key===prior?m.key:'change']);
        if(t-lastRead>=390){
          const s=corner();
          m.samples.push({t,key:m.key,place:s.place,mode:s.mode,pose:s.pose.action,steps:s.steps,seat:s.catPose.seat,
            position:s.position,arm:s.arm,triangles:s.render.triangles,calls:s.render.calls,memory:s.memory});
          lastRead=t;
        }
        prior=m.key;last=t;requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    });
    const mark=key=>p.evaluate(k=>trail.key=k,key);
    async function go(shot,id,mode,light){
      await mark('change');await spot(p,id);
      if((await state(p)).mode!==mode){await p.keyboard.press('v');await stable(p);}
      if((await state(p)).light!==light)await time(p,light);
      assert.equal((await state(p)).mode,mode);await mark(shot);
    }
    const press=k=>p.keyboard.press(k),up=k=>p.keyboard.up(k),down=k=>p.keyboard.down(k);
    await go('chimes',10,'follow',0);await press('2');await stable(p);await delay(record?4200:300);
    await go('walk',0,'follow',0);
    for(let j=0;j<(record?2:1);j++){
      await down('d');await delay(2320);await up('d');
      await down('Shift');await down('a');await delay(1160);await up('a');await up('Shift');
      await delay(870);
    }
    await go('kitten',19,'first',0);await press('c');await delay(5170);
    await press('v');await delay(4080);
    const greeting=await state(p);
    assert(greeting.catPose.seat>.99&&greeting.pose.pelvis[1]<.4);
    await down('s');await delay(1080);await up('s');await delay(880);
    const release=await state(p);
    assert(release.pose.pelvis[1]>.54&&Math.abs(release.yaw-greeting.yaw)<.02);
    log.greeting={greeting,release};
    await go('skate',11,'follow',1);await down('w');await delay(1200);
    await down('a');await delay(1050);await up('a');
    await down('d');await delay(1400);await up('d');
    await delay(900);await up('w');await delay(record?3930:440);
    await go('ski',18,'follow',0);
    await p.mouse.move(1060,430);await p.mouse.down();await p.mouse.move(750,406,{steps:18});await p.mouse.up();
    await down('w');await delay(1750);await down('Shift');await delay(550);
    for(const k of ['a','d','d','a','a','d']){await down(k);await delay(723);await up(k);}
    await up('Shift');await up('w');await down('s');await delay(1450);await up('s');await delay(1260);
    await go('woods',12,'follow',1);await down('w');await delay(2520);await up('w');await delay(record?3190:460);
    await go('bake',15,'follow',1);await delay(record?3980:420);
    await go('tower',16,'follow',2);await delay(record?7120:410);
    await go('station',10,'first',0);await delay(record?2500:610);
    const r=await p.evaluate(()=>{trail.active=false;return trail;});
    const samples=r.samples;
    for(const pose of ['walk','run','ice','ski'])assert(samples.some(s=>s.pose===pose),pose);
    assert(samples.some(s=>s.key==='kitten'&&s.seat===0));
    const back=await state(p);assert.equal(back.strikes,1);assert(!back.low&&!back.lightPreview);
    log.data=r;log.scenes={};log.timing=describe(r.intervals.map(a=>a[0]));
    for(const key of new Set(r.intervals.map(a=>a[1])))log.scenes[key]=describe(r.intervals.filter(a=>a[1]===key).map(a=>a[0]));
    if(record)assert(log.timing.totalMs>60000);
    write(uhd?'winter-cost-uhd':'winter-cost');console.log(log.timing);console.table(log.scenes);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
