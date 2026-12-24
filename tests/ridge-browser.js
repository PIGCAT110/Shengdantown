import {run,out,sleep,video} from './device-edge.js';
import {preview as ridgePreview} from '../scripts/try-t24.js';
const {preview:rinkPreview}=await import(process.argv.includes('--t26')?'../scripts/try-t26.js':'../scripts/try-t25.js');
const rink=process.argv.includes('--t26')||process.argv.includes('--t25'),preview=rink?rinkPreview:ridgePreview;
import {film} from './ride-film.js';
import {trim} from './eve-film.js';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const shared=process.argv.includes('--split'),solo=process.argv.includes('--single'),pair=process.argv.includes('--pair');
const timing=process.argv.includes('--timing');
const route=solo?'solo':pair?'pair':'race';
const targets=[[32,-3.6,3.5],[70,-2.4,2.8],[80,.1,2],[97,-2.8,-1.2],[110,-2.6,2.4],[122,1.8,3.2],
 [133,-1.3,.1],[165,-3.4,.86],[178,-3.57,3.26],[191,-3.1,3.1],[204,-2.5,-.6],[220,1.36,3.3],
 [231,-2.5,2.7],[246,-.6,3.5],[262,-2.52,3.1],[273,2.69,3.28],[296,-2.84,-.6],[308,-2.87,2.6],
 [319,-.32,.29],[332,-2.89,3.14],[362,-2.11,1.9],[390,-3.2,3.13],[410,-3.2,2.57]];
