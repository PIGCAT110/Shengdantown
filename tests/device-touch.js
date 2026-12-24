import {run,sleep,record,out,write} from './device-edge.js';
import assert from 'node:assert/strict';
const scenario='controls';
const frame=async p=>p.evaluate(()=>{const {position,mode,yaw,arm,changing,low}=corner();return {position,mode,yaw,arm,changing,low};});
const stable=async p=>{await sleep(110);await p.waitForFunction(()=>!corner().changing&&!yard().busy);};
const shot=(p,name)=>p.screenshot({path:out+name+'.jpg',quality:91});
const input=(p,type,points=[])=>p.cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});
const centre=async(p,id)=>{
  const {x,y,width,height}=await p.locator(id).boundingBox();
  return [x+width/2,y+height/2];
};
const measure=(p,ids)=>p.evaluate(ids=>ids.map(s=>{
  const el=document.querySelector(s);
  const {width:w,height:h,x,y}=el.getBoundingClientRect();
  const hit=el.contains(document.elementFromPoint(x+w/2,y+h/2));
  return {id:s,w:Math.round(w),h:Math.round(h),x:Math.round(x),y:Math.round(y),ok:hit&&w>=43.99&&h>=43.99&&x>=-.1&&x+w<=innerWidth+.1&&y>=-.1&&y+h<=innerHeight+.1};
}),ids.split(' '));
await run({seed:false,scenario},async({open,both,report,all,pages})=>{
  const movie=record||process.argv.includes('--movie');
  const a=await open({width:1440,height:900,touch:false,movie});
  await a.hit('#ticket');await a.locator('#another').scrollIntoViewIfNeeded();
  const url=await a.getAttribute('#another','href');await shot(a,'invite');
  report.windows=[];
  for(const [width,height] of [[1440,900],[390,844],[844,390]]){
    await a.setViewportSize({width,height});
    for(const button of ['#copyInvite','#another']){
      await a.locator(button).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await sleep(140);
      await check(a,'邀请'+width+button,button);
    }
  }
  await a.setViewportSize({width:1440,height:900});await a.hit('#close');
  const b=await open({width:844,height:390,dpr:2,invite:url,movie});
  await both(()=>duet().live.every(Boolean));await sleep(2100);
  report.actions=[];report.cues={};report.cancels=[];
  await all(p=>p.evaluate(()=>{
    window.dropEvents=[];
    for(const evt of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(evt,e=>{
      if(!window.traceDrop)return;
      dropEvents.push({event:evt,id:e.target.closest('button')?.id,x:e.clientX,y:e.clientY});
    },true);
  }));
  async function check(p,group,ids){
    const rects=await measure(p,ids);
    const bad=rects.filter(r=>!r.ok);
    console.log(group,bad);
    report.windows.push({group,size:p.viewportSize(),rects});
    write(scenario,report);
  }
  async function begin(p,op){
    await p.hit('#ticket');await p.hit('#'+op+'Hello');
    await both(()=>!!greeting().kind);
  }
  async function hello(op){
    await begin(a,op);await b.hit('#acceptHello');await both(()=>greeting().playing);
    report.cues[op]=await all(p=>p.evaluate(()=>performance.now()/1000));
    await both(()=>greeting().seconds>2.42);
    const contact=await all(p=>p.evaluate(()=>greeting()));
    console.log(op,contact);
    report.actions.push(contact);
    await shot(a,op);await shot(b,op+'-b');
    await both(()=>!greeting().playing);
    assert.ok(contact.every(o=>o.kind===(op==='cup'?'cocoa':op)&&o.gaps.every(g=>g!=null&&g<.035)));
  }
  await check(b,'横屏会合','#view #map #ticket #gear #sound #partner #stick #rack [data-bell="3"]');
  await begin(a,'hug');await b.hit('#cancelHello');await both(()=>!greeting().kind);
  await hello('cup');await hello('hug');
  await begin(b,'hug');await a.hit('#acceptHello');await both(()=>greeting().playing);
  await b.hit('#cancelHello');await both(()=>!greeting().kind);
  assert.ok(pages.every(p=>p.state.notes.length===0));
  await b.tap('#gear');await b.tap('#largePrint');
  await b.setViewportSize({width:390,height:844});
  await b.tap('#meter summary');await sleep(580);await shot(b,'large');
  const saved=b.waitForEvent('download');await b.tap('#saveStats');
  const file=await saved;await file.saveAs(out+'local.json');
  await b.tap('#close');
  await b.tap('#view');await stable(b);
  await check(b,'竖屏合奏','#view #map #ticket #gear #sound #stick #rack [data-bell="0"] [data-bell="3"]');
  const arm=await frame(b);
  await input(b,'touchStart',[[154,365],[236,365]]);
  await input(b,'touchMove',[[191,365],[199,365]]);
  await input(b,'touchMove',[[154,365],[236,365]]);
  await input(b,'touchEnd');await sleep(550);
  const returned=await frame(b);
  assert.ok(Math.abs(arm.arm-returned.arm)<.1);
  const [x,y]=await centre(b,'#stick');
  const start=await frame(b);
  await input(b,'touchStart',[[x,y],[250,385]]);
  await input(b,'touchMove',[[x,y-36],[303,401]]);await sleep(510);
  await input(b,'touchCancel');const moved=await frame(b);await sleep(440);
  const rest=await frame(b);await sleep(350);const settled=await frame(b);
  report.gesture={start,moved,rest,settled};
  assert.ok(Math.abs(start.yaw-moved.yaw)>.1);
  assert.ok(Math.hypot(...start.position.map((v,i)=>v-moved.position[i]))>.3);
  // On snow the last impulse decelerates after the pointer is released.
  assert.ok(Math.hypot(...rest.position.map((v,i)=>v-moved.position[i]))<.28);
  assert.deepEqual(rest.position,settled.position);
  assert.equal((await frame(a)).mode,'first');
  await b.hit('#ticket');await b.hit('#toBell');await stable(b);
  await b.tap('#assist');await both(()=>duet().notes.length===3);
  await a.hit('#assist');await both(()=>duet().notes.length===6);
  await both(()=>document.getElementById('panel').open);
  await all(p=>p.hit('#close'));
  for(const [p,width,height] of [[a,1440,900],[b,390,844],[b,844,390],[b,360,640],[b,667,320],[b,320,568]]){
    report.cues[width]=await p.evaluate(()=>performance.now()/1000);
    await p.setViewportSize({width,height});await sleep(360);
    const touch=p===b;
    if(!touch){await p.keyboard.press('v');await stable(p);}
    const prev=await frame(p);
    await check(p,'漫游'+width,'#openBuild #prep #scrap #view #map #ticket #gear');
    await p.hit('#openBuild');await stable(p);
    await shot(p,'crate-'+width);
    await check(p,'木箱'+width,'#finishBuild #prevPlot #nextPlot #zoomIn #stock #bag #plant [data-kind="shop"]');
    const level=()=>p.evaluate(()=>yard().aim.level);
    if(touch){
      const before=await level(),xx=width/2,yy=height*.42;
      const points=d=>[[xx-d,yy],[xx+d,yy]];
      await input(p,'touchStart',points(61));
      await input(p,'touchMove',points(30));await input(p,'touchEnd');await stable(p);
      const after=await level();
      console.log('pinch',width,before,after);
      assert.ok(after>before);
      await p.hit('#locate');await stable(p);
    }
    await p.hit('[data-kind="shop"]');await p.waitForFunction(()=>!!yard().previews[duet().seat]);
    await stable(p);await p.hit('#rotate');await stable(p);await shot(p,'plan-'+width);
    await check(p,'试摆'+width,'#drop #rotate #commit #finishBuild');
    if(width===390){
      const {x,y}=await p.evaluate(()=>yard().marker);
      const initial=await p.evaluate(()=>yard().previews[1].o.x);
      await input(p,'touchStart',[[x,y]]);await input(p,'touchMove',[[x+37,y+52]]);await input(p,'touchEnd');
      await sleep(370);
      assert.notEqual(await p.evaluate(()=>yard().previews[1].o.x),initial);
      await p.setViewportSize({width:844,height:390});await sleep(370);
    }
    const detail=await p.evaluate(()=>{
      window.traceDrop=true;dropEvents.length=0;
      const rect=document.querySelector('#drop').getBoundingClientRect();
      return {busy:yard().busy,preview:!!yard().previews[duet().seat],width:innerWidth,height:innerHeight,
        rect:rect.toJSON(),scale:visualViewport.scale};
    });
    assert.ok(detail.preview&&!detail.busy);
    const at=performance.now(),sent=report.ack.length;
    await p.hit('#drop');
    await p.waitForFunction(()=>!yard().previews[duet().seat],null,{timeout:2000}).catch(()=>{});
    const result=await p.evaluate(()=>{
      window.traceDrop=false;return {preview:!!yard().previews[duet().seat],events:dropEvents};
    });
    const row={width,detail,...result,ack:report.ack.slice(sent).some(q=>q.type==='yard'),ms:Math.round(performance.now()-at)};
    report.cancels.push(row);console.log('cancel',width,row.ms,row.ack);
    write(scenario,report);
    assert.ok(!row.preview&&row.ack&&row.ms<2000,JSON.stringify(row));
    await p.hit('#finishBuild');await stable(p);
    const next=await frame(p);
    assert.equal(next.mode,prev.mode);assert.deepEqual(next.position,prev.position);
    assert.ok(Math.abs(next.yaw-prev.yaw)<.002);
    assert.equal(p.state.town.version,0);
    await p.hit('#ticket');await p.keyboard.press('b');await p.keyboard.press('v');
    assert.equal((await frame(p)).mode,next.mode);
    await p.hit('#close');
  }
  if(movie)for(const [i,p] of pages.entries()){
    const v=p.video();await p.close();await v.saveAs(out+'controls-'+i+'.webm');
  }
  assert.ok(report.windows.every(o=>o.rects.every(r=>r.ok)));
});
