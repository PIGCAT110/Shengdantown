import {marks,shapes,hint,treats} from './rules.js';
import {soloResult,recordFor} from './solo.js';
import {melody,brew,baker,assisted,totalPairs,jumpPlan,jumps,stallGame,recipe,topping,refrain} from './challenge.js';

const seat=i=>i?'乙':'甲';
const now=()=>performance.now();
export const finished=m=>m?.tiles?m.score===totalPairs(m)||m.end<=Date.now():m?.step===jumps(m);
export function fairControls(game,i,post,button,gauge,toast){
  let r,held,flight=0,pick,cursor=-1,metre=-1,token='',showHint=0,paired;
  const cue=(id,v)=>game.sound.cue(id,v);
  let partner,result;
  function windup(event){
    if(r?.solo||r?.kind!==event.kind||event.id!==(r.id??r.serial)||event.step!==(r.count??r.revision))return;
    partner=event.on?now():null;
    if(event.on&&r.kind==='cocoa')cue('pour');
  }
  function cancel(){
    if(held!=null&&r)send('windup',{on:false});
    held=partner=null;
  }
  function sync(n,previous,together){
    paired=together;
    const key=n.kind+'/'+(n.id??n.serial);
    if(!previous||key!==token){
      cancel();result=null;pick=null;cursor=-1;metre=-1;flight=0;token=key;
    }else{
      const p=previous;
      if(n.level!==p.level||n.misses!==p.misses||!together)partner=null;
      if(n.kind==='stage'){
        if(n.beats.length>p.beats.length)game.sound.drum();
        if(n.echo.length>p.echo.length||n.count>p.count||n.finale>p.finale||n.chord!=null&&p.chord==null)game.sound.chime(melody(p,0).note);
      }
      if(n.kind==='cocoa'){
        if(n.cup!==p.cup&&n.cup!=null)cue('cup',n.cup);
        if(n.level!==p.level&&n.level!=null)cue('froth');
        if(n.sugar!==p.sugar&&n.sugar!=null)cue('pick');
        if(n.layer>p.layer){cue('froth');toast('第一层就位，再加一颗 '+marks[topping(n)]);}
        if(n.count!==p.count)cue('cocoa');
      }
      if(n.misses>p.misses){cue('miss');toast(n.kind==='stage'?'再听下一拍，已接的音会保留':'差一点，留在这一步再试');}
      if(n.kind==='match'&&(n.revision!==p.revision||n.score!==p.score||n.first!==p.first)){
        pick=null;cursor=-1;
        if(n.score>p.score){
          cue('pair41',n.combo||1);
          if(n.delivered)cue('pick');
        }
        else cue(n.miss?'miss':'pick');
      }
      if(n.kind==='roof'&&n.revision!==p.revision){
        if(n.turn!==p.turn||n.jump!==p.jump||n.slow!==p.slow||!n.outdoor)cancel();
        if(n.shelter&&!p.shelter)toast(n.turn===i?'同伴帮忙挡风了，按新的亮区起跳':'已替同伴挡风');
        if(n.jump!==p.jump||!n.outdoor&&n.attempt){flight=now();cue('leap');}
        if(n.shelter&&!p.shelter)cue('fuse');
      }
    }
    r=n;
  }
  const send=(op,fields={})=>post(op,stallGame(r.kind)?
    {mode:r.kind,serialGame:r.serial,revision:r.revision,score:r.score,outdoor:true,...fields}:fields);
  const turn=()=>!paired||r.turn===i;
  const pouring=()=>r.cup!=null&&r.level==null;
  const flying=()=>flight>0&&now()-flight<1060;
  function press(k){
    if(r.kind==='roof'&&flying())return;
    if(r.solo&&(result||r.done))return;
    if(stallGame(r.kind)&&finished(r)){
      if(k==='again')send('play');
      return;
    }
    if(['rotate','wide','baton','shelter','pace'].includes(k))return send(k);
    const value=k.startsWith('pad')?Number(k.slice(3)):-1;
    if(r.kind==='match'){
      const cols=r.outdoor?6:4;
      if(k==='hint'){pick=hint(r.tiles);showHint=now()+2800;if(r.solo&&r.trial)send('hint');return;}
      if(['left','right','up','down'].includes(k)){
        const step={left:-1,right:1,up:-cols,down:cols}[k];
        cursor=cursor<0?r.tiles.findIndex(t=>t!=null):(cursor+step+r.tiles.length)%r.tiles.length;
        return;
      }
      const index=k==='act'?cursor:value;
      if(r.tiles[index]!=null)send('tile',{value:index});
      return;
    }
    if(r.kind==='roof'){
      if(k==='act'&&turn()&&!flying()&&held==null){held=now();send('windup',{on:true});}
      return;
    }
    if(r.kind==='stage'){
      const {who,note}=melody(r,0);
      if(who===1-i||r.chord===i)return;
      if(value>=0&&value<4)send('beat',{value,phrase:r.finale});
      else if(k==='act'&&note!=null&&(!r.solo||assisted(r)))send('beat',{value:note,phrase:r.finale});
      return;
    }
    if(baker(r)===i&&r.level==null){
      if(r.cup==null&&value>=0&&value<3)send('cup',{value});
      if(k==='act'&&pouring()&&held==null){held=now();send('windup',{on:true});cue('pour');}
    }else if(r.level!=null&&(r.solo||baker(r)!==i)){
      if(r.sugar==null&&value>=0&&value<3)send('sweet',{value});
      if(r.sugar!=null&&k==='act')send('drop');
    }
  }
  function release(k){
    if(k!=='act'||held==null)return;
    const ms=Math.round(now()-held);cancel();
    if(r.kind==='cocoa'&&pouring())send('pour',{held:ms});
    if(r.kind==='roof'&&turn()){
      if(r.outdoor)send('jump',{held:ms});
      else send('jump',{value:Math.max(1,Math.min(3,Math.round(jumpPlan(r,ms).distance)-3))});
    }
  }
  function frame(elapsed){
    if(partner!=null&&now()-partner>10000)partner=null;
    const holding=(held??partner)!=null,ms=holding?now()-(held??partner):0;
    if(r.kind==='stage'){
      const beat=melody(r,elapsed);
      if(!r.done&&elapsed>=beat.offset&&metre!==beat.cycle){metre=beat.cycle;cue('tick41',beat.pulse);}
      return {beat};
    }
    if(r.kind==='cocoa')return {holding,aim:brew(r,r.sugar!=null?elapsed:ms)};
    if(r.kind==='match')return {pick:now()<showHint?pick:null,cursor};
    if(flight&&now()-flight>=1060){flight=0;cue(r.fallen?'crash':finished(r)?'stage':'land',r.step);}
    return {holding,plan:jumpPlan(r,ms),age:flight?(now()-flight)/1000:10};
  }
  function ui(f){
    let label,hint,actions='',aux='',tag;
    const nums=(names,lit)=>names.map((name,n)=>button('pad'+n,(n+1)+' '+name,n===lit)).join('');
    const act=s=>button('act',s,true);
    const wide=assisted(r);
    if(r.solo&&(r.done||r.kind==='match'&&finished(r))&&!flying()){
      if(!result){
        result=soloResult(r);
        result.since=now();
        result.best=recordFor(r.kind,result.easy,result);
        cue(result.ok?'stage':'pause');
      }
      const {ok,points,report,medal,easy,best}=result;
      return {tag:(easy?'悠闲':'挑战')+' · '+(best?.points?'最佳 '+best.points+' 分':'本局成绩'),
        label:(ok?'★'.repeat(medal):'时间到')+'　'+points+' 分',hint:report,
        actions:now()-result.since<300?'':button('again','再来一局',true)+button('choose','换一项')+button('pause','回镇'),aux:''};
    }
    if(stallGame(r.kind)&&finished(r)&&!flying()){
      const board=r.kind==='match';
      return {tag:board?'收摊啦':'抵达终点',label:board?r.score>=2?'冬青花环已收入木箱':'再连两对赢花环':'雪狐摆件已收入木箱',
        hint:(board?r.score+' 对':'正中 '+(r.centres||0)+' 次　落空 '+r.falls+' 次')+'　最高连击 '+(r.best||0),
        actions:button('again','再来一局',true)+button('pause','回镇'),aux:''};
    }
    if(r.kind==='stage'){
      const {who,note,pulse,phase,hit}=f.beat,solo=who!==2,mine=who===i||!solo,lead=note==null;
      const end=r.finale!=null;
      tag=(end?'尾奏 '+(r.finale+1)+'/'+refrain(r).length:'第 '+(r.count+1)+'/2 段')+'　连击 '+r.combo;
      label=lead?(mine?'领奏 · 选两个不同的鼓点':'听同伴选鼓点'):
        (solo?(mine?'你来':'同伴'):'两人一起')+'敲 '+(note+1)+' 号铃';
      hint=lead?'点鼓面或按 1～4　已选 '+(r.beats.map(n=>n+1).join('、')||'—'):
        r.chord===i?'等同伴合拍':wide?'按亮起的数字，不限时':end?'金珠进亮区时敲铃　·　每拍一个音':'金光移到星标时接铃　·　错过等下一圈';
      actions=nums([0,1,2,3].map(n=>lead?r.beats.includes(n)?'✓':'鼓':n===note?'★':'铃'),lead?-1:hit?note:-1);
      if(r.solo&&end&&!wide){
        const next=refrain(r).slice(r.finale+1,r.finale+4).map(a=>a[1]+1);
        label='敲 '+(note+1)+' 号铃'+(next.length?'　›　'+next.join('  ›  '):'　·　收尾');
        hint='按 1～4 跟拍　·　'+Math.round(60000/f.beat.duration)+' 拍/分　精准 '+(r.precise||0);
      }
      if(!wide&&end)gauge(.5-f.beat.range,.5+f.beat.range,phase,hit,hit?'敲铃':'等拍');
      if(!wide&&!lead&&!end)gauge(note/4,(note+1)/4,(pulse+phase)/4,hit,'第 '+(pulse+1)+' 拍');
      if(!wide)aux=button('wide','宽拍辅助');
    }else if(r.kind==='cocoa'){
      const pourer=baker(r),k=r.order[r.count],drop=r.sugar!=null,choose=r.cup==null||r.level!=null&&!drop;
      const prep=r.level==null,who=prep?pourer:1-pourer,mine=r.solo||who===i;
      tag='第 '+(r.count+1)+'/3 杯　'+marks[k]+' '+shapes[k];
      label=(mine?'你来':seat(who)+'座')+(choose?(prep?'选杯':'选棉花糖'):prep?'倒可可':'瞄准杯口');
      hint=choose?'找相同花纹　·　下一杯交换分工':prep?'按住 E 或倒壶，金珠进亮区时松开':'糖摆到杯口正上方时按 E';
      if(!mine)hint=prep?'等可可倒好，轮到你放糖':r.count===2?'等同伴放糖，最后一杯就好啦':'看同伴操作，下一杯换手';
      else if(!choose&&wide)hint=prep?'按一下倒壶，自动定量':'按一下落糖，自动对准';
      if(r.solo){
        const order=recipe(r);
        tag='第 '+(r.count+1)+'/3 杯　杯 '+marks[k]+'　糖 '+order.map(n=>marks[n]).join(' › ');
        if(choose){
          label=prep?'选 '+shapes[k]+'杯':'选 '+shapes[topping(r)]+'糖';
          hint=prep?'点杯子或按 1～3　·　连击 '+r.combo:'第 '+(r.layer+1)+' 颗　·　按糖托上的图案选';
        }else label=prep?'倒入热可可':'瞄准杯口 · '+(r.layer?'第二层糖':'放棉花糖');
      }
      if(mine)actions=choose?nums(marks,-1):act(prep?'按住倒壶  E':'落糖  E');
      if(!choose&&mine&&!wide){
        const {value,target,range,hit}=f.aim;
        gauge(target-range,target+range,value,hit,prep?(hit?'松开！':'水位'):(hit?'落糖！':'瞄准'));
      }
      if(!r.count&&r.cup==null&&mine)aux=button('rotate','换杯序');
      if(!wide&&!choose)aux+=button('wide','轻松调饮');
    }else if(r.kind==='match'){
      const sec=Math.max(0,Math.ceil((r.end-Date.now())/1000)),n=r.first;
      tag=r.score+'/'+totalPairs(r)+' 对　'+(isFinite(sec)?sec+' 秒':'不限时')+'　连击 '+(r.combo||0);
      label=n==null?(r.bonus?'配对成功　+'+r.bonus+' 秒':'找两个相同的摆件'):(r.miss?'路不通，改接':'接上'+seat(r.by)+'座的')+'「'+treats[r.tiles[n]]+'」';
      hint=n==null?'最多拐两次，可绕外圈　·　两人接力加 3 秒': '点货架或用方向键和 E　·　两对赢花环';
      if(r.outdoor){
        const goal='订单「'+treats[r.wanted]+'」';
        if(n==null)label=goal+' · '+(r.orders?'已送 '+r.orders+' 单':'优先配对');
        else if(r.solo)label=(r.miss?'路不通，改接':'接上')+'「'+treats[r.tiles[n]]+'」';
        hint=n==null?'最多两拐，可绕外圈　·　'+(r.solo?'连击加时':'接力 +3 秒'):goal+'　·　点同款摆件';
        if(r.solo&&!r.trial)hint='最多两拐，可绕外圈　·　优先找'+treats[r.wanted];
      }
      actions=button('hint',r.solo&&r.trial?'照亮一对 · −3 秒':'照亮一对',true);
      if(r.outdoor)aux=(r.bonus&&isFinite(sec)?'+'+r.bonus+' 秒 · ':'')+'再连 '+(3-r.score%3)+' 对货物下移';
    }else{
      const {hit,value,target,range,wind}=f.plan;
      tag=r.step+'/'+jumps(r)+' 跳　正中 '+(r.centres||0)+'　落空 '+r.falls;
      label=flying()?r.fallen?'落空了 · 回到刚才的屋顶':'飞跃屋脊':!turn()?(f.holding?'同伴蓄力中':'轮到同伴起跳'):r.fallen?(r.error>0?'跳远了，再轻一点':'还差一点，再蓄久些'):'按住蓄力，松开起跳';
      hint=flying()?'落稳再交棒':(r.shelter?'同伴挡风中':wind?(wind>0?'顺风 → ':'逆风 ← ')+Math.abs(wind).toFixed(1)+' m':'无风')+'　·　'+(turn()?'金珠进亮区时松开 E':'可随时接棒');
      if(r.outdoor){
        tag+='　★ '+(r.stars||0)+'/3';
        if(flying())hint=r.fallen?'力度微调后再试':r.caught?'摘到屋檐星了！':r.solo?'落稳后继续':'落稳再交棒';
        else if(f.plan.star&&turn()&&!r.fallen)label='瞄准金星 · '+(f.plan.star>0?'稍远':'稍近')+'一点';
      }
      if(turn()){
        actions=act('按住蓄力  E');
        if(!flying())gauge(target-range,target+range,value,hit,f.plan.caught?'摘星！':hit?'松开！':'力度',f.plan.star?f.plan.starAt:null);
        if(r.outdoor)aux=button('pace',r.slow?'恢复速度':'慢蓄力');
      }else actions=(wind&&r.outdoor?button('shelter','帮忙挡风',true):'')+button('baton','接棒');
      if(flying()){actions='';aux='';}
    }
    return {tag,label,hint,actions,aux};
  }
  return {sync,press,cancel,release,frame,ui,windup};
}
