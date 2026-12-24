import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PerspectiveCamera,Vector3} from 'three';
import {serve} from '../server/t04.js';
import {brew,jumpPlan,recipe} from '../src/fair/challenge.js';
import {linkPath} from '../src/fair/rules.js';

const out=process.argv.includes('--record')?'evidence/T42/solo':'tmp/t42/solo';
mkdirSync(out,{recursive:true});
const app=await serve({recital:true,path:':memory:',port:0});
const browser=await chromium.launch({channel:'msedge',headless:true});
const desktop={width:1280,height:720},phone={width:390,height:844};
const p=await browser.newPage({viewport:desktop,hasTouch:true});
const log={browser:browser.version(),sha256:createHash('sha256').update(readFileSync('output/雪松镇-T26.html')).digest('hex'),checks:[],shots:[],results:[],errors:[]};
const actions=[];
let room;
p.setDefaultTimeout(7000);
p.on('pageerror',e=>{console.log(e.stack);log.errors.push(e.message);});
p.on('console',m=>{if(/WebGL: INVALID|Shader Error/.test(m.text()))log.errors.push(m.text().slice(0,180));});
p.on('websocket',ws=>{
  ws.on('framereceived',e=>{const m=JSON.parse(e.payload);if(m.state)room=m.state;});
  ws.on('framesent',e=>{const m=JSON.parse(e.payload);if(m.type==='festival')actions.push(m.op);});
});
const wait=ms=>p.waitForTimeout(ms);
const check=s=>{log.checks.push(s);console.log(s);};
const read=()=>p.evaluate(()=>corner('fair').fair);
const key=(k,delay=20)=>p.keyboard.press(k,{delay});
const button=k=>p.locator('#doing32 [data-job='+k+']').first();
async function snap(name){
  await wait(160);
  const probe=await p.evaluate(()=>{
    const collisions=[...document.querySelectorAll('#doing32 button,#menu42[open] button')].filter(b=>b.offsetWidth).filter(el=>{
      const {x,y,width,height}=el.getBoundingClientRect();
      return x<0||y<0||x+width>innerWidth+1||y+height>innerHeight+1||!el.contains(document.elementFromPoint(x+width/2,y+height/2));
    }).map(b=>b.innerText);
    return {size:[innerWidth,innerHeight],collisions,title:document.getElementById('task32')?.innerText};
  });
  log.shots.push({name,...probe});
  await p.screenshot({path:out+'/'+name+'.jpg',quality:91});
  assert.deepEqual(probe.collisions,[],name);
}
async function start(kind){
  await p.locator('#menu42 [data-solo='+kind+']').tap();await p.waitForSelector('#task32');await wait(380);
  const q=await read();assert.ok(q.solo);assert.equal(q.kind,kind);check('单人进入 '+kind);
}
async function result(kind){
  await button('again').waitFor();
  const r=await read();assert.ok(r.done);
  const summary=await p.locator('#doing32 header').innerText();
  log.results.push({kind,summary});check(summary);
  await snap(kind+'-score');
  await button('choose').tap();await p.waitForSelector('#menu42');
}
async function timed(n){
  await p.waitForFunction(i=>document.querySelector('#ctrl32 [data-job=pad'+i+']')?.classList.contains('gold32'),n);
  await wait(63);await key(String(n+1));
}
async function item(j){
  const {width:w,height:h}=p.viewportSize(),c=await p.evaluate(()=>corner());
  const camera=new PerspectiveCamera(c.vFov,w/h,.045,550);
  camera.position.set(...c.camera);camera.lookAt(1,1.47,69.46);camera.updateMatrixWorld();
  const q=new Vector3(1+(j%6-2.5)*.497,.058+1.43+(1.5-Math.floor(j/6))*.472,69.493).project(camera);
  await p.touchscreen.tap((q.x+1)*w/2,(1-q.y)*h/2);
}
try{
  await p.goto(app.url);await p.waitForSelector('#soloFair');await snap('station');await p.click('#soloFair');
  await p.waitForFunction(()=>window.corner?.().frames>5&&duet().connected,null,{timeout:65000});
  await p.waitForSelector('#menu42');await snap('menu');
  assert.equal(room.notes.length,0);assert.ok(!room.players[1]);assert.equal(room.town.items.length,0);
  check('新车票 · 无同伴、无店铺、零音符');
  const initial=structuredClone(room.festival);
  if(!process.argv.includes('--short')){
    await start('stage');await snap('drum');
    for(let n=0;n<2;n++){
      await key(String(n+1));await key(String(n+3));
      if(!n)await snap('bell');
      for(let a=0;a<5;a++){
        const r=await read();if(r.finale!=null||r.count!==n)break;
        await timed(r.beats[r.echo.length]);await wait(100);
      }
    }
    assert.equal((await read()).finale,0);
    for(let n=0;n<12;n++){
      if(n===4)await snap('coda');
      await p.waitForFunction(()=>document.querySelector('#ctrl32 .gold32'));
      const v=await p.locator('#ctrl32 .gold32').first().getAttribute('data-job');
      await wait(72);await key(String(+v.slice(3)+1));
      await wait(110);assert.equal((await read()).finale,n+1);
    }
    await result('stage');
    await start('cocoa');await snap('cups');
    for(let n=0;n<3;n++){
      const q=await read();assert.equal(q.count,n);
      const k=q.order[n],ms=brew(q,0).target*(1970-190*n);
      if(!n){await key(String((k+1)%3+1));assert.equal((await read()).cup,null);}
      await button('pad'+k).tap();await button('act').waitFor();
      for(let attempt=0;attempt<4&&(await read()).level==null;attempt++){
        await p.keyboard.down('e');const began=Date.now();
        if(!attempt&&!n){await wait(287);await snap('pour');}
        await wait(Math.max(0,ms+began-Date.now()));await p.keyboard.up('e');await wait(240);
      }
      assert.ok((await read()).level>0);
      if(n===1){await p.setViewportSize(phone);await wait(300);await snap('phone-cups');}
      if(n===2)await p.setViewportSize(desktop);
      for(const v of recipe(q)){
        await button('pad'+v).tap();await button('act').waitFor();
        if(n===2&&(await read()).layer===1)await snap('double');
        for(let a=0;a<6&&(await read()).sugar!=null;a++){
          await p.waitForFunction(()=>document.querySelector('#limit32.good:not([hidden])'));
          await key('e');await wait(200);
        }
        assert.equal((await read()).sugar,null);
      }
    }
    assert.deepEqual((await read()).toppings.map(a=>a.length),[1,1,2]);await result('cocoa');
  }
  await p.setViewportSize(phone);await snap('phone-menu');await start('match');await snap('phone-match');
  for(let n=0;n<12;n++){
    if(n===3){await p.setViewportSize(desktop);await wait(450);await snap('match');}
    const q=await read();
    const candidates=q.tiles.map((v,j)=>v===q.wanted?j:-1).filter(j=>j>=0);
    const [x,y]=candidates.flatMap(a=>candidates.map(b=>[a,b])).find(([a,b])=>linkPath(q.tiles,a,b));
    await item(x);await wait(120);assert.equal((await read()).first,x);
    await item(y);await wait(190);assert.equal((await read()).score,n+1);
    if(n===4)await snap('path');
  }
  assert.equal((await read()).orders,12);await result('match');
  await start('roof');await key('e',42);await wait(1200);assert.equal((await read()).falls,1);
  for(let n=0;n<9;n++){
    for(let attempt=0;attempt<4;attempt++){
      const q=await read();if(q.step!==n)break;
      const plan=jumpPlan(q,0);
      if(n===2&&!attempt)await snap('roof');
      await key('e',Math.round(plan.speed*plan.starAt));
      if(n===3&&!attempt){await wait(152);await snap('air');}
      await wait(1160);
    }
    assert.equal((await read()).step,n+1);
  }
  await result('roof');await snap('records');
  await p.click('[data-level="0"]');await start('roof');assert.ok((await read()).slow);
  await button('pause').click();await p.waitForSelector('#soloTown');await p.click('#openBuild');
  await p.setViewportSize(phone);await snap('build');await p.click('#buildFair');await start('cocoa');
  for(let n=0;n<3;n++){
    const q=await read();
    await button('pad'+q.order[n]).tap();await button('act').tap();
    for(const v of recipe(q)){await button('pad'+v).tap();await button('act').tap();}
  }
  await button('again').waitFor();await wait(420);await snap('touch-score');
  await button('again').tap();await wait(300);assert.equal((await read()).count,0);
  await key('Escape');await p.waitForSelector('#soloTown');
  check('建造入口、触屏悠闲三杯、原地重玩、退出回镇');
  assert.deepEqual(actions,[]);assert.deepEqual(room.festival,initial);assert.deepEqual(room.town.items,[]);
  check('无共享游戏指令，合作记录与建造清单不变');
  const stored=await p.evaluate(()=>localStorage.getItem('cedar.fair.1.roof.trial'));
  assert.ok(JSON.parse(stored).points>0);
  await p.reload();await p.waitForFunction(()=>window.corner?.().frames>5&&duet().connected,null,{timeout:65000});
  await p.click('#buildFair');await p.waitForSelector('#menu42');
  assert.match(await p.locator('[data-solo=roof] small').innerText(),/最佳/);
  check('原票刷新后保留个人成绩');
  assert.deepEqual(log.errors,[]);
}catch(e){
  console.error(e.stack);console.log(await read().catch(()=>null));
  log.errors.push(e.message);process.exitCode=1;
  await p.screenshot({path:out+'/failed.jpg'});
}finally{
  writeFileSync(out+'/browser.json',JSON.stringify(log,null,2));
  await browser.close();await app.close();
}
