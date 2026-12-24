import {chromium} from 'playwright-core';
import {installAudio} from './duet-sound.js';
import {serve} from '../server/t04.js';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const out=process.argv.includes('--record')?'evidence/T43':'tmp/t43';
mkdirSync(out,{recursive:true});
const app=await serve({port:0,recital:true,path:':memory:'});
const browser=await chromium.launch({channel:'msedge',headless:true});
const p=await browser.newPage({viewport:{width:1280,height:720}});
p.setDefaultTimeout(9000);
const cuts=JSON.parse(readFileSync('assets/winter43.json'));
const report={browser:browser.version(),build:createHash('sha256').update(readFileSync('output/雪松镇-T26.html')).digest('hex'),errors:[],events:[]};
p.on('pageerror',e=>{report.errors.push(e.message);console.log(e.stack);});
const wait=ms=>p.waitForTimeout(ms);
async function record(name){
  await p.evaluate(()=>{
    window.origin43=mix.context.currentTime;
    const rec=window.rec43=new MediaRecorder(mix.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:192000});
    const data=[];
    rec.ondataavailable=e=>data.push(e.data);
    window.data43=new Promise(resolve=>rec.onstop=()=>resolve(new Blob(data).arrayBuffer()));
    rec.start();
  });
  await event(name+'-start');await wait(360);
}
async function save(name){
  const bytes=await p.evaluate(async()=>{
    rec43.stop();
    const a=new Uint8Array(await data43);
    let base64='';
    for(let j=0;j<a.length;j+=49152)base64+=btoa(String.fromCharCode(...a.subarray(j,j+49152)));
    return base64;
  });
  writeFileSync(out+'/'+name+'.webm',Buffer.from(bytes,'base64'));
}
async function event(name){
  const s=await p.evaluate(()=>{const {position,audio,steps}=corner();return {seconds:mix.context.currentTime-origin43,position,steps,audio:audio.winter};});
  console.log(name,s.seconds.toFixed(2),s.steps,s.audio?.playing);report.events.push({name,...s});return s;
}
const menu=async selector=>{
  if(!await p.isVisible('#sparks31'))await p.click('#spark31');
  await p.click(selector);
};
const setMusic=async n=>{
  await p.click('#gear');
  await p.locator('#musicVolume').evaluate((slider,n)=>{slider.value=n;slider.dispatchEvent(new Event('input',{bubbles:true}));},n);
  await p.click('#close');await wait(360);
};
async function walk(){
  await event('walk');await p.keyboard.down('w');await wait(2450);
  await event('run');await p.keyboard.down('Shift');await wait(1980);
  await p.keyboard.up('Shift');await p.keyboard.up('w');await wait(870);
  await event('rest');
}
try{
  await installAudio(p);
  // Read actual Web Audio source starts, without calling any game sound methods.
  await p.addInitScript(cuts=>{
    window.log43=[];
    const end=Math.max(...Object.values(cuts).map(([at,len])=>at+len));
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(t,offset,...args){
      if(this.buffer?.duration>=end&&this.buffer.duration<end+.15&&offset!=null){
        const key=Object.keys(cuts).find(k=>Math.abs(cuts[k][0]-offset)<.0001);
        log43.push({key,time:t,rate:this.playbackRate.value});
      }
      return start.call(this,t,offset,...args);
    };
  },cuts);
  await p.goto(app.url);await p.click('#freeBuild');
  await p.waitForFunction(()=>window.corner?.().frames>4&&duet().connected,null,{timeout:65000});
  await p.click('#finishBuild');await p.waitForSelector('#spark31');
  await p.waitForFunction(()=>corner().audio.winter.state==='ready');
  await menu('#goPlaza31');await wait(1100);
  if(await p.isVisible('#sparks31'))await p.click('#spark31');
  await setMusic(0);
  await record('effects');
  await walk();
  await menu('#wand31');await wait(2500);await menu('#wand31');await wait(730);
  await event('sparkler');
  await menu('[data-bloom="2"]');await p.waitForSelector('#endShow31');await event('square');
  await wait(1720);await p.screenshot({path:out+'/plaza.jpg',quality:87});await wait(4380);
  const first=await event('end');await save('effects');
  assert.ok(first.steps>=9);assert.equal(first.audio.playing,0);
  const c=first.audio.counts;
  assert.ok(['wand0','wand1','wand2'].filter(k=>c[k]).length>=2);
  assert.equal(c.bloom,1);assert.equal(c.rose,2);assert.equal(c.lift,2);
  assert.equal(c.fan,1);assert.equal(c.trail,1);
  await setMusic(32);
  await record('mix');await walk();
  await menu('[data-bloom="5"]');await p.waitForSelector('#endShow31');await event('willow');
  await wait(6200);await save('mix');
  await p.click('#sound');
  const muted=await event('mute');await p.keyboard.down('s');await wait(1050);await p.keyboard.up('s');
  await menu('[data-bloom="1"]');await p.waitForSelector('#endShow31');await wait(4000);
  const silent=await event('silent');assert.deepEqual(muted.audio.counts,silent.audio.counts);
  await p.keyboard.press('Escape');await wait(650);await p.click('#sound');await wait(400);
  assert.equal((await event('resume')).audio.playing,0);
  await menu('[data-bloom="0"]');await p.waitForSelector('#endShow31');await wait(1300);
  await event('before-hidden');
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
  await wait(2750);assert.equal(await p.evaluate(()=>corner().audio.context),'suspended');
  await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
  await wait(450);const after=await event('after-hidden');assert.equal(after.audio.playing,0);
  report.sources=await p.evaluate(()=>log43);
  const boots=report.sources.filter(s=>s.key?.startsWith('boot'));
  assert.ok(new Set(boots.map(s=>s.key)).size>=4);
  for(let j=1;j<boots.length;j++)assert.ok(!boots.slice(Math.max(0,j-2),j).some(s=>s.key===boots[j].key));
  assert.deepEqual(report.errors,[]);
}catch(e){
  await p.screenshot({path:'tmp/t43/fail.jpg'});
  report.errors.push(e.message);console.error(e.stack,(await p.locator('body').innerText()).slice(-250));process.exitCode=1;
}finally{
  writeFileSync(out+'/browser.json',JSON.stringify(report,null,2));
  await browser.close();await app?.close();
}
