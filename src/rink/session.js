import {recital} from '../advent/enabled.js';
import {playbill,animateBill} from './playbill.js';
import {controller} from '../ridge/controls.js';
import {lakeScale} from './placement.js';
import {lakePlay} from './lake.js';
import {rinkScene} from './scene.js';
import {names,titles,centre,distance,goal,radius,readyAt,landAt,jumpReady,jumpLand,clamp,skaters} from './course.js';

const who=['甲','乙'],lens={follow:'近跟',map:'俯视',first:'第一人称'};
const $=id=>document.getElementById('rink-'+id);
const show=(id,v)=>{if($(id).hidden===!!v)$(id).hidden=!v;};
const label=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v;};
const button=(id,text,cls='')=>'<button type="button" id="rink-'+id+'" class="'+cls+'">'+text+'</button>';
const flake='<svg viewBox="-18 -18 36 36" aria-hidden="true">'+[0,60,120,180,240,300].map(v=>
  '<path transform="rotate('+v+')" d="M0 0 V-16 M-4 -12 L0 -8 L4 -12 M-3 -3 L0 -6 L3 -3" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>').join('')+'</svg>';
function ringMap(){
  return '<svg viewBox="-46 -33 92 66" aria-label="冰场方位，金色为目标，红绿为两座"><ellipse rx="42" ry="29" stroke="#88c2d1" fill="#3a687e"/>'+
    '<path id="rink-vector" stroke="#fff2b2" stroke-dasharray="2 2" fill="none"/>'+
    '<circle id="rink-goal" r="4" stroke="#fffbd1" fill="#e8a935"/>'+
    ['#ec6254','#1aba9f'].map((c,i)=>'<circle id="rink-where'+i+'" r="2.8" stroke="white" stroke-width=".9" fill="'+c+'"/>').join('')+'</svg>';
}
function menu(){
  if(recital)return '<div id="rink-menu" aria-label="冰湖检查站">'+
    '<div class="ice-shelf ice-frame"><div id="rink-how"></div>'+
    '<div class="ice-row ice-ticket"><b>单人</b>'+
    button('skill','动作挑战<small>穿灯 · 旋转 · 跳跃</small>','ice-gold')+
    button('trail','轨迹挑战<small>滑出一整颗心</small>','ice-gold')+
    button('encore','跟拍表演<small>48 秒 · 13 个动作</small>')+
    button('practice','单人练习<small>不限时点亮冰花</small>')+'</div>'+
    '<div class="ice-row ice-ticket"><b>双人</b>'+button('suite','默契挑战')+button('twin','心形轨迹')+
    button('recital','双人花滑表演')+button('dance','双人花滑')+'</div>'+
    '<div class="ice-links">'+button('town','关上菜单')+button('classic','自由滑行')+button('ski','去雪坡')+
    '<a id="rink-mate" target="_blank" rel="noopener"></a></div></div></div>';
  return '<div id="rink-menu"><div class="ice-title ice-frame"><div>'+flake+'雪松镇　·　月夜花滑'+flake+'</div>'+
    '<strong>星光冰场</strong><small>84 × 58 米　·　牵手、旋转与托举</small></div>'+
    '<div class="ice-shelf ice-frame"><div id="rink-how"></div><div class="ice-row">'+
    button('practice','单人练习')+button('dance','双人花滑','ice-gold')+button('suite','默契挑战')+'</div>'+
    '<div class="ice-links">'+button('town','回小镇')+button('classic','心形冰舞')+button('ski','去雪坡')+'<a id="rink-mate" target="_blank" rel="noopener"></a></div></div></div>';
}
function markup(){
  return menu()+
    '<div class="ice-card" id="rink-offer"><small>星光冰场　/　双人邀请</small><h2 id="rink-invite"></h2><p id="rink-rule"></p>'+
    '<div class="ice-row">'+button('decline','先不玩')+button('accept','一起上冰','ice-gold')+'</div></div>'+
    '<div id="rink-live"><div class="ice-board ice-frame"><div class="ice-score"><b id="rink-name"></b><span id="rink-score"></span><small id="rink-time"></small></div>'+
    '<div id="rink-counts"></div><div id="rink-task"></div><div id="rink-beat"><i></i></div></div>'+
    '<div id="rink-chart" class="ice-frame">'+ringMap()+'<b id="rink-dist"></b></div>'+
    '<div id="rink-cue"></div><div id="rink-count"></div>'+
    '<div class="ice-bar ice-frame">'+button('exit','退出')+button('view','近跟')+button('mute','静音')+button('release','松手')+'</div>'+
    '<div id="rink-pads">'+button('alt','')+button('tap','')+'</div><div class="ice-frame" id="rink-keys"></div>'+playbill()+'</div>'+
    '<div id="rink-end" class="ice-card"><small id="rink-stars"></small><h2 id="rink-result"></h2><p id="rink-report"></p><p id="rink-best"></p>'+
    '<div class="ice-row">'+button('back',recital?'自由滑行':'回冰场')+button('retry','再来一次','ice-gold')+'</div></div>';
}
function locate(id,p){
  const obj=$(id);
  obj.setAttribute('cx',p.x);obj.setAttribute('cy',p.z);
}
export function skatingSession(game,seat,s,go,send,guest,town,walk){
  const {signal,view,gameBoard:g,sound}=game;
  const handle=document.querySelector('meta[name=t25-preview],meta[name=t26-preview]')?.dataset['seat'+(1-seat)];
  const touch=matchMedia('(pointer:coarse)');
  const lake=recital?(g.lake=lakePlay(game,seat)):null;
  const same=()=>!recital&&!!handle&&!s.live&&!touch.matches&&innerWidth>=760;
  const driver=controller(m=>send('iceInput',m));
  const root=document.createElement('section');root.id='rink';root.hidden=true;
  root.setAttribute('aria-label','星光冰场');root.innerHTML=markup();
  if(recital)root.classList.add('ice-season');
  document.getElementById('ui').append(root);
  if(handle){$('mate').href='#return='+handle;label('mate','另开'+who[1-seat]+'座 ↗');}
  let active=false,classic=false,stage,mode='follow',pending=0,theme='',heard='',chartAt=-1;
  function clear(){sound.recital(null);driver.clear();mode='follow';pending=0;heard='';chartAt=-1;}
  function tap(which='tap'){
    if(s.run?.kind!=='ice'||!s.run.route||town.time()<s.run.start)return;
    driver.tap(which);
    if(s.run.route==='recital')driver.drive(s.run,town.time(),0,0);
  }
  function start(route){
    if(s.run||s.offer||performance.now()<pending)return;
    sound.warm();g.clear();
    const solo=['practice','skill','encore','trail'].includes(route);
    if(!solo&&!s.live&&!same()){
      game.toast(handle?'请点「另开一座」，等同伴入场':'先邀请同伴入座吧');return;
    }
    pending=performance.now()+540;walk.send(performance.now(),true);
    if(route==='trail'||route==='twin'){
      classic=true;
      go(solo?'solo':same()?'local':'invite');
    }else if(!solo&&same())guest.open('ice',route);
    else send(solo?'solo':'invite',{kind:'ice',route});
    s.result=null;
  }
  function choose(id){
    if(Object.hasOwn(names,id)||['encore','trail','twin'].includes(id))start(id);
    else if(id==='mute')document.getElementById('sound').click();
    else if(id.startsWith('show'))tap(id.slice(4));
    else if(id==='ski')go('switch');
    else if(recital&&(id==='town'||id==='classic')){
      g.clear();
      if(id==='classic'){
        walk.send(performance.now(),true);
        send('solo',{kind:'ice',route:'free'});
      }else {s.desk=false;view.ease(340);}
    }
    else if(id==='town'){classic=true;go('fold');game.change('follow');g.clear();}
    else if(id==='classic'){classic=true;game.change('follow');g.clear();}
    else if(id==='view')mode=mode==='follow'&&!s.local?'first':mode==='map'?'follow':'map';
    else if(id==='retry'&&s.result)start(!s.result.duo&&s.result.route==='recital'?'encore':s.result.route);
    else if(id==='back'){go('exit');clear();}
    else if(['exit','accept','decline'].includes(id))go(id);
    else if(['tap','alt','release'].includes(id))tap(id);
  }
  function action(name){
    if(name==='view'||name==='build'||name==='map'){
      if(s.run)mode=name==='view'&&!s.local?(mode==='first'?'follow':'first'):mode==='map'?'follow':'map';
      return true;
    }
    if(name==='escape'||name==='activity'||name==='reset'){
      if(s.offer)choose('decline');
      else if(s.run)choose('exit');
      else if(s.result)choose(name==='reset'?'retry':'back');
      else if(name==='escape')choose(recital?'town':'classic');
      return true;
    }
    if(name==='confirm'&&s.desk)return false;
    if(name==='confirm'&&!s.run){choose(s.offer?'accept':s.result?'retry':'practice');return true;}
    if((s.run||s.offer)&&['ticket','location','friend'].includes(name)){
      game.toast('请先结束这轮花滑');return true;
    }
    return false;
  }
  const actions=['tap','alt','release','showtap','showalt','showturn'];
  for(const key of actions)$(key).addEventListener('pointerdown',e=>{
    if(e.button===0){e.preventDefault();tap(key.replace(/^show/,''));}
  },{signal});
  root.addEventListener('click',e=>{
    const id=e.target.closest('button')?.id.slice(5);
    if(!id||e.detail&&actions.includes(id))return;
    choose(id);document.getElementById('town').focus({preventScroll:true});
  },{signal});
  window.addEventListener('keydown',e=>{
    if(!active||!s.run||e.repeat||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return;
    if(s.run.route==='recital'&&e.code==='KeyF')tap('turn');
    else if(s.run.route!=='recital'&&e.code==='KeyX')tap('release');
    else if(e.code==='ShiftLeft'||!s.local&&e.code==='ShiftRight')tap('alt');
    else return;
    e.preventDefault();
  },{signal});
  function controls(r){
    const m=r.move,q=goal(r),mid=centre(r),near=q&&distance(mid,q)<=radius(q.kind);
    const age=m?r.elapsed-m.at:0,linked=r.linked,solo=r.route==='practice',shared=s.local;
    const skill=r.route==='skill';
    const turn=linked?'双旋':'牵手',carry=linked?'托举':'独旋';
    const steady=m?.kind==='jump'?age>=jumpReady&&age<=jumpLand:m?.kind==='lift'&&age>=readyAt&&age<=landAt;
    const key=(i,alt=false)=>touch.matches?(alt?carry:turn):!shared||seat===i?(alt?'左 Shift':'空格'):(alt?'右 Shift':'回车');
    const both=alt=>touch.matches?'两人点「'+(alt?carry:turn)+'」':shared?(alt?'左右 Shift':'空格 + 回车'):'两人按'+key(seat,alt);
    const lift=()=>q?.kind==='lift'?who[q.base]+'先'+key(q.base,true)+'，'+who[1-q.base]+'再'+key(1-q.base,true):'先按托举的人做支撑';
    const pending=r.pending,other=pending&&1-pending.i;
    let task;
    if(skill){
      if(m?.kind==='jump')task=m.landed?'稳稳落冰！':steady?(touch.matches?'现在点「稳住」！':'现在按空格稳住！'):age<jumpReady?'金条亮起时稳住':'收腿落冰';
      else if(m)task='单脚支撑，展开双臂';
      else if(!q)task='动作挑战完成！';
      else if(q.kind==='gate')task='滑过金色灯门';
      else if(q.kind==='turn')task=!near?'滑进金圈，准备旋转':touch.matches?'点「旋转」':'按空格旋转';
      else task=!near?'滑进金圈，准备起跳':touch.matches?'点「起跳」':'按 Shift 起跳';
    }else if(m?.kind==='lift'){
      if(m.drop)task='轻轻落冰后松手';
      else if(age>landAt)task=m.steady.every(Boolean)?'完美配合 · 准备落冰':'收腿落冰';
      else if(steady){
        const needed=r.ids.filter(i=>!m.steady[i]);
        task=!needed.length?'合拍成功！':touch.matches?(m.steady[seat]?'等同伴稳住':'现在点「稳住」'):needed.map(i=>who[i]+'按'+key(i)).join(' · ')+'　稳住！';
      }else task='金条亮起时，两人一起稳住';
    }else if(m)task=m.kind==='join'?'合拢双手，准备出发':'双人旋转 · 一起画圆';
    else if(pending)task=who[pending.i]+'已准备，'+who[other]+(touch.matches?'点':'按')+key(other,pending.kind==='lift')+' 接上';
    else if(solo)task=near?(touch.matches?'点旋转点亮冰花':'按空格旋转，点亮冰花'):'滑到金色冰花上旋转';
    else if(!linked)task=distance(...r.people)>5.5?'靠近同伴，伸手相牵':both(false)+'　牵起手';
    else if(!q)task=touch.matches?'同时点双旋　·　先后点托举':both(false)+' 双旋　·　'+both(true)+' 托举';
    else if(q.kind==='gate')task='牵手同向蹬冰，穿过金色灯门';
    else if(!near)task=q.kind==='turn'?'滑进金圈，再一起旋转':'滑进金圈，'+who[q.base]+'座准备托举';
    else task=q.kind==='turn'?both(false)+'　一起旋转':lift();
    label('task',task);
    label('tap',skill?(m?'稳住':'旋转'):solo?'旋转':m?.kind==='lift'?'稳住':turn);
    label('alt',skill?'起跳':carry);
    show('tap',!skill||m?.kind==='jump'||!m&&q?.kind==='turn');
    show('alt',!solo&&!m&&(!skill||q?.kind==='jump'));show('release',linked||pending);
    label('release',pending?'取消':'松手');
    const ready=steady||near&&q.kind!=='gate'||pending;
    $('tap').classList.toggle('on',!!(ready&&(steady||!linked||q?.kind!=='lift'&&pending?.kind!=='lift')));
    $('alt').classList.toggle('on',!!(ready&&!m&&(skill||linked)&&(q?.kind==='lift'||pending?.kind==='lift')));
    const timed=pending||m?.kind==='lift'||m?.kind==='jump';
    show('beat',timed);
    if(timed){
      const u=pending?(pending.until-r.elapsed)/(pending.until-pending.at):age/m.duration;
      $('beat').firstChild.style.transform='scaleX('+clamp(u)+')';
      $('beat').classList.toggle('lit',!!steady||!!pending);
    }
    if(!touch.matches){
      const keys=shared?who[seat]+' WASD · 空格　 '+who[1-seat]+' 方向键 · 回车':'WASD 移动　·　空格 '+(solo?'旋转':turn);
      label('keys',skill?'WASD 滑行　·　空格 旋转 / 稳住　·　Shift 起跳':
        keys+(solo?'':linked?(shared?'　·　Shift 托举　·　X 或 / 松手':'　·　Shift 托举　·　X 松手'):shared?'　·　同时按左右 Shift 镜像旋转':'　·　Shift 独旋'));
    }
    if(chartAt<0||r.elapsed-chartAt>.056){
      chartAt=r.elapsed;
      for(const i of [0,1]){
        $('where'+i).style.display=skaters(r).includes(i)?'':'none';
        if(r.people[i])locate('where'+i,r.people[i]);
      }
      $('goal').style.display=q?'':'none';
      if(q)locate('goal',q);
      const dest=q||r.people[1-seat]||mid,a=q?mid:r.people[seat];
      $('vector').setAttribute('d','M'+a.x+' '+a.z+' L'+dest.x+' '+dest.z);
      label('dist',!q&&!r.duo?'完成':q?(near?'已进圈':'距目标 '+Math.round(distance(q,mid)*(recital?lakeScale:1))+' m'):linked?'已牵手':'相距 '+distance(...r.people).toFixed(1)+' m');
    }
  }
  function tick(t){
    const item=s.run||s.offer||s.result;
    const wants=item?item.kind==='ice'&&!!item.route:recital?s.desk:s.kind==='ice'&&!classic&&!s.fold;
    const yes=wants&&!view.cinema&&!g.onTrain&&!g.open&&!g.pair?.active&&!g.greeting?.playing&&!game.song.active&&!view.high;
    if(active!==yes){
      active=yes;root.hidden=!yes;document.body.classList.toggle('rink',yes);
      if(!yes){sound.recital(null);stage?.leave();theme='';root.classList.remove('recital','ice-paired');document.body.classList.remove('rink-live');}
    }
    const r=s.run||s.result;
    lake?.update(active&&r?s.sample():null,mode,!!s.result);
    if(!active)return false;
    const concert=item?.route==='recital';
    const next=[s.run?.id,s.result?.id,s.offer?.ticket,s.live,s.local,innerWidth,innerHeight].join('/');
    if(theme!==next){
      theme=next;
      document.body.classList.toggle('rink-live',!!s.run);
      root.classList.toggle('ice-paired',!!s.local);
      show('menu',!item);show('live',s.run);show('offer',s.offer);show('end',s.result);show('mate',handle&&!s.live);
      show('keys',!touch.matches);
      root.classList.toggle('recital',concert);
      show('show',concert);show('mute',concert);
      if(concert)show('release',false);
      label('how',recital?'免费借冰鞋　·　'+(s.live?'选双人邀请好友':'双人需好友入座'):
        same()?'同屏双人　·　甲用 WASD 和空格，乙用方向键和回车':
        s.live?'同伴已入座　·　选择玩法发出邀请':handle?'双人玩法请先另开一座':'邀请同伴，一起滑过星光');
      if(s.offer){
        const mine=s.offer.lead===seat;
        label('invite',mine?'等同伴回应':'一起玩'+names[item.route]+'？');
        show('accept',!mine);label('decline',mine?'取消邀请':'先不玩');
      }
      if(s.result&&concert){
        label('stars','★'.repeat(r.stars)+'☆'.repeat(3-r.stars)+'　·　'+r.score+' / '+r.total*100+' 分');
        label('result',r.stars===3?'星光满场':r.stars?'月夜谢幕':'再听一次节拍');
        label('report','完成度 '+r.tech+' / '+r.total*60+(r.duo?'　　默契 ':'　　节奏 ')+r.harmony+' / '+r.total*40);
        label('best','完成 '+r.hits+' / '+r.total+'　·　完美 '+r.perfect+'　·　最高连击 '+r.streak+'\n本房最佳 '+r.best+' 分');
      }else if(s.result){
        label('stars',r.complete?'★'.repeat(r.stars)+'☆'.repeat(3-r.stars):'时间到');
        label('result',r.complete?(r.route==='skill'?'动作挑战完成':r.duo?'双人谢幕':'七朵冰花'):'完成 '+r.index+' / 7');
        label('report',r.route==='skill'?'穿灯 '+Math.min(r.index,3)+'　旋转 '+r.turns+'　跳跃 '+r.jumps+'　稳落 '+r.perfect:r.duo?'灯门 '+Math.min(r.index,3)+'　双旋 '+r.turns+'　托举 '+r.lifts+'　稳落 '+r.perfect:'燕式旋转 '+r.people[seat].solos+' 次');
        const tip=r.route==='skill'&&r.perfect<2?'　·　两次稳落可得三星':!r.duo?'':r.stars===3?'　·　双人三星':!r.sync?'　·　试试同时起旋':'　·　两次托举都要稳落';
        label('best',r.score+' 分　·　本房最佳 '+r.best+' 分'+tip);
      }
    }
    if(s.offer){
      pending=0;
      label('rule',(concert?'跟着节拍牵手、旋转、轮换托举，演出 48 秒':item.route==='suite'?'一起穿灯、旋转、轮流托举':'牵手滑行、双旋和托举，随时可松手')+'　'+Math.max(0,Math.ceil(item.until-t))+' s');
    }
    if(s.run&&concert){
      sound.recital(r.id,t-r.start);
      label('view',lens[mode]);label('mute',sound.state.enabled?'静音':'开声');
      animateBill(r,seat,s.local,touch.matches,t-r.start,view.reduce);
    }else if(s.run){
      const q=goal(r),wait=r.start-t,early=wait>0;
      label('view',lens[mode]);label('name',r.route==='suite'?titles[q?.kind]||'双人谢幕':names[r.route]);
      label('score',r.score+' 分');label('time',r.limit?Math.ceil(r.limit-r.elapsed)+' s':r.elapsed.toFixed(1)+' s');
      label('counts',r.total?'✦ '.repeat(r.index)+'◇ '.repeat(r.total-r.index)+'　'+r.index+'/7':
        '双旋 '+r.turns+'　托举 '+r.lifts+'　稳落 '+r.perfect+'　镜像 '+r.mirrors);
      show('count',wait>-.5);label('count',early?String(Math.ceil(wait)):'起滑');
      controls(r);
      show('cue',!!r.note&&!(r.move?.kind==='jump'&&!r.move.landed&&r.elapsed-r.move.at>=jumpReady)&&r.elapsed-r.at<1.19&&r.sound!=='count');label('cue',r.note||'');
      const id=r.id+'/'+r.serial;
      if(heard!==id){heard=id;if(r.sound)sound.sport(r.sound,Math.min(6,r.index));}
    }
    return true;
  }
  return {tick,action,tap,clear,place(){classic=false;clear();},finish(){driver.clear();sound.recital(null);},get active(){return active;},
    drive(f,r){
      const now=s.run?.kind==='ice'&&s.run.route;
      if(now&&now!=='recital') driver.drive(s.run,town.time(),f,r);
      return !!(now||active);
    },
    set(){return (stage??=rinkScene(game,seat)).set;},
    frame(dt,low,present){
      stage??=rinkScene(game,seat);
      stage.frame(s.sample(),town.time(),mode,!!s.result,s.local,dt,low,present);
    },
    stats:()=>({active,classic,mode,desk:s.desk,world:!!lake,sampleTime:lake?.sampleTime,contact:active?(lake||stage)?.contact():null})
  };
}
