const {assert,fs,hash,file,launch,root}=require('./corner-env.cjs');
const {pathToFileURL,fileURLToPath}=require('node:url');
(async()=>{
  const meta=JSON.parse(fs.readFileSync(root+'/photographs.json','utf8'));
  assert.equal(meta.sha256,hash(file));
  const uhd=JSON.parse(fs.readFileSync(root+'/photographs-uhd.json','utf8'));
  assert.equal(uhd.sha256,meta.sha256);
  assert.equal(Object.keys(uhd.shots).length,11);
  for(const [k,v] of Object.entries(uhd.shots)){
    const path=root+'/uhd-'+k+'.png',buf=fs.readFileSync(path);
    assert.equal(hash(path),v.sha256);
    assert.deepEqual([buf.readUInt32BE(16),buf.readUInt32BE(20)],[3840,2160]);
    assert.deepEqual(v.screen.size,[3840,2160]);
  }
  for(const [name,png] of Object.entries(meta.shots))assert.equal(png.sha256,hash(root+'/photo-'+name+'.png'));
  const b=await launch();
  try{
    const errors=[],network=[],report={sha256:meta.sha256,edge:b.version(),errors,network,layouts:[]};
    for(const [width,height] of [[1440,960],[390,844],[844,390]]){
      const p=await b.newPage({offline:true,viewport:{width,height},hasTouch:width<1000});
      p.setDefaultTimeout(9000);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
      await p.goto(pathToFileURL(root+'/photos.html').href);
      const mode=()=>p.getAttribute('#frame','data-mode');
      const read=async()=>p.evaluate(async()=>{
        const photo=document.querySelector('#photo'),art=document.querySelector('#art');
        await Promise.all([photo.decode(),art.decode()]);
        return {photo:photo.getAttribute('src'),art:art.getAttribute('src'),
          width:photo.naturalWidth,refWidth:art.naturalWidth,
          visible:[photo.clientHeight>0,art.clientHeight>0],overflow:document.documentElement.scrollWidth-innerWidth,
          linked:photo.src===document.querySelector('#full').href&&art.src===document.querySelector('#draft').href};
      });
      const entry={width,height,shots:[]};report.layouts.push(entry);
      assert.equal(await mode(),'photo');
      const photo=await read();assert.deepEqual(photo.visible,[true,false]);
      assert.equal(photo.overflow,0);
      for(const url of await p.locator('a[href]').evaluateAll(list=>list.map(a=>a.href)))assert(fs.existsSync(fileURLToPath(url)),url);
      await p.locator('#hold').scrollIntoViewIfNeeded();
      const r=await p.locator('#hold').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
      if(width===1440){
        await p.mouse.move(x,y);await p.mouse.down();assert.equal(await mode(),'art');await p.mouse.up();
      }else{
        const dev=await p.context().newCDPSession(p);
        await dev.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
        await p.waitForSelector('#frame[data-mode=art]');
        await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await p.waitForSelector('#frame[data-mode=photo]');
      }
      assert.equal(await mode(),'photo');
      await p.click('#pair');
      const names=['platform','station-eyes','bake','ice','forest','garland','tower'];
      entry.uhd=await p.locator('#details a').evaluateAll(links=>links.map(a=>a.getAttribute('href')));
      assert.deepEqual(entry.uhd,['uhd-portrait.png','uhd-kitten.png','uhd-hello.png','uhd-slope.png']);
      for(const [index,k] of names.entries()){
        await p.locator('#roll button').nth(index).click();
        const d=await read();entry.shots.push(d);
        assert(d.linked&&d.width===2560&&d.refWidth>=1670);
        assert.equal(d.photo,'photo-'+k+'.png');assert.equal(d.overflow,0);
        const full=await p.getAttribute('#uhd','href');
        assert.equal(full,'uhd-'+k+'.png');entry.uhd.push(full);
        const ref=index===1?'05-站台上的四只铃-第一人称UE风格-v2.png':'06-近跟视角/0'+(index||1)+'.png';
        assert.equal(d.art,'../../output/art/'+ref);
        assert.deepEqual(d.visible,[true,true]);assert.equal(await mode(),'pair');
      }
      await p.keyboard.press('ArrowRight');assert.equal((await read()).photo,photo.photo);
      await p.keyboard.down('Space');assert.equal(await mode(),'art');
      await p.keyboard.up('Space');assert.equal(await mode(),'pair');
      if(width===1440){
        for(const f of entry.uhd)assert.deepEqual(await p.evaluate(async f=>{
          const image=new Image();image.src=f;await image.decode();
          return [image.naturalWidth,image.naturalHeight];
        },f),[3840,2160]);
      }
      console.log(width+'x'+height,'PASS',entry.shots.length);
      await p.close();
    }
    assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
    fs.writeFileSync(root+'/comparison.json',JSON.stringify(report,null,2)+'\n');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
