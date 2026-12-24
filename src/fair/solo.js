import {round} from '../festival/rules.js';
import {venueGame,stallGame,jumps,totalPairs} from './challenge.js';
import {newPerformance,perform} from './performance-rules.js';
import {playStall} from './stalls.js';

// Each seat owns a private round. Neither input nor results enter the room ledger.
const random=n=>Math.floor(Math.random()*n);
export function soloRound(kind,seat,trial,serial,now){
  const base={kind,seat,trial,solo:true};
  const live={at:now};
  let r;
  if(venueGame(kind)){
    r={...round(kind,serial),...base};
    newPerformance(r);
    if(kind==='cocoa'){
      r.toppings=[[],[],[]];r.layer=0;
      if(serial%2===0)r.order.reverse();
      for(let n=0;n<serial%3;n++)r.order.push(r.order.shift());
    }
  }else if(stallGame(kind)){
    const fair={prizes:[]};
    playStall(fair,seat,{mode:kind,op:'play',serialGame:0,outdoor:true},now,false,random);
    r={...fair[kind],...base,serial};
    if(kind==='roof')r.slow=!trial;
    else r.end=trial?now+85000:Infinity;
  }else throw Error('请选择集市中的一项');
  const act=(op,fields,clock)=>{
    if(r.done||op==='windup')return;
    const next=structuredClone(r);
    let error;
    if(venueGame(kind)){
      error=perform(next,seat,{...fields,op},live,clock,()=>next.done=true);
    }else{
      if(kind==='match'&&clock>=r.end)return;
      if(kind==='match'&&op==='hint'){
        next.end-=3000;r=next;return;
      }
      const fair={[kind]:next,prizes:[]};
      error=playStall(fair,seat,{...fields,mode:kind,op},clock,false,random);
      if(kind==='match'&&next.score===totalPairs(next)||kind==='roof'&&next.step===jumps(next))next.done=true;
      if(kind==='roof'&&next.slow)next.usedSlow=true;
    }
    if(!error)r=next;
    return error;
  };
  return {act,get state(){return r;},elapsed:now=>now-live.at};
}

export function soloResult(r){
  const best=r.best||0,precise=r.precise||0;
  const easy=!r.trial||r.wide||r.usedSlow;
  let points,report,medal,ok=true;
  if(r.kind==='match'){
    ok=r.score===totalPairs(r);
    points=r.score*70+(r.orders||0)*35+best*20;
    medal=ok?1+Number(best>=5)+Number(best>=8&&r.orders>=6):0;
    report=r.score+' 对 · 交单 '+r.orders+' 次 · 最长 '+best+' 连';
  }else if(r.kind==='roof'){
    points=900+r.centres*60+(r.stars||0)*100-r.falls*40;
    medal=1+Number(r.centres>=4)+Number(r.centres>=6&&r.stars>=2&&r.falls<=1);
    report='正中 '+r.centres+' · 摘星 '+(r.stars||0)+'/3 · 落空 '+r.falls;
  }else{
    const music=r.kind==='stage';
    points=900+best*25+precise*45-r.misses*30;
    medal=1+Number(r.misses<=3)+Number(!r.misses&&precise>=(music?7:4));
    report='精准 '+precise+' 次 · 最长 '+best+' 连 · 失误 '+r.misses;
  }
  return {ok,points:Math.max(0,points),medal,report,easy:!!easy};
}

export function recordFor(kind,easy,score){
  const key='cedar.fair.1.'+kind+(easy?'.easy':'.trial');
  try{
    const data=JSON.parse(localStorage.getItem(key)||'null')||{medal:0,points:0};
    if(score?.ok){
      data.points=Math.max(data.points,score.points);
      data.medal=Math.max(data.medal,score.medal);
      localStorage.setItem(key,JSON.stringify(data));
    }
    return data;
  }catch{return null;}
}
