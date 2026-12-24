import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright-core';
import {serve} from '../server/t04.js';
import {rings} from '../src/rink/course.js';
import {soloRoutine} from '../src/rink/recital.js';
import {heart} from '../src/frost/course.js';

const out=process.argv.includes('--record')?'evidence/T38':'tmp/t38';
const social=process.argv.includes('--pair'),name=social?'pair':'solo';
mkdirSync(out,{recursive:true});
const app=await serve({port:0,recital:true,path:':memory:'});
const browser=await chromium.launch({channel:'msedge',headless:true});
const report={edge:browser.version(),at:new Date(),errors:[],checks:[],sha256:
  createHash('sha256').update(readFileSync('output/雪松镇-T26.html')).digest('hex')};
const log=(s)=>{report.checks.push(s);console.log(s);};
const pages=[];
async function open(url,touch=false){
  const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:800},hasTouch:touch,isMobile:touch});
  pages.push(p);p.setDefaultTimeout(18000);
  p.on('pageerror',e=>{report.errors.push(e.message);console.error(e.stack);});
  p.on('console',m=>{if(/WebGL: INVALID|Shader Error/.test(m.text()))report.errors.push(m.text().slice(0,140));});
  p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(app.url))report.errors.push('external');});
  p.on('websocket',ws=>ws.on('framereceived',e=>{
    const m=JSON.parse(e.payload);
    if(m.state)p.state=m.state;
  }));
  await p.goto(url);return p;
}
const ready=p=>p.waitForFunction(()=>window.corner?.().frames>5&&duet().connected&&!corner().changing,null,{timeout:65000});
async function snap(p,id){
  await p.waitForTimeout(365);
  await p.screenshot({path:out+'/'+id+'.jpg',quality:92});
}
async function check(p,selector){
  const misses=await p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(el=>el.offsetWidth).filter(el=>{
    const {x,y,width,height}=el.getBoundingClientRect();
    return x<0||y<0||x+width>innerWidth+1||y+height>innerHeight+1||
      !el.contains(document.elementFromPoint(x+width/2,y+height/2));
  }).map(v=>v.id),selector);
  assert.deepEqual(misses,[]);
}