// Steering is entirely through game key events. Read positions, never write them.
function pilot({ids,targets,pair}){
  return new Promise((resolve,reject)=>{
    const keys=new Set(),trace=[],intervals=[],skis=document.querySelector('#town');
    const trigger=(code,on)=>{
      if(keys.has(code)===on)return;
      if(on)keys.add(code);else keys.delete(code);
      skis.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
    };
    const beat=code=>{trigger(code,true);trigger(code,false);};
    const first=performance.now();
    let last=-1,prior=first,largest=0,n=0,tip=-1;
    const shots=[-1,-1],land=[-1,-1];
    function tick(){
      const now=performance.now(),s=corner().sport,r=s.run;
      if(s.result){
        for(const k of [...keys])trigger(k,false);
        intervals.sort((a,b)=>a-b);
        resolve({trace,n,largest,p95:intervals[Math.floor(n*.95)],over100:intervals.filter(t=>t>100).length,result:s.result});return;
      }
      if(!r||now-first>112000){reject(Error('missing active race'));return;}
      if(s.now<r.start){prior=now;requestAnimationFrame(tick);return;}
      n++;intervals.push(now-prior);largest=Math.max(largest,now-prior);prior=now;
      if(now-last>146){
        trace.push([+r.elapsed.toFixed(2),...r.people.flatMap(a=>[+a.d.toFixed(1),+a.x.toFixed(1),+a.v.toFixed(1),a.hits,a.clean])]);last=now;
      }
      for(const [j,i] of ids.entries()){
        const a=r.people[i],t=r.elapsed;
        if(a.done)continue;
        const [l,h,u,d,button]=j?['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter']:['KeyA','KeyD','KeyW','KeyS','Space'];
        const dist=a.d;
        const target=targets.find(q=>q[0]>dist+.8);
        const wanted=target?target[i+1]:0;
        const need=wanted-a.x-a.side*.208;
        trigger(l,need<-.42);trigger(h,need>.42);
        trigger(u,!pair||a.d-r.people[1-i].d<1);
        trigger(d,pair&&a.d-r.people[1-i].d>4.3);
        const q=a.flight;
        if(a.ramp>=0&&shots[i]!==a.ramp){beat(button);shots[i]=a.ramp;}
        if(q&&t-q.at>q.duration*.68&&land[i]!==q.at){beat(button);land[i]=q.at;}
        if(!q&&dist>335&&dist<337&&land[i]!==-99){beat(button);land[i]=-99;}
      }
      requestAnimationFrame(tick);
    }
    tick();
  });
}
function hitAreas(p){
  return p.evaluate(()=>[...document.querySelectorAll('#ridge button,#ridge a,#stick')].filter(el=>el.offsetWidth).map(el=>{
    const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
    return [el.id,el.contains(document.elementFromPoint(x,y)),Math.round(x),Math.round(y)];
  }));
}
await run({scenario:(shared?'split':route)+(timing?'-timing':''),preview,delay:shared?0:12},async({open,all,report,both,app})=>{
  const a=await open({width:1280,height:720,touch:false});
  const b=solo||shared?null:await open({width:390,height:844,touch:true});
  if(b)await both(()=>duet().live.every(Boolean));
  if(rink)await all(p=>p.hit('#rink-ski'));
  report.hits={};
  const snap=async name=>{
    report.hits[name]=await all(hitAreas);
    if(timing)return;
    await all((p,i)=>p.screenshot({path:out+report.scenario+'-'+name+'-'+i+'.jpg',quality:92,timeout:7000}));
  };
  const balance=a.state.festival.balance;
  await snap('start');
  if(b){
    await a.hit('#ridge-race');await b.waitForSelector('#ridge-accept');
    await snap('offer');await b.hit('#ridge-decline');
    await both(()=>!corner().sport.offer&&!corner().sport.run);
    await sleep(90);
  }
  if(video){
    await a.hit('#gear');await a.hit('#close');
    await a.waitForFunction(()=>!!window.mix);
    await film(a);await sleep(3850);
  }
  await a.hit('#ridge-'+route);
  if(b)await b.hit('#ridge-accept');
  await both(()=>corner().sport.run?.route);
  await snap('ready');
  const racing=all((p,i)=>p.evaluate(pilot,{ids:shared?[0,1]:[i],targets,pair}));
  const checkpoint=async(d,name)=>{
    await a.waitForFunction(d=>corner().sport.run?.people[0].d>=d||corner().sport.result,d,{timeout:69000});
    await snap(name);console.log(name,await a.evaluate(()=>corner().sport.run?.people.map(p=>[+p.d.toFixed(1),p.ramp,p.jumps,p.hits])));
  };
  await checkpoint(21,'turn');await checkpoint(45,'ramp');await checkpoint(62,'jump');
  if(solo){
    await a.keyboard.press('v');await checkpoint(87,'first');
    await a.keyboard.press('b');await checkpoint(125,'map');await a.keyboard.press('b');
  }
  await checkpoint(160,'valley');await checkpoint(242,'bridge');
  await checkpoint(305,'rocks');await checkpoint(372,'air');await checkpoint(405,'line');
  report.runs=await racing;
  if(timing)console.log('tick ms',report.runs.map(({n,p95,largest,over100})=>({n,p95,largest,over100})));
  const result=report.runs[0].result;
  await snap('result');
  console.log(route,result.elapsed,result.winner,result.sync,result.people.map(v=>[v.time,v.jumps,v.hits,v.pads,v.clean]));
  if(video){
    await a.evaluate(async()=>{window.film.stop();await saved;});
    const {data,...meta}=trim(Buffer.concat(a.pieces));
    writeFileSync(out+'descent.webm',data);report.video=meta;
  }
  if(b)assert.deepEqual(result,report.runs[1].result);
  assert.equal(result.route,route);assert.ok(result.complete);
  assert.ok(result.people[0].jumps>=2&&result.people[0].clean>=1);
  if(pair)assert.ok(result.sync>=3);
  if(route==='race')assert.equal(result.winner,result.people[0].time===result.people[1].time?null:result.people[0].time<result.people[1].time?0:1);
  assert.equal(balance,a.state.festival.balance);
  await a.hit('#ridge-retry');if(b)await b.hit('#ridge-accept');
  await both(()=>!!corner().sport.run?.route);
  const retry=await a.evaluate(()=>corner().sport.run);
  assert.equal(retry.route,route);assert.equal(retry.best,result.best);
  assert.notEqual(retry.id,result.id);
  report.retry=retry.id;
  if(b){
    await b.setViewportSize({width:844,height:390});
    await both(()=>corner().sport.now>corner().sport.run.start);
    await sleep(210);
    const stick=await b.locator('#stick').boundingBox(),button=await b.locator('#ridge-jump').boundingBox();
    const input=(type,touchPoints)=>b.cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    const finger={x:stick.x+.64*stick.width,y:stick.y+.24*stick.height,id:4};
    await input('touchStart',[finger]);await sleep(310);
    await input('touchStart',[finger,{x:button.x+button.width*.5,y:button.y+button.height*.5,id:7}]);
    await sleep(207);
    report.touch=await b.evaluate(()=>corner().sport.run.people[1]);
    await input('touchEnd',[]);
    await snap('landscape');
    assert.ok(report.touch.flight&&report.touch.side>0);
    app.disconnect();await sleep(1840);
    await both(()=>duet().live.every(Boolean)&&!corner().sport.run&&corner().sport.ridge.active);
    report.reconnect=true;
  }else {
    await a.hit('#ridge-exit');
    await a.waitForFunction(()=>!corner().sport.run&&!corner().sport.local);
    await a.hit('#ridge-short');await a.waitForSelector('#frost-solo');await sleep(340);
    await snap('short');await a.hit('#frost-long');await a.waitForSelector('#ridge-ice');await a.hit('#ridge-ice');
    await a.waitForFunction(()=>corner().sport.kind==='ice');await sleep(500);await snap('ice');
    await a.keyboard.press('m');await a.hit('#place-18');await a.waitForSelector('#ridge-race');
    report.returned=true;
  }
  const misses=Object.values(report.hits).flat(2).filter(v=>!v[1]);
  assert.deepEqual(misses,[]);
});
