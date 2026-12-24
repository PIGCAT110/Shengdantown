import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {serve} from '../server/t04.js';

const out=process.argv.includes('--record')?'evidence/T07/':'tmp/t07/';
mkdirSync(out,{recursive:true});
const hash=()=>createHash('sha256').update(readFileSync('output/雪松镇-T07.html')).digest('hex');
const server=await serve({port:0,path:':memory:',memories:true});
const edge=await chromium.launch({channel:'msedge',headless:true});
const ctx=await edge.newContext({viewport:{width:1170,height:768},hasTouch:true});
ctx.setDefaultTimeout(20000);
const log={sha256:hash(),date:new Date().toISOString(),browser:edge.version(),errors:[],actions:[],albumWorkers:0,external:0};
ctx.on('page',p=>{
  p.on('pageerror',e=>log.errors.push(e.message));
  p.on('worker',()=>log.albumWorkers++);
  p.on('request',q=>{if(/^https?:/.test(q.url())&&!q.url().startsWith(server.url))log.external++;});
  p.on('websocket',ws=>{
    ws.on('framesent',e=>{const c=JSON.parse(e.payload);if(c.type==='memories')log.actions.push(c.op);});
    ws.on('framereceived',e=>{const m=JSON.parse(e.payload);if(m.state)p.snapshot=m.state;if(m.error)log.errors.push(m.error);});
  });
});
const a=await ctx.newPage();
const act=(p,op,arg)=>p.locator('#market [data-op="'+op+'"]'+(arg===undefined?'':'[data-arg="'+arg+'"]')+':visible').tap();
async function board(p,name){
  await p.fill('#nickname',name);await p.click('#enter');
  await p.waitForFunction(()=>window.yard&&duet().connected&&corner().frames>3);
}
async function reward(p,text){await p.locator('#reward').filter({hasText:text}).waitFor();}
try{
  await a.goto(server.url);await board(a,'红豆');
  await a.click('#assist');const second=ctx.waitForEvent('page');await a.click('#another');
  const b=await second;await board(b,'青团');
  await a.waitForFunction(()=>duet().live.every(Boolean));
  await a.click('#assist');await b.waitForFunction(()=>duet().notes.length===3);await b.click('#assist');
  await a.click('#ticketGames');await b.click('#ticketGames');
  await act(a,'start','wire');await act(b,'yes');
  for(const p of [a,b]){await act(p,'assist');await act(p,'plug','join');}
  await reward(a,/第 1 枚/);await act(a,'album');await act(b,'album');
  await act(b,'start','sled');await act(a,'yes');await act(b,'spend');await act(b,'pass');await act(a,'yes');
  await reward(b,/第 2 枚/);
  assert.equal(b.snapshot.memories.photos.length,1);assert.equal(b.snapshot.festival.unlocks[0].type,'post');
  await b.screenshot({path:out+'optional.jpg',quality:94});
  await act(b,'back');await act(a,'back');
  await a.click('#openBuild');await a.click('[data-kind="shop"]');await a.click('#commit');
  await b.click('#seeOther');await b.click('#commit');
  for(const p of [a,b]){
    await p.waitForFunction(()=>yard().version===1&&!yard().busy);
    await p.click('#finishBuild');await p.click('#prep');
  }
  await act(a,'start','bake');await act(b,'yes');
  for(let j=1;j<=3;j++){
    await act(a,'snap');await act(b,'snap');
    if(j<3)await a.locator('#counter').filter({hasText:new RegExp(j+' / 3')}).waitFor();
    else await a.locator('[data-op="eye"]').first().waitFor();
  }
  await act(a,'eye',0);await act(b,'eye',0);
  for(const p of [a,b])await reward(p,/第 3 枚/);
  for(const p of [a,b]){
    const {memories:m,festival:f,pocket}=p.snapshot;
    assert.deepEqual(f.stamps,['wire','sled','bake']);
    assert.deepEqual(f.unlocks.map(o=>o.type),['post','tower']);
    assert.deepEqual(m.photos.map(o=>o.kind),['station','opening']);
    assert.equal(m.perch,null);assert.equal(m.pot,null);assert.equal(pocket.out,null);
    assert.equal(pocket.inbox,null);
  }
  assert.ok(!log.albumWorkers&&log.actions.every(op=>op==='tracks'));
  await act(a,'album');await a.screenshot({path:out+'three.jpg',quality:94});
  log.stamps=a.snapshot.festival.stamps;log.gifts=a.snapshot.memories.photos.map(o=>o.kind);
  log.unlocks=a.snapshot.festival.unlocks.map(u=>u.type);
  assert.equal(log.external,0);assert.deepEqual(log.errors,[]);assert.equal(hash(),log.sha256);
  writeFileSync(out+'skip.json',JSON.stringify(log,null,2));
  console.log('OK',log);
}catch(e){
  console.log(log.errors);
  for(const [i,p] of ctx.pages().entries()){
    console.log(i,await p.locator('#counter').textContent().catch(()=>''));
    await p.screenshot({path:'tmp/skip-fail-'+i+'.jpg'}).catch(()=>{});
  }
  throw e;
}finally{await edge.close();await server.close();}
