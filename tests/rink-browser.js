import {checkIn} from './lake-walk.js';
const townIce=process.argv.includes('--t26');
import {run,out,video,sleep} from './device-edge.js';
const {preview}=await import(process.argv.includes('--t26')?'../scripts/try-t26.js':'../scripts/try-t25.js');
import {rings} from '../src/rink/course.js';
import {film} from './ride-film.js';
import {trim} from './eve-film.js';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';

const solo=process.argv.includes('--single'),duo=process.argv.includes('--pair')||townIce&&!solo,free=process.argv.includes('--free');
const route=solo?'practice':free?'dance':'suite';
const timing=process.argv.includes('--timing');
const scenario=timing?'two-timing':duo?'two':free?'dance':solo?'practice':'together';
const check=p=>p.evaluate(()=>[...document.querySelectorAll('#rink button,#rink a,#stick')].filter(v=>v.offsetWidth).map(v=>{
  const b=v.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
  return [v.id,v.contains(document.elementFromPoint(x,y)),Math.round(x),Math.round(y)];
}));
// Read the public diagnostics to choose a direction. Only key edges are sent.
function follow({ids,rings}){
  const board=document.getElementById('town');
  const pressed=new Set(),last={},trace=[],frames=[],grips=[],supports=[],feet=[],stages=[];
  const first=performance.now();let prior=first,at=-1,step='',arm=0;
  const key=(code,want)=>{
    if(pressed.has(code)===want)return;
    if(want)pressed.add(code);else pressed.delete(code);
    board.dispatchEvent(new KeyboardEvent(want?'keydown':'keyup',{bubbles:true,cancelable:true,code}));
  };
  const tap=(code,t)=>{
    if(t-(last[code]??-1)<.3)return;
    key(code,true);key(code,false);last[code]=t;
  };
  return new Promise((ok,fail)=>{
    function frame(){
      const state=corner().sport,r=state.run,now=performance.now();
      if(state.result){
        for(const code of [...pressed])key(code,false);
        frames.sort((a,b)=>a-b);
        ok({trace,stages,result:state.result,n:frames.length,largest:frames.at(-1),p95:frames[Math.floor(.95*frames.length)],
          grip:grips.length?[Math.min(...grips),Math.max(...grips)]:null,support:Math.max(0,...supports),feet:Math.max(0,...feet),rise:arm});
        return;
      }
      if(!r||now-first>82000){fail(Error(JSON.stringify([r?.index,r?.pending,trace.slice(-3)])));return;}
      if(state.now<r.start){prior=now;requestAnimationFrame(frame);return;}
      frames.push(now-prior);prior=now;
      const t=r.elapsed,m=r.move,age=m?t-m.at:0,q=rings[r.index],a=r.people[0],b=r.duo?r.people[1]:a;
      const x=(a.x+b.x)/2,z=(a.z+b.z)/2,contact=state.rink.contact;
      if(t-at>=.12){
        trace.push([+t.toFixed(3),+x.toFixed(2),+z.toFixed(2),r.index,m?.kind,r.score,r.linked,r.serial]);at=t;
        if(contact){
          const {gap,heights,support,blades}=contact;
          if(r.linked&&(!m||m.kind==='turn')){
            grips.push(gap);
            if(gap>=.18||gap<=.06)trace.push(['grip',t,state.rink.sampleTime,r.index,gap]);
          }
          if(m?.kind==='lift'&&age>=1.5&&age<=3.05){
            arm=Math.max(arm,...heights);supports.push(...support);
            feet.push(Math.min(...blades[m.base]));
          }
        }
      }
      const next=[r.index,m?.kind,r.linked,r.perfect].join('/');
      if(step!==next){step=next;stages.push([t,step]);}
      for(const [j,i] of ids.entries()){
        const [l,u,d,h,go,lift]=j?['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Enter','ShiftRight']:
          ['KeyA','KeyW','KeyS','KeyD','Space','ShiftLeft'];
        const px=q?q.x*(r.variant?-1:1)-x:0,pz=q?q.z-z:0;
        const near=q&&(!r.duo||q.kind!=='gate')&&Math.hypot(px,pz)<1.78;
        const move=q&&(!r.duo||r.linked)&&!near&&!m&&!a.spin;
        key(l,!!move&&px<-.56);key(h,!!move&&px>.56);
        key(u,!!move&&pz<-.56);key(d,!!move&&pz>.56);
        if(!q)continue;
        if(m){
          if(m.kind==='lift'&&age>1.7+i*.23&&!m.steady[i])tap(go,t);
          continue;
        }
        if(r.duo&&!r.linked){
          if(t>.18+.25*i&&r.pending?.i!==i)tap(go,t);
        }else if(near&&!a.spin){
          const up=r.duo&&q.kind==='lift',lead=up?(q.base^r.variant):0;
          if(!r.duo||!r.pending&&i===lead||r.pending&&r.pending.i!==i&&t-r.pending.at>.19)tap(up?lift:go,t);
        }
      }
      requestAnimationFrame(frame);
    }
    frame();
  });
}
await run({scenario,preview,delay:duo?14:0},async({open,all,both,report,app})=>{
  const a=await open({width:1280,height:720,touch:false});
  const b=duo?await open({width:390,height:844,touch:true}):null;
  if(duo)await both(()=>duet().live.every(Boolean));
  const controls=report.hits={};
  async function snap(name){
    if(timing)return;
    controls[name]=await all(check);
    await all((p,i)=>p.screenshot({path:out+scenario+'-'+name+'-'+i+'.jpg',quality:92,timeout:7000}));
  }
  const balance=a.state.festival.balance;
  if(video){
    await a.hit('#gear');await a.hit('#close');await a.waitForFunction(()=>!!window.mix);
  }
  if(townIce)await checkIn(a);
  await sleep(310);await snap('menu');
  if(duo){
    await a.hit('#rink-dance');await b.waitForSelector('#rink-accept');
    await snap('offer');await b.hit('#rink-decline');await both(()=>!corner().sport.offer);
  }
  if(video){
    await film(a);await sleep(3900);
  }
  async function start(id){
    if(townIce&&id!=='retry'&&!await a.isVisible('#rink-'+id))await a.hit('#lakeStop');
    await a.hit('#rink-'+id);
    if(b)await b.hit('#rink-accept');
    await both(()=>!!corner().sport.run?.route);
  }
  await start(route);await snap('ready');
  if(free){
    const keys=(first,second)=>Promise.all([a.keyboard.press(first),b?b.keyboard.press(second==='Enter'?'Space':second):a.keyboard.press(second)]);
    const shot=async label=>{await snap(label);return a.evaluate(()=>corner().sport.rink.contact);};
    await a.waitForFunction(()=>corner().sport.run.elapsed>.1);
    await keys('Space','Enter');await a.waitForFunction(()=>corner().sport.run.linked);
    await sleep(1040);report.hand=await shot('joined');
    await a.keyboard.down('KeyW');await (b||a).keyboard.down('ArrowUp');
    await sleep(1950);report.glide=await shot('glide');
    await a.keyboard.up('KeyW');await (b||a).keyboard.up('ArrowUp');
    await keys('Space','Enter');await sleep(770);report.twirl=await shot('pirouette');
    await a.waitForFunction(()=>corner().sport.run.turns===1);
    await (b||a).keyboard.press('ShiftRight');await sleep(250);await a.keyboard.press('ShiftLeft');
    await sleep(1810);report.support=await shot('up');
    await keys('Space','Enter');await sleep(950);await shot('float');
    await a.waitForFunction(()=>corner().sport.run.perfect===1);
    await (b||a).keyboard.press(b?'KeyX':'Slash');await a.waitForFunction(()=>!corner().sport.run.linked);
    await keys('ShiftLeft','ShiftRight');await sleep(760);await snap('mirror');
    report.final=await a.evaluate(()=>corner().sport.run);
    assert.ok(report.final.people.every(v=>!!v.spin&&v.z<13));
    assert.equal(report.final.mirrors,1);
    await a.hit('#rink-exit');
    if(townIce){
      await both(()=>!corner().sport.run);await checkIn(a,true);
      await a.hit('#rink-trail');await a.waitForSelector('#frost-exit');await snap('heart');
      await a.hit('#frost-exit');await a.waitForFunction(()=>!corner().sport.run);await checkIn(a,true);
    }else{
      await a.waitForSelector('#rink-dance');
      await a.hit('#rink-classic');await a.waitForSelector('#frost-rink');await snap('heart');
      await a.hit('#frost-rink');
    }
    await a.hit('#rink-ski');await a.waitForSelector('#ridge-race');
    await a.hit('#ridge-ice');if(townIce)await checkIn(a);
    await a.waitForSelector('#rink-suite');report.returned=true;
  }else{
    const flight=all((p,i)=>p.evaluate(follow,{ids:duo||solo?[i]:[0,1],rings}));
    const stage=async(index,kind,age,name)=>{
      await a.waitForFunction(([j,m,t])=>{
        const r=corner().sport.run;
        return !r||r.index>j||r.index===j&&(!m||r.move?.kind===m&&r.elapsed-r.move.at>=t);
      },[index,kind,age],{timeout:47000});
      if(!kind)await sleep(age*1000);
      await snap(name);console.log(name,await a.evaluate(()=>corner().sport.run?.index));
    };
    if(solo){
      await stage(1,null,.52,'turn');await a.keyboard.press('v');await stage(2,null,.38,'first');
      await a.keyboard.press('b');await stage(3,null,.36,'map');await a.keyboard.press('b');
    }else{
      await stage(1,null,.54,'gate');
      await stage(2,null,.79,'trail');
      await stage(3,'turn',.57,'turn');
      await stage(4,'turn',1.73,'turn2');
      await stage(5,'lift',1.24,'rise');
      await stage(5,'lift',1.62,'up');
      await stage(5,'lift',2.53,'apex');
      await stage(6,'lift',1.64,'swap');
      await stage(6,'lift',2.13,'wings');
      await stage(6,'lift',2.67,'float');
    }
    report.runs=await flight;
    const {result:r,grip,support,feet,rise}=report.runs[0];
    console.log(scenario,r.index,r.score,r.stars,r.elapsed,r.history.map(v=>v.t),{grip,support,feet,rise});
    assert.ok(r.complete&&r.index===7&&r.stars===3);
    if(b)assert.deepEqual(r,report.runs[1].result);
    if(!solo){
      assert.ok(r.people.every(p=>p.leads===1&&p.flights===1)&&r.perfect===2&&r.turns===2);
      for(const p of report.runs){
        assert.ok(p.grip[0]>.06&&p.grip[1]<.18,JSON.stringify(p.trace.filter(s=>s[0]==='grip')));
        assert.ok(p.support<.025&&p.rise>.6&&p.feet<.067);
      }
    }
    await sleep(500);await snap('result');
    if(video){
      await a.evaluate(async()=>{window.film.stop();await saved;});
      const {data,...meta}=trim(Buffer.concat(a.pieces));
      writeFileSync(out+'waltz.webm',data);report.video=meta;
    }
    await start('retry');
    const retry=await a.evaluate(()=>corner().sport.run);
    report.retry={best:retry.best,variant:retry.variant,id:retry.id};
    assert.ok(retry.variant!==r.variant&&retry.best===r.best);
    if(b){
      await b.setViewportSize({width:844,height:390});
      await both(()=>corner().sport.run.elapsed>.15);
      await snap('landscape');
      const stick=await b.locator('#stick').boundingBox(),button=await b.locator('#rink-tap').boundingBox();
      const send=(type,touchPoints)=>b.cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
      const pt={x:stick.x+.5*stick.width,y:stick.y+.22*stick.height,id:1};
      await send('touchStart',[pt]);await sleep(230);
      await a.keyboard.press('Space');
      await send('touchStart',[pt,{x:button.x+button.width*.5,y:button.y+button.height*.5,id:2}]);
      await both(()=>corner().sport.run.linked);
      await sleep(1350);await snap('touch');
      report.touch=await b.evaluate(()=>corner().sport.run.people[1]);
      await send('touchEnd',[]);
      assert.ok(report.touch.z<18.6);
      app.disconnect();await sleep(1700);await both(()=>duet().live.every(Boolean)&&!corner().sport.run&&corner().sport.rink.active===!document.querySelector('meta[name=t26-preview]'));
      report.reconnect=true;
    }else{
      await a.hit('#rink-exit');await a.waitForFunction(()=>!corner().sport.run&&!corner().sport.local);
      report.exited=true;
    }
  }
  assert.equal(balance,a.state.festival.balance);
  assert.deepEqual(Object.values(controls).flat(2).filter(v=>!v[1]),[]);
});
