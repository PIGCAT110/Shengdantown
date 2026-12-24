import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {setTimeout as sleep} from 'node:timers/promises';
import {chromium} from 'playwright-core';
import {serve} from '../server/t04.js';
import {flagAt,hazards,lateral} from '../src/story/descent.js';

// Two fresh profiles. Only normal UI actions and the game's read-only status
// are used. Never copy a real ticket, room id or letter into the report.
const out='tmp/t39/trip/';
mkdirSync(out,{recursive:true});
const app=await serve({recital:true,port:0,path:':memory:'});
const browser=await chromium.launch({channel:'msedge',headless:true});
const start=Date.now(),pages=[],errors=[];
const report={sha256:createHash('sha256').update(readFileSync('output/雪松镇-T26.html')).digest('hex'),
  browser:browser.version(),events:[],errors};
const save=()=>writeFileSync(out+'trip.json',JSON.stringify(report,null,2));
function log(step,detail){
  const t=Math.round((Date.now()-start)/100)/10;
  report.events.push({t,step,detail});save();console.log(t,step,detail??'');
}
async function open(url,name){
  const p=await browser.newPage({viewport:{width:1280,height:720}});
  pages.push(p);p.setDefaultTimeout(14500);
  p.cdp=await p.context().newCDPSession(p);
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,500));});
  p.on('console',m=>{if(/WebGL: INVALID|Shader Error|CONTEXT_LOST/.test(m.text()))errors.push(m.text().slice(0,200));});
  p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(app.url))errors.push('external');});
  p.on('websocket',ws=>ws.on('framereceived',e=>{
    const m=JSON.parse(e.payload);
    if(m.state)p.state=m.state;
    if(m.pocket)p.state.pocket=m.pocket;
    if(m.animation)p.anim=m.animation;
    if(m.error||m.type==='error')errors.push(m.error||m.code);
  }));
  await p.goto(url);await p.fill('#nickname',name);await p.click('#enter');
  await p.waitForFunction(()=>window.duet?.().connected&&window.corner?.().frames>4,null,{timeout:60000});
  await p.waitForFunction(()=>!document.querySelector('#arrival31'),null,{timeout:20000});
  return p;
}
const all=f=>Promise.all(pages.map(f));
const both=(f,timeout=22000)=>all(p=>p.waitForFunction(f,null,{timeout}));
const hit=async(p,id,ms=350)=>{await p.click(id);if(ms)await sleep(ms);};
const pair=(id,ms)=>all(p=>hit(p,id,ms));
const snap=(name,p=pages[0])=>p.screenshot({path:out+name+'.jpg',quality:93});
const book=(p,k)=>hit(p,'#book [data-do="'+k+'"]:visible',550);
async function until(f,ms=10000){
  const end=Date.now()+ms;
  while(!f()){
    if(Date.now()>end)throw Error('timeout '+String(f));
    await sleep(30);
  }
}
async function invite(){
  await hit(pages[0],'#do31',1000);await hit(pages[1],'#ask32 [data-job=yes]',1550);
}
async function bake(a,b){
  await invite();
  const r=()=>a.state.festival.rounds.bake;
  for(let n=0;n<3;n++){
    for(let i=0;i<2;i++){await all(p=>p.keyboard.press('e'));await sleep(910);}
    await sleep(660);
    for(const [i,v] of r().targets[n].entries()){
      for(let k=0;k<Math.abs(v);k++){
        await pages[i].keyboard.press(i?v>0?'ArrowDown':'ArrowUp':v>0?'ArrowRight':'ArrowLeft');await sleep(310);
      }
    }
    if(!n)await snap('bakery');
    await until(()=>a.anim?.tempo?.bar>.40&&a.anim.tempo.bar<.5);
    await all(p=>p.keyboard.press('e'));await sleep(1420);
    assert.equal(r()?.count,n+1);
  }
  await hit(a,'[data-job=eye1]',700);await hit(b,'[data-job=eye2]',200);
  for(let j=0;j<3;j++){
    await until(()=>a.anim?.glaze>=1080&&a.anim.glaze<1300);
    await all(p=>p.keyboard.press('e'));await sleep(160);
  }
  await until(()=>a.state.festival.stamps.length===1);await sleep(1750);
  log('姜饼开店',a.state.festival.stamps);
}
async function sled(a,b){
  await invite();
  const r=()=>a.state.festival.rounds.sled;
  await b.keyboard.down('w');
  let key,gates=0,brake=false;
  const deadline=Date.now()+70000;
  try{
    while(r()&&Date.now()<deadline){
      const round=r(),f=a.anim,m=f.metres||0;
      if(round.count!==gates){gates=round.count;log('过门',gates);}
      if(m>178&&!brake){brake=true;await b.keyboard.press('Space');}
      const g=flagAt(round,round.count);
      const o=hazards.find(obj=>obj.d>m-1.95&&obj.d-m<25&&obj.d<g);
      const time=f.runMs+(o?Math.max(0,(o.d-m)*1000/Math.max(5,f.speed||0)):0);
      const x=o?(lateral(o,time)>0?-.84:.84):round.course[round.count]*.74;
      const shift=x-(f.lane||0)-(f.spin||0)*.129;
      const next=Math.abs(shift)<.135?null:shift>0?'d':'a';
      if(next!==key){
        if(key)await a.keyboard.up(key);
        if(next)await a.keyboard.down(next);
        key=next;
      }
      await sleep(42);
    }
  }finally{if(key)await a.keyboard.up(key);await b.keyboard.up('w');}
  await until(()=>a.state.festival.stamps.length===2);
  log('雪橇抵达',a.state.festival.stamps);await sleep(2000);
}
async function wire(a){
  await invite();const r=()=>a.state.festival.rounds.wire;
  async function approach(p){
    if(await p.isVisible('#focus32'))await p.keyboard.press('e');
    await p.waitForFunction(()=>document.querySelector('#focus32').hidden);
    await sleep(720);
    if((await p.innerText('#ctrl32')).includes('放线')){await p.keyboard.press('r');await sleep(640);}
  }
  for(let j=0;j<5;j++){
    const [i]=r().pattern[j],p=pages[i];
    await approach(p);await p.keyboard.press('e');await sleep(740);
    assert.equal(r().path.length,j+1);
  }
  await all(approach);await snap('wire');
  for(const p of pages){await p.keyboard.press('e');await sleep(740);}
  await until(()=>a.state.festival.stamps.length===3);
  await sleep(2200);log('牵灯接合',a.state.festival.stamps);
}
async function memory(p){
  await p.cdp.send('HeapProfiler.collectGarbage');
  return {...await p.evaluate(()=>({memory:corner().memory,voices:corner().audio.live,scenes:townMeter().scenes,
    position:corner().position,mode:corner().mode})),heap:await p.cdp.send('Runtime.getHeapUsage'),dom:await p.cdp.send('Memory.getDOMCounters')};
}
try{
  const a=await open(app.url,'初雪');
  await snap('arrival');await hit(a,'#ticket');
  const url=await a.getAttribute('#another','href');await hit(a,'#close');
  const b=await open(url,'冬青');
  await both(()=>duet().live.every(Boolean));log('双座入镇');
  for(const [j,n] of [1,3,4,3,2,1].entries()){
    const p=j<3?a:b;await p.keyboard.press('Digit'+n);
    await p.waitForFunction(k=>!corner().active&&!duet().pending&&duet().notes.length===k,j+1);
    await sleep(410);
  }
  await both(()=>duet().notes.length===6);
  const notes=a.state.notes.map(n=>n.bell);
  log('六音合奏',notes);await sleep(1350);
  await hit(a,'#do31',1000);await hit(a,'#commit',800);
  await hit(b,'#do31',800);await hit(b,'#commit');
  await both(()=>yard().version===1&&!yard().busy);
  await pair('#finishBuild',1300);log('双签建店');
  await bake(a,b);await sled(a,b);
  await pair('#do31',800);
  await all(async(p,i)=>{
    await p.selectOption('#to',i?'ice':'station');
    await p.selectOption('#gift',p.state.memories.photos.find(x=>x.kind===(i?'station':'opening')).id);
    await p.fill('#noteText',i?'一起去听雪吧。':'记得第一炉姜饼吗？');
    await p.waitForSelector('#exposure:visible');await book(p,'post');
    await until(()=>p.state.pocket.out?.status==='sent');await book(p,'close');
  });
  log('互寄带图信件');await sleep(1000);await wire(a);
  await hit(a,'#do31',900);await hit(b,'#do31');
  await both(()=>eve().deck.every(Boolean));
  await hit(a,'#tug',1100);await hit(b,'#tug');
  await both(()=>eve().playing);await sleep(6000);await snap('bells');
  await both(()=>eve().phase==='night',32000);log('钟楼点灯');await sleep(2300);await snap('night');
  await pair('#do31',820);await all(p=>book(p,'guide'));await all(p=>book(p,'lead'));
  await both(()=>!corner().changing);await sleep(1750);await pair('#do31',950);
  await all(p=>book(p,'read'));await all(p=>p.waitForSelector('#exposure:visible'));
  await until(()=>pages.every(p=>p.state.pocket.inbox?.status==='read'));
  await all(p=>book(p,'close'));log('按线索双向拆信');
  await pair('#do31',900);await both(()=>document.querySelector('#dispatch').open);
  await all(async(p,i)=>{
    await p.selectOption('#preference',p.state.memories.photos.find(o=>o.kind===(i?'opening':'station')).id);
    await p.waitForSelector('#still img:visible');
  });
  await hit(a,'#punchIn',950);await hit(b,'#punchIn');await both(()=>ride().playing);
  log('选照、检票与发车',a.state.ride.plan.shots.map(s=>s.kind));
  const pass=t=>a.waitForFunction(k=>ride().seconds>=k,t,{timeout:65000});
  await pass(14);await snap('train');await hit(a,'#shoot');await hit(b,'#whistle');
  await pass(62);await snap('fireworks');await both(()=>reveal().waiting,47000);
  const trip=await a.evaluate(()=>ride().counts);
  assert.ok(trip.photos>=1&&trip.fireworks>=1);log('环镇回站',trip);
  await hit(a,'#snowPearl');await sleep(8500);await snap('reveal');
  await sleep(16000);await snap('globe');
  await both(()=>keepsake().opened&&keepsake().saved,35000);
  for(const p of pages)assert.deepEqual(await p.evaluate(()=>reveal().notes.map(n=>n.bell)),notes);
  await sleep(2100);await snap('title');log('两席回奏一致并封存首夜',notes);
  await hit(a,'#shake');await both(()=>keepsake().shakes===1);
  await hit(a,'#makeCard');await a.waitForSelector('#exportCard:enabled');
  const download=a.waitForEvent('download');await hit(a,'#exportCard');
  await (await download).saveAs(out+'postcard.png');
  const card=readFileSync(out+'postcard.png');assert.deepEqual([card.readUInt32BE(16),card.readUInt32BE(20)],[1650,1320]);
  await hit(a,'#cardDesk header button');log('完整水晶球明信片导出');
  report.returns=[];
  for(let j=0;j<4;j++){
    await pair('#enterTown');await both(()=>keepsake().town);
    await pair('#ticket');await pair('#toBell');await sleep(1450);
    report.returns.push(await all(memory));log('回镇',j);
    if(j<3){await pair('#way');await both(()=>keepsake().opened&&!keepsake().town);await sleep(900);}
  }
  await all(p=>p.reload());await both(()=>window.keepsake?.().opened&&keepsake().saved,65000);
  log('原票刷新重见首夜');assert.deepEqual(errors,[]);report.pass=true;save();
}catch(e){
  await all(async(p,i)=>{
    await snap('failure'+i,p).catch(()=>{});
    console.log(i,await p.evaluate(()=>document.body.innerText.slice(-470)).catch(()=>null));
  });
  save();throw e;
}finally{await browser.close();await app.close();}
