import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {serve} from '../server/t04.js';

const out=process.argv.includes('--record')?'evidence/T27':'tmp/T27';
mkdirSync(out,{recursive:true});
const app=await serve({recital:true,port:0,path:':memory:',localInviteTest:true});
const browser=await chromium.launch({channel:'msedge',headless:true});
const errors=[],checks=[];
const check=msg=>{checks.push(msg);console.log(msg);};
const watch=p=>{
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>{errors.push(e.message);console.log('Page error',e.stack?.slice(0,420));});
  p.on('console',m=>{if(/WebGL: INVALID|Shader Error/.test(m.text()))errors.push(m.text().slice(0,100));});
  p.on('request',q=>{if(/^https?:/.test(q.url())&&!/^http:\/\/127\.0\.0\.[12]:/.test(q.url()))errors.push('external');});
  return p;
};
const snap=async(p,name)=>{await p.waitForTimeout(260);await p.screenshot({path:out+'/'+name+'.jpg',quality:90});};
const waitReady=p=>p.waitForFunction(()=>window.duet?.().connected&&window.yard?.().editing&&!corner().changing,null,{timeout:60000});
const version=(p,v)=>p.waitForFunction(v=>yard().version===v&&!yard().busy,v);
const size=(width,height)=>({width,height});
async function hit(p,sel){
  const ok=await p.locator(sel).evaluate(el=>{
    const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
    return x>0&&x<innerWidth&&y>0&&y<innerHeight&&el.contains(document.elementFromPoint(x,y));
  });
  assert.ok(ok,sel+' center must be visible');
}
const statuses=p=>p.evaluate(()=>({v:yard().version,items:yard().items.map(o=>[o.kind,o.x,o.z,o.r,o.packed]),free:yard().free,notes:duet().notes.length}));
const a=watch(await browser.newPage({viewport:size(1280,800)}));
let b;
try{
  // Capture the app's copy request in the isolated page. Leave the OS clipboard alone.
  await a.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.copied=s;}}}));
  await a.goto(app.url);
  for(const [w,h] of [[390,844],[844,390],[1280,800]]){
    await a.setViewportSize(size(w,h));await snap(a,'home-'+w);
    await hit(a,'#freeBuild');await hit(a,'#enter');
  }
  check('首页在桌面、窄竖屏与横屏均能点中两个入口');
  await a.click('#freeBuild');await waitReady(a);
  assert.deepEqual(await statuses(a),{v:0,items:[],free:true,notes:0});
  await snap(a,'empty');
  for(const [w,h] of [[390,844],[844,390],[1280,800]]){
    await a.setViewportSize(size(w,h));await a.waitForTimeout(470);
    await snap(a,'layout-'+w);
    for(const s of ['#partnerPlan','#finishBuild','#items [data-kind=shop]'])await hit(a,s);
  }
  await a.click('#pageRight');await a.waitForFunction(()=>document.querySelector('#items').scrollLeft>120);
  await a.waitForTimeout(500);await hit(a,'#items [data-kind=gifts]');
  await a.click('#pageLeft');await a.waitForTimeout(470);
  await a.click('#items [data-kind=shop]');await a.waitForSelector('#commit:enabled');
  assert.equal(await a.innerText('#commit'),'放在这里');await snap(a,'place-shop');
  await a.click('#commit');await version(a,1);
  await a.click('#items [data-kind=fir]');await a.waitForSelector('#commit:enabled');
  check('空昵称直开木箱，单人建姜饼店，保留雪松试摆');
  await a.click('#partnerPlan');await snap(a,'invite');
  const local=await a.getAttribute('#another','href');
  assert.ok(local.startsWith(app.url+'#invite='));
  const [popup]=await Promise.all([a.waitForEvent('popup'),a.click('#another')]);
  // The generic entry button is painted before the station replies with
  // the room mode. Wait for the free-town response on each origin.
  const invited=p=>p.waitForFunction(()=>document.querySelector('#enter')?.textContent==='加入建造');
  await invited(popup);assert.ok(await popup.isVisible('#enter'));
  await popup.close();check('本机另开一窗进入好友邀请页，未入座前仍可选择另一个设备');
  await a.click('#lanInvite');
  await a.waitForFunction(()=>document.querySelector('#copyInvite').textContent==='复制好友邀请链接');
  await a.click('#copyInvite');
  const invitation=await a.evaluate(()=>window.copied);
  assert.ok(invitation===local.replace('127.0.0.1','127.0.0.2'));
  b=watch(await browser.newPage({viewport:size(390,844),hasTouch:true,isMobile:true}));
  await b.goto(invitation);await invited(b);
  assert.equal(await b.innerText('#enter'),'加入建造');assert.equal(await b.locator('#freeBuild').count(),0);
  await snap(b,'guest');await b.tap('#enter');await waitReady(b);
  await a.waitForFunction(()=>duet().live[1]&&!document.querySelector('#panel').open);
  assert.deepEqual(await statuses(a),await statuses(b));
  assert.ok(await b.evaluate(()=>yard().previews[0]?.o.kind==='fir'));
  await snap(b,'friend');await a.click('#commit');await version(b,2);
  await b.tap('#items [data-kind=cocoa]');await b.waitForSelector('#commit:enabled');await b.tap('#commit');await version(a,3);
  assert.deepEqual(await statuses(a),await statuses(b));
  // New buildings rise from the foundation for 2.32 seconds.
  await a.waitForTimeout(3400);
  await snap(a,'shared');await snap(b,'shared-mobile');
  check('两路本机地址模拟局域网，受邀方看到建筑和试摆，双方各自落成并同步');
  await a.click('#partnerPlan');await a.click('#lanInvite');
  await b.waitForFunction(()=>yard().offline);await a.waitForFunction(()=>!duet().live[1]);
  await a.click('#ticketBuild');await a.click('#items [data-kind=stage]');await a.click('#commit:enabled');await version(a,4);
  check('关闭共享后访客离线，房主继续独自放好乐台');
  await a.click('#partnerPlan');await a.click('#lanInvite');
  await a.waitForFunction(()=>document.querySelector('#copyInvite').textContent==='复制好友邀请链接');
  await b.goto(invitation);await waitReady(b);await version(b,4);
  assert.deepEqual(await statuses(a),await statuses(b));
  await b.close();await a.waitForFunction(()=>!duet().live[1]);
  check('重新开启后原好友凭同一浏览器重新入座');
  const expected=await statuses(a);
  await a.click('#finishBuild');await a.waitForSelector('#openBuild');await a.waitForTimeout(1200);await snap(a,'street');
  assert.equal(await a.isVisible('#prep'),false);assert.equal(await a.isVisible('#scrap'),false);
  await a.keyboard.press('b');await waitReady(a);await a.click('#partnerPlan');
  await a.click('#leave');await a.waitForSelector('#returns .savedTown');await snap(a,'resume');
  await a.click('#returns .savedTown');await waitReady(a);
  assert.deepEqual(await statuses(a),expected);assert.equal(expected.notes,0);
  await snap(a,'reopened');
  check('收工、B 返回、离开并从首页续建，四项布局一致，六音仍为空');
  await a.goto(app.url);
  await a.fill('#nickname','旅人');await a.click('#enter');
  const readyStory=async p=>{
    await p.waitForFunction(()=>window.duet?.().connected&&window.corner?.().frames>3,null,{timeout:60000});
    await p.evaluate(()=>document.querySelector('#arrival31')?.click());
    await p.waitForFunction(()=>!document.querySelector('#arrival31')&&!corner().changing);
  };
  await readyStory(a);
  // R22 allows an early preview. It does not turn the journey into a free town.
  assert.equal(await a.evaluate(()=>yard().enabled),true);
  await a.click('#ticket');await a.click('#ticketBuild');await waitReady(a);
  await a.click('#items [data-kind=shop]');await a.waitForSelector('#drop:enabled');
  assert.equal(await a.innerText('#commit'),'请同伴确认');
  assert.ok(await a.isDisabled('#commit'));
  await a.click('#drop');await a.waitForFunction(()=>!yard().busy);
  await a.click('#finishBuild');await a.waitForFunction(()=>!yard().editing&&!corner().changing);
  assert.deepEqual(await statuses(a),{v:0,items:[],free:false,notes:0});
  check('剧情票在合奏前可试摆，店铺仍需双签，取消后保留空布局和零音符');
  await a.click('#ticket');await a.waitForSelector('#another');
  const [other]=await Promise.all([a.waitForEvent('popup'),a.click('#another')]);watch(other);
  await other.fill('#nickname','同伴');await other.click('#enter');
  await readyStory(other);await a.waitForFunction(()=>duet().live[1],null,{timeout:60000});
  for(const [j,n] of [1,3,4,3,2,1].entries()){
    const p=j<3?a:other;
    await p.keyboard.press('Digit'+n);
    await p.waitForFunction(k=>!corner().active&&!duet().pending&&duet().notes.length===k,j+1);
    await p.waitForTimeout(410);
  }
  await a.waitForFunction(()=>duet().notes.length===6);
  await a.click('#ticket');await a.click('#ticketBuild');await waitReady(a);
  await a.click('#items [data-kind=shop]');await a.waitForSelector('#commit:enabled');
  assert.equal(await a.innerText('#commit'),'请同伴确认');
  await a.click('#commit');
  await other.click('#ticket');await other.click('#ticketBuild');await waitReady(other);
  await other.waitForFunction(()=>yard().previews[0]?.offer);
  await other.click('#partnerPlan');await other.click('#commit:enabled');
  await version(a,1);await version(other,1);
  assert.equal(await a.evaluate(()=>yard().free),false);
  await other.close();check('原旅程双窗会合、各敲三音、开木箱、双签落店');
  await a.goto(app.url);await a.waitForSelector('#returns .savedTown');
  assert.equal(await a.locator('#returns a').count(),3);
  check('同一浏览器首页能区分自由镇与甲乙两张剧情票');
  assert.deepEqual(errors,[]);
  writeFileSync(out+'/browser.json',JSON.stringify({browser:browser.version(),checks,errors,expected},null,2));
}catch(e){
  for(const [p,k] of [[a,'host'],[b,'guest']])if(p&&!p.isClosed()){
    console.log(k,await p.evaluate(()=>document.body.innerText.slice(-370)).catch(()=>'-'));
    await snap(p,'error-'+k).catch(()=>{});
  }
  throw e;
}finally{await browser.close();await app.close();}
