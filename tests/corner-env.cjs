const assert=require('node:assert/strict');
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const file='output/雪松镇-T03-精细版.html';
const hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const sha256=hash(file),record=process.argv.includes('--record');
const root=record?'evidence/T03-rig':'tmp/rig';
fs.mkdirSync(root,{recursive:true});
const launch=()=>chromium.launch({channel:'msedge',headless:true});
const state=p=>p.evaluate(()=>corner());
async function open(browser,viewport={width:1280,height:800},touch=false){
  const page=await browser.newPage({viewport,offline:true,hasTouch:touch,deviceScaleFactor:1});
  const log={started:new Date().toISOString(),sha256,bytes:fs.statSync(file).size,offline:true,
    edge:browser.version(),viewport,touch,network:[],errors:[]};
  page.setDefaultTimeout(15000);
  page.on('request',r=>{if(/^https?:/.test(r.url()))log.network.push(r.url());});
  page.on('pageerror',e=>log.errors.push(e.message));
  page.on('console',m=>{
    if(m.type()==='error'||/WebGL: INVALID/.test(m.text()))log.errors.push(m.text().slice(0,900));
  });
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  const goto=async()=>{
    await page.goto(pathToFileURL(file).href,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.corner?.().frames>=2);
    assert.deepEqual(log.errors,[]);
  };
  function write(name){
    assert.equal(hash(file),sha256,'成品版本发生变化');
    assert.deepEqual(log.network,[]);assert.deepEqual(log.errors,[]);
    fs.writeFileSync(root+'/'+name+'.json',JSON.stringify(log,null,2)+'\n');
  }
  return {p:page,log,cdp,goto,write};
}
async function stable(p){
  await p.waitForFunction(()=>!corner().changing&&!corner().active&&Number.isInteger(corner().light));
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const spot=async(p,i)=>{await p.click('#ticket');await p.click('#place-'+i);await stable(p);};
const quality=async(p,low)=>{
  await p.click('#gear');await p.setChecked('#low',low);await p.click('#close');await stable(p);
  assert.equal((await state(p)).low,low);
};
const time=async(p,i)=>{await p.click('[data-time="'+i+'"]');await p.waitForFunction(i=>corner().light===i,i);};
const pose=s=>[s.position,s.camera,s.yaw,s.tilt,s.vFov,s.arm];
module.exports={assert,fs,hash,file,root,record,launch,state,open,delay,stable,spot,time,quality,pose};
