import {deepGame,stallGame} from '../fair/challenge.js';
import {soloRound} from '../fair/solo.js';
import {fairControls,finished} from '../fair/controls.js';
import {festivalScene} from '../fair/scene.js';
import {kitchen} from './counter.js';
import {toboggan} from './toboggan.js';
import {treeLights} from './treelights.js';
import {reach,rolled,clips3D as hooks,glazeAt} from './street-rules.js';
import {gates,flagAt,runSeconds,ahead,safeSide,length} from './descent.js';
import {nextHook,stars,beatAt} from './trials.js';
import {projects,axisMatch,dough,eyes,own,shortBy} from '../festival/rules.js';

const $=id=>document.getElementById(id);
const say=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value;};
const button=(key,name,primary=false)=>'<button type="button" data-job="'+key+'"'+(primary?' class="gold32"':'')+'>'+name+'</button>';
const keyMap={Digit1:'pad0',Digit2:'pad1',Digit3:'pad2',Digit4:'pad3',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'up',ArrowUp:'up',
  KeyS:'down',ArrowDown:'down',KeyE:'act',Space:'act',KeyV:'camera',Escape:'pause',KeyR:'slack',KeyZ:'undo'};
const arrows={left:'←',right:'→',up:'↑',down:'↓'};
const stepper=k=>button(k,arrows[k]);
const titles={stage:'乐台接拍',cocoa:'可可亭配杯',roof:'屋顶跳一跳',match:'集市连连看',bake:'姜饼店前',sled:'雪松坡',wire:'星光广场'};
const firstName=i=>i?'乙':'甲';
const hints={stage:'鼓铃换手，再合奏八音尾曲',cocoa:'轮流倒可可，瞄准杯口放糖',bake:'一起擀面、压模和点糖霜',sled:'420 米共乘，穿旗门、避开滚雪球',wire:'把彩灯牵到圣诞树下'};

