import {createHash} from 'node:crypto';
import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {serve} from '../server/t04.js';

const dir=process.argv.includes('--record')?'evidence/T15/':'tmp/t15/';
mkdirSync(dir,{recursive:true});
const app=await serve({advent:true,path:':memory:',port:0});
// A frame with a new timestamp can still contain the preceding pale
// ticket. Compare the central area with the dark blue waiting screen
// before assigning the captured frame to a loading phase.
async function measureSurface(p,frame){
  return p.evaluate(async base64=>{
    const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
    const image=await createImageBitmap(new Blob([bytes],{type:'image/jpeg'}));
    const canvas=document.createElement('canvas');canvas.width=canvas.height=32;
    const g=canvas.getContext('2d',{willReadFrequently:true});
    g.drawImage(image,0,0,32,32);image.close();
    const rgba=g.getImageData(8,8,16,16).data;
    let r=0,y=0,b=0;
    for(let i=0;i<rgba.length;i+=4){r+=rgba[i];y+=rgba[i+1];b+=rgba[i+2];}
    return {average:Math.round((r+y+b)/768),blue:Math.round((b-r)/256)};
  },frame.bytes.toString('base64'));
}
const edge=await chromium.launch({channel:'msedge',headless:true});
const run={at:new Date().toISOString(),sha256:createHash('sha256').update(await (await fetch(app.url)).text()).digest('hex'),
  browser:edge.version(),views:[],errors:[],external:0};
try{
  for(const [width,height,still] of [[1344,756,false],[390,844,true]]){
    const p=await edge.newPage({viewport:{width,height},hasTouch:still,isMobile:still});
    p.on('pageerror',e=>run.errors.push(e.message));
    p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(app.url))run.external++;});
    await p.goto(app.url);
    const cdp=await p.context().newCDPSession(p),images=[];
    cdp.on('Page.screencastFrame',evt=>{
      cdp.send('Page.screencastFrameAck',{sessionId:evt.sessionId}).catch(()=>{});
      if(images.length<140)images.push({at:evt.metadata.timestamp*1000,bytes:Buffer.from(evt.data,'base64')});
    });
    await p.evaluate(still=>{
      if(still)sessionStorage.setItem('cedar.t15.display',JSON.stringify({reduce:true}));
      const loading=document.querySelector('#loading');
      window.captions=[];
      const measure=()=>{
        if(!document.querySelector('#boarding').hidden)return;
        const crystal=loading.querySelector('canvas');
        if(!crystal)return;
        const caption=document.getElementById('phase').textContent;
        if(!loading.hidden&&captions.at(-1)?.text===caption)return;
        const {x,y,width,height}=crystal.getBoundingClientRect();
        captions.push({at:performance.timeOrigin+performance.now(),visible:!loading.hidden,
          text:caption,x,y,width,height,animation:getComputedStyle(crystal).animationName,
          readable:crystal.getContext('2d').getContextAttributes().willReadFrequently});
      };
      new MutationObserver(measure).observe(loading,{childList:true,subtree:true,attributes:true});
    },still);
    await p.fill('#nickname','初雪');
    await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:width,maxHeight:height,everyNthFrame:still?1:4});
    await p.click('#enter');
    await p.waitForFunction(()=>window.duet&&duet().connected&&corner().frames>10,null,{timeout:42000});
    await cdp.send('Page.stopScreencast');
    const log=await p.evaluate(()=>({captions,reduce:corner().reduce}));
    const [first,second,done]=log.captions;
    assert.ok(first.visible&&second.visible&&!done.visible);
    assert.ok(first.text.includes('小镇居民')&&second.text.includes('灯光'));
    assert.ok(first.x>0&&first.x+first.width<width&&first.y>0&&first.y+first.height<height);
    assert.equal(first.animation,still?'none':'arrival');
    assert.equal(log.reduce,still);
    assert.ok(log.captions.every(c=>c.readable));
    // Only this freshly created, fictional page was captured. Keep one
    // genuine frame of each waiting state if the compositor submitted it.
    const samples=[];
    for(const [index,[a,b]] of [[first,second],[second,done]].entries()){
      // With motion reduced, a caption can be painted just once, shortly
      // after its mutation. Keep the most recent committed frame from the
      // visible interval when there are no intermediate animation frames.
      const targets=images.filter(v=>v.at>a.at+120&&v.at<b.at);
      if(still)targets.push(...images.filter(v=>v.at>a.at+1&&v.at<=a.at+120).reverse());
      for(const img of targets){
        const surface=await measureSurface(p,img);
        if(surface.average>=130||surface.blue<6)continue;
        const file='loading-'+width+'-'+(index+1)+'.jpg';
        writeFileSync(dir+file,img.bytes);samples.push({file,at:img.at,surface});
        break;
      }
    }
    run.views.push({width,height,still,...log,samples});
    console.log(width,first.animation,images.length,samples.map(v=>v.file));
    await p.close();
  }
  assert.deepEqual(run.errors,[]);assert.equal(run.external,0);
  writeFileSync(dir+'loading.json',JSON.stringify(run,null,2));
}finally{await edge.close();await app.close()}
