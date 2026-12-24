import {chromium} from 'playwright-core';
import {serve} from '../server/t04.js';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const out=process.argv.includes('--record')?'evidence/T28':'tmp/T28';
mkdirSync(out,{recursive:true});
const app=await serve({recital:true,port:0,path:':memory:'});
const browser=await chromium.launch({channel:'msedge',headless:true});
const checks=[],errors=[];
function page(p){
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,550));});
  p.on('console',m=>{if(/WebGL: INVALID|Shader Error/.test(m.text()))errors.push(m.text().slice(0,140));});
  return p;
}
const check=s=>{console.log(s);checks.push(s);};
const a=page(await browser.newPage({viewport:{width:1360,height:860}}));
const snap=async(p,k,ms=410)=>{await p.waitForTimeout(ms);await p.screenshot({path:out+'/'+k+'.jpg',quality:92});};
const ready=p=>p.waitForFunction(()=>window.duet?.().connected&&window.yard?.().editing&&!corner().changing,null,{timeout:55000});
const idle=p=>p.waitForFunction(()=>!yard().busy&&!corner().changing);
async function hit(p,selector){
  const ok=await p.locator(selector).evaluate(el=>{
    const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
    return x>0&&x<innerWidth&&y>0&&y<innerHeight&&el.contains(document.elementFromPoint(x,y));
  });
  assert.ok(ok,selector+' unclickable');
}
async function pick(p,family,k){
  await p.locator('#families').getByText(family,{exact:true}).click();
  await p.click('#items [data-kind="'+k+'"]');await idle(p);await p.waitForSelector('#decide');
}
async function confirm(p){
  const v=await p.evaluate(()=>yard().version);
  await p.click('#commit:enabled');await p.waitForFunction(v=>yard().version===v+1,v);await idle(p);
}
const state=p=>p.evaluate(()=>({counts:yard().streetScenes,version:yard().version,items:yard().items.map(o=>[o.kind,o.x,o.z,o.r,o.packed])}));
async function add(p,k){
  await p.click('#journal');await p.click('[data-scene="'+k+'"]');await idle(p);
  await p.waitForSelector('#commit:enabled');
}
let b;
try{
  const old=page(await browser.newPage({viewport:{width:1360,height:860}}));
  await old.goto(app.url);
  await old.setContent(readFileSync('evidence/T28/T27-before.html','utf8'));
  await old.click('#freeBuild');await ready(old);
  assert.equal(await old.locator('#items button:visible').count(),14);
  await old.click('#items [data-kind="bench"]');await idle(old);await confirm(old);
  const saved=await state(old);
  await old.reload();await ready(old);
  assert.equal(await old.locator('#items button:visible').count(),32);
  assert.deepEqual((await state(old)).items,saved.items);
  await add(old,'bench');await confirm(old);await add(old,'bench');await confirm(old);
  assert.deepEqual((await state(old)).counts,[0,0,1]);
  await old.close();
  check('以 T27 原页放下长椅，换成新版后原票回访，用新物件搭出小橘的午觉');
  await a.goto(app.url);await a.click('#freeBuild');await ready(a);
  assert.equal(await a.locator('#items button:visible').count(),32);
  for(const [width,height] of [[320,640],[390,844],[844,390],[1360,860]]){
    await a.setViewportSize({width,height});await snap(a,'layout-'+width,700);
    for(const k of ['journal','tryNight','partnerPlan','repeatProp','finishBuild'])await hit(a,'#'+k);
    for(const k of ['snowman','festoon','roses','avenue'])await hit(a,'#items [data-kind="'+k+'"]');
    await a.click('#journal');await snap(a,'journal-'+width);
    await a.click('#bookClose');
  }
  check('32 种木箱物件，四种窗口的木箱、邀请、街景册、收工与试光可用');
  await add(a,'snowman');await confirm(a);await add(a,'snowman');await confirm(a);
  await add(a,'snowman');await snap(a,'preview');
  assert.match(await a.innerText('#hint'),/雪人披上彩灯/);
  await confirm(a);assert.deepEqual((await state(a)).counts,[0,0,1]);
  await a.click('#tryNight');await snap(a,'snowman-night',2400);
  await a.click('#undo');await confirm(a);assert.deepEqual((await state(a)).counts,[0,0,0]);
  await a.click('#bag');await a.click('#stockList .isPacked');await confirm(a);
  await a.click('#stock');assert.deepEqual((await state(a)).counts,[0,0,1]);
  check('试摆预告、雪人点灯、撤回后熄灭、找回后恢复');
  await a.click('#partnerPlan');const invite=await a.getAttribute('#another','href');
  b=page(await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}));
  await b.goto(invite);await b.tap('#enter');await ready(b);
  assert.deepEqual(await state(a),await state(b));
  await b.tap('#journal');await b.tap('[data-scene="bench"]');await idle(b);await confirm(b);
  await add(a,'bench');await confirm(a);
  if((await state(a)).counts[2]===1){await add(b,'bench');await confirm(b);}
  await a.waitForFunction(()=>yard().streetScenes[2]===2);
  await b.waitForFunction(()=>yard().streetScenes[2]===2);
  await snap(a,'friends-night',2300);await snap(b,'friends-mobile',650);
  assert.deepEqual(await state(a),await state(b));
  check('乙座模拟手机加入，两人合作搭好花丛长椅，两个窗口独立试光');
  await a.click('#nextPlot');await idle(a);
  await a.click('#repeatProp');await pick(a,'灯饰','avenue');
  await confirm(a);await a.waitForSelector('#decide');
  await confirm(a);await a.waitForSelector('#decide');await a.click('#drop');
  await idle(a);assert.equal(await a.evaluate(()=>yard().repeating),false);
  await snap(a,'linked-lamps',2000);
  check('切街区，连续摆放两盏双头路灯，取消第三盏');
  await a.click('#prevPlot');await idle(a);
  await a.click('#tryNight');
  for(const k of ['birdhouse','mailbox','starTree','sled']){
    for(let n=0;n<3;n++){
      await a.click('#journal');
      const card=a.locator('[data-scene="'+k+'"]');
      if(await card.evaluate(e=>e.classList.contains('achieved'))){await a.click('#bookClose');break;}
      await card.click();await idle(a);await confirm(a);
    }
  }
  await a.waitForFunction(()=>yard().streetScenes[2]===6);await b.waitForFunction(()=>yard().streetScenes[2]===6);
  const expected=await state(a);assert.deepEqual(expected,await state(b));
  await a.click('#journal');await snap(a,'journal-full');await a.click('#bookClose');
  await a.click('#zoomOut');await idle(a);await snap(a,'district-day',2100);
  await a.click('#tryNight');await snap(a,'district-night',2300);
  check('东商街六种街景同时生效，甲乙两座的布局与进度一致');
  await b.close();await a.reload();await ready(a);
  assert.deepEqual(await state(a),expected);await snap(a,'return');
  check('重新载入后布局、街区进度和联动小景恢复');
  for(const name of ['花木','玩雪','街具','灯饰']){
    await a.locator('#families').getByText(name,{exact:true}).click();
    for(const k of await a.locator('#items [data-kind]:visible').evaluateAll(list=>list.map(e=>e.dataset.kind))){
      await a.click('#items [data-kind="'+k+'"]');await a.waitForSelector('#decide');await idle(a);
      await a.click('#drop');await a.waitForSelector('#shelf');await idle(a);
    }
  }
  check('四个装饰分类逐件试摆和取消');
  for(const k of ['snowman','bench','sled']){
    await a.click('#journal');await a.click('[data-scene="'+k+'"]');
    await a.waitForFunction(()=>!yard().editing&&!corner().changing);
    await snap(a,'street-'+k,1600);
    if(k==='snowman'){
      await a.click('[data-time="2"]');
      await snap(a,'street-night',2200);
      await a.click('[data-time="0"]');
    }
    await a.keyboard.press('b');await ready(a);
  }
  assert.deepEqual(await state(a),expected);
  check('从街景册走到雪人、长椅、雪橇面前，返回木箱后布局保持一致');
  assert.deepEqual(errors,[]);
  writeFileSync(out+'/streets.json',JSON.stringify({browser:browser.version(),checks,expected,errors},null,2));
}catch(e){
  for(const [p,name] of [[a,'host'],[b,'friend']])if(p&&!p.isClosed()){
    console.log(name,await p.evaluate(()=>document.body.innerText.slice(-350)).catch(()=>'-'));
    await snap(p,'error-'+name).catch(()=>{});
  }
  throw e;
}finally{await browser.close();await app.close();}
