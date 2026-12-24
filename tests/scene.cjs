const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const out='evidence/T01',file='output/雪松镇-T01.html';
const sha=()=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const state=page=>page.evaluate(()=>window.survey());
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:'msedge',headless:true});
  const log={sha256:sha(),edge:browser.version(),views:{},errors:[],network:[]};
  try {
    const p=await browser.newPage({viewport:{width:1440,height:900},offline:true});
    p.setDefaultTimeout(9000);
    p.on('request',r=>{if(/^https?:/.test(r.url()))log.network.push(r.url())});
    p.on('pageerror',e=>log.errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,240));});
    const snap=async name=>{
      await p.locator('#toast').waitFor({state:'hidden'});
      await p.waitForTimeout(170);
      log.views[name]=await state(p);
      await p.screenshot({path:out+'/'+name+'.png'});
    };
    await p.goto(pathToFileURL(file).href);
    await p.waitForFunction(()=>window.survey?.().frames>3);
    await snap('station');
    const {avatarHeight,lakeSize,plazaSize}=log.views.station;
    assert.equal(avatarHeight,1.55);
    assert.deepEqual([lakeSize[0],lakeSize[2],plazaSize[0],plazaSize[2]],[50,35,46,46]);
    log.sight=await p.evaluate(()=>window.sightSurvey());
    assert.deepEqual(log.sight.map(t=>[t.star.clear,t.partner.clear]),[
      [true,false],[true,false],[true,true],[true,true],[false,false],[false,false],[false,false]
    ]);
    await p.keyboard.down('w');await p.waitForTimeout(500);await p.keyboard.up('w');
    const free=await state(p);
    assert.equal(free.mode,'free');assert(free.position[2]<115.55&&free.metres>.45);
    await p.mouse.move(580,330);await p.mouse.down();await p.mouse.move(734,275,{steps:5});await p.mouse.up();
    await p.mouse.wheel(0,200);await p.waitForTimeout(220);
    const orbit=await state(p);assert(orbit.arm>free.arm);assert(orbit.yaw<-.5);
    await p.click('#reset');await p.click('#speed');await p.click('#play');
    await p.waitForTimeout(540);await p.keyboard.press('Space');
    const pause=await state(p);
    assert.equal(pause.mode,'paused');assert.equal(pause.speed,2);
    await p.waitForTimeout(370);assert.equal((await state(p)).metres,pause.metres);
    await p.click('#play');await p.waitForTimeout(450);
    await p.click('#mapOpen');assert((await state(p)).metres>pause.metres);
    assert.equal((await state(p)).mode,'paused');
    log.manual={free,orbit,pause};
    const bounds=await p.locator('#map').boundingBox();
    for(const x of [-60,0])await p.mouse.click(bounds.x+bounds.width*(.5+x/326),bounds.y+bounds.height*.5);
    log.measured=await p.locator('#tape').innerText();
    assert(Math.abs(Number(log.measured.match(/[\d.]+/)[0])-60)<1);
    await p.click('#clear');await p.keyboard.press('Escape');
    await p.click('#reset');await p.click('#ruler');await snap('street');
    const stops=['station','plaza','lake','pine','tower','bridge','platform','reference','lane','corner'];
    for (const i of [7,1,2,3,5,6,8,4,9]){
      await p.click('#mapOpen');
      await p.locator('#stops button').nth(i).click();
      await snap('scale-'+stops[i]);
    }
    await p.click('#ruler');await p.click('#reset');await p.click('#route');
    await p.click('#routeList [data-route="loop"]');await p.keyboard.press('m');
    await snap('atlas');
    await p.keyboard.press('Escape');
    await p.click('#route');await p.click('#routeList [data-route="entry"]');
    for(const [width,height] of [[390,844],[844,390]]){
      await p.setViewportSize({width,height});await snap('screen-'+width);
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
      await p.click('#mapOpen');
      assert(await p.locator('#stops button').last().isEnabled());
      await p.click('#atlas .close');await p.click('#route');
      await p.click('#routeList [data-route="rail"]');assert.equal((await state(p)).route,'rail');
      await p.click('#route');await p.click('#routeList [data-route="entry"]');
    }
    await p.setViewportSize({width:390,height:844});
    const r=await p.locator('#stick').boundingBox();
    await p.mouse.move(r.x+r.width*.5,r.y+8);await p.mouse.down();await p.waitForTimeout(400);await p.mouse.up();
    log.stick=(await state(p)).metres;assert(log.stick>.28);
    assert.deepEqual(log.network,[]);assert.deepEqual(log.errors,[]);assert.equal(log.sha256,sha());
    fs.writeFileSync(out+'/scene.json',JSON.stringify(log,null,2)+'\n');
    console.log('PASS',Object.keys(log.views).length,'views',log.measured,'stick',log.stick,log.sha256);
  } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
