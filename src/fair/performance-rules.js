import {assisted,baker,brew,melody,refrain,recipe,topping} from './challenge.js';

function score(q,ok){
  q.miss=!ok;
  if(!ok){q.misses++;q.combo=0;}
  else{q.combo++;q.best=Math.max(q.best,q.combo);}
}
export function newPerformance(r){
  r.outdoor=true;
  if(r.kind==='cocoa'){r.level??=null;r.sugar??=null;}
  r.misses??=0;r.best??=0;r.combo??=0;
}
export function perform(q,i,c,live,now,finish){
  const {op,value}=c,ms=now-live.at;
  if(op==='wide'){q.wide=true;q.miss=false;return;}
  if(q.kind==='stage'){
    const beat=melody(q,ms);
    if(op!=='beat'||![0,1,2,3].includes(value))return '请选择一只乐器';
    if(beat.who!==i&&beat.who!==2)return '轮到同伴了';
    if(q.finale!=null&&c.phrase!==q.finale)return '乐句已经变化';
    if(beat.note==null){
      if(q.beats.includes(value))return '再挑一个不同的鼓点';
      q.beats.push(value);q.beats.sort((a,b)=>a-b);q.miss=false;
      if(q.beats.length===2)live.at=now;
      return;
    }
    if(beat.who===2&&q.chord===i)return '等同伴也敲响这只铃';
    if(q.solo&&q.finale!=null&&!assisted(q)&&(q.lastHit===beat.cycle||ms<beat.offset))return '等下一拍';
    if(!beat.hit||beat.note!==value){score(q,false);return;}
    if(q.finale!=null){
      if(!assisted(q)&&live.lastCycle===beat.cycle)return '等下一拍';
      if(beat.who===2&&q.chord==null){
        q.chord=i;live.chordAt=now;return;
      }
      if(beat.who===2&&!assisted(q)&&now-live.chordAt>beat.duration*.72){
        q.chord=i;live.chordAt=now;score(q,false);return;
      }
      q.chord=null;live.lastCycle=beat.cycle;
      if(q.solo)q.lastHit=beat.cycle;
      if(q.solo&&(q.finale+1)%4===0&&!assisted(q)){
        q.barAt=beat.offset+(beat.cycle+1)*beat.duration;
        live.lastCycle=q.lastHit=null;
      }
      if(beat.perfect)q.precise=(q.precise||0)+1;
      score(q,true);
      if(++q.finale===refrain(q).length)finish();
      return;
    }
    if(beat.perfect)q.precise=(q.precise||0)+1;
    score(q,true);q.echo.push(value);
    if(q.echo.length===2){
      if(q.count===0)Object.assign(q,{count:1,first:q.beats,beats:[],echo:[]});
      else q.finale=0;
      live.at=now;
    }
    return;
  }
  const pourer=i===baker(q),garnish=q.solo||!pourer,aim=brew(q,ms);
  const valid=[0,1,2].includes(value);
  if(op==='rotate'&&!q.count&&q.cup===null&&pourer){q.order.push(q.order.shift());q.miss=false;return;}
  if(op==='cup'&&pourer&&q.cup===null&&valid){
    const ok=value===q.order[q.count];
    if(ok)q.cup=value;
    score(q,ok);return;
  }
  if(op==='pour'&&pourer&&q.cup!=null&&q.level==null){
    if(!Number.isFinite(c.held)||c.held<0||c.held>120000)return '请重新拿起壶';
    const p=brew(q,c.held);
    if(p.hit){
      q.level=assisted(q)?p.target:p.value;
      if(!assisted(q)&&Math.abs(p.target-p.value)<.046)q.precise=(q.precise||0)+1;
    }
    else q.spills=(q.spills||0)+1;
    score(q,p.hit);return;
  }
  if(op==='sweet'&&garnish&&q.level!=null&&q.sugar==null&&valid){
    const ok=value===topping(q);
    if(ok){q.sugar=value;live.at=now;}
    score(q,ok);return;
  }
  if(op==='drop'&&garnish&&q.sugar!=null){
    score(q,aim.hit);
    if(!aim.hit){q.spills=(q.spills||0)+1;return;}
    if(!assisted(q)&&Math.abs(aim.value-.5)<.05)q.precise=(q.precise||0)+1;
    if(q.solo){
      q.toppings[q.count].push(q.sugar);
      if(q.layer+1<recipe(q).length){q.layer++;q.sugar=null;q.spills=0;return;}
      q.layer=0;
    }
    q.cups.push(q.cup);q.level=q.cup=q.sugar=null;q.spills=0;
    if(++q.count===3)finish();
    return;
  }
  return '按顺序放杯、倒可可、选糖、落糖';
}
