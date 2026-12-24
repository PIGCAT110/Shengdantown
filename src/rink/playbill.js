import {beat,title,tolerance,routine,soloRoutine,soloMoves,motionNames,phrases} from './recital.js';
import {clamp} from './course.js';

export function playbill(){
  return `<div id="rink-show" hidden>
    <div id="show-score" class="ice-frame">
      <div><small id="show-song"></small><b id="show-total"></b></div>
      <div class="show-progress"><i></i></div>
      <div><span id="show-hits"></span><span id="show-streak"></span></div>
    </div>
    <aside id="show-call"></aside>
    <div id="show-strip" class="ice-frame">
      <div class="show-top"><span id="show-act"></span><span id="show-dots">● ● ● ●</span><span id="show-next"></span></div>
      <div class="show-pair">
        <b id="show-a"></b><strong id="show-move"></strong><b id="show-b"></b>
      </div>
      <div id="show-line"><i></i><i></i><em>✦</em></div>
      <div id="show-hint"></div>
    </div>
    <div id="show-pads">
      <button id="rink-showtap">牵手</button><button id="rink-showturn">旋转</button><button id="rink-showalt">托举</button>
    </div>
  </div>`;
}
const who=['甲','乙'],keys={tap:['空格','回车'],turn:['F','L'],alt:['左 Shift','右 Shift']};
const $=id=>document.getElementById('show-'+id);
const text=(id,word)=>{if($(id).textContent!==word)$(id).textContent=word;};
const display=n=>String(n).padStart(2,'0');
export function animateBill(r,seat,local,touch,t,reduce){
  const solo=r.duo===false,moves=solo?soloMoves:motionNames;
  const sheet=solo?soloRoutine:routine[r.variant],i=r.index,q=sheet[i],next=sheet[i+1];
  const phase=Math.max(0,t/r.limit);
  const age=t-r.at,prev=r.history.at(-1);
  const echo=prev&&age>=0&&age<1.35;
  text('song','♪ '+title+'　'+(t<0?'前奏':'0∶'+display(Math.floor(t))));
  text('total',r.score+' 分');
  text('hits','动作 '+r.hits+' / '+r.total);
  text('streak','连续合拍 × '+r.combo);
  $('score').querySelector('i').style.transform='scaleX('+phase+')';
  $('call').hidden=!echo;
  if(echo){
    text('call',moves[prev.kind]+'　'+(prev.done?prev.label+'  +'+prev.points:'错过了，接下一拍'));
    $('call').classList.toggle('miss',!prev.done);
  }
  text('act',phrases[Math.floor(i/4)]+' · '+display(Math.min(i+1,r.total))+' / '+r.total);
  text('next',next?'接着　'+moves[next.kind]:q?'最后一拍':'表演结束');
  const tick=Math.floor(t/beat+1e-5);
  text('dots',[0,1,2,3].map(n=>((tick%4+4)%4)===n?'●':'○').join(' '));
  const target=q?.targets??[0,0],key=q?.key??'tap';
  const lead=q?.base,duet=lead!=null,steady=q?.kind==='steady';
  const name=q?moves[q.kind]:'谢幕';
  const failed=steady&&r.move?.kind!==(solo?'jump':'lift');
  const prompt=failed?'休止':name;
  text('move',prompt);
  const rail=$('line');
  let ready=false;
  for(const j of [0,1]){
    if(solo&&j===1){
      text('b','');rail.children[j].style.opacity='0';continue;
    }
    const hand=j?'b':'a',left=target[j]-t,hit=r.pressed[solo?seat:j],mine=solo||local||j===seat;
    const wait=duet&&lead!==j&&typeof r.pressed[lead]!=='number';
    const lit=!!q&&!failed&&hit==null&&Math.abs(left)<=tolerance&&!wait;
    ready||=mine&&lit;
    const word=hit===false?'按错':hit!=null?'✓':!q?'✦':failed?'稍候':touch||!mine?(duet?(j===lead?'托起':'起跳'):name):keys[key][!solo&&local&&seat!==j?1:0];
    text(hand,solo?word:who[j]+(!local&&mine?'（你）':'')+' '+word);
    $(hand).classList.toggle('light',lit||typeof hit==='number');
    // Red and green jewels meet on the gold star. Reduced motion keeps
    // a four-beat visual count and the lit judgement window.
    const note=rail.children[j];
    const distance=reduce||hit!=null?0:clamp(left/(4*beat),-.12,1);
    note.style.left=(50+(j===0?-1:1)*((solo?0:3)+43*distance))+'%';
    note.style.opacity=failed||!q||reduce?'0':hit!=null?'.45':'1';
  }
  rail.classList.toggle('lit',ready);
  const delay=(duet&&t>q.at+tolerance?target[1-lead]:q?.at)-t;
  const count=Math.max(1,Math.ceil(delay/beat));
  const hint=!q?'一起向观众致意':failed?'这次没有托起，准备下一个动作':
    duet?who[lead]+'先托起　·　下一拍'+who[1-lead]+'起跳':
    t<0?'自动滑行　·　红绿光点到金星时一起按':
    ready?'现在！一起'+name:
    r.pressed[0]!=null||r.pressed[1]!=null?'等另一位接上':
    delay<0?'跟住下一拍':count>4?'还有 '+count+' 拍　·　两人准备'+name:
    '还有 '+count+' 拍　·　'+(reduce?'亮起时按键':'光点合拢时一起按');
  text('hint',solo?(!q?'向观众致意':failed?'起跳错过了，准备下一拍':ready?'现在！'+name:
    t<0?'沿曲线滑行　·　光点到金星时按键':'还有 '+count+' 拍　·　准备'+name):hint);
  $('strip').classList.toggle('now',ready);
  $('pads').hidden=local;
  for(const button of $('pads').children){
    const act=button.id.slice(9);
    const label=act==='tap'?(key==='tap'?name:moves.join):act==='turn'?'旋转':moves.lift;
    if(button.textContent!==label)button.textContent=label;
    button.classList.toggle('light',act===key&&ready);
  }
}
