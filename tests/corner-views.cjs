const {assert,fs,hash,root,launch,state,open,delay,stable,spot,time,quality,pose}=require('./corner-env.cjs');
const args=process.argv.slice(2).filter(x=>!x.startsWith('--'));
const old=JSON.parse(fs.readFileSync('evidence/T02/shots.json','utf8'));
const layout=p=>p.evaluate(()=>{
  const target=document.querySelector('dialog[open]')||document;
  const errors=[],list=[];
  for(const b of target.querySelectorAll('button,input')){
    const {x,y,width,height}=b.getBoundingClientRect();
    if(width<1)continue;
    const key=b.id||b.getAttribute('aria-label');
    list.push(key);
    if(b.tagName==='BUTTON'&&(height<43.99||width<43.99))errors.push([key,'too small',width,height]);
    if(x<-.1||y<-.1||x+width>innerWidth+.1||y+height>innerHeight+.1)errors.push([key,'clipped']);
    if(!b.contains(document.elementFromPoint(x+width/2,y+height/2)))errors.push([key,'occluded']);
  }
  return {width:innerWidth,height:innerHeight,errors,controls:list,overflow:document.documentElement.scrollWidth-innerWidth};
});
const save=async(p,name)=>{
  const f=root+'/'+name+'.jpg';
  await p.screenshot({path:f,type:'jpeg',quality:94});
  return {image:name+'.jpg',sha256:hash(f)};
};
async function capture(browser){
  const {p,log,goto,write}=await open(browser,{width:1440,height:900});
  assert.equal(hash('output/雪松镇-T02.html'),old.sha256);
  await goto();log.views={};log.archive=old.sha256;
  const focus={},poses=['first','follow','map'];
  async function shot(site,low){
    const s=await state(p);
    const pair=site+'-'+s.mode;
    const id=pair+'-'+s.light+(low?'-low':'');
    if(site==='station'||site==='plaza')assert.deepEqual(pose(s),pose(old.views[site][s.mode]),'T02 '+pair);
    focus[pair]??=pose(s);
    assert.deepEqual(pose(s),focus[pair]);assert.equal(s.exposure,1);assert.equal(s.low,low);
    const frame=await save(p,id);
    const after=await state(p);assert.deepEqual(pose(s),pose(after));
    // Read back a patch of the road in the saved first-person frame, avoiding controls and actors.
    const road=pair==='station-first'?await p.evaluate(async b64=>{
      const im=new Image();im.src='data:image/jpeg;base64,'+b64;await im.decode();
      const c=document.createElement('canvas');c.width=180;c.height=102;
      const ctx=c.getContext('2d');ctx.drawImage(im,618,572,180,102,0,0,180,102);
      const data=ctx.getImageData(0,0,180,102).data,sum=[0,0,0];
      let clipped=0;
      for(let i=0;i<data.length;i+=4){
        for(let j=0;j<3;j++)sum[j]+=data[i+j];
        if(Math.min(data[i],data[i+1],data[i+2])>=254)clipped++;
      }
      return {rgb:sum.map(x=>x*4/data.length),clipped,pixels:data.length/4};
    },fs.readFileSync(root+'/'+frame.image,'base64')):null;
    log.views[id]={...frame,pose:pose(s),place:s.place,light:s.light,low,exposure:s.exposure,render:s.render,
      memory:s.memory,road,buffer:s.size,sampling:s.sampling};
    if(road)assert(road.clipped/road.pixels<.01);
  }
  for(const low of [false,true]){
    await quality(p,low);
    for(const [site,index] of [['station',0],['plaza',5],['bells',1],['porch',3],['shop',2],['snow',8],['yarn',9],['bench',4],
      ['platform',10],['ice',11],['forest',12],['bake',15],['garland',17],['tower',16],['engine',7],['bridge',14],['clock',13],['gate',6],
      ['slope',18],['kitten',19]]){
      const added=index>=10||index===7||index===6;
      if(low&&added&&![10,11,12,15,16,17,18,19].includes(index))continue;
      await spot(p,index);
      assert.equal((await state(p)).lightPreview,site==='tower');
      const all=['station','plaza','bells','platform','slope','kitten'].includes(site);
      for(const mode of all?poses:added?['first','follow']:['first']){
        if(mode!=='first'){await p.keyboard.press(mode==='follow'?'v':'b');await stable(p);}
        assert.equal((await state(p)).mode,mode);
        for(const i of [0,1,2]){
          if(low&&!all&&i!==2)continue;
          await time(p,i);await shot(site,low);
        }
      }
      if(all||added){await p.keyboard.press('v');await stable(p);}
      console.log('shots',site,low,Object.keys(log.views).length);
    }
  }
  assert.equal(Object.keys(log.views).length,192);
  write('views');await p.close();
}
async function controls(browser){
  const {p,log,goto,write}=await open(browser,{width:844,height:390},true);
  await goto();log.layouts={};
  async function check(label){
    const r=await layout(p);log.layouts[label]=r;
    assert.equal(r.overflow,0);assert.deepEqual(r.errors,[],label+' '+JSON.stringify(r.errors));
  }
  for(const [name,width,height] of [['landscape',844,390],['portrait',390,844]]){
    await p.setViewportSize({width,height});await delay(220);await spot(p,10);
    await check(name+' platform');await save(p,name+'-platform');
    assert((await state(p)).bells.every(b=>b.inFront&&b.x>23&&b.x<width-23));
    await spot(p,16);await check(name+' tower');assert((await state(p)).lightPreview);
    await p.tap('#exitDeck');await stable(p);assert(!(await state(p)).lightPreview);
    await spot(p,18);await check(name+' downhill');await save(p,name+'-ski');
    assert((await state(p)).poles);
    await p.tap('#view');await stable(p);assert.equal((await state(p)).pose.poles.length,2);
    const summit=(await state(p)).position;
    await p.keyboard.down('w');await delay(515);await p.keyboard.down('a');await delay(410);
    await p.keyboard.up('a');await p.keyboard.up('w');
    const moving=await state(p);
    assert(moving.position[2]>summit[2]+.2&&moving.pose.legs.every(l=>l.board));
    assert(moving.pose.poles.every(q=>q.height>-.001));
    await p.tap('#activity');await stable(p);assert.deepEqual((await state(p)).position,summit);
    await p.tap('#view');await stable(p);
    await spot(p,19);await check(name+' kitten');await save(p,name+'-kitten');
    const seated=await state(p);assert.equal(seated.poles,false);
    await p.tap('#activity');await p.waitForFunction(()=>corner().catPose.seat<.03);
    await p.keyboard.press('h');assert(await p.locator('#ui').isHidden());
    await p.keyboard.press('h');assert(await p.locator('#ui').isVisible());
    await p.waitForFunction(()=>corner().catPose.seat>.999);
    const sitting=await state(p);
    assert(Math.hypot(...sitting.catPose.position.map((v,i)=>v-seated.catPose.position[i]))<.005);
    log[name+'Sports']={moving,seated,sitting};
    await spot(p,0);
    await check(name);const open=await state(p);
    assert.deepEqual(open.size,[width,height]);
    await save(p,name);
    await p.tap('#ticket');await check(name+' places');await p.tap('#place-1');
    await stable(p);
    const rack=await state(p);
    assert(rack.bells.every(b=>b.inFront&&b.x>24&&b.x<width-24),'bell out of frame');
    await save(p,name+'-bells');
    await p.tap('[data-time="2"]');await p.waitForFunction(()=>corner().light===2);
    await p.tap('[data-bell="1"]');await check(name+' walking');
    await p.waitForFunction(n=>corner().strikes===n,open.strikes+1);
    await save(p,name+'-play');await stable(p);
    await p.tap('#view');await stable(p);await check(name+' follow');
    await p.tap('#map');await stable(p);await check(name+' map');
    await p.tap('#plus');await stable(p);await p.tap('#map');await stable(p);
    await p.tap('#view');await stable(p);
    assert.equal((await state(p)).mode,'first');
    await p.tap('#gear');await check(name+' settings');await p.tap('#close');
    await p.tap('#sound');await p.tap('[data-bell="2"]');await stable(p);
    const result=await state(p);
    assert.equal(result.strikes,open.strikes+2);assert.equal(result.audio.tones,open.audio.tones+1);
    assert.equal(result.audio.enabled,false);assert(result.lastHit.gapM<.054);
    await p.tap('#sound');
    const pending=p.waitForEvent('download');await p.tap('#photo');const download=await pending;
    const saved=fs.readFileSync(await download.path());
    assert.deepEqual([saved.readUInt32BE(16),saved.readUInt32BE(20)],[width,height]);
    log[name]={result,pngBytes:saved.length};console.log(name,'PASS',result.size);
  }
  await p.setViewportSize({width:1440,height:900});await spot(p,1);await check('desktop');
  await p.click('#gear');await p.check('#fine');await p.click('#close');await stable(p);
  const hi=(await state(p)).sampling;
  assert(hi.scale>1&&hi.width>1440&&hi.height>900);
  await quality(p,true);const eco=(await state(p)).sampling;
  assert.equal(eco.scale,1);assert.equal(eco.msaa,0);assert(await p.locator('#fine').isDisabled());
  await quality(p,false);assert.deepEqual((await state(p)).sampling,hi);
  log.sampling={hi,eco};
  await spot(p,17);
  const hold=(await state(p)).garland;
  assert.equal(hold.count,17);assert.equal(hold.weight,1);assert.deepEqual(hold.toGloves,[0,0]);
  await p.keyboard.press('v');await stable(p);
  const orbit=(await state(p)).garland;
  assert.equal(orbit.weight,1);assert.deepEqual(orbit.toGloves,[0,0]);
  await p.keyboard.down('s');await delay(1450);await p.keyboard.up('s');
  await p.waitForFunction(()=>corner().garland.weight===0);
  const released=(await state(p)).garland;
  assert.deepEqual(released.toPegs,[0,0]);log.garland={hold,orbit,released};
  await spot(p,0);assert.equal((await state(p)).garland,null);
  await p.keyboard.press('v');await stable(p);
  await p.click('#gear');await p.check('#reduce');await p.click('#close');
  await spot(p,19);await p.keyboard.press('c');await delay(480);
  assert.equal((await state(p)).catPose.seat,1);await spot(p,1);
  await p.keyboard.press('v');await stable(p);assert.equal((await state(p)).mode,'follow');
  await p.keyboard.press('v');await stable(p);
  const s=await state(p),bell=s.bells[0];
  await p.mouse.click(bell.x,bell.y);await p.waitForFunction(()=>corner().active);await stable(p);
  assert.equal((await state(p)).strikes,s.strikes+1);
  log.mouse=await state(p);
  write('controls');await p.close();
}
(async()=>{
  const browser=await launch();
  try{
    for(const [name,fn] of [['controls',controls],['views',capture]]){
      if(!args.length||args.includes(name))await fn(browser);
    }
  }catch(e){
    for(const c of browser.contexts())for(const page of c.pages()){
      console.error(await state(page).catch(()=>null));
      await page.screenshot({path:'tmp/t03-failed.jpg',type:'jpeg',quality:92});
    }
    throw e;
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
