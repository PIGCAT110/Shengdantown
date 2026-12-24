import {length,skater} from '../src/rink/course.js';
import {beat,duration,tolerance,routine,soloRoutine,grade,skatePhrase} from '../src/rink/recital.js';

export function recitalRun(r,records,variant){
  const solo=r.duo===false,seat=r.ids[0],sheet=solo?soloRoutine:routine[variant],seq=[-1,-1];
  const key=solo?'encore'+seat:'recital';
  Object.assign(r,{route:'recital',variant,elapsed:0,limit:duration,people:[skater(0),skater(1)],
    total:sheet.length,index:0,linked:false,move:null,serial:0,score:0,tech:0,harmony:0,hits:0,
    combo:0,streak:0,perfect:0,history:[],best:records.get(key)||0,pressed:[null,null]});
  r.people=skatePhrase(r,0);
  let last=-1,frame=0,dirty=false,opened=-1,finished=false;
  function judge(q,t){
    const result=grade(q,solo?[r.pressed[seat]]:r.pressed),{done,tech,harmony,points,label}=result;
    r.history.push({...result,kind:q.kind,base:q.base});
    r.index++;r.pressed=[null,null];r.tech+=tech;r.harmony+=harmony;r.score+=points;
    r.combo=done?r.combo+1:0;r.streak=Math.max(r.streak,r.combo);
    r.serial++;r.at=t;r.sound=done?'sync':'miss';r.note=label;
    dirty=true;
    if(!done)return;
    r.hits++;if(points===100)r.perfect++;
    if(q.kind==='steady'){
      if(solo)r.move.landed=true;else r.move.steady=[true,true];
      return;
    }
    if(solo){
      r.move={kind:q.kind==='lift'?'jump':q.kind,at:t,duration:length[q.kind]??1.85,sign:seat?-1:1};
      return;
    }
    const base=q.base??(r.index+variant)%2;
    r.move={kind:q.kind,at:t,duration:length[q.kind]??1.85,base,
      sign:base?-1:1,approach:!r.linked,steady:[false,false]};
    r.linked=true;
  }
  function input(i,msg,now){
    if(finished||now<0||now>=duration||msg.round!==r.id||!r.ids.includes(i)||
       !Number.isSafeInteger(msg.seq)||msg.seq<=seq[i])return;
    seq[i]=msg.seq;
    const q=sheet[r.index];
    if(!q||!['turn','tap','alt'].includes(msg.action)||r.pressed[i]!=null)return;
    if(Math.abs(now-q.targets[solo?0:i])>tolerance)return;
    if(q.kind==='steady'&&r.move?.kind!==(solo?'jump':'lift'))return;
    if(!solo&&q.kind==='lift'&&q.base!==i&&!(typeof r.pressed[q.base]==='number'&&r.pressed[q.base]<now))return;
    // Lock the first intentional press in the window. Holding or mashing
    // cannot promote a late or wrong gesture to a perfect one.
    r.pressed[i]=msg.action===q.key?now:false;
    dirty=true;
    if(solo||r.pressed.every(v=>v!=null))judge(q,now);
  }
  function update(now){
    if(finished||now<0)return;
    const end=Math.floor(Math.min(now,duration)*60);
    while(frame<end){
      const t=r.elapsed=++frame/60,q=sheet[r.index];
      if(r.move&&t>=r.move.at+r.move.duration)r.move=null;
      if(q&&sheet[r.index]===q&&t>q.until)judge(q,t);
      const count=Math.floor(t/beat);
      if([25,49,73].includes(count)&&opened!==count&&!r.move){
        r.linked=false;r.openAt=t;opened=count;
      }
    }
    if(now>=duration){
      finished=true;r.complete=true;r.move=null;
      const percent=r.score/r.total;
      r.stars=percent>=90?3:percent>=70?2:percent>=40?1:0;
      r.record=r.score>r.best;
      if(r.record){r.best=r.score;records.set(key,r.best);}
      return 'finish';
    }
    if(frame-last>=2||dirty){
      last=frame;dirty=false;r.people=skatePhrase(r,r.elapsed);
      return 'progress';
    }
  }
  return {input,update};
}
