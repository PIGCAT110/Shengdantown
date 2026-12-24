import {run,out,sleep} from './device-edge.js';
import {preview as base} from '../scripts/try-t20.js';
import {preview as current} from '../scripts/try-t21.js';
import {preview as t22} from '../scripts/try-t22.js';
const preview=process.argv.includes('--t22')?t22:process.argv.includes('--t21')?current:base;
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';

assert.ok(process.argv.includes('--t20')||process.argv.includes('--t21')||process.argv.includes('--t22'));
const quick=process.argv.includes('--quick');
await run({preview,scenario:'sunlight'},async({open,report})=>{
  const a=await open({width:1728,height:972,touch:false});
  const get=()=>a.evaluate(()=>{
    const {position,camera,vFov,time,light,low,mode,place,render,size,readyMs}=corner();
    const {tiers,star,street,step}=eve();
    return {position,camera,vFov,time,light,low,mode,place,render,size,readyMs,tiers,star,street,step};
  });
  a.setDefaultTimeout(12500);
  report.images=[];
  const exposure=buffer=>a.evaluate(async b=>{
    const i=new Image();i.src='data:image/jpeg;base64,'+b;await i.decode();
    const c=document.createElement('canvas');c.width=576;c.height=324;const ctx=c.getContext('2d');
    ctx.drawImage(i,0,0,c.width,c.height);const d=ctx.getImageData(0,0,c.width,c.height).data;
    let sum=0,sq=0,clip=0,dark=0;const n=d.length/4;
    for(let j=0;j<d.length;j+=4){
      const l=(d[j]*.213+d[j+1]*.715+d[j+2]*.072);
      sum+=l;sq+=l*l;if(l>253)clip++;if(l<6)dark++;
    }
    return {luma:sum/n,sigma:Math.sqrt(sq/n-(sum/n)**2),clip:clip/n,dark:dark/n};
  },buffer.toString('base64'));
  async function snap(name){
    await a.keyboard.press('h');await sleep(180);
    const state=await get(),file=name+'.jpg';
    const data=await a.screenshot({type:'jpeg',quality:98});
    await a.keyboard.press('h');
    const info=await exposure(data);
    console.log(name,state.place,state.mode,state.time,info.luma.toFixed(),info.clip.toFixed(3),state.render.calls);
    assert.ok(info.sigma>16&&info.clip<.12&&info.dark<.08);
    writeFileSync(out+file,data);
    report.images.push({...state,...info,file,hash:createHash('sha256').update(data).digest('hex')});
    return state;
  }
  async function change(i){
    const t=await a.evaluate(()=>+document.querySelector('#light [aria-pressed=true]').dataset.time);
    for(let k=t;k!==i;k=(k+1)%3)await a.click('#light [aria-pressed=true]');
    await a.waitForFunction(i=>Math.abs(corner().light-i)<.0015,i);
    await sleep(150);
    const s=await get();assert.equal(s.star,i===2?1:0);assert.equal(s.tiers,i===2?6:0);
    return s;
  }
  async function go(k){
    if((await get()).mode==='map'){
      await a.keyboard.press('Escape');
      await a.waitForFunction(()=>corner().mode!=='map'&&!corner().changing);
    }
    if((await get()).mode==='follow'){
      await a.click('#view');
      await a.waitForFunction(()=>corner().mode==='first'&&!corner().changing);
    }
    await a.keyboard.press('m');await a.click('#place-'+k);
    await a.waitForFunction(i=>corner().place===i&&corner().mode==='first'&&!corner().changing,k);
    await sleep(780);
  }
  await a.waitForFunction(()=>corner().light>1.998&&corner().residents?.scene?.synced);
  await a.screenshot({path:out+'controls.jpg',quality:95});
  for(const [k,key] of [[5,'plaza'],[2,'bakery'],[10,'station'],[14,'bridge']]){
    if(k!==5)await go(k);
    await change(2);const first=await snap(key+'-night');
    await change(0);const next=await snap(key+'-day');
    assert.deepEqual(first.position,next.position);assert.equal(first.vFov,next.vFov);
    assert.ok(Math.hypot(...next.camera.map((x,i)=>x-first.camera[i]))<.04);
    if(k===5||k===2){
      await change(1);await snap(key+'-dusk');
      if(!quick){
        await change(2);await a.click('#view');await a.waitForFunction(()=>corner().mode==='follow'&&!corner().changing);
        await snap(key+'-follow');
        await a.click('#map');await a.waitForFunction(()=>corner().mode==='map'&&!corner().changing);await sleep(630);await snap(key+'-map');
      }
    }
  }
  if(!quick){
    for(const [i,name] of [[8,'sweets'],[19,'cat'],[23,'lane'],[20,'deer'],[11,'lake'],[24,'chef'],[4,'bench'],[13,'tower'],[7,'train'],[12,'forest']]){
      await go(i);await change(2);await snap(name);
    }
    await a.click('#gear');await a.check('#low');await a.click('#close');
    for(const [k,name] of [[5,'plaza'],[2,'bakery']]){
      await go(k);await change(0);assert.ok((await snap(name+'-low-day')).low);
      await change(2);assert.ok((await snap(name+'-low-night')).low);
    }
  }
});
