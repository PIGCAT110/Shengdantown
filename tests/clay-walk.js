import {run,out,sleep} from './device-edge.js';
import {neighboursNight} from '../scripts/try-t19.js';
import assert from 'node:assert/strict';

assert.ok(process.argv.includes('--t19'));
const tour=[['robin-station',19],['robin-bakery',8],['robin-plaza',5],['robin-lake',11],
  ['station',10],['corgi',10],['gift',5],['bridge',14],['skate',11]];
const read=(p,key)=>p.evaluate(id=>{
  const c=corner(),s=c.residents.scene;
  return {r:c.residents.visible.find(v=>v.id===id),yaw:c.yaw,cam:c.camera,fov:c.vFov,
    time:s.t,wave:s.waves?.[id],reply:s.chats?.find(v=>v.role===id)?.reply};
},key);
// Use the normal controls. Reframe after moving or waiting for a bird to land.
async function centre(p,key){
  for(let n=0;n<3;n++){
    const {r,yaw,cam,fov}=await read(p,key);
    const angle=Math.atan2(r.x-cam[0],cam[2]-r.z)-yaw;
    const dx=-Math.atan2(Math.sin(angle),Math.cos(angle))/.005;
    const dy=!r.pixel.inFront||Math.abs(dx)>230?0:Math.atan((r.pixel.y-406)/450*Math.tan(fov*Math.PI/360))/.00415;
    if(Math.hypot(dx,dy)<9)break;
    await p.mouse.move(800,450);await p.mouse.down();
    await p.mouse.move(800+dx,450+Math.max(-370,Math.min(370,dy)),{steps:4});
    await p.mouse.up();await sleep(110);
  }
}
await run({scenario:'walk',fixture:()=>neighboursNight().data},async({open,all,both,report})=>{
  const a=await open({width:1600,height:900,touch:false}),b=await open({width:390,height:844});
  await both(()=>duet().live.every(Boolean)&&corner().residents.scene.synced);
  report.visits=[];
  for(const [key,place] of tour){
    await all(p=>p.evaluate(i=>document.getElementById('place-'+i).click(),place));
    await sleep(840);
    const bird=key.startsWith('robin'),dog=key==='corgi';
    if(dog){
      await a.click('#ticket');await a.click('#find-corgi');
      await a.waitForFunction(()=>corner().residents.visible.some(v=>v.id==='corgi'&&v.rest),null,{timeout:12000});
    }
    if(key==='skate')await a.waitForFunction(()=>corner().residents.visible.some(v=>v.id==='skate'&&v.distance>4.8&&v.distance<5.7&&v.x<58.6),null,{timeout:22500});
    if(bird){
      for(let i=0;i<5;i++){
        const {r}=await read(a,key);
        if(r.distance<2.6)break;
        await centre(a,key);
        await a.keyboard.down('Shift');await a.keyboard.down('w');
        await sleep(Math.min(900,(r.distance-2.1)*330));
        await a.keyboard.up('w');await a.keyboard.up('Shift');await sleep(180);
      }
    }
    let matched=false;
    for(let attempt=0;attempt<3&&!matched;attempt++){
      if(bird)await a.waitForFunction(id=>corner().residents.visible.some(v=>v.id===id&&v.walk===0),key,{timeout:5200});
      await centre(a,key);
      const {r:{pixel:{x,y,inFront},distance}}=await read(a,key);
      console.log(key,attempt,distance.toFixed(1),x.toFixed(),y.toFixed());
      assert.ok(inFront&&x>0&&x<1600&&y>0&&y<900);
      await a.mouse.click(x,y);await sleep(220);
      if(!bird){
        const id=dog?'pat':'hello';
        if(await a.locator('#play-'+id).isVisible()){
          if(!dog&&await a.locator('#play-focus[aria-pressed=false]').count())await a.click('#play-focus');
          await a.click('#play-'+id,{timeout:2900});
        }
      }
      const responded=(p)=>p.waitForFunction(({key,chat})=>{
        const q=corner().residents;
        return chat?q.scene.chats.some(c=>c.role===key&&c.reply):q.visible.some(v=>v.id===key&&v.reply>.8);
      },{key,chat:!bird&&!dog},{timeout:bird?1050:3380});
      matched=await all(responded).then(()=>true,e=>{if(e.name!=='TimeoutError')throw e;return false;});
      if(!matched)await sleep(545);
    }
    if(matched&&!bird&&!dog)await sleep(326);
    const seats=await all(p=>read(p,key)),[x,y]=seats;
    await a.screenshot({path:out+'walk-'+key+'.jpg',quality:96});
    console.log(key,matched,x.r.expression,y.r.expression);
    report.visits.push({key,matched,seats});
    assert.ok(Math.abs(x.time-y.time)<.16);
    assert.deepEqual(x.wave,y.wave);
  }
  assert.deepEqual(report.visits.filter(v=>!v.matched).map(v=>v.key),[]);
});
