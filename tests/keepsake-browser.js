import {chromium} from 'playwright-core';
import {createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
import {archive} from '../server/rooms.js';
import * as ext from '../server/keepsake.js';
import {home} from './reveal-room.js';
import {key} from './winter-room.js';
import {installAudio} from './duet-sound.js';
import {film,cut} from './reveal-film.js';

const record=process.argv.includes('--record'),out=record?'evidence/T11/':'tmp/t11/';
mkdirSync(out,{recursive:true});
const path=mkdtempSync('tmp/t11-')+'/ticket.sqlite';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const report={time:new Date().toISOString(),sha256:sha(readFileSync('output/雪松镇-T11.html')),
  source:'规则走完整个前置旅程，未封存的题名状态。数据库触发器模拟保存失败。',
  browsers:[],versions:[],cards:[],views:[],screens:[],steps:[],errors:[],external:0};
const names=['小满','阿岚'],privateText='只交给另一位的虚构文字';
const x=home({after(){}},false,ext,x=>{
  x.cmd(0,'pot',{previous:null,choice:0});
  x.cmd(1,'invite',{kind:'snow',pose:0});
  x.cmd(0,'pose',{key:x.snap(0).memories.invite.key,pose:2});
  const shop=x.state().town.items[0];
  assert.ok(!x.cmd(0,'post',{body:privateText,target:shop.id,v:shop.v}).error);
});
x.both('ready');x.act(0,'touch');
for(let j=0;j<5;j++)x.pass();
const initial=x.state();
initial.players.forEach((p,k)=>p.name=names[k]);
const db=archive(path);db.save(initial);db.close();x.db.close();
function sql(command){
  const db=new DatabaseSync(path);try{db.exec(command);}finally{db.close();}
}
sql("CREATE TRIGGER no_save BEFORE UPDATE ON rooms WHEN json_extract(new.snapshot,'$.firstNight') IS NOT NULL BEGIN SELECT RAISE(ABORT,'disk'); END");
function disk(label){
  const db=archive(path),s=db.read(key(1));db.close();
  const f=s.firstNight,raw=JSON.stringify(f);
  if(f)for(const banned of [privateText,...s.players.map(p=>p.hash),'#invite=','#return=','"pocket"','"body"','"secret"'])
    assert.ok(!raw.includes(banned));
  const items=list=>list.map(({kind,x,z,r,sign,eyes,packed})=>({kind,x,z,r,sign,eyes,packed}));
  const status={label,revision:s.revision,version:s.version,hash:f?sha(raw):null,night:f&&items(f.items),
    town:items(s.town.items),title:s.townTitle||'雪松镇',balance:s.festival.balance,album:f?.photos.map(o=>o.kind)};
  report.versions.push(status);return status;
}
const pages=[],browsers=[];
const start=port=>serve({port,path,keepsake:true,delay:40});
let server=await start(0);
const all=f=>Promise.all(pages.map(f));
const both=f=>all(p=>p.waitForFunction(f));
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
async function screen(p,id){
  await p.screenshot({path:out+id+'.jpg',quality:95});report.screens.push(id);console.log(id);
}
async function setup(i){
  const b=browsers[i]=await chromium.launch({headless:true,channel:'msedge'});
  report.browsers.push(b.version());
  const p=pages[i]=await b.newPage({viewport:{width:1280,height:720},hasTouch:true,acceptDownloads:true,
    reducedMotion:i?'reduce':'no-preference'});
  p.setDefaultTimeout(14000);
  p.on('pageerror',e=>{console.log(e.stack);report.errors.push(e.message);});
  p.on('console',m=>{
    if(m.type()==='error'||/WebGL: INVALID|Shader Error/.test(m.text())){
      if(m.text().includes('WebSocket connection')&&m.text().includes('failed'))return;
      console.log(m.text());report.errors.push(m.text().slice(0,160));
    }
  });
  p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(server.url))report.external++;});
  await installAudio(p);
  await p.addInitScript(t=>{
    if(!localStorage.getItem('cedar.v1.'+t.handle))localStorage.setItem('cedar.v1.'+t.handle,JSON.stringify(t));
    const fill=CanvasRenderingContext2D.prototype.fillText;
    const create=URL.createObjectURL;
    URL.createObjectURL=function(blob){
      const url=create.call(URL,blob);
      if(blob.type==='image/png')window.printSource={url,blob};
      return url;
    };
    window.prints=[];
    CanvasRenderingContext2D.prototype.fillText=function(text,...args){
      if(this.canvas.width===1650&&this.canvas.height===1320)prints.push(text);
      return fill.call(this,text,...args);
    };
  },{handle:key(98+i),room:key(1),seat:i,secret:key(3+i),name:names[i]});
  await p.goto(server.url);await p.tap('#returns a');
  await p.waitForFunction(()=>window.keepsake&&keepsake().opened&&corner().frames>12,null,{timeout:46000});
  return p;
}
async function log(name){
  const state=await all(p=>p.evaluate(()=>({...keepsake(),seat:duet().seat,revision:duet().revision,
    reduce:reveal().reduce,plucks:corner().audio.plucks,layout:yard().version,shop:yard().items[0].eyes})));
  report.steps.push({name,state});console.log(name,state.map(s=>[s.seat,s.revision,s.scene,s.shakes,s.notes.length]));return state;
}
async function layout(p,w,h){
  await p.setViewportSize({width:w,height:h});await sleep(850);
  const view=await p.evaluate(()=>{
    const fields=['seeRail','seeBook','sound','townName','keyHotspot','turn','inspect','shake','wind','makeCard','enterTown'].map(id=>{
      const el=document.getElementById(id),{x,y,width,height}=el.getBoundingClientRect();
      return {id,x,y,width,height,hit:el.contains(document.elementFromPoint(x+width/2,y+height/2))};
    });
    const r=reveal().radius*innerHeight,center=fields[4].y+fields[4].height/2-.965*r;
    const low=document.getElementById(innerHeight<=500?'winterTools':'whisper').getBoundingClientRect().top;
    return {w:innerWidth,h:innerHeight,fields,top:center-r,gap:low-(center+1.34*r),overflow:document.body.scrollWidth-innerWidth};
  });
  report.views.push(view);await screen(p,'view-'+w);
  assert.ok(view.fields.every(f=>f.width>=44&&f.height>=44&&f.hit&&f.x>=0&&f.x+f.width<=w+1),JSON.stringify(view));
  assert.ok(view.top>0&&view.gap>-1&&!view.overflow,JSON.stringify(view));
}
async function proof(p,id,expected,withNames){
  await p.waitForSelector('#exportCard:enabled');
  const info=await p.evaluate(async()=>{
    const el=document.querySelector('#paperPreview img');
    if(printSource.url!==el.src)throw Error('预览使用了不同的图像');
    const data=await printSource.blob.arrayBuffer();
    const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
    const hash=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
    const save=document.getElementById('exportCard').getBoundingClientRect();
    return {hash,w:el.naturalWidth,h:el.naturalHeight,ink:prints.splice(0),enabled:document.getElementById('printNames').checked,
      fits:save.bottom<=innerHeight&&save.right<=innerWidth};
  });
  assert.ok(info.fits&&info.w===1650&&info.h===1320&&info.enabled===withNames,JSON.stringify(info));
  assert.ok(info.ink.includes(expected));
  for(const name of names)assert.equal(info.ink.join('').includes(name),withNames);
  for(const word of [privateText,'#invite=','#return=','http','127.0.0.1',key(3),key(4)])assert.ok(!info.ink.join('').includes(word));
  const saving=p.waitForEvent('download');await p.tap('#exportCard');
  const download=await saving;
  assert.equal(download.suggestedFilename(),'平安夜明信片.png');
  const file=out+id+'.png';await download.saveAs(file);
  const bytes=readFileSync(file);assert.equal(sha(bytes),info.hash);
  const chunks=new Set();
  for(let n=8;n<bytes.length;n+=bytes.readUInt32BE(n)+12)chunks.add(bytes.toString('ascii',n+4,n+8));
  assert.ok([...chunks].every(k=>['IHDR','IDAT','sRGB','IEND','pHYs','gAMA','cHRM'].includes(k)),JSON.stringify([...chunks]));
  report.cards.push({id,...info,chunks:[...chunks],bytes:bytes.length});
}
async function run(){
  const [a,b]=await Promise.all([setup(0),setup(1)]);
  await both(()=>document.getElementById('retrySeal').offsetWidth>0&&!keepsake().saved);
  assert.equal(disk('写入失败').hash,null);await screen(a,'retry');
  assert.equal(await a.isVisible('#enterTown'),false);
  sql('DROP TRIGGER no_save');
  await a.tap('#retrySeal');await both(()=>keepsake().saved);
  const first=disk('同座重试');await sleep(800);
  assert.equal(first.revision,initial.revision+1);
  await screen(a,'globe');await log('首夜已保存');
  await a.tap('#townName');await a.fill('#proposedName','星星镇');await a.tap('#sendName');
  await b.waitForFunction(()=>document.getElementById('townName').classList.contains('reply'));
  await b.tap('#townName');await b.fill('#proposedName','锅盖镇');await b.tap('#sendName');
  await a.waitForSelector('#agreeName:visible');await screen(a,'proposal');
  await a.tap('#agreeName');await both(()=>keepsake().title==='锅盖镇'&&!document.getElementById('naming').open);
  assert.equal(disk('题签').hash,first.hash);
  await b.tap('#sound');assert.equal(await b.evaluate(()=>corner().audio.enabled),false);
  await log('双人一致');
  if(record){await all(film);await sleep(5350);}
  await a.mouse.move(580,318);await a.mouse.down();await a.mouse.move(809,318,{steps:19});await a.mouse.up();
  await b.tap('#turn');await sleep(1150);
  const angles=await log('各自旋转');assert.ok(angles[0].angle<-.6&&angles[1].angle>1);
  await screen(a,'rotated');await all(p=>p.tap('#inspect'));await sleep(890);await screen(a,'station');
  await a.tap('#shake');await both(()=>keepsake().shakes===1);await sleep(850);
  await screen(a,'snow');await screen(b,'reduced');
  await b.tap('#keyHotspot');await both(()=>keepsake().playing);
  await a.waitForFunction(()=>keepsake().notes.length===3);await screen(a,'tines');
  await both(()=>!keepsake().playing&&keepsake().notes.length===6);
  const tune=await log('同伴上发条');
  assert.equal(tune[0].plucks,6);assert.equal(tune[1].plucks,0);
  for(const [i,r] of tune.entries()){
    assert.deepEqual(r.notes.map(n=>[n.seat,n.bell]),initial.notes.map(n=>[n.seat,n.bell]));
    assert.equal(r.reduce,!!i);assert.ok(r.notes.every(n=>n.enabled===!i));
  }
  await all(p=>p.tap('#inspect'));await sleep(1350);await screen(a,'old-shop');
  await all(p=>p.tap('#inspect'));await sleep(620);await b.tap('#shake');
  await both(()=>keepsake().shakes===2);await sleep(1210);await screen(a,'pot');
  await sleep(2250);await all(p=>p.tap('#turn'));await sleep(3500);
  if(record){await sleep(5400);report.clips=await all((p,i)=>cut(p,i?'b':'a',out));}
  await a.tap('#makeCard');await proof(a,'globe-card','锅盖镇',false);await screen(a,'preview');
  await a.check('#printNames');await proof(a,'named-card','锅盖镇',true);
  await a.uncheck('#printNames');await a.waitForSelector('#exportCard:enabled');
  await a.evaluate(()=>prints.length=0);
  await a.selectOption('#coverChoice','2');await proof(a,'photo-card','锅盖镇',false);
  await a.tap('#cardDesk header button');
  await layout(a,360,660);await layout(a,390,844);
  await a.tap('#makeCard');await proof(a,'portrait-card','锅盖镇',false);await screen(a,'portrait-print');
  await a.tap('#cardDesk header button');await layout(a,844,390);await layout(a,1280,720);
  await a.tap('#enterTown');await a.waitForFunction(()=>keepsake().town);
  await b.waitForFunction(()=>keepsake().other==='town');
  await a.waitForFunction(()=>corner().mode==='follow'&&!corner().changing&&corner().camera[2]>117);
  await screen(a,'inside');await log('一座回镇');
  await b.goto(server.url);await a.waitForFunction(()=>keepsake().other==='away');
  await a.tap('#ticket');await a.tap('#icing button:first-child');
  await a.waitForFunction(()=>yard().items[0].eyes[0]===0);await screen(a,'icing');
  await a.tap('#ticketBuild');await a.tap('#items [data-kind=fir]');await a.tap('#commit');
  await a.waitForFunction(()=>yard().items.some(o=>o.kind==='fir')&&!yard().busy);
  await sleep(850);await screen(a,'plant');await a.tap('#finishBuild');
  const edited=disk('独自换糖霜和种树');assert.equal(edited.hash,first.hash);
  assert.equal(edited.town.length,first.town.length+1);
  const port=Number(new URL(server.url).port),begin=Date.now();
  await server.close();await a.waitForFunction(()=>!duet().connected);server=await start(port);
  await a.waitForFunction(()=>duet().connected&&keepsake().town&&yard().items.length===4);
  report.restartMs=Date.now()-begin;
  await a.tap('#way');await a.waitForFunction(()=>keepsake().opened);
  await a.tap('#inspect');await a.tap('#inspect');await sleep(700);await screen(a,'shop-after');
  assert.deepEqual(await a.evaluate(()=>yard().items[0].eyes),[1,2]);
  assert.equal(await a.evaluate(()=>yard().items.length),3);
  await a.tap('#wind');await a.waitForFunction(()=>keepsake().playing&&keepsake().notes.length===0);
  await a.waitForFunction(()=>keepsake().notes.length===6&&!keepsake().playing);
  assert.equal(await a.evaluate(()=>corner().audio.plucks),12);
  await b.tap('#returns a');await both(()=>window.keepsake&&keepsake().opened&&keepsake().other==='globe');
  await log('两张原票重看');await b.tap('#enterTown');
  await b.waitForFunction(()=>keepsake().town&&yard().items.length===4);
  await b.tap('#ticket');await screen(b,'other-town');
  const result=await log('乙座继承改建');
  assert.deepEqual(result.map(o=>o.shop),[[1,2],[0,2]]);
  const finish=disk('同库重开');assert.equal(finish.hash,first.hash);
  assert.deepEqual(finish.town,edited.town);assert.equal(finish.title,'锅盖镇');
  assert.ok(report.versions.every(d=>d.balance===first.balance));
  assert.deepEqual(report.errors,[]);assert.equal(report.external,0);
}
try{
  await run();writeFileSync(out+'journey.json',JSON.stringify(report,null,2));console.log('pass',report.sha256);
}catch(e){
  for(const [i,p] of pages.entries())if(p)await screen(p,'failure-'+i).catch(()=>{});
  writeFileSync('tmp/t11-progress.json',JSON.stringify(report,null,2));throw e;
}finally{
  for(const b of browsers)await b?.close();await server.close();
}
