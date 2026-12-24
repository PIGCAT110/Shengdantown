import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,mkdirSync,mkdtempSync,writeFileSync,copyFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {chromium} from 'playwright-core';
import {serve} from '../server/t04.js';
import {archive} from '../server/rooms.js';
import walk from './walk.cjs';

const record=process.argv.includes('--record'),out=record?'evidence/T06/':'tmp/festival/';
const file='output/雪松镇-T06.html',hash=name=>createHash('sha256').update(readFileSync(name)).digest('hex');
const log={date:new Date().toISOString(),sha256:hash(file),delayMs:45,browsers:[],screens:[],clips:[],states:[],controls:[],errors:[],external:0};
mkdirSync(out,{recursive:true});mkdirSync('tmp',{recursive:true});
const path=resolve(mkdtempSync(resolve('tmp','prep-')),'town.sqlite');
const start=port=>serve({path,port,delay:log.delayMs,festival:true});
let server=await start(0);
const browsers=[],windows=[],captures=[],wait=ms=>new Promise(ok=>setTimeout(ok,ms));
async function setup(url,seat){
  const browser=await chromium.launch({channel:'msedge',headless:true});
  browsers.push(browser);log.browsers.push(browser.version());
  const p=await browser.newPage({viewport:{width:1280,height:760},hasTouch:true,deviceScaleFactor:1});
  windows.push(p);p.setDefaultTimeout(14000);
  p.on('pageerror',e=>{log.errors.push(e.message);console.error(e.stack?.slice(0,420));});
  p.on('console',m=>{if(/WebGL: INVALID|Shader Error/.test(m.text()))log.errors.push(m.text().slice(0,120));});
  p.on('request',q=>{if(/^https?:/.test(q.url())&&!q.url().startsWith(server.url))log.external++;});
  p.on('websocket',ws=>{
    ws.on('framereceived',evt=>{
      const m=JSON.parse(evt.payload);
      if(m.state?.festival)p.f=m.state.festival;
      if(m.animation)p.anim=m.animation;
      if(m.type==='festival'&&m.error){console.log('seat',seat,m.error);log.errors.push(m.error);}
    });
  });
  await p.goto(url);await p.fill('#nickname',seat?'阿岚':'小满');await p.click('#enter');
  await p.waitForFunction(()=>window.yard&&duet().connected&&corner().frames>4);
  return p;
}
async function check(fn,tag,ms=12000){
  const start=Date.now();
  while(!fn()){
    if(Date.now()-start>ms)throw Error('timeout '+tag);
    await wait(45);
  }
}
const both=(fn,tag)=>check(()=>windows.every(p=>fn(p.f)),tag);
const pause=ms=>wait(record?ms:Math.min(ms,220));
const by=(op,arg)=>'[data-op="'+op+'"]'+(arg==null?'':'[data-arg="'+arg+'"]');
const act=(p,op,arg)=>p.click('#market '+by(op,arg)+':visible');
async function snap(p,id){
  await wait(165);
  await p.screenshot({path:out+id+'.jpg',quality:92});log.screens.push(id);
}
async function recordPair(name){
  if(record)for(const [idx,p] of windows.entries()){
    const tag=name+'-'+(idx?'b':'a'),end=await walk.capture(p,'T06-'+tag,p.viewportSize());
    captures.push(async()=>{
      const {tmp,...clip}=await end();const path=out+tag+'.webm';
      copyFileSync(tmp,path);log.clips.push({name:tag,...clip,sha256:hash(path)});
    });
  }
}
async function finish(){await Promise.all(captures.splice(0).map(fn=>fn()));}
async function event(label){
  await both(f=>JSON.stringify(f)===JSON.stringify(a.f),label);assert.deepEqual(a.f,b.f);
  const p=await Promise.all(windows.map(w=>w.evaluate(()=>({seat:duet().seat,revision:duet().revision,
    place:corner().place,version:yard().version,shop:yard().items[0],mode:corner().mode,
    notes:duet().notes.map(n=>n.bell),live:duet().live}))));
  assert.deepEqual(p[0].shop,p[1].shop);
  const {balance,stamps,rounds,route,ledger,unlocks,sparks}=a.f;
  log.states.push({label,balance,stamps,rounds,route,ledger,unlocks,sparks,p});
  console.log(label,balance,stamps,...p.map(z=>z.revision));
}
async function meet(kind){
  await act(a,'start',kind);
  await both(f=>f.offer?.kind===kind,'invite '+kind);
  await act(b,'yes');
  await both(f=>f.active?.kind===kind,'meet '+kind);
  await pause(600);
}
async function size(p,width,height,id){
  await p.setViewportSize({width,height});await wait(420);
  const layout=await p.evaluate(()=>{
    const d=document.getElementById('market'),o=d.getBoundingClientRect(),cn=document.getElementById('board').getBoundingClientRect();
    return {width:d.scrollWidth-d.clientWidth,more:d.scrollHeight-d.clientHeight,rect:[o.x,o.y,o.width,o.height],
      board:[cn.x,cn.y,cn.width,cn.height],buttons:Array.from(d.querySelectorAll('button')).filter(n=>n.clientHeight).map(n=>{
        const {x,y,width:w,height:h}=n.getBoundingClientRect();
        return [n.textContent,w,h,n.contains(document.elementFromPoint(x+w/2,y+h/2))];
      })};
  });
  log.controls.push({id,...layout});
  const miss=layout.buttons.filter(c=>c[1]<43.9||c[2]<43.9||!c[3]);
  console.log(id,layout.width,layout.more,'miss',miss);
  assert.ok(layout.width<=1);await snap(p,id);assert.equal(miss.length,0);
}
const ready=p=>p.waitForFunction(()=>!yard().busy&&!corner().changing);
async function clickBoard(p,x,y){
  const r=await p.locator('#board').boundingBox();
  await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/500);
}
async function shop(){
  await a.waitForFunction(()=>duet().phase==='duet');
  await b.click('#assist');await a.waitForFunction(()=>duet().notes.length===3);await a.click('#assist');
  for(const p of windows)await p.waitForSelector('#ticketGames',{state:'visible'});
  await snap(a,'six');await a.click('#ticketGames');await snap(a,'album');await act(a,'build');
  await b.click('#close');await ready(a);
  await a.click('[data-kind=shop]');await a.waitForFunction(()=>yard().previews[0]&&!yard().busy&&!corner().changing);
  await a.click('#commit');await b.waitForFunction(()=>yard().previews[0]?.offer);
  await b.click('#seeOther');await ready(b);await b.click('#commit');
  for(const p of windows)await p.waitForFunction(()=>yard().version===1&&!yard().busy);
  await event('店址双签');await wait(2600);await snap(a,'site');
  await a.click('#finishBuild');await b.click('#finishBuild');await ready(a);
  await a.keyboard.press('m');await a.click('#place-17');
  await a.waitForFunction(()=>corner().place===17&&!corner().changing);
  if(await a.evaluate(()=>corner().mode!=='first'))await a.keyboard.press('v');
  await ready(a);await wait(420);await snap(a,'plaza-before');
  await b.keyboard.press('m');await b.click('#place-11');
  await b.waitForFunction(()=>corner().place===11&&!corner().changing);
  assert.notEqual(await b.evaluate(()=>corner().pose.action),'ice');
  await snap(b,'boots');await a.click('#prep');await act(a,'start','bake');await b.click('#prep');await snap(b,'invite');
  await act(b,'yes');await both(f=>f.active?.kind==='bake','oven');
}
async function cookies(){
  await size(a,844,390,'bake-wide');await size(a,390,844,'bake-tall');
  await a.setViewportSize({width:1280,height:760});await wait(350);
  await recordPair('bake');await snap(a,'oven');await snap(b,'mould');
  await a.keyboard.press('ArrowLeft');await both(f=>f.rounds.bake.axis[0]===-1,'left');
  await a.keyboard.press('ArrowLeft');await b.keyboard.press('ArrowDown');
  await both(f=>f.rounds.bake.count===1,'first');
  await clickBoard(b,544,103);await pause(500);await clickBoard(a,544,103);
  await both(f=>f.rounds.bake.count===2,'second');
  await snap(a,'cookies');await act(a,'back');await both(f=>!f.active,'pause');
  await event('带两块饼干暂停');await a.click('#prep');await snap(a,'pause');await meet('bake');
  await act(a,'snap');await pause(450);await act(b,'snap');await both(f=>f.rounds.bake.count===3,'baked');
  await act(a,'eye',1);await pause(740);await snap(b,'frosting');await act(b,'eye',2);
  await both(f=>f.balance===1,'shop open');await pause(680);await event('开店');
  await snap(a,'warm');await finish();
  await act(a,'tour','bake');await act(b,'album');
  await a.waitForFunction(()=>corner().place===5&&corner().mode==='first'&&!corner().changing);
  await wait(520);await snap(a,'sign');await a.click('#prep');
}
async function pass(){
  await meet('sled');await act(a,'spend');await act(a,'pass');
  await both(f=>f.offer?.action==='pass','pass');await snap(b,'pass');await act(b,'cancel');
  await both(f=>!f.offer,'撤回');assert.equal(a.f.balance,1);
  await act(b,'spend');await act(b,'pass');await act(a,'yes');
  await both(f=>f.balance===0,'ice');await event('用卡送鞋');
  await b.waitForFunction(()=>corner().pose.action==='ice');
  await act(a,'album');await act(b,'album');
}
async function lights(){
  await meet('wire');
  await size(a,844,390,'hooks-wide');await a.tap(by('walk','snow'));
  await both(f=>f.rounds.wire.tips[0]==='snow','snow');
  await size(a,390,844,'hooks-tall');await a.tap(by('slack'));
  await both(f=>f.rounds.wire.cord[0]>6,'slack');
  await a.setViewportSize({width:1280,height:760});await wait(350);
  await recordPair('wire');
  await snap(a,'snow');await act(a,'hang');await both(f=>f.rounds.wire.path.length===1,'hook');
  await pause(630);await act(a,'undo');await both(f=>!f.rounds.wire.path.length,'undo');
  await act(a,'walk','left');await pause(600);await act(a,'hang');
  await act(b,'walk','right');await pause(600);await act(b,'slack');await act(b,'hang');
  await both(f=>f.rounds.wire.path.length===2,'pegs');await clickBoard(a,400,411);
  await pause(760);await act(a,'hang');await snap(b,'hanging');
  await act(b,'walk','join');await pause(650);await act(b,'plug');
  await act(a,'walk','join');await pause(870);await snap(a,'plug');await act(a,'plug');
  await both(f=>f.stamps.length===3,'three');await pause(820);await event('灯串接合');await finish();
  assert.deepEqual(a.f.route.map(a=>a.hook),['left','right','snow']);
  await act(a,'tour','wire');await act(b,'album');
  await a.waitForFunction(()=>corner().place===17&&!corner().changing);
  await wait(360);await snap(a,'plaza');await a.click('[data-time="2"]');await wait(2200);await snap(a,'night');
  await a.click('#prep');await snap(a,'stamps');await act(a,'fire',0);await act(b,'yes');
  await both(f=>f.balance===0,'fire');await event('兑换猫爪');await act(a,'album');await act(b,'album');
  await a.click('#history summary');await snap(a,'ledger');await a.click('#history summary');
  assert.deepEqual(a.f.ledger.map(e=>e.balance),[1,0,1,0]);
}
async function hold(p){const e=await p.locator(by('go')).boundingBox();assert.ok(e);await p.mouse.move(e.x+e.width/2,e.y+18);await p.mouse.down();}
async function drive(n,side){
  const [points,driver]=a.f.rounds.sled.switcher?[b,a]:[a,b];
  await act(points,'turn',side);await both(f=>f.rounds.sled.turn===side,'turn');
  await hold(driver);
  await check(()=>!a.f.active||a.f.rounds.sled.count>n||a.f.rounds.sled.crashed,'downhill');
  await driver.mouse.up();await pause(520);
}
async function sled(){
  await meet('sled');await size(b,390,844,'drive-tall');await size(b,844,390,'drive-wide');
  await b.setViewportSize({width:1280,height:760});await wait(360);
  await recordPair('sled');await act(a,'sign');await snap(a,'signpost');
  await drive(0,-1);assert.equal(a.f.rounds.sled.count,1);
  await drive(1,-1);assert.ok(a.f.rounds.sled.crashed);await snap(b,'crash');
  await act(a,'swap');await act(b,'yes');await both(f=>f.rounds.sled.switcher===1,'swap');
  await event('第二弯换手');await snap(a,'swap');
  await a.context().setOffline(true);
  await b.waitForFunction(()=>!duet().live[0]);
  await pause(900);await snap(b,'waiting');
  const then=performance.now();
  await a.context().setOffline(false);
  for(const p of windows)await p.waitForFunction(()=>duet().live.every(Boolean)&&duet().connected);
  log.networkMs=Math.round(performance.now()-then);
  await both(f=>!f.active,'wait');await a.click('#prep');await event('断网回座');await meet('sled');
  await act(b,'slow');await act(b,'turn',1);await hold(a);await wait(930);await a.mouse.up();await act(a,'brake');
  await wait(250);const stop=a.anim.dist;await pause(700);assert.equal(a.anim.dist,stop);assert.ok(stop>0&&stop<1);
  await snap(a,'brake');await hold(a);await both(f=>f.rounds.sled.count===2,'second bend');await a.mouse.up();
  await event('第三弯存点');await pause(600);
  const port=Number(new URL(server.url).port);await server.close();
  await a.waitForFunction(()=>!duet().connected);
  const since=performance.now();
  server=await start(port);
  for(const p of windows)await p.waitForFunction(()=>duet().connected&&duet().live.every(Boolean));
  log.restartMs=Math.round(performance.now()-since);
  await event('重启原库');assert.equal(a.f.rounds.sled.count,2);assert.deepEqual(a.f.sparks,[0]);
  for(const p of windows)await p.click('#prep');
  await meet('sled');await snap(a,'resume');await drive(2,-1);await both(f=>f.balance===1,'final');
  await event('补玩送鞋');assert.equal(a.f.ledger.at(-1).first,false);await snap(b,'again');await pause(550);await finish();
  await act(b,'tour','sled');await b.waitForFunction(()=>corner().place===11&&!corner().changing&&corner().pose.action==='ice');
  await b.keyboard.down('w');await wait(730);await b.keyboard.up('w');await snap(b,'lake');
}
let a,b;
try{
  a=await setup(server.url,0);await a.click('#ticket');const invite=await a.getAttribute('#another','href');await a.click('#close');
  b=await setup(invite,1);await shop();await cookies();await pass();await lights();await sled();
  const db=archive(path);const saved=db.read(invite.split('=').at(-1));db.close();
  assert.equal(saved.version,3);assert.deepEqual(saved.festival.ledger,a.f.ledger);assert.deepEqual(saved.festival.route,a.f.route);
  assert.equal(saved.festival.unlocks.length,2);assert.equal(saved.festival.balance,1);
  assert.equal(hash(file),log.sha256);assert.deepEqual(log.errors,[]);assert.equal(log.external,0);
  writeFileSync(out+'trip.json',JSON.stringify(log,null,2)+'\n');console.log('passed',log.networkMs,log.restartMs);
}catch(e){
  for(const [n,w] of windows.entries()){
    console.log(n,w.f?.active,w.f?.rounds,await w.locator('#market').innerText({timeout:1900}).catch(()=>''));
    await w.screenshot({path:'tmp/fail-festival-'+n+'.jpg'}).catch(()=>{});
  }
  throw e;
}finally{
  await finish();for(const b of browsers)await b.close();await server.close();
}
