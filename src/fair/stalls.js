import {jumps,totalPairs,jumpPlan} from './challenge.js';
import {gaps,hint,linkPath} from './rules.js';

// Pick an order from currently reachable pairs, including paths around the rim.
function order(tiles,randomInt){
  const choices=new Set();
  for(let a=0;a<tiles.length;a++){
    const k=tiles[a];
    if(k==null||choices.has(k))continue;
    for(let b=a+1;b<tiles.length;b++){
      if(tiles[b]===k&&linkPath(tiles,a,b)){choices.add(k);break;}
    }
  }
  return Array.from(choices)[randomInt(choices.size)];
}
function shuffle(start,randomInt){
  const a=start.slice();
  for(let i=a.length-1;i>0;i--){
    const j=randomInt(i+1);
    [a[i],a[j]]=[a[j],a[i]];
  }
  if(hint(a))return a;
  return start.slice().sort((x,y)=>(x??9)-(y??9));
}
// Return an error string or change the caller's private copy. Neither
// stall holds the festival lock or writes to the construction ledger.
export function playStall(fair,i,c,now,paired,randomInt){
  const mode=c.mode;
  if(mode!=='match'&&mode!=='roof')return '请挑一处摊位';
  const m=fair[mode],board=mode==='match';
  if(c.serialGame!==(m?.serial??0))return '这一局变了，看看新进度';
  const award=k=>{if(!fair.prizes.includes(k))fair.prizes.push(k);};
  const done=!m||(board?m.end<=now||m.score===totalPairs(m):m.step===jumps(m));
  if(c.op==='play'){
    if(!done)return '这一局还在进行';
    const serial=(m?.serial??0)+1;
    if(c.outdoor===true){
      const common={outdoor:true,serial,revision:0,best:0,combo:0};
      fair[mode]=board?{...common,tiles:shuffle(Array.from({length:24},(_,j)=>j%6),randomInt),score:0,first:null,end:now+90000,bonus:0,orders:0}:
        {...common,step:0,turn:i,falls:0,fallen:false,centres:0};
      if(board)fair[mode].wanted=order(fair[mode].tiles,randomInt);
      return;
    }
    fair[mode]=board?{serial,tiles:shuffle([0,0,1,1,2,2,3,3,4,4,5,5],randomInt),score:0,first:null,end:now+75000}:
      {serial,step:0,turn:i,falls:0,fallen:false,revision:0};
    return;
  }
  if(done)return '这一局已结束，奖品已放进木箱';
  if(board){
    const n=c.value;
    if(c.op!=='tile'||!Number.isInteger(n)||m.tiles[n]==null||m.score!==c.score)return '请选还在的图案';
    if(m.outdoor&&c.revision!==m.revision)return '货架有变化，请再选一次';
    if(m.outdoor)m.revision++;
    const a=m.first;
    m.path=null;
    if(a===null||a===n){m.first=a===null?n:null;m.by=i;m.miss=false;return;}
    const path=linkPath(m.tiles,a,n);
    if(!path){if(m.outdoor)m.combo=0;m.first=n;m.by=i;m.miss=true;return;}
    if(m.outdoor){
      m.delivered=m.wanted===m.tiles[n];
      if(m.delivered)m.orders=(m.orders||0)+1;
    }
    m.tiles[a]=m.tiles[n]=null;m.first=null;m.path=path;m.miss=false;
    if(++m.score>=2)award('wreath');
    if(m.outdoor){
      const relay=i!==m.by;
      m.combo=now-m.lastAt<5300?m.combo+1:1;
      m.best=Math.max(m.best,m.combo);m.lastAt=now;
      m.bonus=(relay?3:0)+(m.combo>=3?2:0);
      m.end+=1000*m.bonus;m.relay=relay;
      // The bottom shelves refill from above after each third delivery.
      if(m.score%3===0&&m.score<12){
        for(let x=0;x<6;x++){
          const column=[0,1,2,3].map(y=>m.tiles[y*6+x]).filter(v=>v!=null);
          for(let y=3;y>=0;y--)m.tiles[y*6+x]=column.pop()??null;
        }
      }
    }
    if(m.score<totalPairs(m)){
      if(!hint(m.tiles))m.tiles=shuffle(m.tiles,randomInt);
      if(m.outdoor)m.wanted=order(m.tiles,randomInt);
    }
  }else{
    if(c.revision!==m.revision)return '屋顶有新脚印，重新看一眼';
    if(c.op==='baton'&&i!==m.turn){m.turn=i;m.attempt=null;m.revision++;return;}
    if(m.outdoor){
      if(c.op==='pace'){m.slow=!m.slow;m.revision++;return;}
      if(c.op==='shelter'&&paired&&i!==m.turn&&m.step>=2&&!m.shelter){
        m.shelter=true;m.revision++;return;
      }
      if(c.op!=='jump'||paired&&i!==m.turn)return '轮到同伴，或先接棒';
      if(!Number.isFinite(c.held)||c.held<0||c.held>120000)return '请重新蓄力';
      if(now<m.landAt)return '等落稳后再起跳';
      const plan=jumpPlan(m,c.held);
      m.revision++;m.last=i;m.attempt=plan.distance;m.fallen=!plan.hit;
      m.landAt=now+1050;m.error=plan.error;m.jump=(m.jump||0)+1;
      if(!plan.hit){
        m.falls++;m.retries=(m.retries||0)+1;m.combo=0;m.turn=i;return;
      }
      m.retries=0;m.shelter=false;
      m.caught=plan.caught;
      if(plan.caught)m.stars=(m.stars||0)+1;
      if(plan.perfect)m.centres++;
      if(plan.perfect||plan.caught)m.combo++;else m.combo=0;
      m.best=Math.max(m.best,m.combo);
      m.turn=paired?1-i:i;
      if(++m.step===jumps(m))award('fox');
      return;
    }
    if(c.op!=='jump'||![1,2,3].includes(c.value)||paired&&i!==m.turn)return '轮到同伴，或先接棒';
    m.revision++;m.last=i;m.attempt=c.value;m.fallen=gaps[m.step]!==c.value;
    if(m.fallen){m.falls++;m.turn=i;return;}
    m.turn=paired?1-i:i;
    if(++m.step===gaps.length)award('fox');
  }
}
