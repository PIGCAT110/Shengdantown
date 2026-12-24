import {checkIn} from './lake-walk.js';
import {run,sleep,out} from './device-edge.js';
import {preview} from '../scripts/try-t26.js';
import assert from 'node:assert/strict';

await run({scenario:'quality',preview},async({open,report})=>{
  const page=await open({touch:false,width:1280,height:720});
  const read=()=>page.evaluate(()=>{
    const {low,size,shadowSize,hdr,weather,sampling,light,reduce}=corner();
    const {width,height,msaa,scale,views}=sampling;
    return {low,size,shadowSize,hdr,width,height,msaa,scale,views,light,reduce,flakes:weather.flakes};
  });
  const cases=report.settings={};
  async function set(low,fine,reduce){
    await page.hit('#gear');
    await page.locator('#low').setChecked(low);
    if(!low)await page.locator('#fine').setChecked(fine);
    await page.locator('#reduce').setChecked(reduce);
    await page.hit('#close');await sleep(400);
  }
  async function at(name,tier){
    await sleep(550);
    const s=await read();
    cases[tier][name]=s;
    if(name!=='rink')assert.deepEqual(s,cases[tier].rink);
    assert.equal(s.shadowSize,s.low?1536:3072);
    assert.equal(s.msaa,s.low?0:4);
    assert.equal(s.scale,tier==='fine'?2:1);
    assert.ok(s.flakes.length===4);
    await page.screenshot({path:out+'quality-'+tier+'-'+name+'.jpg',quality:90});
  }
  for(const tier of ['low','normal','fine']){
    cases[tier]={};await set(tier==='low',tier==='fine',tier==='low');
    await checkIn(page);await page.hit('#rink-practice');
    await page.waitForFunction(()=>!!corner().sport.run);
    await at('rink',tier);await page.hit('#rink-exit');
    await page.waitForFunction(()=>!corner().sport.run);
    await at('town',tier);
    await checkIn(page,true);await page.hit('#rink-ski');await page.waitForSelector('#ridge-ice');
    await at('ski',tier);
    await page.hit('#ridge-ice');await page.waitForSelector('#ridge-ice',{state:'hidden'});
  }
  await page.setViewportSize({width:841,height:761});
  await checkIn(page);await page.hit('#rink-ski');await page.hit('#ridge-race');
  await page.waitForFunction(()=>corner().sport.run?.elapsed>.1);
  const stack=report.stack=await read();assert.equal(stack.views,2);assert.equal(stack.height,762);
  await page.screenshot({path:out+'vertical.jpg',quality:91});
  await page.hit('#ridge-exit');await page.hit('#ridge-ice');await checkIn(page);
  await sleep(450);
  assert.equal((await read()).views,1);
  assert.equal((await read()).height,1522);
  await page.hit('#rink-practice');
  await page.waitForFunction(()=>corner().sport.run?.elapsed>.05);
  const views=report.views=[];
  for(const key of ['v','b','b']){
    await page.keyboard.press(key);await sleep(390);
    views.push(await page.evaluate(()=>corner().sport.rink.mode));
  }
  assert.deepEqual(views,['first','map','follow']);
  await page.hit('#rink-exit');
  await page.waitForFunction(()=>!corner().sport.run);await checkIn(page,true);
  await page.hit('#rink-ski');await page.hit('#ridge-solo');
  await page.waitForFunction(()=>corner().sport.run?.elapsed>.05);
  for(const key of ['v','b','b']){
    await page.keyboard.press(key);await sleep(390);
    views.push(await page.evaluate(()=>corner().sport.ridge.mode));
  }
  assert.deepEqual(views.slice(3),['first','map','follow']);
  await page.hit('#ridge-exit');
  console.log('quality',views,stack.width,stack.height);
});
