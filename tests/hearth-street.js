import {run,out,sleep} from './device-edge.js';
import {neighboursNight} from '../scripts/try-t22.js';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
assert.ok(process.argv.includes('--t22'));
const fixture=()=>{
  const room=neighboursNight().data;
  room.players[0].pose={place:5,x:43,z:33,face:-2.11};
  return room;
};
await run({scenario:'street',fixture},async({open,report})=>{
  const a=await open({width:1600,height:900,touch:false});
  await a.waitForFunction(()=>corner().residents.scene.synced&&corner().light>1.999);
  await a.keyboard.press('h');
  report.views=[];
  async function capture(name){
    await sleep(570);
    const s=await a.evaluate(()=>{
      const {position,mode,camera,yaw,tilt,vFov,size,low,sampling,shadowSize,render}=corner();
      return {position,mode,camera,yaw,tilt,vFov,size,low,sampling,shadowSize,render};
    });
    assert.equal(s.position[0],43);
    const image=await a.screenshot({type:'jpeg',quality:98});
    writeFileSync(out+name+'.jpg',image);
    report.views.push({...s,name,hash:createHash('sha256').update(image).digest('hex')});
    console.log(name,s.position,s.yaw,s.tilt,s.render.calls);
  }
  await capture('smoke');
  await capture('drift');
  await a.keyboard.press('h');await a.click('#gear');await a.check('#low');await a.click('#close');
  await a.keyboard.press('h');await capture('smoke-low');
  assert.ok(report.views[2].low);
});
