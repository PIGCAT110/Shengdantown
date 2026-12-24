import {nextHook,gateAt,stars} from '../story/trials.js';
import {fairPanel} from '../fair/boards.js';
import {shapes,rewardName} from '../fair/rules.js';
import {completed,stamped,venue,sockets,projects,eyes,dough,bends,routes,rockets,direction,progress,own,shortBy,hooks} from './rules.js';
import {boardView} from './boards.js';

const $=id=>document.getElementById(id);
const put=(id,str)=>{const o=$(id);if(o.textContent!==str)o.textContent=str;};
const html=(id,str)=>{const o=$(id);if(o.dataset.source!==str){o.innerHTML=str;o.dataset.source=str;}};
const btn=(op,title,arg='',active=false,lock=false)=>'<button type="button" data-op="'+op+
  '" data-arg="'+arg+'"'+(active?' class="chosen"':'')+(lock?' disabled':'')+'>'+title+'</button>';
const row=(...a)=>'<div class="row">'+a.join('')+'</div>';
const seat=i=>i?'乙':'甲';
const summary={
  stage:'轮流选两拍鼓点，跟着金圈接铃。',
  cocoa:'挑一组杯色，按花纹接棉花糖。',
  bake:'一起压三块姜饼，挑一对糖霜眼睛。',
  sled:'一人选道，一人驾车，送冰鞋过三道弯。',
  wire:'每人挂一处，牵回树前接好两端。'
};
const story=typeof __RECITAL__!=='undefined'&&__RECITAL__;
const hardRules={
  stage:'两人轮流编鼓点、接铃，再把两段旋律合成八音尾奏。',
  cocoa:'三杯轮换分工，按住倒壶控制水位，再瞄准杯口放糖。',
  bake:'两人先擀开面团，再各对准一个方向。金珠进入亮区时，同拍压模。',
  sled:'420 米连续长坡。一人掌舵避开滚雪球和礼物车，一人加速、点刹。过旗门提速，碰撞或漏门加罚 3 秒。',
  wire:'按灯谱接力，走到挂点旁伸手挂灯，五盏全亮再回树前接线。'
};
const fair=document.body.classList.contains('fair');
const jobs=story?['bake','sled','wire','stage','cocoa']:fair?['stage','cocoa','wire','bake','sled']:['bake','sled','wire'];
const panels=fairPanel(btn,row,seat);
const lines=routes.concat('绕过鼓手');
const tourName={stage:'去乐台',cocoa:'去可可亭',bake:'看招牌',wire:'看灯线',sled:'去滑冰'};
function proposal(f,i){
  const o=f.offer;if(!o)return '';
  const self=o.from===i,kind=o.kind;
  let title=seat(o.from)+'座想',detail='',answer='好，一起去';
  if(o.action==='start'){
    title+=(f.rounds[kind]?'接着玩':'和你玩')+'「'+projects[kind].title+'」';
    detail=o.trial?'星光挑战 · '+hardRules[kind]:o.relax?'改为悠闲模式 · 保留进度，放宽配合要求':summary[kind];
  }else if(o.action==='swap'){
    title+='和你换手';detail='从这道弯的起点继续。';answer='同意换手';
  }else{
    title+=o.action==='fire'?'换一朵'+rockets[o.option]+'烟花':'请居民帮忙完成「'+projects[kind].title+'」';
    detail=(kind==='wire'?lines[o.option]+' · ':kind==='cocoa'?f.rounds.cocoa.order.map(n=>shapes[n]).join('、')+'。':kind==='bake'?'保留选好的眼睛，空缺由面包师补上。':'')+
      '用掉 1 张，剩 '+(f.balance-1)+' 张'+(o.action==='pass'?'，本轮不再发卡。':'。');
    answer='同意用卡';
  }
  return '<div><b>'+title+'</b><p>'+detail+'</p></div>'+row(btn('cancel',self?'撤回提议':'先等等'),self?'':btn('yes',answer,'',true));
}
function bakePanel(r,i){
  if(r.count===3)return [r.flour?'面粉礼花 · 出炉了':'姜饼出炉了',seat(i)+'座选'+(i?'右':'左')+'眼，同伴选另一只。',
    row(...eyes.map((name,n)=>btn('eye',name,n,r.eyes[i]===n))),
    r.eyes[1-i]===null?'同伴还在挑糖霜。':'同伴选了'+eyes[r.eyes[1-i]]+'。'];
  const goal=(r.targets||dough)[r.count],diff=goal[i]-r.axis[i],n=i?2:3,xy=i?'纵向压模':'横向烤盘';
  const guide=i?(diff>0?'向下':'向上'):(diff>0?'向右':'向左');
  return [seat(i)+'座 · '+xy,r.trial?'对准后，金珠进入亮区时两人各按一次空格或「压模」。':'点金色面团，或用方向键对准。两条线重合半秒就能压好。',
    row(btn('nudge',i?'↑ 上移':'← 左移',-1,false,r.axis[i]===-n),
        btn('nudge',i?'↓ 下移':'→ 右移',1,false,r.axis[i]===n))+(r.trial?row(btn('press','合拍压模','',true,diff!==0||goal[1-i]!==r.axis[1-i])):row(btn('snap','吸附到位','',true))),
    diff?guide+'移 '+Math.abs(diff)+' 格。':goal[1-i]!==r.axis[1-i]?'对准了，等同伴的把手。':r.trial?'看金珠，和同伴一起按！':'稳住，铜模正在落下。'];
}
function sledPanel(r,i){
  const points=r.switcher===i;
  const who=seat(i)+'座 · '+(points?'扳道岔':'驾雪橇');
  const correct=(r.course||bends)[r.count];
  if(r.crashed)return [who,r.reason==='brake'?'冲过刹车区了！看金色区间，按一下刹车再继续。':'撞上雪堆了。只退回这一弯，前面的冰鞋都在。',
    row(btn('retry','重试这一弯','',true),btn('swap','交换分工'))+row(btn('slow',r.slow?'恢复常速':'降速辅助')),
    '路牌指向'+direction(correct)+'边。'];
  return [who,r.trial?(points?'看雪堆，帮同伴指出安全的一侧。下一个弯道交换分工。':'按住加速，到金色区间松手并点刹车，再加速出弯。键盘 ↑ 加速，空格刹车。'):points?'避开雪堆，点画面左边或右边选道。可以在到弯前改道。':
    '按住加速，松开减速。等同伴选好道再出发，每过一弯都会停车。',
    (points?row(btn('turn','← 走左边',-1,r.turn<0),btn('turn','走右边 →',1,r.turn>0)):
    row(btn('go','按住加速','',true),btn('brake','刹车'))) +
    row(btn('sign','看路牌','',r.sign),btn('slow',r.slow?'恢复常速':'慢速',0,r.slow),btn('swap','换手')),
    '道岔 · '+direction(r.turn)+(r.sign?'　路牌 · 走'+direction(correct)+'边':r.slow?'　慢速行驶':'')];
}
function wirePanel(r,i){
  const tip=r.tips[i],need=shortBy(r,i,tip),mine=own(r,i),held=r.path.find(a=>a.hook===tip);
  const end=tip==='join',start=tip==='root',other=1-i;
  const step=nextHook(r);
  const suggestion=r.trial?(step?'第 '+(r.path.length+1)+' 盏 · '+seat(step[0])+'座挂在'+hooks[step[1]].name+'。'+(step[0]===i?'选地点，再挂灯。':'提前找下一个挂点。'):'五盏齐了！两人回树前接合。'):!mine.length?'先选一个挂点，两人各挂一次。':'还可绕行。拉到树前，两人各自接合。';
  const status=r.plug[i]?'已接好，等同伴来树前。':need?'还差 '+need+' 米，先松一圈线。':
    held?seat(held.seat)+'座已挂在'+hooks[tip].name+'。':start?'点场景里的数字也能过去。':
    end&&!mine.length?'先挂住一处。':end?'到树前了，接好你的这一端。':'走到'+hooks[tip].name+'了。';
  const mate=hooks[r.tips[other]];
  const side=mate.xyz[0]-hooks[tip].xyz[0];
  const hint='同伴在'+mate.name+(Math.abs(side)>3?(side>0?' →':' ←'):'')+(r.plug[other]?' · 已接':'');
  return [seat(i)+'座 · 牵住'+(i?'右端':'左端'),suggestion,
    '<div class="pegs">'+[...sockets(r),'join'].map((h,n)=>btn('walk',(n<5?n+1+' ':'')+hooks[h].name,h,h===tip)).join('')+'</div>'+
    row(btn('slack','松线','',false,r.cord[i]>=60),btn('undo','撤钩','',false,!mine.length),
      btn(end?'plug':'hang',end?'接合':'挂在这里',tip,true,!!(need||start||held||end&&(!mine.length||r.plug[i]))))+
    row(r.trial?'':btn('assist','帮我牵到树前','',false,r.plug[i]),'<small>'+hint+'</small>'),status];
}
export function worktable(i){
  const art=boardView();
  $('startYard').insertAdjacentHTML('afterbegin','<button id="prep">筹备</button>');
  $('ticketBuild').insertAdjacentHTML('beforebegin','<button id="ticketGames" class="primary" hidden>挑一件事</button>');
  document.body.insertAdjacentHTML('beforeend',
   '<dialog id="market" aria-labelledby="headline"><header><div><small id="ribbon">雪松镇</small><h2 id="headline"></h2></div>'+
   '<span id="purse"></span><button id="returnTown" data-op="back">回镇</button></header>'+
   '<div id="decision" role="status"></div><div id="warning" role="alert" hidden></div>'+
   '<div id="album">'+(fair?'<div id="stalls"></div>':'')+'<div id="cards">'+jobs.map(k=>'<article data-project="'+k+'">'+
    '<canvas width="560" height="350"></canvas><div class="caption"><h3><em>'+projects[k].icon+'</em>'+projects[k].title+'</h3>'+
    '<small></small><p>'+summary[k]+'</p><div class="pick"></div></div></article>').join('')+
   '</div><div id="inscription"></div><div id="sparkles"></div><details id="history"><summary>共享 PASS · 收支记录</summary><div id="transactions"></div></details></div>'+
   '<div id="task"><canvas id="board" width="1280" height="800" aria-label="双人操作台，也可以用旁边的按钮操作"></canvas>'+
   '<div id="hand"><small id="counter"></small><h3 id="role"></h3><p id="directions"></p>'+
   '<p id="clue" role="status"></p><div id="choices"></div><div id="passHere"></div></div></div>'+
   '<div id="reward" hidden></div></dialog>');
  const panel=$('market');
  const cards=[...$('cards').children];
  const modeButton=document.createElement('button');
  modeButton.id='trialMode';modeButton.dataset.op='mode';
  const mode=hard=>{
    modeButton.textContent=hard?'★ 星光挑战 · 切换悠闲':'悠闲合作 · 切换挑战';
    for(const card of cards){
      const k=card.dataset.project;
      card.querySelector('p').textContent=hard&&hardRules[k]||summary[k];
    }
  };
  if(story){$('album').prepend(modeButton);mode(true);}
  let rendered=false,warnTimer;
  function ticket(f,town,ready){
    const stamps=['bake','sled','wire'];
    const n=f.stamps.length,request=f.offer&&f.offer.from!==i;
    $('ticketGames').hidden=!ready;
    if(!ready)return;
    $('ticket').querySelector('small').textContent='筹备 '+n+'/3';
    put('prep',request?'查看邀请':'筹备 '+n+'/3');
    $('prep').classList.toggle('invited',!!request);
    if(!$('stub').hidden){
      put('heading','平安夜筹备 · '+n+' / 3');
      put('ticketGames',request?'查看同伴的邀请':'一起筹备　PASS × '+f.balance);
      put('receipt',n===3?'三印已齐，钟楼已解锁。':n===2?'邮局已解锁，再集一枚印章。':'先挑一项，两个人一起做。');
      for(const [j,el] of [...$('stamps').children].entries()){
        el.classList.toggle('punched',stamped(f,stamps[j]));
        el.setAttribute('aria-label',projects[stamps[j]].stamp+(stamped(f,stamps[j])?'已盖章':'未盖章'));
      }
    }
  }
  function gallery(f,town,paired){
    if(f.fair){
      const prizes=f.fair.prizes.map(rewardName);
      html('stalls','<div><b>冬夜集市</b><small>'+(prizes.length?'木箱里有'+prizes.join('、'):(story?'货架接力 · 蓄力跳屋脊':'赢装饰 · 随时进出'))+'</small></div>'+
        row(btn('stall','连连看','match'),btn('stall','屋顶跳一跳','roof')));
    }
    for(const card of cards){
      const k=card.dataset.project,p=projects[k],saved=f.rounds[k],done=completed(f,k);
      const missing=venue(k)&&!town.items.some(o=>o.kind===venue(k)&&!o.packed),lock=!paired||!!f.offer;
      if(!rendered)art.cover(card.querySelector('canvas'),k);
      card.classList.toggle('stamped',done);
      card.querySelector('small').textContent=p.stamp+'印'+(done?' · 已完成':stamped(f,k)?' · 同类已盖':'')+(saved?'　'+progress(saved):'');
      const go=missing?btn('build',k==='stage'?'先搭乐台':k==='cocoa'?'先摆可可亭':'先选店址',venue(k),true,!!f.offer):btn('start',saved?'继续':done?'重玩':'邀请同伴',k,true,lock);
      const tour=done&&!missing?btn('tour',tourName[k],k,false,!!f.offer):'';
      let extra='';
      if(done&&!missing&&p.fair){
        const combo=stateCombo;
        if(k==='stage')extra=combo.lamp?'<small>暖灯已连好 · 牵灯可选鼓手灯框</small>':row(btn('beside','在乐台旁摆暖灯','lamp'));
        if(k==='cocoa')extra=combo.seat?'<small>炉火已旺 · 去回忆册碰杯合影</small>':
          row(btn('beside','摆壁炉','hearth'),btn('beside','摆躺椅','lounger'));
      }
      const pick=card.querySelector('.pick'),content=row(go,tour)+extra;
      if(pick.dataset.content!==content){pick.innerHTML=content;pick.dataset.content=content;}
    }
    rendered=true;
    const n=f.stamps.length;
    put('inscription',!paired?'同伴暂时离开。进度已保留，可以回镇散步。':
      document.body.classList.contains('night')?'灯都亮了。还可以改建、重玩和挑烟花。':
      n===3?'三印已齐 · 钟楼已解锁　｜　灯线只留微光，等钟声响起。':
      n===2?'第二枚印章盖好了，邮局已解锁。':'任意顺序 · 实玩通关得 1 张共享 PASS，重玩也能得卡。');
    $('sparkles').hidden=n!==3;
    html('sparkles','<b>夜车烟花</b><span>'+(f.sparks.length?f.sparks.map(z=>rockets[z]).join('、'):'默认星形')+'</span>'+
      row(...rockets.map((name,z)=>btn('fire',story&&f.sparks.includes(z)?name+' ✓':'换'+name,z,false,!!f.offer||!paired||f.balance===0||story&&f.sparks.includes(z)))));
    html('transactions',f.ledger.length?f.ledger.slice().reverse().map(e=>
      '<div><span>'+(e.kind==='fire'?rockets[e.option]+'烟花':projects[e.kind].title+' · '+(e.first?'首印':'重玩')+(e.stars?'  '+'★'.repeat(e.stars):''))+'</span><b>'+
      (e.delta>0?'+1':'−1')+'　余 '+e.balance+'</b></div>').join(''):'通关后，两个人能在这里看到每笔收支。');
  }
  let stateCombo;
  function show(f,town,paired,result,spending,stall,combo){
    stateCombo=combo;
    const kind=stall?.kind??f.active?.kind,r=stall??f.rounds[kind],win=!!result;
    const title=stall?(kind==='match'?'集市连连看':'屋顶跳一跳'):win?result.kind==='fire'?'烟花已收好':projects[result.kind].reward:r?projects[kind].title:'平安夜筹备';
    put('headline',title);put('ribbon',stall?'雪松镇　·　冬夜集市':r?'雪松镇　·　'+projects[kind].stamp+'印':win?'雪 松 铁 路　 /　 回 执':'雪 松 铁 路　 /　 双 人 车 票');
    put('purse','PASS × '+f.balance);put('returnTown',stall?'离开摊位':r?'暂停回镇':'回镇');
    panel.classList.toggle('working',!!r);
    $('decision').hidden=!f.offer;html('decision',proposal(f,i));
    $('album').hidden=!!r||win;$('task').hidden=!r;$('reward').hidden=!win;
    if(win){
      const e=result,fire=e.kind==='fire',p=projects[e.kind];
      const prize=fire?rockets[e.option]+'烟花':p.stamp+(e.first?' · 第 '+f.stamps.length+' 枚印章':' · 再次完成');
      const feat=e.kind==='stage'?'两段四拍已收好。在乐台旁放暖灯，牵灯时就能绕过鼓手。':
        e.kind==='cocoa'?e.cups.map(k=>shapes[k]).join(' · ')+'　摆上壁炉和躺椅可合照。':e.kind==='bake'?e.eyes.map(n=>eyes[n]).join(' + ')+' · '+town.items.find(o=>o.kind==='shop').sign:
        e.kind==='wire'?e.route.map(h=>hooks[h.hook].name).join(' · '):fire?'等夜车出发时再看。':'可以去冰湖试试新冰鞋了。';
      const unlock=f.unlocks.find(u=>u.round===e.round);
      html('reward','<div class="stamp">'+(fire?'✦':p.icon)+'</div><h3>'+prize+(e.stars?'　'+'★'.repeat(e.stars):'')+'</h3><p>'+feat+'</p><p>共享 PASS '+
        (e.delta===1?'+1':'−1')+'　余 '+e.balance+' 张</p>'+(unlock?'<p>已解锁'+(unlock.type==='post'?'秘密邮局':'钟楼')+'</p>':'')+
        row(btn('album','看车票'),fire?'':btn('tour',p.fair?tourName[e.kind]:e.kind==='bake'?'去店门口':e.kind==='wire'?'去广场':'去滑冰',e.kind,true)));
      return;
    }
    if(!r)return gallery(f,town,paired);
    if(stall?.done){
      put('role',stall.expired?'时间到了':'这一局完成了');put('directions','装饰留在木箱，两个人都可以摆。');
      put('clue',kind==='roof'?'获得雪狐摆件':r.score>=2?'获得冬青花环':'连成两对就能拿到花环。');
      html('choices',row(btn('play','再来一局',kind,true),btn('back','回去筹备')));
      html('passHere','');return;
    }
    const [role,how,controls,advice]=({...panels,bake:bakePanel,sled:sledPanel,wire:wirePanel})[kind](r,i);
    put('role',role);put('directions',how);put('clue',advice);html('choices',controls);
    if(stall){html('passHere','');return;}
    const spend=kind==='wire'?row(...(r.band?lines:routes).map((name,n)=>btn('pass',name,n)))+row(btn('dismiss','先不用卡')):
      row(btn('pass','用 1 张直接完成',0,true),btn('dismiss','先等等'));
    html('passHere',f.offer?'':spending?spend:row(btn('spend','使用 PASS','',false,!f.balance),
      '<small>'+(f.balance?'要两人都同意':'辅助免费')+'</small>'));
  }
  function paint(r,frame,t){
    if(!panel.open||!r)return;
    art.draw($('board'),r,frame,t,i);
    if(r.kind==='match'||r.kind==='roof'){
      put('counter',r.kind==='match'?r.score+' / 6 对 · '+Math.max(0,Math.ceil((r.end-Date.now())/1000))+' 秒':r.step+' / 6 屋顶 · 落空 '+r.falls+' 次');
      return;
    }
    if(r.trial){
      const grade='★'.repeat(stars(r));
      const beat=frame.tempo;
      if(r.kind==='bake'&&r.count<3&&beat){
        const sent=frame.beats[i]===beat.cycle;
        const key=$('choices').querySelector('[data-op="press"]');
        key?.classList.toggle('lit',beat.hit&&!sent&&!key.disabled);
        if(key)key.textContent=frame.hold?'压模中':sent?'已按 · 等同伴':beat.hit?'现在压模！':'合拍压模';
      }
      const brake=r.kind==='sled'&&$('choices').querySelector('[data-op="brake"]');
      const [lo,hi]=r.kind==='sled'?gateAt(r):[0,0];
      const hot=frame.dist>=lo&&frame.dist<=hi;
      if(brake)brake.classList.toggle('lit',hot&&!frame.braked);
      put('counter',grade+'  '+progress(r)+(r.kind==='sled'?(frame.braked?'  已稳住 · 再加速':hot?'  现在刹车！':'  '+Math.floor((frame.dist||0)*100)+'%'):''));
      return;
    }
    const time=Math.ceil((45000-(frame.elapsed??r.elapsed))/1000);
    const detail=r.kind==='bake'&&r.count<3?(time>0?'礼花还剩 '+time+' 秒':'慢速吸附中'):
      r.kind==='sled'?'本弯 '+Math.floor((frame.dist||0)*100)+'%':'';
    put('counter',progress(r)+(detail?'　·　'+detail:''));
  }
  function warn(msg){
    clearTimeout(warnTimer);put('warning',msg);$('warning').hidden=!msg;
    if(msg)warnTimer=setTimeout(()=>$('warning').hidden=true,4300);
  }
  return {panel,show,ticket,paint,warn,mode};
}
