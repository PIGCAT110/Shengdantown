import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {serve} from '../server/t04.js';
import {preview} from '../scripts/try-t26.js';

const dir=process.argv.includes('--record')?'evidence/T34':'tmp/t34';
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true});
const report={edge:browser.version(),errors:[],samples:[],widths:[]};
const station=await serve({port:0,path:':memory:',recital:true});
const rink=await serve({port:0,path:':memory:',recital:true,preview});

async function open(url,missing=false){
  const p=await browser.newPage({viewport:{width:1280,height:800}});
  p.setDefaultTimeout(25000);
  p.on('pageerror',e=>{report.errors.push(e.message);console.error(e.message);});
  p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(url))report.errors.push('external');});
  if(missing)await p.route('**/christmas.mp3',r=>r.fulfill({status:404}));
  await p.addInitScript(()=>{
    const connect=AudioNode.prototype.connect;
    window.tracks=0;
    AudioNode.prototype.connect=function(dest,...args){
      if(this instanceof MediaElementAudioSourceNode){
        window.tracks++;window.song=this.mediaElement;window.fader=dest;
        window.meter=this.context.createAnalyser();
        connect.call(dest,meter);
      }
      if(dest===this.context.destination)window.master=this;
      return connect.call(this,dest,...args);
    };
  });
  await p.goto(url);
  assert.equal(await p.evaluate(()=>tracks),0);
  return p;
}
const ready=p=>p.waitForFunction(()=>window.duet?.().connected&&window.corner?.().frames>4,null,{timeout:65000});
const audible=p=>p.waitForFunction(()=>window.song?.currentTime>.2&&!song.paused&&fader.gain.value>.01);
async function sample(p,name){
  const result=await p.evaluate(name=>{
    const data=new Float32Array(meter.fftSize);
    meter.getFloatTimeDomainData(data);
    return {name,tracks,time:song.currentTime,duration:song.duration,paused:song.paused,
      rms:Math.sqrt(data.reduce((s,v)=>s+v*v,0)/data.length),loop:song.loop,
      level:fader.gain.value,master:master.gain.value,context:master.context.state};
  },name);
  console.log(name,result.time.toFixed(2),result.paused,result.level.toFixed(3),result.rms.toFixed(4));
  assert.equal(result.tracks,1);
  report.samples.push(result);
  return result;
}
async function slider(p,id,value){
  await p.locator('#'+id).evaluate((el,value)=>{
    el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));
  },value);
  await p.waitForTimeout(400);
}
async function visibility(p,hidden){
  await p.evaluate(hidden=>{
    if(hidden)Object.defineProperty(document,'hidden',{value:true,configurable:true});
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  },hidden);
}
try{
  const p=await open(station.url);
  await p.click('#freeBuild');await ready(p);await audible(p);
  const start=await sample(p,'建造入镇');
  assert.ok(start.loop&&Math.abs(start.duration-141.88)<.1&&start.rms>0);
  for(const width of [360,375,390,412,720,1280]){
    await p.setViewportSize({width,height:width<500?844:800});
    await p.waitForTimeout(240);
    const layout=await p.evaluate(()=>{
      const box=id=>document.getElementById(id).getBoundingClientRect();
      const a=box('placesTab'),b=box('planTools'),control=box('buildGear');
      const hit=document.elementFromPoint(control.x+control.width/2,control.y+control.height/2);
      return {overlap:a.bottom>b.top&&a.right>b.left,clickable:!!hit?.closest('#buildGear'),
        gear:!!document.querySelector('#buildGear svg')};
    });
    report.widths.push({width,...layout});console.log(width,layout);
    if(width===390||layout.overlap)await p.screenshot({path:dir+'/build-'+width+'.jpg',quality:88});
  }
  await p.click('#buildGear');
  await p.screenshot({path:dir+'/settings.jpg',quality:89});
  await slider(p,'musicVolume',0);
  const quiet=await sample(p,'单关音乐');
  assert.ok(quiet.paused&&quiet.master>.5&&quiet.rms===0);
  await slider(p,'musicVolume',45);
  await audible(p);
  assert.ok((await sample(p,'音乐恢复')).time>=quiet.time-.05);
  await slider(p,'volume',0);
  assert.ok((await sample(p,'总音量归零')).paused);
  await slider(p,'volume',39);await p.click('#close');
  await p.click('#finishBuild');await p.waitForSelector('#sound');await audible(p);
  const walk=await sample(p,'收工');
  assert.ok(Math.abs(walk.master-.39)<.01);
  await p.click('#sound');await p.waitForTimeout(320);
  const muted=await sample(p,'扬声器静音');assert.ok(muted.paused&&muted.master<.001);
  await p.click('#sound');await audible(p);
  await visibility(p,true);await p.waitForTimeout(300);
  const back=await sample(p,'模拟后台');assert.ok(back.paused&&back.context==='suspended');
  await visibility(p,false);await audible(p);
  await p.waitForTimeout(400);
  assert.ok((await sample(p,'模拟回前台')).time>back.time);
  await p.evaluate(()=>song.currentTime=song.duration-.8);
  await p.waitForFunction(()=>song.currentTime>140);
  await p.waitForFunction(()=>song.currentTime<3&&song.currentTime>.25);
  assert.ok((await sample(p,'游戏内曲终循环')).rms>0);
  await p.reload();await ready(p);
  await p.click('#buildGear');await audible(p);
  assert.equal(await p.inputValue('#musicVolume'),'45');
  await sample(p,'回访并点设置');
  await p.close();

  const a=await open(station.url);
  await a.fill('#nickname','小满');await a.click('#enter');await ready(a);await audible(a);
  assert.ok((await sample(a,'剧情入镇')).rms>0);
  await a.keyboard.press('Escape');
  await a.waitForFunction(()=>!document.body.classList.contains('inArrival'));
  await a.keyboard.press('1');await a.waitForFunction(()=>corner().audio.tones>0);
  await a.waitForTimeout(300);
  const bell=await sample(a,'铜铃');
  assert.ok(bell.level>.04&&bell.level<.08);
  await a.waitForFunction(()=>fader.gain.value>.28);
  await sample(a,'铜铃余音后');await a.close();

  const b=await open(rink.url);
  await b.goto(await b.locator('#returns a').first().evaluate(el=>el.href));
  await ready(b);await b.click('#gear');await b.click('#close');await audible(b);
  await sample(b,'冰场候演');
  const {checkIn}=await import('./lake-walk.js');
  await checkIn(b);await b.click('#rink-encore');
  await b.waitForFunction(()=>corner().audio.concert.voices>0&&song.paused);
  const show=await sample(b,'花滑曲开始');assert.ok(show.level<.001);
  await b.click('#rink-mute');await b.click('#rink-mute');
  await b.waitForTimeout(380);assert.ok((await sample(b,'表演静音再开')).paused);
  await b.click('#rink-exit');await audible(b);await b.waitForTimeout(500);
  assert.ok((await sample(b,'退出表演')).time>show.time);
  await b.close();

  const c=await open(station.url,true);
  await c.click('#freeBuild');await ready(c);await c.click('#buildGear');
  await c.waitForSelector('#musicError:visible');
  assert.ok(await c.evaluate(()=>yard().editing&&corner().audio.context==='running'));
  await c.close();report.missingHandled=true;
  assert.deepEqual(report.errors,[]);
  assert.ok(report.widths.every(v=>!v.overlap&&v.clickable&&v.gear));
}finally{
  writeFileSync(dir+'/checks.json',JSON.stringify(report,null,2));
  await browser.close();await station.close();await rink.close();
}
