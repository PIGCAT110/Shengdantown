import {run,out,sleep,baseline} from './device-edge.js';
import {residents} from '../src/advent/routes.js';
import {wildlife} from '../src/advent/wildlife.js';
import {deer} from '../src/advent/turn.js';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';

assert.ok(process.argv.includes('--t15')&&!baseline);
const actors=[...residents,...wildlife,deer];
// Use the game's places, then walk, look and click through the normal canvas.
// No change to actor poses, simulation clock, collision geometry or reply code.
const trip=[
  ['station',10],['corgi',10],['robin-station',19],['baker',8],['robin-bakery',8],
  ['post',4],['lantern',6],['deer',20],['child',5],['gift',5],['spaniel',5],
  ['robin-plaza',5],['keeper',12],['hare',12],['bridge',14],['skate',11],['robin-lake',11]
];
const state=(p,id)=>p.evaluate(id=>{
  const c=corner(),a=c.residents.visible.find(v=>v.id===id);
  return {a,pos:c.position,cam:c.camera,yaw:c.yaw,tilt:c.tilt,fov:c.vFov,total:c.residents.interactions,
    message:document.querySelector('#toast').textContent,sounds:c.audio.visitorSounds,tones:c.audio.tones,notes:duet().notes.length};
},id);
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
async function face(p,id){
  for(let k=0;k<3;k++){
    const {a,yaw,cam,fov}=await state(p,id),{x,z,pixel}=a;
    const theta=Math.atan2(x-cam[0],cam[2]-z);
    const dx=-delta(yaw,theta)/.005;
    const dy=!pixel.inFront||Math.abs(dx)>230?0:Math.atan((pixel.y-390)/450*Math.tan(fov*Math.PI/360))/.00415;
    if(Math.hypot(dx,dy)<10)return;
    await p.mouse.move(800,450);await p.mouse.down();
    await p.mouse.move(800+dx,450+Math.max(-380,Math.min(380,dy)),{steps:5});
    await p.mouse.up();await sleep(80);
  }
}
mkdirSync(out+'neighbors',{recursive:true});
if(!process.argv.includes('--album-only'))
await run({seed:false,scenario:'neighbors'},async({open,report})=>{
  const p=await open({width:1600,height:900,touch:false});
  report.visits=[];report.failures=[];
  for(const [id,place] of trip){
    const who=actors.find(v=>v.role===id);
    assert.ok(who);
    await p.evaluate(place=>document.getElementById('place-'+place).click(),place);
    await p.waitForFunction(i=>corner().place===i&&!corner().changing&&corner().mode==='first',place);
    await sleep(340);
    if(who.dog){
      // Bring the dogs out from the far side of the chime stand.
      await p.evaluate(()=>document.getElementById('ui').hidden=false);
      await p.click('#ticket');await p.click('#find-'+id);
      await p.waitForFunction(id=>corner().residents.visible.some(v=>v.id===id&&v.rest),id,{timeout:14000});
      await sleep(422);
    }
    await p.evaluate(()=>document.getElementById('ui').hidden=true);
    await face(p,id);
    const target=who.height?2.1:3.55;
    if(id==='skate'){
      // She passes within four metres of the shore. Let her come to us.
      await p.waitForFunction(()=>corner().residents.visible.some(v=>v.id==='skate'&&v.distance>4.8&&v.distance<5.7&&v.x<58.6),null,{timeout:20500});
    }else if(id!=='deer'&&!who.dog){
      for(let t=0;t<6;t++){
        const {a}=await state(p,id);
        if(a.distance<target+.52)break;
        await face(p,id);
        await p.keyboard.down('Shift');await p.keyboard.down('w');
        try{await sleep(Math.min(950,Math.max(75,(a.distance-target)*345)))}
        finally{await p.keyboard.up('w');await p.keyboard.up('Shift')}
        await sleep(140);
      }
    }
    if(id.startsWith('robin-')){
      await p.waitForFunction(id=>corner().residents.visible.some(v=>v.id===id&&v.walk===0),id,{timeout:3500});
    }
    await face(p,id);
    const before=await state(p,id),{pixel,distance}=before.a;
    const {x,y,inFront}=pixel;
    const visible=inFront&&x>0&&x<1600&&y>0&&y<900;
    if(visible)await p.mouse.click(x,y);
    await sleep(337);
    const after=await state(p,id);
    const file='neighbors/'+id+'.jpg';
    await p.screenshot({path:out+file,quality:96});
    const row={id,name:who.name,message:after.message,place,distance,x,y,visible,
      clicks:after.total-before.total,reply:after.a?.reply,sounds:after.sounds-before.sounds,
      notes:after.notes-before.notes,tones:after.tones-before.tones,file};
    report.visits.push(row);
    if(!(visible&&distance<=9.5&&row.clicks===1&&row.reply>.83&&row.message.includes(who.name)&&!row.notes&&!row.tones))
      report.failures.push(id);
    console.log(id,distance.toFixed(2),x.toFixed(),y.toFixed(),row.clicks,row.reply,row.message);
  }
  assert.equal(new Set(report.visits.map(v=>v.id)).size,actors.length);
  report.final=await p.evaluate(()=>({visits:corner().residents.interactions,notes:duet().notes.length,tones:corner().audio.tones}));
  assert.deepEqual(report.failures,[]);
  assert.deepEqual(report.final,{visits:17,notes:0,tones:0});
});

// Extra framings for the field album; these leave the clock running.
if(!process.argv.includes('--visits-only')){
  mkdirSync(out+'portraits',{recursive:true});
  await run({seed:false,scenario:'portraits'},async({open,report})=>{
    const p=await open({width:1600,height:900,touch:false});
    const route=[['robin-station',19,1],['robin-bakery',8,1],['skate',11,1],['robin-lake',11,2]];
    report.visits=[];
    for(const [id,place,light] of route){
      const who=actors.find(v=>v.role===id);
      await p.evaluate(([place,t])=>{
        document.getElementById('place-'+place).click();
        document.querySelector('[data-time="'+t+'"]').click();
        document.getElementById('ui').hidden=true;
      },[place,light]);
      await p.waitForFunction(([i,t])=>corner().place===i&&!corner().changing&&corner().mode==='first'&&corner().light===t,[place,light]);
      if(id==='robin-lake'){
        for(let k=0;k<4;k++){
          if((await state(p,id)).a.distance<2.75)break;
          await face(p,id);
          await p.keyboard.down('Shift');await p.keyboard.down('w');
          try{await sleep(816)}finally{await p.keyboard.up('w');await p.keyboard.up('Shift')}
          await sleep(252);
        }
      }
      const ready=async()=>p.waitForFunction(id=>{
        const a=corner().residents.visible.find(v=>v.id===id);
        return id==='skate'?a.distance>4.82&&a.distance<5.42&&a.x<58.6:
          a.walk===0&&(id==='robin-station'?a.z>121.65:id==='robin-lake'?a.z> -29:a.z>104);
      },id,{timeout:22000});
      await ready();await face(p,id);
      if(id!=='skate'){await ready();await face(p,id);}
      const {a,pos}=await state(p,id);
      assert.ok(a.pixel.inFront&&a.pixel.x>200&&a.pixel.x<1400&&a.pixel.y>100&&a.pixel.y<760);
      const file='portraits/'+id+'.jpg';
      await p.screenshot({path:out+file,quality:97});
      report.visits.push({id,name:who.name,light,place,pos,a,file});
      console.log(id,a.distance,a.pixel);
    }
  });
}
