import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,writeFileSync,existsSync} from 'node:fs';
import {serve} from '../server/t04.js';
import {archive} from '../server/rooms.js';
import {sample} from './device-room.js';
import {installAudio} from './duet-sound.js';
import assert from 'node:assert/strict';
if(existsSync('tmp/pw-video'))process.env.PLAYWRIGHT_BROWSERS_PATH??=resolve('tmp/pw-video');
const {chromium}=await import('playwright-core');

const flag=n=>process.argv.includes('--'+n);
export const baseline=flag('baseline'),record=flag('record'),video=flag('film'),dense=flag('dense');
export const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
const recital=flag('t26'),rink=recital||flag('t25'),ridge=rink||flag('t24'),frost=ridge||flag('t23'),hearth=frost||flag('t22'),solstice=hearth||flag('t21'),noel=solstice||flag('t20'),clay=noel||flag('t19'),together=clay||flag('t18'),play=together||flag('t17'),life=play||flag('t16'),advent=life||flag('t15');
export const out=(recital?(record?'evidence/T26/':'tmp/t26/'):rink?(record?'evidence/T25/':'tmp/t25/'):ridge?(record?'evidence/T24/':'tmp/t24/'):frost?(record?'evidence/T23/':'tmp/t23/'):hearth?(record?'evidence/T22/':'tmp/t22/'):solstice?(record?'evidence/T21/':'tmp/t21/'):noel?(record?'evidence/T20/':'tmp/t20/'):clay?(record?'evidence/T19/':'tmp/t19/'):together?(record?'evidence/T18/':'tmp/t18/'):play?(record?'evidence/T17/':'tmp/t17/'):life?(record?'evidence/T16/':'tmp/t16/'):advent?(record?'evidence/T15/':'tmp/t15/'):(record?'evidence/T13/':'tmp/t13/'))+(baseline?'before/':'after/');
mkdirSync(out,{recursive:true});
export const write=(name,data)=>writeFileSync(out+name+'.json',JSON.stringify(data,null,2));
export async function run({seed=true,delay=0,scenario,fixture,preview},fn){
  const path=mkdtempSync('tmp/t13-')+'/station.sqlite';
  const test=seed&&sample(dense);
  if(test&&!preview){const db=archive(path);try{db.save(fixture?fixture():test.data);}finally{db.close();}}
  const app=await serve({port:0,recital:recital&&!baseline,rink:recital||rink&&!baseline,ridge:rink||ridge&&!baseline,frost:ridge||frost&&!baseline,hearth:frost||hearth&&!baseline,solstice:hearth||solstice&&!baseline,noel:solstice||noel&&!baseline,clay:noel||clay&&!baseline,together:clay||together&&!baseline,play:together||play&&!baseline,life:play||life&&!baseline,advent:life||advent&&!baseline,polish:advent||!baseline,fair:true,path:preview?':memory:':path,preview,delay});
  const pageBytes=Buffer.from(await (await fetch(app.url)).arrayBuffer());
  const bytes=preview?Buffer.from(pageBytes.toString().replace(/<meta name="t(?:1[89]|2[0123456])-preview"[\s\S]*?<\/script><\/head>/,'</head>')):pageBytes;
  const pages=[],browsers=[],report={scenario,sha256:createHash('sha256').update(bytes).digest('hex'),
    delay,at:new Date().toISOString(),clients:[],ack:[],errors:[],external:0};
  const all=f=>Promise.all(pages.map(f));
  const both=fn=>all(p=>p.waitForFunction(fn,null,{timeout:125000}));
  async function open({width=1280,height=720,touch=true,dpr=1,invite,movie}={}){
    const seat=pages.length;
    const browser=await chromium.launch({channel:'msedge',headless:true});
    browsers.push(browser);
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:touch,isMobile:touch,
      ...(movie?{recordVideo:{dir:'tmp/t13-capture',size:{width,height}}}:{})});
    pages.push(p);await installAudio(p);
    p.setDefaultTimeout(50000);
    p.cdp=await p.context().newCDPSession(p);
    p.on('pageerror',e=>{report.errors.push(e.message);console.error(e.stack);});
    p.on('console',m=>{if(/WebGL: INVALID|Shader Error/.test(m.text())){report.errors.push(m.text().slice(0,180));console.error(m.text().slice(0,2400));}});
    p.on('request',q=>{if(/^https?:/.test(q.url())&&!q.url().startsWith(app.url))report.external++;});
    p.on('websocket',ws=>{
      const pending=new Map();
      ws.on('framesent',e=>{
        const m=JSON.parse(e.payload);
        if(m.id)pending.set(m.id,{type:m.type,at:performance.now()});
      });
      ws.on('framereceived',e=>{
        const m=JSON.parse(e.payload),sent=pending.get(m.ack);
        if(!sent)return;
        pending.delete(m.ack);
        report.ack.push({seat,type:sent.type,ms:+(performance.now()-sent.at).toFixed(1)});
      });
    });
    p.on('websocket',ws=>ws.on('framereceived',e=>{
      const m=JSON.parse(e.payload);
      if(m.state)p.state=m.state;
      if(m.error){console.error(m.type,m.error);report.errors.push(m.error);}
    }));
    if(seed&&!preview)await p.addInitScript(t=>localStorage.setItem('cedar.v1.'+t.handle,JSON.stringify(t)),test.seats[seat]);
    await p.goto(seed?app.url+'#return='+test.seats[seat].handle:invite||app.url);
    p.hit=s=>touch?p.tap(s):p.click(s);
    if(!seed){await p.fill('#nickname',seat?'阿岚':'小满');await p.hit('#enter');}
    await p.waitForFunction(()=>window.keepsake&&duet().connected&&corner().frames>4);
    const device=await p.evaluate(()=>{
      const gl=document.querySelector('#town').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
      return {gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),coarse:matchMedia('(pointer:coarse)').matches,low:corner().low,size:corner().size};
    });
    report.clients.push({width,height,touch,dpr,browser:browser.version(),...device});
    return p;
  }
  try{
    await fn({open,pages,all,both,report,path,app});
    assert.deepEqual(report.errors,[]);assert.equal(report.external,0);
    write(scenario,report);
    console.log('ok',scenario,report.sha256);
  }catch(error){
    console.error('failed',scenario,error.message);
    await all(async(p,i)=>{
      if(p.isClosed())return;
      console.log(i,await p.evaluate(()=>[document.body.className,window.duet?.(),document.querySelector('dialog[open]')?.id,window.eve?.().step,window.ride?.().step,window.reveal?.().step,window.keepsake?.().opened]));
      await p.screenshot({path:'tmp/t13-failure'+i+'.jpg',timeout:5000}).catch(()=>{});
    });
    throw error;
  }finally{
    await Promise.all(browsers.map(b=>b.close()));await app.close();
  }
}
