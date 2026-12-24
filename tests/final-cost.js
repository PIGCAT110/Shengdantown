import {chromium} from 'playwright-core';
import {createHash} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';

const dir='tmp/t39/'+(process.argv.includes('--before')?'before':'after')+'/';
mkdirSync(dir,{recursive:true});
const app=await serve({recital:true,path:':memory:',port:0});
const info={sha256:createHash('sha256').update(Buffer.from(await (await fetch(app.url)).arrayBuffer())).digest('hex'),
  cold:[],views:[],rounds:[],errors:[]};
function trackBuffers(){
  // Count requested buffer storage, not total GPU residency. No buffer is retained by the probe.
  const sizes=new WeakMap(),proto=WebGL2RenderingContext.prototype;
  const {bufferData,deleteBuffer}=proto;
  let bytes=0;
  proto.bufferData=function(target,src,...args){
    const result=bufferData.call(this,target,src,...args);
    if(target===this.ARRAY_BUFFER||target===this.ELEMENT_ARRAY_BUFFER){
      const buffer=this.getParameter(target===this.ARRAY_BUFFER?this.ARRAY_BUFFER_BINDING:this.ELEMENT_ARRAY_BUFFER_BINDING);
      const size=this.getBufferParameter(target,this.BUFFER_SIZE);
      bytes+=size-(sizes.get(buffer)||0);sizes.set(buffer,size);
    }
    return result;
  };
  proto.deleteBuffer=function(buffer){
    bytes-=sizes.get(buffer)||0;sizes.delete(buffer);return deleteBuffer.call(this,buffer);
  };
  window.bufferBytes=()=>bytes;
}
async function retained(p,c){
  await c.send('HeapProfiler.collectGarbage');
  const dom=await c.send('Memory.getDOMCounters'),heap=await c.send('Runtime.getHeapUsage');
  return {...await p.evaluate(()=>{
    const {memory,audio,mode,position,place}=corner();
    return {memory,mode,position,place,voices:audio.live,scenes:townMeter().scenes,buffers:bufferBytes()};
  }),dom,heap};
}
async function sample(ms){
  return new Promise(done=>{
    let start,last;
    const times=[];
    function end(){
      const t=performance.now();
      if(last)times.push(t-last);
      last=t;start??=t;
      if(t-start<ms)return requestAnimationFrame(end);
      times.sort((a,b)=>a-b);
      const q=v=>+times[Math.ceil(times.length*v)-1].toFixed(2);
      const {render,sampling,mode,place,shadowSize,hdr,low,camera,light}=corner();
      done({mode,place,camera,light,hdr,low,shadowSize,sampling,render,frames:times.length,ms:t-start,
        fps:Math.round(times.length*100000/(t-start))/100,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),over100:times.filter(t=>t>100).length});
    }
    requestAnimationFrame(end);
  });
}
const save=()=>writeFileSync(dir+'cost.json',JSON.stringify(info,null,2));
try{
  for(let i=0;i<4;i++){
    const browser=await chromium.launch({channel:'msedge',headless:true});
    try{
      info.browser=browser.version();
      const p=await browser.newPage({viewport:{width:1280,height:720}});
      const c=await p.context().newCDPSession(p);
      p.on('pageerror',e=>info.errors.push(e.message));
      p.on('console',m=>{if(/WebGL: INVALID|Shader Error|CONTEXT_LOST/.test(m.text()))info.errors.push(m.text().slice(0,210));});
      await c.send('Network.enable');await c.send('Network.setCacheDisabled',{cacheDisabled:true});
      if(i===3)await p.addInitScript(trackBuffers);
      await p.goto(app.url);
      await p.fill('#nickname','初雪');
      await p.evaluate(()=>{window.go=performance.now();document.querySelector('#enter').click();});
      await p.waitForFunction(()=>window.duet&&duet().connected&&window.corner?.().frames>2,null,{timeout:65000});
      await p.evaluate(()=>document.querySelector('#arrival31')?.click());
      await p.waitForFunction(()=>!document.body.classList.contains('inArrival')&&!corner().changing);
      if(i<3){
        await p.evaluate(()=>{window.originPos=corner().position;});
        await p.keyboard.down('w');
        await p.waitForFunction(()=>Math.hypot(...corner().position.map((v,k)=>v-originPos[k]))>.015);
        await p.keyboard.up('w');
        const t=await p.evaluate(()=>({first:corner().firstReady-go,move:performance.now()-go}));
        info.cold.push(t);console.log('cold',i,t);save();continue;
      }
      info.gpu=await p.evaluate(()=>{
        const gl=document.querySelector('#town').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
        return ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      });
      const press=async key=>{
        if(key)await p.keyboard.press(key);
        await p.waitForTimeout(1050);await p.waitForFunction(()=>!corner().changing);
      };
      for(const key of ['','v','b']){
        await press(key);
        const view=await p.evaluate(sample,20000);
        console.log(view.mode,view.fps,view.p95,view.render.triangles);
        info.views.push(view);save();
        await p.screenshot({path:dir+view.mode+'.png'});
      }
      assert.equal(new Set(info.views.map(v=>v.mode)).size,3);
      await press('b');await press('v');
      for(let j=0;j<4;j++){
        if(j)for(const place of [11,10]){
          await p.keyboard.press('m');await p.click('#place-'+place);
          await press('');
        }
        const row=await retained(p,c);
        console.log(j,row.mode,row.place,row.buffers,row.heap,row.memory);
        info.rounds.push(row);save();
      }
      assert.deepEqual(info.errors,[]);
    }finally{await browser.close();}
  }
}finally{await app.close();}
