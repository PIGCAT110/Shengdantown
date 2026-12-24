import {chromium} from 'playwright-core';
import {serve} from '../server/t04.js';
import {newTown} from '../server/yard.js';
import * as game from '../server/polish.js';
import {sample} from './device-room.js';
import {types,assess} from '../src/yard/sites.js';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const has=k=>process.argv.includes('--'+k);
const before=has('before'),out=(has('record')?'evidence':'tmp')+'/T29/'+(before?'before':'after');
mkdirSync(out,{recursive:true});
const scenes={
  birch:[5.4,-.173,[['birch',0,0],['bench',-2.8,-1.5],['avenue',3.2,-2.5],['roses',-3,0.5],['fence',2.8,0]]],
  garden:[2.68,.185,[['roses',0,0],['snowdrop',-2.5,0],['holly',2.5,0],['planter',-.5,-2],['birch',-4,-3],['fence',3,-2]]],
  lamp:[3.79,-.071,[['avenue',0,0],['lamp',-4,0],['lantern',1.8,.4],['mailbox',-2,0],['signpost',-2,-1.7],['birdhouse',2.5,-1.5],['holly',2.5,-3.5],['fir',-.5,-5]]],
  snow:[3.75,.039,[['snowman',0,0],['festoon',0,-2.5],['roses',-2.5,0],['bunny',2.5,1],['starTree',3.5,-5],['gifts',3,-1],['sled',-4,-3]]],
  sled:[3.35,.119,[['sled',0,0],['lantern',2.5,.3],['igloo',-2,-3],['rainbow',2.5,-3],['snowdrop',-2.4,0]]],
  bench:[3.14,.10,[['bench',0,0],['planter',-3,0],['lamp',2.5,-1.5],['starTree',-3.5,-3],['fox',2.4,.6],['gifts',-1,-2.5],['den',1,-4]]]
};
const chosen=Object.keys(scenes).filter(k=>has(k));
const keys=chosen.length?chosen:Object.keys(scenes);
const {data,seats}=sample();
const tickets={};
function preview(html,db){
  let index=0;
  for(const name of keys){
    const [distance,tilt,group]=scenes[name],x=32,z=39;
    const room=structuredClone(data);
    room.id=String(5000+index++).padStart(32,'0');
    room.notes=[];room.players[1]=null;room.receipts=[];
    room.festival=game.newFestival();room.memories=game.newMemories();room.eve=game.newEve();
    room.town={...newTown(false),free:true};
    room.players[0].pose={place:5,x:x+.68,z:z+distance,face:Math.atan2(-.68,distance)};
    for(const [kind,dx,dz] of group){
      const item={id:'prop'+room.town.version++,kind,x:x+Math.round(dx*2)/2,z:z+Math.round(dz*2)/2,r:0,sign:types[kind].name,
        v:1,by:0,packed:false,opened:false,stamp:null,events:[],gifts:[],hooks:[]};
      assert.equal(assess(room.town.items,item),'',name+' '+kind);
      room.town.items.push(item);
    }
    tickets[name]={...seats[0],room:room.id,free:true,handle:room.id};
    db.save(room);
  }
  return before?readFileSync('evidence/T29/T28-before.html'):html;
}
for(const k of ['fair','polish','advent','life','play','together','clay','noel','solstice','hearth','frost','ridge','rink','recital'])preview[k]=true;
const app=await serve({recital:true,preview,path:':memory:',port:0});
const browser=await chromium.launch({channel:'msedge',headless:true});
const errors=[],views=[];
const page=await browser.newPage({viewport:{width:1200,height:900}});
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message);});
page.on('console',m=>{if(/WebGL: INVALID|Shader Error/.test(m.text()))errors.push(m.text().slice(0,120));});
await page.addInitScript(seats=>{if(location.protocol!=="http:")return;for(const s of Object.values(seats))localStorage.setItem('cedar.v1.'+s.handle,JSON.stringify(s));},tickets);
const snap=async name=>{
  await page.screenshot({path:out+'/'+name+'.jpg',quality:94});
  const info=await page.evaluate(()=>{const {position,mode,tilt,yaw,low,render,memory}=corner();return {position,mode,tilt,yaw,low,render,memory};});
  views.push({name,...info});console.log(name,info.mode,info.tilt,info.render.triangles);
};
try{
  for(const name of keys){
    await page.goto(app.url+'#return='+tickets[name].handle);
    await page.waitForFunction(()=>window.yard?.().editing&&window.corner&&corner().frames>6&&!corner().changing,null,{timeout:50000});
    if(has('map')){await page.waitForTimeout(850);await snap(name+'-map');}
    await page.click('#finishBuild');
    await page.waitForFunction(()=>!corner().changing);
    if(await page.evaluate(()=>corner().mode==='follow'))await page.keyboard.press('v');
    await page.waitForFunction(()=>corner().mode==='first'&&!corner().changing);
    const shift=(scenes[name][1]-await page.evaluate(()=>corner().tilt))/.00415;
    await page.mouse.move(610,460);await page.mouse.down();await page.mouse.move(610,460+shift,{steps:4});await page.mouse.up();
    await page.keyboard.press('h');await page.waitForTimeout(650);
    await snap(name);
    if(!has('day')&&['birch','lamp','snow'].includes(name)){
      await page.keyboard.press('h');await page.click('[data-time="2"]');await page.keyboard.press('h');
      await page.waitForTimeout(2400);await snap(name+'-night');
    }
    if(name==='birch'&&has('extra')){
      await page.keyboard.press('h');await page.click('[data-time="0"]');
      await page.click('#gear');await page.check('#low');await page.click('#close');
      await page.keyboard.press('h');await page.waitForTimeout(2400);
      await snap('birch-low');assert.ok(views.at(-1).low);
      await page.keyboard.press('h');await page.click('#gear');await page.uncheck('#low');await page.click('#close');
      await page.keyboard.press('v');await page.waitForTimeout(1100);
      await snap('birch-follow');
      await page.keyboard.press('b');await page.waitForSelector('#bag');await page.click('#bag');
      await page.click('#stockList button:first-child');await page.waitForSelector('#rotate:enabled');
      await page.click('#rotate');await page.click('#commit:enabled');
      await page.waitForFunction(()=>yard().items[0].r===1&&!yard().busy);
      await page.reload();await page.waitForFunction(()=>window.yard?.().editing&&corner().frames>6);
      assert.equal(await page.evaluate(()=>yard().items[0].r),1);
      await page.click('#finishBuild');await page.waitForFunction(()=>!corner().changing);
      if(await page.evaluate(()=>corner().mode==='follow'))await page.keyboard.press('v');
      await page.waitForFunction(()=>corner().mode==='first'&&!corner().changing);
      const dy=(scenes[name][1]-await page.evaluate(()=>corner().tilt))/.00415;
      await page.mouse.move(610,460);await page.mouse.down();await page.mouse.move(610,460+dy,{steps:4});await page.mouse.up();
      await page.keyboard.press('h');await page.waitForTimeout(780);await snap('birch-turned');
    }
    await page.goto('about:blank');
  }
  assert.deepEqual(errors,[]);
  writeFileSync(out+'/views.json',JSON.stringify({browser:browser.version(),errors,views},null,2));
}catch(e){console.log(await page.evaluate(()=>document.body.innerText.slice(-160)));throw e;}
finally{await browser.close();await app.close();}
