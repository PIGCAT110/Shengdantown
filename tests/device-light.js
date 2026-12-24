import {run,out,sleep} from './device-edge.js';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
mkdirSync(out+'light',{recursive:true});
const scenario='light';
await run({seed:false,scenario},async({open,report})=>{
  const p=await open({touch:false});
  report.shots=[];
  await p.click('#gear');await p.uncheck('#fine');await p.click('#close');
  for(const low of [false,true]){
    await p.click('#gear');await p.locator('#low').setChecked(low);await p.click('#close');
    for(const id of [10,8,5]){
      await p.keyboard.press('m');await p.click('#place-'+id);
      if(await p.evaluate(()=>corner().mode!=='first'))await p.click('#view');
      for(const mode of ['first','follow','map']){
        if(mode!=='first')await p.click(mode==='map'?'#map':'#view');
        await p.waitForFunction(m=>corner().mode===m&&!corner().changing,mode);
        for(const time of [0,1,2]){
          await p.click('[data-time="'+time+'"]');
          await p.waitForFunction(t=>Math.abs(corner().light-t)<.002,time);
          await p.keyboard.press('h');await sleep(160);
          const file='light/'+[id,mode,time,+low].join('-')+'.jpg';
          const bytes=await p.screenshot({path:out+file,quality:95});
          const row=await p.evaluate(async b=>{
            const img=new Image();img.src='data:image/jpeg;base64,'+b;await img.decode();
            const canvas=document.createElement('canvas'),w=canvas.width=img.width,h=canvas.height=img.height;
            const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
            const d=ctx.getImageData(0,0,w,h).data;
            let clipped=0,dark=0,total=0;
            for(let n=0;n<d.length;n+=4){
              if(Math.min(d[n],d[n+1],d[n+2])>=254)clipped++;
              if(Math.max(d[n],d[n+1],d[n+2])<8)dark++;
              total+=.2126*d[n]+.7152*d[n+1]+.0722*d[n+2];
            }
            const {exposure,camera,position,mode,vFov,time,light,low,size,shadowSize,sampling}=corner();
            return {exposure,camera,position,mode,vFov,time,light,low,size,shadowSize,sampling,
              pixels:w*h,clipped,dark,luma:+(total/(w*h)).toFixed(2)};
          },bytes.toString('base64'));
          await p.keyboard.press('h');
          const prior=report.shots.find(r=>r.id===id&&r.mode===mode);
          if(prior){
            assert.deepEqual(prior.position,row.position);
            assert.ok(Math.hypot(...row.camera.map((v,i)=>v-prior.camera[i]))<.01);
            assert.equal(row.vFov,prior.vFov);
          }
          assert.equal(row.exposure,1);assert.equal(row.low,low);
          assert.equal(row.shadowSize,low?1536:3072);
          assert.ok(row.clipped<row.pixels*.04&&row.dark<row.pixels*.08);
          report.shots.push({...row,id,file});
        }
      }
      await p.click('#map');
      await p.waitForFunction(()=>!corner().changing);
      console.log(id,low,report.shots.length);
    }
  }
  assert.equal(report.shots.length,54);
});