export function streetPlay(context,post,getFrame){
  const {game,seat:i,walk,quiet}=context,{view,gameBoard:g,signal}=game;
  const scenes={},held=new Set(),cue=(k,n)=>game.sound.cue(k,n);
  let lastFrame={},frameTime=0;
  function frame(f){
    if(!active)return;
    frameTime=time();
    if(r.kind==='bake'&&f.hold&&!lastFrame.hold)cue('press');
    if(r.kind==='sled'&&!r.crashed){
      if(!lastFrame.speed&&f.speed>.03)cue('launch');
      if(f.braked&&!lastFrame.braked)cue('brake');
      if(Math.abs(f.spin)>1.13&&f.speed>.07)cue('runner');
      game.sound.runners(f.speed*.035,f.spin);
    }
    lastFrame=f;
  }
  let local=null,r,state,stage,last='',angle=0,shot,packet,stepKey='',active=false;
  let message='',expires=0,throttle=0,spend=false;
  const wrap=document.createElement('div');wrap.id='work32';
  wrap.innerHTML='<div id="ask32" hidden><span></span><div></div></div>'+
   '<div id="doing32" hidden><header><small id="place32"></small><b id="task32"></b><span id="tell32"></span></header>'+
   '<aside>'+button('camera','视角 V')+button('pause','暂停')+'</aside>'+
   '<div id="run33" hidden><b></b><span></span><div><i></i></div></div>'+
   '<div id="key32"><div id="limit32" hidden><span></span><em></em><i></i></div><div id="ctrl32"></div>'+
   '<div id="more32"></div></div><button id="focus32" data-job="focus" hidden></button></div>'+
   '<div id="won32" hidden></div>';
  document.body.append(wrap);
  const ask=$('ask32'),doing=$('doing32'),controls=$('ctrl32'),more=$('more32'),meter=$('limit32'),focus=$('focus32');
  const time=()=>performance.now();
  function toast(s){message=s;expires=time()+2050;}
  let privateGame,serial=0,openMenu;
  function sendFair(op,fields){
    if(!privateGame)return post(op,fields);
    if(op==='windup')return;
    const error=privateGame.act(op,fields,Date.now());
    if(error)return toast(error);
    const next=privateGame.state;
    fair.sync(next,r,false);
    if(r.misses!==next.misses)expires=time()+900;
    else if(r.kind!=='cocoa'||!(next.layer>r.layer))expires=0;
    r=next;
  }
  const fair=fairControls(game,i,sendFair,button,gauge,toast);
  let timer;
  function showWin(title){
    const el=$('won32');el.hidden=false;el.textContent=title;
    clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3250);
  }
  function cancelInput(send=false){
    if(send&&active&&r.kind==='sled'&&!r.crashed&&held.size){
      if(i===r.switcher)post('steer',{value:0});
      else post('coast');
    }
    fair.cancel();held.clear();throttle=0;
  }
  const makeStage=kind=>scenes[kind]??=(deepGame(kind)?festivalScene(game,kind,i):({bake:kitchen,sled:toboggan,wire:treeLights})[kind](game,i));
  // Build the two dense assemblies once, under the station loading screen.
  // Keep them out of the town draw until both travellers accept.
  for(const kind of ['bake','sled'])makeStage(kind).root.visible=false;
  function offer(o){
    const visible=o&&(o.street||active);
    if(visible&&ask.hidden&&o.from!==i)cue('invite');
    ask.hidden=!visible;document.body.classList.toggle('offering32',!!visible);
    if(!visible)return;
    if(o.street&&!scenes[o.kind]){
      // Compile the tool materials while both players are still deciding.
      // The hidden group neither moves the characters nor switches the camera.
      const preview=makeStage(o.kind);
      preview.root.visible=false;
      game.renderer.compileAsync(preview.root,view.camera,game.world).catch(()=>{});
    }
    const mine=o.from===i;
    ask.firstChild.textContent=o.action==='pass'?'用一张共享 PASS 完成这项筹备？':
      o.action==='swap'?'同意后立即交换方向和速度？':
      (mine?'等待同伴　':'同行邀请　')+titles[o.kind]+' · '+(o.trial?'挑战':'悠闲')+'　'+hints[o.kind];
    ask.lastChild.innerHTML=(mine?'':button('yes','一起去  G',true))+button('cancel',mine?'撤回邀请':'稍后');
  }
  function end(next,lost){
    const kind=r.kind;
    cancelInput();game.sound.runners();stage.stop?.();stage.root.visible=false;active=false;
    if(view.cinema===shot)view.cinema=null;
    packet=shot=null;document.body.classList.remove('working32');doing.hidden=true;
    g.open=false;g.clear();game.p.moving=false;
    if(privateGame){
      if(kind==='stage')game.sound.music?.concert(false);
      privateGame=null;delete doing.dataset.fair;
      game.change('follow');
      return;
    }
    const won=!lost&&next.festival.book>state.festival.book;
    if(!lost&&kind!=='wire')walk.restore(next.players[i].pose);
    game.change('follow');
    delete doing.dataset.fair;
    if(stallGame(kind))return;
    if(won){
      const e=next.festival.ledger.at(-1);
      cue(kind);
      const score=e.chain!=null?'　最佳连击 '+e.chain:e.runMs!=null?'　'+(e.runMs/1000).toFixed(1)+' 秒　碰撞或失误 '+e.crashes+' 次　最佳连过 '+(e.best||0)+' 门':e.perfect!=null?'　合拍 '+e.perfect+'/6':'';
      showWin('✓　'+projects[kind].reward+'　'+(e.stars?'★'.repeat(e.stars)+'　':'')+next.festival.stamps.length+' / 3 枚印章'+score);
    }else{cue('pause');showWin('已暂停　·　进度留在这一轮');}
  }
  function enter(n){
    quiet();g.clear();g.open=true;
    active=true;angle=0;stepKey='';last=null;spend=false;expires=0;
    stage=makeStage(n.kind);
    if(!n.solo)walk.restore(state.players[i].pose);
    game.change('follow');game.p.holding=0;
    doing.dataset.fair=deepGame(n.kind)?n.kind:'';
    doing.querySelector('aside [data-job=pause]').textContent=local||n.solo?'离开':'暂停';
    stage.enter(state,n);cue('ready');lastFrame={};
    $('run33').hidden=n.kind!=='sled';
    doing.hidden=false;$('won32').hidden=true;focus.hidden=true;
    document.body.classList.add('working32');
  }
  function solo(kind,trial,menu){
    if(active||!deepGame(kind)||state.festival.active||state.festival.offer)return;
    local=null;openMenu=menu;
    privateGame=soloRound(kind,i,trial,++serial,Date.now());
    r=privateGame.state;
    enter(r);fair.sync(r,null,false);
    if(kind==='stage')game.sound.music?.concert(true);
  }
  function sync(next,lost,close){
    const f=next.festival;
    if(privateGame){
      // Routine town snapshots (including a friend joining) do not drive solo inputs.
      if(!lost&&!f.active){state=next;offer(f.offer?.street?f.offer:null);return true;}
      end(next,lost);r=null;
    }
    if(lost||f.active||f.offer||!f.fair)local=null;
    const want=!lost&&!!(f.active?.street||local&&f.fair[local]),was=active;
    if(was&&!want)end(next,lost);
    state=next;
    if(want){
      const n=local?{...f.fair[local],kind:local}:f.rounds[f.active.kind];
      if(!was){close();enter(n);}
      const key=[n.id,n.kind==='sled'?'ride':n.count,n.switcher,!!f.offer].join('.');
      if(stepKey!==key){
        cancelInput();stepKey=key;spend=false;

      }
      if(was&&n.kind==='bake'){
        if(n.count!==r.count){cue('baked',n.count);lastFrame={};}
        else{
          if(n.roll.some((v,j)=>v!==r.roll[j]))cue('roll',n.roll[0]+n.roll[1]);
          if((n.paired||0)>(r.paired||0))cue('sync',n.paired);
          if(n.axis.some((v,j)=>v!==r.axis[j])){
            const j=n.axis[0]===r.axis[0]?1:0;
            cue(j?'slideZ':'slideX',n.axis[j]);if(axisMatch(n))cue('lock');
          }
          if(n.eyes.some((v,j)=>v!==r.eyes[j]))cue(n.trial?'lock':'icing');
          if(n.dots?.some((v,j)=>v>(r.dots?.[j]||0)))cue('squeeze',Math.max(...n.dots));
          if(n.misses>r.misses)cue('miss');
        }
      }
      if(was&&n.kind==='sled'){
        if(n.crashes>r.crashes){
          cue(n.reason==='crate'||n.reason==='parcel'?'box':'crash');
          message=({gate:'漏过旗门',crate:'撞到木箱',ball:'撞到雪球',parcel:'碰到礼物车'})[n.reason]+'　减速 · +3 秒';
          expires=time()+1170;
        }else if(n.lastFlag!==r.lastFlag){
          cue('gate',n.lastFlag+1);
          message=n.streak+' 连过　·　顺风加速';expires=time()+880;
        }
      }
      if(was&&n.kind==='wire'){
        if(n.path.length!==r.path.length)cue(n.path.length>r.path.length?'clip':'undo',n.path.length);
        if(n.plug.some((v,j)=>v&&!r.plug[j]))cue('plug');
        if(n.cord.some((v,j)=>v>r.cord[j]))cue('slack');
      }
      if(deepGame(n.kind)){
        if(was&&local&&r.serial!==n.serial)stage.enter(state,n);
        fair.sync(n,was?r:null,!!state.pair);
      }
      r=n;
    }else r=null;
    offer(!lost&&f.offer);
    return was||want;
  }
  function drive(key,down){
    if(r.kind!=='sled'||r.crashed)return;
    if(i===r.switcher){
      if(!['left','right'].includes(key))return;
      post('steer',{value:+held.has('right')-held.has('left')});
    }else if(key==='up')post(down?'go':'coast');
    throttle=time()+165;
  }
  function act(key){
    if(!ask.hidden){
      if(key==='yes'||key==='cancel')post(key);
      return;
    }
    if(!active)return;
    if(key==='camera'){cue('view');angle=(angle+1)%3;return;}
    if(privateGame&&['pause','again','choose'].includes(key)){
      const {kind,trial}=r;
      end(state,false);r=null;down=null;
      if(key==='again')solo(kind,trial,openMenu);
      if(key==='choose')openMenu();
      return;
    }
    if(key==='pause'){
      cancelInput(true);
      if(local){local=null;end(state,false);r=null;return;}
      post('pause');return;
    }
    if(key==='pass'){spend=!spend;return;}
    if(key==='pay'){spend=false;post('pass',{option:r.kind==='wire'?1:0});return;}
    if(key==='back'){spend=false;return;}
    if(deepGame(r.kind)){fair.press(key);return;}
    if(r.kind==='bake'){
      if(r.count===3){
        if(r.dots&&['act','focus'].includes(key)&&r.dots[i]<3&&r.dots[i]===Math.min(...r.dots))post('squeeze',{cookie:r.dots[i]});
        if(r.eyes[i]==null&&key.startsWith('eye'))post('eye',{option:+key.at(-1)});
        return;
      }
      if(!rolled(r)){
        if(['act','focus'].includes(key)){
          if(r.roll[i]<2)post('roll');else toast('这边已擀好，等同伴一起压模');
        }
        return;
      }
      const goal=(r.targets||dough)[r.count];
      if(['act','focus'].includes(key)){
        if(axisMatch(r)){if(r.trial)post('press');return;}
        if(!r.trial)post('aim',{value:goal[i]});
        else if(key==='focus'&&goal[i]!==r.axis[i])post('aim',{value:r.axis[i]+Math.sign(goal[i]-r.axis[i])});
        else toast('两侧都对准金色姜饼，再一起压下');
        return;
      }
      const sign=i?{up:-1,down:1}[key]:{left:-1,right:1}[key];
      if(sign&&Math.abs(r.axis[i]+sign)<=(i?2:3))post('aim',{value:r.axis[i]+sign});
    }else if(r.kind==='sled'){
      if(key==='act'){
        if(i!==r.switcher)post('brake');
      }else if(['slow','swap','sign'].includes(key))post(key);
      else drive(key,true);
    }else{
      if(key==='slack'){post('slack');return;}
      if(key==='undo'&&own(r,i).length){post('undo');return;}
      if(!['act','focus'].includes(key)||r.plug[i])return;
      const target=stage.target(r),h=stage.near(r);
      if(!target)return;
      if(!reach(game.p,target)&&(key==='focus'||!h||r.trial)){
        stage.walk(target);return;
      }
      const hook=r.trial||key==='focus'?target:h;
      if(hook==='join'&&nextHook(r)){toast('等最后一盏挂好再接线');return;}
      if(r.trial&&nextHook(r)&&nextHook(r)[0]!==i){toast('等同伴先挂好这一盏');return;}
      if(shortBy(r,i,hook,hooks)){post('slack');return;}
      walk.send(time(),true);
      post(hook==='join'?'plug':'hang',{hook});
    }
  }
  function begin(key){
    if(held.has(key))return;
    if(arrows[key])held.add(key);
    act(key);
  }
  function up(key){
    if(active&&deepGame(r.kind))fair.release(key);
    if(held.delete(key)&&r)drive(key,false);
  }
  // Touch clicks can be delivered after the controls under the finger
  // have already changed (e.g. drop -> choose another game).
  const pointerKeys=new Map();
  window.addEventListener('pointerdown',e=>{
    if(pointerKeys.size>12)pointerKeys.clear();
    pointerKeys.set(e.pointerId,e.target.closest?.('[data-job]')?.dataset.job);
  },{capture:true,signal});
  wrap.addEventListener('pointerdown',e=>{
    const b=e.target.closest('[data-job]');if(!b)return;
    const key=b.dataset.job;
    if(!arrows[key]&&!(key==='act'&&active&&deepGame(r.kind)))return;
    b.setPointerCapture(e.pointerId);begin(key);e.preventDefault();
  });
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])wrap.addEventListener(evt,e=>{
    if(evt==='pointercancel')fair.cancel();
    up(e.target.dataset.job);
  });
  wrap.addEventListener('click',e=>{
    const k=e.target.closest('[data-job]')?.dataset.job;
    if(e.detail&&e.pointerId!=null&&pointerKeys.has(e.pointerId)&&pointerKeys.get(e.pointerId)!==k)return;
    if(k&&!arrows[k]&&!(k==='act'&&active&&deepGame(r.kind)&&e.detail))act(k);
  });
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
    const k=!ask.hidden&&e.code==='KeyG'?(state.festival.offer.from===i?'cancel':'yes'):
      !ask.hidden&&e.code==='Escape'?'cancel':active?keyMap[e.code]:null;
    if(!active&&!k)return;
    if(e.code==='Tab'||e.code==='Enter'&&e.target.closest('button[data-job]'))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(k&&!e.repeat)begin(k);
  },{capture:true,signal});
  window.addEventListener('keyup',e=>{if(active)up(keyMap[e.code]);},{capture:true,signal});
  window.addEventListener('blur',()=>cancelInput(true),{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelInput(true);},{signal});
  let showMeter=false;
  function gauge(a,b,value,ok,label,star){
    meter.classList.toggle('star42',star!=null);
    if(star!=null)meter.style.setProperty('--star42',star*100+'%');
    showMeter=true;
    if(meter.firstChild.textContent!==label)meter.firstChild.textContent=label;
    const band=meter.children[1];band.style.left=a*100+'%';band.style.width=(b-a)*100+'%';
    meter.lastChild.style.left=value*100+'%';meter.classList.toggle('good',ok);
  }
  function ui(f){
    const kind=r.kind,n=r.count,who=firstName(i);
    let label='',hint='',actions='',aux='',tag='',marker='';
    const interact=name=>button('act',name,true);
    showMeter=false;
    if(deepGame(kind)){
      ({tag,label,hint,actions,aux}=fair.ui(f));
    }else if(kind==='bake'){
      tag=(Math.min(n+1,3))+' / 3 块';
      if(n===3&&r.dots){
        const slot=glazeAt(r,f.glaze||0),done=r.dots[i]>slot.index;
        tag='糖霜 '+Math.min(...r.dots)+'/3';
        label=Math.min(...r.dots)===3?'三块姜饼完成了':done?'等同伴点上另一只眼睛':'给第 '+(slot.index+1)+' 块点糖霜';
        hint=done?'两只眼睛点好就换下一块':'裱花嘴摆进金圈时，按 E 挤糖霜';
        actions=interact(done?'已挤好':slot.hit?'现在挤！  E':'挤糖霜  E');
        if(!done)gauge(.5-slot.radius/2,.5+slot.radius/2,.5+slot.swing/2,slot.hit,slot.hit?'对准了':'对准金圈');
      }else if(n===3){
        label='给姜饼点上糖霜';hint=r.eyes.every(v=>v!=null)?'两边都选好了，裱花中…':r.eyes[i]!=null?'等同伴选另一边':'选你这边的眼睛，定下今天的店招';
        actions=eyes.map((e,k)=>button('eye'+k,e,k===r.eyes[i])).join('');
      }else if(!rolled(r)){
        label=r.paired?'合拍！再一起拉回':'一人一端，一起推拉';
        hint='同按 E 加宽亮区　·　你 '+r.roll[i]+'/2　同伴 '+r.roll[1-i]+'/2';
        actions=interact(r.roll[i]===2?'等同伴':'擀面  E');
      }else{
        label=i?'纵向移动铜模':'横向移动铜模';
        const delta=(r.targets||dough)[n][i]-r.axis[i];
        const ready=axisMatch(r),beat=f.tempo&&beatAt(r,f.elapsed+Math.min(85,time()-frameTime));
        if(r.paired)tag+='　合拍 ×'+r.paired;
        const sent=beat&&f.beats?.[i]===beat.cycle;
        hint=ready?r.trial?'金珠进亮区，两人同一圈按 E':'已对准，压模中':
          !delta?'已对准，等同伴对齐':(i?'W / S':'A / D')+'　向'+(i?(delta<0?'上':'下'):(delta<0?'左':'右'))+'移 '+Math.abs(delta)+' 格';
        actions=(i?stepper('up')+stepper('down'):stepper('left')+stepper('right'))+
          interact(ready?(sent?'已压下':'压模  E'):r.trial?'合拍  E':'对齐  E');
        if(beat&&ready)gauge(.5-beat.radius,.5+beat.radius,beat.bar,beat.hit,sent?'等同伴':beat.hit?'现在压模':'合拍');
      }
    }else if(kind==='sled'){
      const course=gates(r),pilot=i===r.switcher;
      const m=f.metres??r.metres??0,lane=f.lane??r.bank??0,ms=f.runMs??r.runMs??0;
      const v=f.speed||0,passed=r.lastFlag===n,gate=flagAt(r,n);
      const hazard=ahead(r,m),near=hazard&&hazard.d-m<35;
      const side=near?safeSide(hazard,ms,m,v):course[n];
      const mark=side===1?'右':'左';
      const display=$('run33'),count=r.lastFlag==null?n:r.lastFlag+1;
      tag='林间长坡　'+count+' / '+course.length+' 门';
      const score=runSeconds(ms,r.crashes)+' 秒　'+(r.crashes?'罚时 +'+3*r.crashes+' 秒':'零失误');
      if(display.firstChild.textContent!==score)display.firstChild.textContent=score;
      const speed=Math.round(v*3.6)+' km/h　·　'+(pilot?'方向':'速度');
      if(display.children[1].textContent!==speed)display.children[1].textContent=speed;
      display.lastChild.firstChild.style.left=50+lane*47+'%';
      const item=near?({ball:'滚雪球',parcel:'礼物车',crate:'木箱'})[hazard.kind]:'绿旗';
      const gap=Math.max(0,Math.round((near?hazard.d:gate)-m));
      label=passed?'冲线　·　冰湖就在前面':(pilot?'掌舵':'控速')+'　·　'+item+' '+gap+' m';
      if(!f.running)hint=pilot?'A / D 转向　·　从绿旗下穿过':'按住 W 出发　·　E 点刹';
      else if(passed)hint='保持方向　·　终点见';
      else if(near)hint=pilot?'向'+mark+'绕开　·　留意横穿路线':'松开 W 滑行　·　E 点刹让行';
      else hint=pilot?'向'+mark+'穿绿旗　·　过门提速':'按住 W 加速　·　E 点刹';
      actions=pilot?button('left','◀ 左转  A')+button('right','右转  D ▶'):button('up','加速  W',true)+button('act','点刹  E');
      const progress=Math.min(1,m/length);
      gauge(0,progress,progress,f.boost,Math.floor(m)+' / '+length+' m');
      aux=(pilot?'':button('slow',r.slow?'恢复常速':'慢速'))+button('swap','换手');
    }else{
      const next=nextHook(r),goal=stage.target(r),near=stage.near(r),ownTurn=!next||next[0]===i;
      tag=r.path.length+' 盏　·　接头 '+r.plug.filter(Boolean).length+'/2';
      const right=goal&&reach(game.p,goal);
      const need=near?shortBy(r,i,near,hooks):0;
      label=r.plug[i]?'灯串已经接好':next?firstName(next[0])+'座挂到'+hooks[next[1]].name:
        goal==='join'?'回树前接合灯串':'各挂一盏灯';
      hint=r.plug[i]?'等同伴接上另一端':!ownTurn?'你可以先走到下一处'+hooks[goal].name:
        right&&need?'还差 '+need+' 米　·　先放线':'WASD 或点地面走动　·　点金标走近';
      const key=right?need?'放线':goal==='join'?'接线':'挂灯':stage.walking?'走近中':'走近';
      actions='<div class="pad32">'+['up','left','down','right'].map(stepper).join('')+'</div>'+interact(r.plug[i]?'已接好':key+'  E');
      if(goal&&!right)marker=hooks[goal].name+'　'+Math.ceil(Math.hypot(game.p.x-hooks[goal].xyz[0],game.p.z-hooks[goal].xyz[2]))+' m';
      aux=button('slack','放线 R')+button('undo','撤钩 Z');
    }
    if(meter.hidden===showMeter)meter.hidden=!showMeter;
    if(!privateGame&&!local&&state.festival.balance)aux+=button('pass','PASS');
    if(spend)aux='用一张卡请居民帮忙？ '+button('pay','发起提议')+button('back','取消');
    say('place32',titles[kind]+'　·　'+tag+(privateGame||local?'':'　'+(r.trial?'★'.repeat(r.wide?1:stars(r)):'悠闲')));
    say('task32',label);say('tell32',time()<expires?message:hint);
    if(last!==actions){
      // Keep the direction pad alive when crossing the interaction radius.
      if(kind==='wire'&&controls.querySelector('.pad32'))controls.lastChild.outerHTML=actions.slice(actions.indexOf('</div>')+6);
      else controls.innerHTML=actions;
      last=actions;
    }
    if(more.dataset.id!==aux){more.dataset.id=aux;more.innerHTML=aux;}
    focus.hidden=!marker;
    if(marker&&packet.hot){
      const h=packet.hot,q=view.project(h.x,h.y+.63,h.z);
      focus.style.left=Math.max(78,Math.min(innerWidth-78,q.x))+'px';
      focus.style.top=Math.max(innerWidth<680?143:126,Math.min(innerHeight-140,q.y))+'px';
      say('focus32',marker);
    }
  }
  // Taps use the same camera as the town. Do not let the normal camera
  // gesture or bell shortcuts consume the pointer while holding a tool.
  let down;
  for(const evt of ['pointerdown','pointerup','pointermove','pointercancel'])window.addEventListener(evt,e=>{
    if(!active||e.target!==$('town'))return;
    e.stopImmediatePropagation();
    if(deepGame(r.kind)){
      if(!ask.hidden)return;
      if(evt==='pointerdown'){
        const k=stage.hit?.(e.clientX,e.clientY);
        down={pointer:e.pointerId,key:k};
        if(k==='act'){e.target.setPointerCapture(e.pointerId);act(k);}
      }else if(evt==='pointercancel'){down=null;fair.cancel();}
      else if(evt==='pointerup'&&down?.pointer===e.pointerId){
        const k=down.key;down=null;
        if(k==='act')up(k);else if(k&&k===stage.hit?.(e.clientX,e.clientY))act(k);
      }
      return;
    }
    if(evt==='pointerdown')down=[e.clientX,e.clientY];
    if(evt!=='pointerup'||!down)return;
    const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
    if(r.kind==='bake'&&r.dots){act('focus');return;}
    if(r.kind==='bake'&&r.count<3){
      if(rolled(r)&&Math.hypot(dx,dy)>21)act(i?(dy>0?'down':'up'):(dx>0?'right':'left'));
      else{
        const h=packet?.hot;if(!h)return;
        const q=view.project(h.x,h.y,h.z);
        if(Math.hypot(q.x-e.clientX,q.y-e.clientY)<Math.min(154,innerWidth*.29))act('focus');
      }
    }
    if(r.kind==='wire'&&Math.hypot(dx,dy)<21){
      const h=packet?.hot,q=h&&view.project(h.x,h.y,h.z);
      if(q&&q.inFront&&Math.hypot(q.x-e.clientX,q.y-e.clientY)<67)act('focus');
      else stage.ground(e.clientX,e.clientY);
    }
  },{capture:true,signal});
  const ride={
    sample:()=>stage.sample(),
    frame(dt,low,present){
      if(held.size&&time()>=throttle)drive(held.values().next().value,true);
      const f=getFrame();
      stage.draw(r,f,time()-frameTime,dt,angle,low,present);
      ui(f);
    }
  };
  function visit(kind){
    if(active||state.festival.offer||!stallGame(kind))return;
    const m=state.festival.fair[kind];
    local=kind;
    if(!m||finished(m))post('play',{mode:kind,serialGame:m?.serial??0,outdoor:true});
    else sync(state,false,()=>{});
  }
  return {sync,toast,frame,visit,solo,probe:()=>privateGame?structuredClone(r):null,windup:fair.windup,get ride(){return active&&r?.kind==='sled'?ride:null;},clearance:()=>active?stage.clearance?.():null,get active(){return active;},
    before(t,dt){
      if(!active||r.kind==='sled')return;
      const f=getFrame();
      const liveFrame=deepGame(r.kind)?fair.frame(privateGame?privateGame.elapsed(Date.now()):(f.elapsed||0)+Math.min(125,time()-frameTime)):r.dots?{...f,glaze:(f.glaze||0)+Math.min(85,time()-frameTime)}:f;
      packet=stage.tick(r,liveFrame,t,dt,angle,held);
      packet.live=liveFrame;
      shot=view.cinema=packet.shot;
    },
    pose:j=>active&&packet?.poses?packet.poses[j?1-i:i]:null,
    hand:j=>active?packet?.hands?.[r.kind==='wire'?j:j?1-i:i]:null,
    after(actors,t){
      if(!active)return;
      stage.after?.(actors,t);ui(packet.live);
    }
  };
}

