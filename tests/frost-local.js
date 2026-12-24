import {run,out,sleep} from './device-edge.js';
import {preview} from '../scripts/try-t23.js';
import {flags,heart} from '../src/frost/course.js';
import assert from 'node:assert/strict';

await run({scenario:'keyboard',preview},async({open,report})=>{
  const a=await open({width:1280,height:720,touch:false});
  const photo=name=>a.screenshot({path:out+'local-'+name+'.jpg',quality:91});
  const wait=(fn,timeout=6000)=>a.waitForFunction(fn,null,{timeout});
  const keys=new Set();
  const key=async(k,on)=>{
    if(keys.has(k)===on)return;
    if(on){keys.add(k);await a.keyboard.down(k);}
    else {keys.delete(k);await a.keyboard.up(k);}
  };
  for(const kind of ['ski','ice']){
    const ski=kind==='ski';
    await a.click('#frost-local',{timeout:5000});
    await wait(()=>corner().sport.local&&corner().sport.run?.duo);
    await sleep(320);await photo(kind+'-start');
    await wait(()=>corner().sport.now>corner().sport.run.start);
    const path=[0,1].map(i=>ski?flags(0).map(q=>({...q,x:q.lanes[i]})):heart(true,i,0));
    const fired=[-1,-1],landing=[-1,-1];
    const controls=[['a','d','w','s','Space'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter']];
    const start=Date.now(),history=[];
    let snap=false;
    while(Date.now()-start<(ski?22000:49000)){
      const {pos,s}=await a.evaluate(()=>{
        const c=corner();return {pos:[[c.position[0],c.position[2]],c.other],s:c.sport};
      });
      if(s.result){
        report[kind]={result:s.result,history};console.log(kind,s.result.score,s.result.stars,s.result.sync,s.result.mirrors);
        break;
      }
      if(!s.run)throw Error('Unexpected end '+JSON.stringify(s));
      const r=s.run,elapsed=s.now-r.start;
      history.push([+elapsed.toFixed(3),...pos.flat().map(n=>+n.toFixed(2)),r.score,r.sync]);
      const old=history.findLast(row=>elapsed-row[0]>.12);
      for(const i of [0,1]){
        const [l,h,u,d,jump]=controls[i],j=r.people[i].index;
        const q=path[i][j],busy=r.people[i].done||!ski&&j>r.people[1-i].index;
        if(!q||busy){for(const k of controls[i])await key(k,false);continue;}
        const [x,z]=pos[i],dx=q.x-x,dz=q.z-z,trick=i?s.remote:s.trick;
        const vx=old?(x-old[i*2+1])/(elapsed-old[0]):0;
        const vz=old?(z-old[i*2+2])/(elapsed-old[0]):0;
        if(ski){
          const need=dx-vx*(trick?.ski?.37:i?.295:.185);
          await key(l,need>.35);await key(h,need<-.35);
          if(q.jump&&dz<2.93&&fired[i]!==j){
            await key(i?h:l,true);await sleep(23);await a.keyboard.press(jump);
            fired[i]=j;
          }
          if(trick?.u>.76&&landing[i]!==fired[i]){await a.keyboard.press(jump);landing[i]=fired[i];}
        }else{
          const spin=q.spin&&Math.hypot(dx,dz)<1.58;
          const ax=dx-vx*.162,az=dz-vz*.162;
          await key(l,!spin&&ax<-.51);await key(h,!spin&&ax>.51);
          await key(u,!spin&&az<-.51);await key(d,!spin&&az>.51);
          if(spin&&fired[i]!==j&&!trick){await a.keyboard.press(jump);fired[i]=j;}
        }
      }
      if(s.trick&&s.remote&&s.trick.u>.21&&!snap){snap=true;await photo(kind+'-action');}
      await sleep(23);
    }
    for(const k of [...keys])await key(k,false);
    assert.ok(report[kind]?.result.sync>=2,JSON.stringify(history.slice(-10)));
    await sleep(1000);await photo(kind+'-result');
    if(!ski){
      const [image]=await Promise.all([a.waitForEvent('download'),a.hit('#frost-save')]);
      await image.saveAs(out+'shared-heart.png');
    }
    await a.hit('#frost-exit');
    await wait(()=>!duet().live[1]&&!corner().sport.local);
    if(ski){await a.hit('#frost-switch');await wait(()=>corner().sport.kind==='ice');}
  }
  // Complete a whole solo heart including the return half.
  await a.hit('#frost-solo');await wait(()=>corner().sport.run?.kind==='ice');
  await wait(()=>corner().sport.now>corner().sport.run.start);
  const time=Date.now(),path=heart(false,0,0);
  while(Date.now()-time<38000){
    const c=await a.evaluate(()=>{const {sport,position}=corner();return {sport,position};});
    if(c.sport.result){report.solo=c.sport.result;break;}
    const q=path[c.sport.run.people[0].index],dx=q.x-c.position[0],dz=q.z-c.position[2],spin=q.spin&&Math.hypot(dx,dz)<1.39;
    await key('a',!spin&&dx<-.7);await key('d',!spin&&dx>.7);
    await key('w',!spin&&dz<-.7);await key('s',!spin&&dz>.7);
    if(spin&&!c.sport.trick)await a.keyboard.press('Space');
    await sleep(41);
  }
  assert.equal(report.solo?.people[0].hits,11);
  await sleep(1150);await photo('solo-heart');
});
