import {installAudio} from './duet-sound.js';
import {chromium} from 'playwright-core';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {serve} from '../server/t04.js';
import {preview} from '../scripts/try-t41.js';
import {refrain,brew,jumpPlan} from '../src/fair/challenge.js';
import {hint} from '../src/fair/rules.js';

const out=process.argv.includes('--t42')?'evidence/T42/pair':process.argv.includes('--record')?'evidence/T41':'tmp/t41';
const film=process.argv.includes('--film');
mkdirSync(out,{recursive:true});
const app=await serve({port:0,recital:true,path:':memory:',preview});
const browser=await chromium.launch({channel:'msedge',headless:true});
const log={edge:browser.version(),sha256:createHash('sha256').update(readFileSync('output/雪松镇-T26.html')).digest('hex'),errors:[],checks:[],scenes:[]};
const ps=[],wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function check(msg){console.log(msg);log.checks.push(msg);}
async function until(fn,s,timeout=4200){
  const start=Date.now();while(!fn()){
    if(Date.now()-start>timeout)throw Error(s);
    await wait(35);
  }
}
async function snap(p,name){
  await wait(210);
  const probe=await p.evaluate(()=>{
    const issue=[...document.querySelectorAll('#doing32 button')].filter(b=>b.offsetWidth).filter(el=>{
      const {x,y,width,height}=el.getBoundingClientRect();
      return x<0||y<0||x+width>innerWidth+1||y+height>innerHeight+1||!el.contains(document.elementFromPoint(x+width/2,y+height/2));
    }).map(b=>b.innerText);
    return {size:[innerWidth,innerHeight],issue,camera:corner().camera,task:document.getElementById('task32').innerText,modal:!!document.querySelector('dialog[open]')};
  });
  log.scenes.push({name,...probe});assert.equal(probe.modal,false);
  await p.screenshot({path:out+'/'+name+'.jpg',quality:92});
  assert.deepEqual(probe.issue,[]);
}
const shotLog=[];
let cdp,part='',frames=0;
async function capture(name){
  if(!film)return;
  if(part)await cdp.send('Page.stopScreencast');
  if(name&&!shotLog.length){
    const start=await ps[0].evaluate(()=>{
      const rec=new MediaRecorder(mix.stream,{mimeType:'audio/webm;codecs=opus'});
      const data=[];
      rec.ondataavailable=e=>data.push(e.data);
      const bytes=new Promise(resolve=>rec.onstop=()=>resolve(new Blob(data).arrayBuffer()));
      window.finishSound=async()=>{
        rec.stop();
        const a=new Uint8Array(await bytes);
        let base64='';
        for(let j=0;j<a.length;j+=49152)base64+=btoa(String.fromCharCode(...a.subarray(j,j+49152)));
        return base64;
      };
      rec.start();return (performance.timeOrigin+performance.now())/1000;
    });
    writeFileSync('tmp/t41/film/start.txt',String(start));
  }
  part=name;
  if(part)await cdp.send('Page.startScreencast',{format:'jpeg',quality:88,maxWidth:1280,maxHeight:720,everyNthFrame:1});
}
try{
  for(const [i,width] of [1280,390].entries()){
    const p=await browser.newPage({viewport:{width,height:i?844:720},hasTouch:!!i,isMobile:!!i});
    ps.push(p);p.setDefaultTimeout(9500);
    p.on('pageerror',e=>{log.errors.push(e.message);console.error(e.stack);});
    p.on('console',m=>{if(/WebGL: INVALID|Shader Error/.test(m.text()))log.errors.push(m.text().slice(0,180));});
    p.on('websocket',ws=>ws.on('framereceived',e=>{
      const m=JSON.parse(e.payload);if(m.state)p.f=m.state.festival;
      if(m.type==='festival'&&m.error)console.log('notice',m.error);
    }));
    if(film&&!i)await installAudio(p);
    await p.goto(app.url+'#return='+(30+i).toString(16).padStart(32,'0'));
  }
  await Promise.all(ps.map(p=>p.waitForFunction(()=>window.corner?.().frames>5&&duet().connected,null,{timeout:65000})));
  const [a,b]=ps;
  if(film){
    mkdirSync('tmp/t41/film',{recursive:true});
    cdp=await a.context().newCDPSession(a);
    cdp.on('Page.screencastFrame',({sessionId,metadata,data})=>{
      cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
      if(!part)return;
      const name='f'+(++frames)+'.jpg';
      writeFileSync('tmp/t41/film/'+name,Buffer.from(data,'base64'));
      shotLog.push([part,name,metadata.timestamp]);
    });
  }
  const key=(p,k)=>p.keyboard.press(k);
  const action=(p,id)=>p.locator('#work32 [data-job="'+id+'"]').first().click();
  async function start(k){
    await a.click('#prep');await a.click('[data-project='+k+'] [data-op=start]');await action(b,'yes');
    await a.waitForSelector('#task32');await b.waitForSelector('#task32');await wait(450);
    check('双席进入 '+k);
  }
  async function stand(k){
    for(const p of ps){
      await p.click('#prep');await p.click('[data-op=stall][data-arg='+k+']');await p.waitForSelector('#task32');
    }
    await wait(400);check('两席在 '+k);
  }
  const pause=async()=>{await key(a,'Escape');await a.waitForSelector('#prep');};
  const stage=()=>a.f.rounds.stage;
  if(process.argv.includes('--t42')){
    const before=structuredClone(a.f);
    await b.click('#prep');await b.click('#soloMarket');await b.click('[data-level="0"]');
    await b.click('[data-solo=stage]');await b.waitForSelector('#task32');
    await key(b,'1');await key(b,'3');await key(b,'1');await key(b,'3');
    await wait(350);
    const own=await b.evaluate(()=>corner('fair').fair);
    assert.equal(own.count,1);assert.equal(own.seat,1);
    assert.deepEqual(a.f,before);assert.equal(await a.evaluate(()=>corner('fair').fair),null);
    await snap(b,'second-solo');
    await key(b,'Escape');await b.waitForSelector('#soloTown');
    await a.click('#soloTown');await a.click('[data-together]');await a.waitForSelector('#trialMode');
    await a.click('#returnTown');
    check('双席在线时乙座独立领鼓接铃，甲座主线不变，回到双人筹备');
  }
  const force=process.argv.includes('--stalls');
  if(!force){
    await start('stage');await capture('stage');await snap(a,'drums');await snap(b,'drums-phone');
    await a.mouse.click(432,389);await until(()=>stage().beats.length===1,'tap drum');
    await key(a,'4');await wait(330);
    await snap(a,'bells');await snap(b,'bells-phone');
    await key(a,'v');await snap(a,'bells-over');await key(a,'v');await snap(a,'bells-side');await key(a,'v');
    await capture('');await pause();await start('stage');await capture('echo');assert.deepEqual(stage().beats,[0,3]);check('暂停后保留真实鼓点');
    const timed=async(p,n)=>{
      await p.waitForFunction(j=>document.querySelector('[data-job=pad'+j+']')?.classList.contains('gold32'),n);
      await key(p,String(n+1));
    };
    for(const [n,v] of [0,3].entries()){
      for(let j=0;j<3&&stage().count===0&&stage().echo.length===n;j++){await timed(b,v);await wait(260);}
    }
    assert.equal(stage().count,1);await action(b,'pad1');await action(b,'pad2');
    await wait(260);await action(b,'wide');
    for(const k of ['2','3']){await key(a,k);await wait(330);}
    assert.equal(stage().finale,0);
    await capture('coda');
    for(const [j,[who,v]] of refrain(stage()).entries()){
      if(j===2)await snap(a,'coda');
      if(who!==1)await key(a,String(v+1));
      if(who!==0)await key(b,String(v+1));
      await wait(405);
    }
    assert.deepEqual(a.f.stamps,['stage']);assert.equal(b.f.balance,1);
    check('定时接铃、换手、宽拍尾奏与双人和弦，欢乐印 +1');
    await capture('');await start('cocoa');await capture('cocoa');
    const cocoa=()=>a.f.rounds.cocoa;
    await snap(a,'cups');await snap(b,'cups-phone');
    await b.setViewportSize({width:844,height:390});await snap(b,'cups-landscape');
    await b.setViewportSize({width:390,height:844});
    for(let n=0;n<3;n++){
      const p=ps[n%2],q=ps[1-n%2],v=cocoa().order[n];
      if(n===0)await a.mouse.click(486,441);else await action(p,'pad'+v);
      await until(()=>cocoa().cup===v,'choose cup');
      const ms=Math.round(brew(cocoa(),0).target*(1970-190*n));
      for(let trial=0;trial<3&&cocoa().level==null;trial++){
        const c=p.locator('#ctrl32 [data-job=act]');
        await c.waitFor();
        const box=await c.boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/2);
        await p.mouse.down();const began=Date.now();
        if(!trial&&!n){await wait(276);await snap(a,'pour');}
        await wait(Math.max(1,ms-Date.now()+began));await p.mouse.up();await wait(270);
      }
      assert.ok(cocoa().level>0);
      await action(q,'pad'+v);await until(()=>cocoa().sugar===v,'select sugar');
      if(n===1){await snap(a,'sugar');await snap(b,'sugar-phone');}
      for(let attempt=0;attempt<4&&cocoa()?.count===n;attempt++){
        await q.waitForFunction(()=>document.getElementById('limit32').classList.contains('good'));
        await key(q,'e');await wait(310);
      }
      assert.notEqual(cocoa()?.count,n);
      check('轮换完成第 '+(n+1)+' 杯');
    }
    assert.deepEqual(b.f.stamps,['stage','cocoa']);assert.equal(a.f.balance,2);
    await capture('');check('两印两卡，邮局开放');assert.equal(a.f.unlocks[0].type,'post');
  }
  await stand('match');await capture('shelf');await snap(a,'shelf');await snap(b,'shelf-phone');
  await b.setViewportSize({width:844,height:390});await snap(b,'shelf-landscape');await b.setViewportSize({width:390,height:844});await wait(300);
  const match=()=>a.f.fair.match;
  async function item(p,j){
    const [w,h]=await p.evaluate(()=>[innerWidth,innerHeight]),c=await p.evaluate(()=>corner());
    const camera=new PerspectiveCamera(c.vFov,w/h,.045,550);
    camera.position.set(...c.camera);camera.lookAt(1,1.47,69.46);camera.updateMatrixWorld();
    const q=new Vector3(1+(j%6-2.5)*.497,.058+1.43+(1.5-Math.floor(j/6))*.472,69.493).project(camera);
    await (p===b?p.touchscreen.tap((q.x+1)*w/2,(1-q.y)*h/2):p.mouse.click((q.x+1)*w/2,(1-q.y)*h/2));
  }
  for(let j=0;j<12;j++){
    const [x,y]=hint(match().tiles);
    await item(a,x);await until(()=>b.f.fair.match.first===x,'first '+x);
    if(!j)await snap(a,'picked');
    await wait(175);await item(b,y);await until(()=>match().score===j+1,'second '+y);
    if(j===1)await snap(a,'connected');
    await wait(240);
  }
  check('两席直接点击三维货架，12 对全清');assert.equal(match().best,12);
  await snap(a,'wreath');await capture('');await pause();await key(b,'Escape');
  await stand('roof');await capture('roof');await snap(a,'roof');await snap(b,'roof-phone');
  const roof=()=>a.f.fair.roof;
  await a.keyboard.press('e',{delay:64});await until(()=>roof().falls===1,'short jump');await wait(1200);
  for(let j=0;j<9;j++){
    for(let retry=0;retry<4&&roof().step===j;retry++){
      const p=ps[roof().turn];
      if(j===3&&!retry){
        await action(ps[1-roof().turn],'shelter');await until(()=>roof().shelter,'shelter');
      }
      const plan=jumpPlan(roof(),0),rev=roof().revision;
      await p.keyboard.down('e');const start=Date.now();
      if(j===2&&!retry){await wait(240);await snap(a,'charge');}
      await wait(Math.max(1,plan.target*plan.speed+start-Date.now()));await p.keyboard.up('e');
      await until(()=>roof().revision>rev,'land');
      if(j===4&&!retry)await snap(a,'flight');
      await wait(1200);
    }
    assert.equal(roof().step,j+1);
    if(j===2)await snap(b,'wind-phone');
    console.log('hop',j+1,roof().falls);
  }
  await snap(a,'fox');await wait(740);await capture('');
  await pause();await key(b,'Escape');
  check('短跳落空、接棒挡风、九跳完成，均可离场');
  assert.deepEqual(a.f.fair.prizes,['wreath','fox']);assert.deepEqual(b.f.fair.prizes,a.f.fair.prizes);
  assert.equal(b.f.balance,force?0:2);assert.equal(a.f.stamps.length,force?0:2);
  log.result={prizes:a.f.fair.prizes,stamps:a.f.stamps,balance:a.f.balance,combo:match().best,centres:roof().centres,falls:roof().falls};
  assert.deepEqual(log.errors,[]);check('双席奖励一致，未发现页面异常或着色器报错');
}catch(e){
  for(const [i,p] of ps.entries()){
    await p.screenshot({path:out+'/failed'+i+'.jpg'});
    console.error((await p.locator('body').innerText()).slice(-480));
  }
  console.error(e.stack);process.exitCode=1;log.errors.push(e.message);
}finally{
  if(film){
    writeFileSync('tmp/t41/film/list.json',JSON.stringify(shotLog));
    const sound=await ps[0]?.evaluate(()=>window.finishSound?.()).catch(()=>null);
    if(sound)writeFileSync('tmp/t41/film/game.webm',Buffer.from(sound,'base64'));
  }
  writeFileSync(out+'/browser.json',JSON.stringify(log,null,2));
  await browser.close();await app.close();
}
