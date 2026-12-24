import {chromium} from 'playwright-core';
import {serve} from '../server/t04.js';
import {writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const advent=process.argv.includes('--t15');
const dir=process.argv.includes('--record')?(advent?'evidence/T15/after/':'evidence/T13/after/'):(advent?'tmp/t15/after/':'tmp/t13/after/');
mkdirSync(dir,{recursive:true});
const app=await serve({advent,polish:true,path:':memory:',port:0});
const record={sha256:createHash('sha256').update(Buffer.from(await (await fetch(app.url)).arrayBuffer())).digest('hex'),
  width:390,height:844,dpr:3,simulated:true,rounds:[],errors:[]};
const save=()=>writeFileSync(dir+'portrait.json',JSON.stringify(record,null,2));
try{
  for(let j=0;j<3;j++){
    const browser=await chromium.launch({channel:'msedge',headless:true});
    try{
      record.edge=browser.version();
      const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
      p.on('pageerror',e=>record.errors.push(e.message));p.setDefaultTimeout(52000);
      const c=await p.context().newCDPSession(p);
      await c.send('Network.enable');await c.send('Network.setCacheDisabled',{cacheDisabled:true});
      await p.goto(app.url);
      await p.fill('#nickname','初雪');
      await p.evaluate(()=>window.go=performance.now());
      await p.tap('#enter');
      await p.waitForFunction(()=>window.duet&&duet().connected&&corner().frames>1);
      const stick=await p.locator('#stick').boundingBox();
      const point={x:stick.x+stick.width/2,y:stick.y+stick.height/2-32,id:0};
      await p.evaluate(()=>{window.pos=corner().position;window.now=performance.now();});
      await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
      await p.waitForFunction(()=>Math.hypot(...corner().position.map((v,i)=>v-pos[i]))>.015);
      const data=await p.evaluate(()=>{
        const done=performance.now(),m=townMeter();
        return {now:done,fromEntryMs:done-go,stickToMotion:done-now,firstFrame:m.firstFrameMs,low:m.low,
          size:m.size,shadowSize:m.shadowSize,dpr:m.dpr,sampling:m.sampling};
      });
      await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      console.log(j,data);record.rounds.push(data);save();
      assert.ok(data.low&&data.shadowSize===1536&&data.dpr===3&&data.size[0]<=390);
      if(j!==2)continue;
      await p.tap('#ticket');record.invites=[];
      for(const [width,height] of [[390,844],[844,390],[320,568],[667,320]]){
        await p.setViewportSize({width,height});await p.waitForTimeout(350);
        await p.locator('#another').scrollIntoViewIfNeeded();
        const area=await p.locator('#another').evaluate(el=>{
          const {x,y,width,height}=el.getBoundingClientRect();
          return {w:width,h:height,centre:el.contains(document.elementFromPoint(x+width/2,y+height/2))};
        });
        assert.ok(area.centre&&area.h>=44);
        record.invites.push({width,height,...area});
        await p.screenshot({path:dir+'invite-'+width+'.jpg',quality:91,scale:'css'});
      }
      await p.tap('#close');await p.tap('#gear');await p.tap('#largePrint');await p.tap('#reduce');
      await p.tap('#close');await p.reload();
      await p.waitForFunction(()=>window.duet&&duet().connected&&corner().frames>1);
      record.restored=await p.evaluate(()=>[document.body.classList.contains('largePrint'),corner().reduce,corner().low]);
      assert.deepEqual(record.restored,[true,true,true]);
    }finally{await browser.close();}
  }
  const values=record.rounds.map(s=>s.now).sort((a,b)=>a-b);
  record.median=values[1];record.slowest=values[2];save();assert.deepEqual(record.errors,[]);
}finally{await app.close();}