// Use only the public camera/score readout to choose player key presses.
async function play({mode,rings,heart,sheet,seat=0}){
  const el=document.getElementById('town'),held=new Set(),pressed={};
  function key(code,on){
    if(held.has(code)===on)return;
    if(on)held.add(code);else held.delete(code);
    el.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{bubbles:true,code,cancelable:true}));
  }
  function tap(code,t){
    if(t-(pressed[code]??-1)<.32)return;
    key(code,true);key(code,false);pressed[code]=t;
  }
  function steer(dx,dz,go){
    key('KeyA',go&&dx<-.59);key('KeyD',go&&dx>.59);
    key('KeyW',go&&dz<-.59);key('KeyS',go&&dz>.59);
  }
  const begin=performance.now();
  while(true){
    await new Promise(requestAnimationFrame);
    const {sport:s,position:p}=corner(),r=s.run;
    if(s.result){
      for(const code of [...held])key(code,false);
      return s.result;
    }
    if(!r||performance.now()-begin>70000)throw Error(JSON.stringify([mode,r?.index,r?.note,r?.pending,p]));
    const t=s.now-r.start;
    if(t<.04)continue;
    if(mode==='trail'){
      const q=heart[r.people[seat].index];
      if(!q||r.duo&&r.people[seat].index>r.people[1-seat].index){
        steer(0,0,false);continue;
      }
      const dx=q.x-p[0],dz=q.z-p[2],spin=q.spin&&Math.hypot(dx,dz)<1.35;
      steer(dx,dz,!spin);
      if(spin&&!s.trick)tap('Space',t);
    }else if(mode==='encore'){
      const q=sheet[r.index];
      if(q&&t>=q.targets[0]&&r.pressed[0]==null)tap({tap:'Space',turn:'KeyF',alt:'ShiftLeft'}[q.key],t);
    }else{
      const q=rings[r.index],m=r.move,a=r.people[0];
      if(!q)continue;
      const dx=q.x-a.x,dz=q.z-a.z,near=q.kind!=='gate'&&Math.hypot(dx,dz)<1.72;
      steer(dx,dz,!near&&!m);
      if(m){
        if(m.kind==='jump'&&r.elapsed-m.at>.77&&!m.landed)tap('Space',t);
      }else if(near)tap(q.kind==='lift'?'ShiftLeft':'Space',t);
    }
  }
}
async function desk(p,first=false){
  await p.waitForFunction(()=>corner().place===11&&corner().position[2]>-24&&!corner().changing&&!document.body.classList.contains('inArrival'));
  assert.ok(!await p.isVisible('#rink-menu')&&!await p.isVisible('#lakeStop'));
  if(first)await snap(p,'approach');
  await p.keyboard.down('w');
  await p.waitForSelector('#lakeStop');await p.waitForTimeout(290);await p.keyboard.up('w');
  assert.ok(!await p.isVisible('#rink-menu'));
  if(first)await snap(p,'counter');
  await check(p,'#lakeStop');
  if(first)await p.keyboard.press('Enter');else await p.click('#lakeStop');
  await p.waitForSelector('#rink-skill');
}
async function visit(p){
  await p.keyboard.press('m');await p.click('#place-11');await desk(p);
}
async function crowd(p){
  const c=await p.evaluate(()=>{const s=corner();return {
    residents:s.residents.visible.filter(v=>v.id==='skate'||/^lake/.test(v.id)).map(v=>[v.id,v.x,v.z]),
    contact:s.sport.rink.contact,world:s.sport.rink.world,local:s.sport.local};
  });
  assert.ok(c.world&&!c.local&&c.residents.some(([id])=>id==='skate')&&c.residents.length>=5);
  return c;
}
async function solo(p){
  for(const [width,height] of [[390,844],[844,390],[1280,800]]){
    await p.setViewportSize({width,height});await snap(p,'build-'+width);
    await check(p,'#buildLake,#finishBuild,#tryNight,#partnerPlan');
  }
  await p.click('#buildLake');await desk(p,true);
  for(const [width,height] of [[360,760],[390,844],[844,390],[1280,800]]){
    await p.setViewportSize({width,height});await snap(p,'station-'+width);
    await check(p,'#rink-menu button');
  }
  log('自由票抵达湖岸、走近柜台均未弹窗，回车后四种尺寸可点击');
  await p.click('#rink-town');await p.waitForSelector('#lakeStop');await snap(p,'shore');
  await p.click('#lakeStop');
  for(const mode of ['skill','trail','encore']){
    await p.click('#rink-'+mode);await p.waitForFunction(()=>!!corner().sport.run);
    const done=p.evaluate(play,{mode,rings,heart:heart(false,0,0),sheet:soloRoutine});
    done.catch(()=>{});
    report[mode+'Scene']=await crowd(p);
    if(mode==='skill'){
      await p.waitForFunction(()=>corner().sport.run?.index===1);await snap(p,'gate');
      await p.waitForFunction(()=>corner().sport.run?.move?.kind==='turn');await snap(p,'turn');
      await p.waitForFunction(()=>{const r=corner().sport.run;return r?.move?.kind==='jump'&&r.elapsed-r.move.at>.13;});
      await snap(p,'jump');
    }else if(mode==='trail'){
      await p.waitForFunction(()=>corner().sport.run?.people[0].index>=4);await snap(p,'trail');
    }else{
      await p.waitForFunction(()=>corner().sport.run?.elapsed>11.4);await snap(p,'encore');
    }
    const r=report[mode]=await done;
    log(mode+' · '+r.score+' 分 · '+r.stars+' 星');
    assert.deepEqual(r.ids,[0]);assert.equal(r.duo,false);assert.equal(r.stars,3);
    assert.equal(r.people[1],null);
    if(mode==='skill')assert.deepEqual([r.index,r.turns,r.jumps,r.perfect],[7,2,2,2]);
    if(mode==='trail')assert.equal(r.people[0].hits,11);
    if(mode==='encore')assert.equal(r.hits,13);
    await p.waitForTimeout(750);await snap(p,mode+'-end');
    const trail=mode==='trail';
    await p.click(trail?'#frost-retry':'#rink-retry');
    await p.waitForFunction(id=>corner().sport.run?.id>id,r.id);
    const again=await p.evaluate(()=>corner().sport.run);
    assert.equal(again.variant,1);assert.equal(again.score,0);assert.equal(again.best,r.score);
    await p.click(trail?'#frost-exit':'#rink-exit');
    await p.waitForFunction(()=>!corner().sport.run);
    assert.ok(!await p.isVisible('#rink-menu'));
    if(mode!=='encore')await visit(p);
  }
  await p.waitForSelector('#lakeSpin');
  await visit(p);await p.click('#rink-classic');
  await p.waitForSelector('#lakeSpin');
  assert.ok(await p.evaluate(()=>!corner().sport.run&&!corner().sport.offer&&!corner().sport.rink.active));
  await snap(p,'free');await p.keyboard.press('Space');
  await p.waitForFunction(()=>!!corner().sport.trick);
  await p.keyboard.press('b');await p.waitForSelector('#buildLake');
  await p.reload();await ready(p);
  assert.ok(await p.evaluate(()=>yard().free&&!corner().sport.run&&duet().notes.length===0));
  assert.equal(p.state.festival.stamps.length,0);assert.equal(p.state.festival.balance,0);
  log('镜像重开、自由滑行、返回木箱、刷新无在途挑战和新增印章');
}
async function pair(p){
  await p.click('#partnerPlan');const url=await p.getAttribute('#another','href');
  const b=await open(url,true);await b.tap('#enter');await ready(b);
  await p.waitForFunction(()=>duet().live[1]&&!document.querySelector('#panel').open);
  await p.click('#buildLake');await desk(p);await p.click('#rink-suite');
  await b.waitForFunction(()=>document.getElementById('buildLake').textContent.includes('回应'));
  await b.tap('#buildLake');await b.waitForSelector('#rink-accept');await snap(b,'invite');
  await b.tap('#rink-decline');await p.waitForFunction(()=>!corner().sport.offer);
  await p.click('#lakeStop');await p.click('#rink-suite');await b.tap('#rink-accept');
  for(const page of [p,b])await page.waitForFunction(()=>corner().sport.run?.elapsed>.15);
  await p.keyboard.press('Space');await b.tap('#rink-tap');
  for(const page of [p,b])await page.waitForFunction(()=>corner().sport.run?.linked);
  await snap(b,'pair-action');await b.tap('#rink-exit');await p.waitForFunction(()=>!corner().sport.run);
  log('单人入口之外保留两席拒绝、再邀、触屏接受、牵手与退出');
  await visit(p);await p.click('#rink-twin');await b.tap('#frost-accept');
  for(const page of [p,b])await page.waitForFunction(()=>corner().sport.run?.total===6);
  await snap(b,'pair-trail');
  const variant=await p.evaluate(()=>corner().sport.run.variant);
  const [left,right]=await Promise.all([p,b].map((page,seat)=>
    page.evaluate(play,{mode:'trail',seat,heart:heart(true,seat,variant)})));
  assert.deepEqual(left,right);
  assert.deepEqual(left.people.map(a=>a.hits),[6,6]);assert.ok(left.stars>=2);
  report.heart=left;await snap(p,'pair-heart');
  await Promise.all([p,b].map(page=>page.click('#frost-exit')));
  await Promise.all([p,b].map(page=>page.waitForFunction(()=>!corner().sport.result)));
  log('心形轨迹双方六环完成 · '+left.score+' 分 · '+left.stars+' 星');
  await visit(b);
  await b.tap('#rink-skill');await b.waitForFunction(()=>corner().sport.run?.elapsed>.1);
  assert.ok(await b.evaluate(()=>!corner().sport.run.linked&&corner().sport.run.people[0]===null));
  assert.ok(await p.evaluate(()=>!corner().sport.run&&!corner().sport.offer));
  report.touchScene=await crowd(b);
  await snap(b,'touch-skill');await b.tap('#rink-exit');
  await b.waitForFunction(()=>!corner().sport.run);await visit(b);
  await b.tap('#rink-trail');await b.waitForFunction(()=>corner().sport.run?.total===11);
  await snap(b,'touch-trail');await b.tap('#frost-exit');
  log('乙座独自开始动作和轨迹挑战，不占用在线甲座');
  await b.close();await p.close();
  const a=await open(app.url);
  await a.fill('#nickname','小满');await a.click('#enter');await ready(a);
  await visit(a);await a.click('#rink-skill');
  await a.waitForFunction(()=>corner().sport.run?.route==='skill');
  assert.deepEqual(a.state.festival.stamps,[]);assert.deepEqual(a.state.notes,[]);
  await snap(a,'story');await a.click('#rink-exit');
  log('普通双人票未合奏、未送鞋、无好友也可从 M 开始');
  await a.waitForFunction(()=>!corner().sport.run);await visit(a);
  await a.click('#rink-trail');await a.waitForFunction(()=>corner().sport.run?.total===11);
  await a.keyboard.press('Escape');await a.waitForFunction(()=>!corner().sport.run);
  log('检查站再次进入，单座轨迹开局，Esc 退出');
}
try{
  const p=await open(app.url);
  await p.click('#freeBuild');await ready(p);
  if(social)await pair(p);else await solo(p);
  assert.deepEqual(report.errors,[]);
  writeFileSync(out+'/'+name+'.json',JSON.stringify(report,null,2));
}catch(e){
  for(const [i,p] of pages.entries())if(!p.isClosed()){
    console.error(await p.evaluate(()=>[document.body.className,window.corner?.().sport?.run?.index,document.getElementById('toast')?.textContent]));
    await snap(p,name+'-failure'+i);
  }
  throw e;
}finally{await browser.close();await app.close();}
