// Use the same PNG download as a player. No canvas alteration or compositing.
const {assert,fs,hash,root,launch,open,delay,spot,stable,state,time}=require('./corner-env.cjs');
const {PNG}=require('playwright-core/lib/utilsBundle');
const uhd=process.argv.includes('--uhd');
const target=uhd?{width:3840,height:2160}:{width:2560,height:1440};
const plates=new Set(['station-eyes','platform','bake','ice','forest','garland','tower','portrait','kitten','hello','slope']);
// A half-resolution depth lookup used to round in alternating directions
// on rows spaced 1440/32 px apart. Median across a row ignores local edges.
function depthBands(png){
  const {width:w,height:h,data:d}=PNG.sync.read(png),line=new Float32Array(w),rows=[];
  const stride=4*w;
  for(let row=17;row<32;row++){
    const y=Math.round(row*h/32);
    for(let x=0;x<w;x++){
      const k=stride*y+4*x;
      line[x]=(d[k-5*stride]+d[k+4*stride]-d[k]-d[k-stride])*.5;
    }
    rows.push(line.sort()[w/2]);
  }
  const mean=rows.reduce((s,k)=>s+Math.abs(k),0)/rows.length;
  assert(mean<1.2,'repeating depth bands '+mean);
  return {rows,mean};
}
const list=[
  [10,0,'station-eyes'],[10,0,'platform'],[10,1,'platform-dusk'],[15,1,'bake'],
  [11,0,'ice'],[12,1,'forest'],[17,1,'garland'],[16,2,'tower'],[14,1,'bridge'],
  [18,0,'slope'],[18,1,'pole-grip'],[19,0,'kitten'],[9,0,'aran'],[10,0,'stitches'],[10,0,'portrait'],
  [19,0,'hello'],[15,1,'pastry']
];
(async()=>{
  const browser=await launch();
  try{
    const {p,log,goto,write}=await open(browser,target);
    await goto();log.shots={};
    for(const [id,mode,name] of list){
      if(uhd&&!plates.has(name))continue;
      await spot(p,id);
      const view=['station-eyes','kitten','aran','pole-grip','pastry'].includes(name)?'first':'follow';
      if((await state(p)).mode!==view){await p.keyboard.press('v');await stable(p);}
      if((await state(p)).light!==mode)await time(p,mode);
      if(name==='stitches'||name==='portrait'){
        // After the spot dialog closes the pointer may still be over a
        // button. Wheel the game canvas and consume each event in-frame.
        await p.mouse.move(1210,628);
        for(let i=0;i<9;i++){await p.mouse.wheel(0,-100);await delay(26);}
        if(name==='portrait'){
          await p.mouse.move(1750,655);await p.mouse.down();
          await p.mouse.move(1122,618,{steps:35});await p.mouse.up();
        }
      }
      await delay(450);
      const s=await state(p);
      assert.equal(s.place,id);assert.equal(s.mode,view);
      if(name==='portrait'||name==='stitches')assert(Math.abs(s.arm-1.86)<.01);
      if(name==='portrait')assert(Math.cos(s.yaw-(Math.PI/2-.185))<-.995);
      if(name==='pole-grip')assert(s.poles);
      if(name==='hello'){
        assert(s.pose.pelvis[1]<.4);assert(s.catPose.seat>.999);
        assert(s.pose.legs.every(l=>l.plant&&l.error<.001));
      }
      assert.equal(s.lightPreview,id===16);assert.equal(s.low,false);
      assert.equal(s.probes.moving,23);assert.equal(s.probes.count,256*272*12);
      assert(s.sampling.width>=target.width&&s.sampling.height>=target.height);
      const event=p.waitForEvent('download');await p.keyboard.press('p');const png=await event;
      const filename=root+(uhd?'/uhd-':'/photo-')+name+'.png';await png.saveAs(filename);
      const img=fs.readFileSync(filename);
      assert.equal(img.readUInt32BE(16),target.width);assert.equal(img.readUInt32BE(20),target.height);
      log.shots[name]={sha256:hash(filename),size:img.length,screen:s,suggested:png.suggestedFilename()};
      if(['ice','platform','kitten'].includes(name))log.shots[name].bands=depthBands(img);
      console.log(name,s.mode,s.time,img.length);
    }
    await spot(p,10);assert(!(await state(p)).lightPreview);
    assert.equal(Object.keys(log.shots).length,uhd?plates.size:list.length);
    write(uhd?'photographs-uhd':'photographs');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
