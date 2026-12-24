// Stop at specific simulation instants for repeatable frames in both HTML
// builds. Live recordings and timings use the unmodified frame clock.
const {launch,assert,hash,fs}=require('./corner-env.cjs');
const {pathToFileURL}=require('node:url');
const before=process.argv.includes('--before'),label=before?'light':'fine';
const file='output/雪松镇-T03-'+(before?'光影版':'精细版')+'.html';
const root=(process.argv.includes('--record')?'evidence/T03-rig':'tmp/rig')+'/steps-'+label;
fs.mkdirSync(root,{recursive:true});
(async()=>{
  const b=await launch();
  try{
    const p=await b.newPage({offline:true,viewport:{width:1120,height:700}});
    const frames=[],errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await p.addInitScript(()=>{
      const queue=new Map();let next=0,at=10;
      window.requestAnimationFrame=cb=>{queue.set(++next,cb);return next;};
      window.cancelAnimationFrame=id=>queue.delete(id);
      window.tick=(n=1)=>{for(let i=0;i<n;i++){
        const list=[...queue.values()];queue.clear();at+=1000/60;for(const fn of list)fn(at);
      }};
      performance.now=()=>at;
    });
    await p.goto(pathToFileURL(file).href);
    await p.evaluate(()=>{if(!window.corner)tick(2);document.getElementById('sound').click();tick(2);});
    assert.deepEqual(errors,[]);
    const scenes=[['walk',0,'d'],['ice',11,'w'],['turn',0,'w']];
    if(!before)scenes.push(['run',0,'d'],['ski',18,'w'],['kitten',19,'c']);
    for(const [scene,place,key] of scenes){
      await p.evaluate(i=>{
        document.getElementById('ticket').click();document.getElementById('place-'+i).click();
        if(corner().mode!==(i===19?'first':'follow'))document.getElementById('view').click();
        tick(33);
      },place);
      if(scene==='run')await p.keyboard.down('Shift');
      if(scene==='kitten'||scene==='ski')await p.keyboard.press('h');
      await p.keyboard.down(key);
      for(let j=0;j<12;j++){
        if(j===5&&scene==='turn'){
          await p.keyboard.up('w');await p.keyboard.down('a');
        }
        if(scene==='ski'){
          if(j===2)await p.keyboard.down('a');
          if(j===5){await p.keyboard.up('a');await p.keyboard.down('d');}
          if(j===8)await p.keyboard.up('d');
          if(j===9)await p.keyboard.down('s');
        }
        if(j===9){
          await p.keyboard.up(scene==='turn'?'a':key);
          if(scene==='run')await p.keyboard.up('Shift');
        }
        const skip=scene==='ski'?24:scene==='kitten'?45:j===11?20:8;
        const state=await p.evaluate(skip=>{tick(skip);return corner()},skip);
        const im=scene+'-'+j+'.jpg';
        await p.screenshot({path:root+'/'+im,type:'jpeg',quality:93});
        frames.push({im,position:state.position,step:state.steps,pose:state.pose,arm:state.arm,cat:state.catPose});
        if(scene==='ski'){
          assert.equal(state.pose.action,'ski');
          assert(state.arm>3.5&&state.body,'slope retracts camera');
        }
        if(!before)assert(state.pose.legs.every(l=>l.error<.001),im+' unreachable planted foot');
        if(scene==='ice'&&!before)assert.equal(state.pose.action,'ice');
      }
      if(scene==='ski')await p.keyboard.up('s');
      if(scene==='kitten'||scene==='ski')await p.keyboard.press('h');
      console.log(scene,frames.at(-1).position);
    }
    assert.deepEqual(errors,[]);
    fs.writeFileSync(root+'/positions.json',JSON.stringify({sha256:hash(file),frames},null,2));
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
