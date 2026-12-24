import {controller} from './controls.js';
import {raceScene} from './scene.js';
import {routes,rider,ramps,obstacles,pads,clockText,length,curvature,clamp} from './track.js';

const title=['甲','乙'],cameras={first:'第一人称',follow:'近跟',map:'俯看'};
const preview={id:0,people:[rider(0),rider(1)],ids:[0,1],duo:true,elapsed:0};
const $=id=>document.getElementById('ridge-'+id);
const text=(id,val)=>{if($(id).textContent!==val)$(id).textContent=val;};
const show=(id,on)=>{if($(id).hidden===!!on)$(id).hidden=!on;};
const btn=(id,caption,style='')=>'<button type="button" id="ridge-'+id+'" class="'+style+'">'+caption+'</button>';
const pin='<svg viewBox="0 0 40 34" aria-hidden="true"><path d="M1 31 16 5 23 17 29 8 39 31Z" fill="#fff0ce"/><path d="M8 25 15.9 12 20 20 16 18 14 21 12 20Z" fill="#518483" stroke="none"/></svg>';
function hud(i){
  return '<div id="ridge-side'+i+'" class="rd-side rd-'+i+'"><div class="rd-instrument"><header><b>'+title[i]+'</b>'+
    '<strong id="ridge-speed'+i+'"></strong><small>km/h</small><em id="ridge-distance'+i+'"></em></header>'+
    '<div class="rd-line"><i id="ridge-bar'+i+'"></i><span id="ridge-dot'+i+'"></span></div>'+
    '<div id="ridge-gap'+i+'" class="rd-gap"></div></div>'+
    '<div class="rd-cue" id="ridge-cue'+i+'"></div><div class="rd-hint" id="ridge-hint'+i+'"></div></div>';
}
function guide(a,t){
  if(a.done)return '已冲线 · 等候另一位';
  if(a.flight){
    const u=(t-a.flight.at)/a.flight.duration;
    if(!a.flight.used)return u>=.54?'现在压板！':'等金圈亮起再压板';
    return a.flight.perfect?'稳住雪板':'准备落地';
  }
  if(a.ramp>=0)return '跳台上按起跳 · 飞得更远';
  const ramp=ramps.find(q=>q.d>a.d&&q.d-a.d<19);
  if(ramp)return (ramp.x===0?'前方':ramp.x>0?'右侧':'左侧')+'跳台　'+Math.ceil(ramp.d-a.d)+' m';
  const q=obstacles.find(q=>q.d>a.d&&q.d-a.d<17&&Math.abs(q.x-a.x)<q.w+1.24);
  if(q){
    const d=q.d-a.d;
    if(q.type==='log')return d<a.v*.74?'跳过横木！':'前方横木　'+Math.ceil(d)+' m';
    if(q.d===319)return '从两块雪岩中间穿过';
    return (q.x<0?'向右绕行 ▶':q.x>0?'◀ 向左绕行':'两侧绕行')+'　'+Math.ceil(d)+' m';
  }
  if(a.d>401)return '全速冲线！';
  const bend=curvature(a.d+8);
  if(Math.abs(bend)>.032)return bend>0?'右弯　▶▶':'◀◀　左弯';
  if(pads.some(d=>d>a.d&&d-a.d<13))return '穿过金色箭头加速';
  return a.boost>t?'加速中':'向前加速 · 后拉刹车';
}
export function mountainSession(game,seat,s,go,send,guest,town,walk){
  const {signal,sound,gameBoard:g,view}=game;
  const handle=document.querySelector('meta[name=t24-preview],meta[name=t25-preview],meta[name=t26-preview]')?.dataset['seat'+(1-seat)];
  const touch=matchMedia('(pointer:coarse)');
  const localOK=()=>!!handle&&!s.live&&!touch.matches&&innerWidth>=760;
  const driver=controller(m=>send('skiInput',m));
  const root=document.createElement('section');root.id='ridge';root.hidden=true;
  root.setAttribute('aria-label','林间速降');
  root.innerHTML='<div id="ridge-menu"><div class="rd-heading"><div class="rd-stamp">'+pin+
    '<b>雪松镇　·　冬日滑雪场</b></div><strong>林间速降</strong><div>420 米长道　·　9 道弯　·　4 座跳台</div></div>'+
    '<div class="rd-shelf"><div id="ridge-how"></div><div class="rd-row">'+btn('solo','单人计时')+btn('race','双人竞速','rd-hot')+btn('pair','双人合滑')+'</div>'+
    '<div class="rd-links">'+btn('short','五门练习')+btn('ice','去冰湖')+'<a id="ridge-mate" target="_blank" rel="noopener"></a></div></div></div>'+
    '<div id="ridge-offer" class="rd-sheet"><small>雪松镇　/　林间速降</small><h2 id="ridge-ask"></h2><p id="ridge-rule"></p>'+
    '<div class="rd-row">'+btn('decline','先不玩')+btn('accept','一起出发','rd-hot')+'</div></div>'+
    '<div id="ridge-game">'+hud(0)+hud(1)+'<div id="ridge-timer"><small id="ridge-tag"></small><strong id="ridge-elapsed"></strong></div>'+
    '<div id="ridge-count"></div><div id="ridge-bottom">'+btn('exit','退出')+btn('view','近跟')+'</div>'+
    '<button type="button" id="ridge-jump"><strong id="ridge-skill">起跳</strong><small id="ridge-key">空格</small></button></div>'+
    '<div id="ridge-end" class="rd-sheet"><small id="ridge-summary"></small><h2 id="ridge-winner"></h2><div id="ridge-times"></div>'+
    '<p id="ridge-record"></p><div class="rd-row">'+btn('back','回到坡顶')+btn('retry','再来一局','rd-hot')+'</div></div>';
  document.getElementById('ui').append(root);
  if(handle){$('mate').href='#return='+handle;text('mate','另开'+title[1-seat]+'座 ↗');}
  let active=false,short=false,stage,mode='follow',split=false,lastRun=-1,pending=0,lastTheme='';
  const played=[0,0];
  function clear(){
    driver.clear();mode='follow';pending=0;
  }
  function tap(){
    if(s.run?.route&&town.time()>=s.run.start&&!s.run.people[seat].done)driver.tap();
  }
  function start(route){
    if(!routes[route]||s.run||s.offer||performance.now()<pending)return;
    sound.warm();g.clear();
    if(route!=='solo'&&!s.live&&!localOK()){
      game.toast(handle?'请先另开一个座位，等同伴入场':'请先邀请同伴入座');return;
    }
    pending=performance.now()+600;
    walk.send(performance.now(),true);
    if(route!=='solo'&&localOK())guest.open('ski',route);
    else send(route==='solo'?'solo':'invite',{kind:'ski',route});
    s.result=null;
  }
  function choose(id){
    if(Object.hasOwn(routes,id))start(id);
    else if(id==='short'){short=true;game.change('follow');g.clear();}
    else if(id==='ice')go('switch');
    else if(id==='retry'&&s.result)start(s.result.route);
    else if(id==='view')mode=mode==='follow'?'first':mode==='first'?'map':'follow';
    else if(id==='back'){go('exit');clear();}
    else if(['accept','decline','exit'].includes(id))go(id);
  }
  function action(name){
    if(name==='view'||name==='build'||name==='map'){
      if(s.run)mode=name==='view'?(mode==='first'?'follow':'first'):mode==='map'?'follow':'map';
      return true;
    }
    if(name==='reset'||name==='escape'||name==='activity'){
      if(s.offer)choose('decline');
      else if(s.run)choose('exit');
      else if(s.result)choose(name==='reset'?'retry':'back');
      else if(name==='escape')choose('short');
      return true;
    }
    if(name==='confirm'&&!s.run){choose(s.offer?'accept':s.result?'retry':'solo');return true;}
    if(['location','ticket','friend'].includes(name)&&s.run){game.toast('退出本轮后可换地点');return true;}
    return false;
  }
  $('jump').addEventListener('pointerdown',e=>{e.preventDefault();tap();},{signal});
  root.addEventListener('click',e=>{
    const id=e.target.closest('button')?.id.slice(6);
    if(!id)return;
    if(id==='jump'){if(!e.detail)tap();}
    else choose(id);
    document.getElementById('town').focus({preventScroll:true});
  },{signal});
  function result(r){
    if(lastRun===r.id)return;
    lastRun=r.id;
    const race=r.route==='race',pair=r.route==='pair';
    text('summary','林间速降　/　'+routes[r.route]+'　·　420 m');
    let label=r.complete?'顺利完赛':'时间到';
    if(race)label=r.winner==null?r.complete?'并列第一':'双方未完赛':title[r.winner]+'座获胜！';
    else if(r.complete)label=pair?'合拍 '+r.sync+' 次　'+'★'.repeat(r.stars):clockText(r.elapsed)+'　'+'★'.repeat(r.stars);
    text('winner',label);
    $('times').replaceChildren();
    for(const i of r.ids){
      const a=r.people[i],el=document.createElement('div');
      el.className='rd-row-result';
      const b=document.createElement('b'),u=document.createElement('strong'),cap=document.createElement('span');
      b.textContent=title[i]+'座'+(race&&i===r.winner?'　第一':'');
      u.textContent=clockText(a.time);
      cap.textContent='跳台 '+a.jumps+'/4　稳落 '+a.clean+'　加速带 '+a.pads+'　碰撞 '+a.hits;
      el.append(b,u,cap);$('times').append(el);
    }
    const gap=race&&r.complete?'相差 '+Math.abs(r.people[0].time-r.people[1].time).toFixed(2)+' 秒　':'';
    text('record',gap+(r.best==null?'再来一次，滑到终点':(r.record?'本房新纪录　':'本房最佳　')+clockText(r.best)));
  }
  function instrument(i,r,t,early){
    const a=r.people[i],b=r.people[1-i],f=a.flight;
    const diff=a.d-b.d;
    const left=Math.ceil(length-a.d);
    text('speed'+i,String(Math.round(a.v*3.6)));
    text('distance'+i,a.done?clockText(a.time):'余 '+left+' m');
    $('bar'+i).style.width=(100*a.d/length)+'%';
    show('dot'+i,r.duo);
    $('dot'+i).style.left=(100*b.d/length)+'%';
    const position=a.done?'已冲线':b.done?'对方已冲线':Math.abs(diff)<.55?'并肩':(diff>0?'领先 ':'落后 ')+Math.round(Math.abs(diff))+' m';
    const keys=i===seat?'WASD · 空格':'方向键 · 回车';
    const unlocked=f&&!f.used&&(t-f.at)/f.duration>=.54;
    text('gap'+i,(r.duo?position+(r.route==='pair'?'　合拍 '+r.sync+'/12':''):'稳落 '+a.clean+'　碰撞 '+a.hits)+(split?'　'+keys:''));
    const key=i===seat?'空格':'回车';
    let hint=early?(r.route==='pair'?'分走左右加速带，尽量同时通过':touch.matches?'摇杆控制 · 右侧起跳':'前进加速 · 后退刹车 · 左右转向'):guide(a,t);
    if(split&&f&&!f.used)hint=unlocked?key+'压板！':'准备按'+key+'压板';
    if(split&&a.ramp>=0)hint='按'+key+'蓄力起跳';
    if(a.done)hint=(split?'已冲线':'跟看'+title[1-i]+'座')+'　·　对方还剩 '+Math.ceil(length-b.d)+' m';
    text('hint'+i,hint);
    $('hint'+i).classList.toggle('rd-gold',!!(unlocked||a.ramp>=0));
    show('cue'+i,!early&&!!a.note&&t-a.at<.94&&!a.done);text('cue'+i,a.note);
    if(i===seat){
      text('skill',f?'压板':a.ramp>=0?'蓄力':'起跳');
      text('key',f?f.used?'已按':unlocked?'现在按':'等金圈':touch.matches?'轻点':'空格');
      $('jump').classList.toggle('rd-ready',!!(unlocked||a.ramp>=0));
      $('jump').style.setProperty('--u',f?clamp((t-f.at)/f.duration,0,1)*360+'deg':'0deg');
    }
    if(played[i]!==a.serial){
      played[i]=a.serial;
      if(a.cue&&(!split||i===seat||a.cue!=='sync'))sound.sport(a.cue,Math.min(7,a.pads%8));
    }
  }
  function tick(t){
    const item=s.run||s.offer||s.result;
    const wants=item?item.kind==='ski'&&!!item.route:s.kind==='ski'&&!short&&!s.fold;
    const yes=wants&&!view.cinema&&!g.onTrain&&!g.open&&!g.pair?.active&&!g.greeting?.playing&&!game.song.active&&!view.high;
    if(active!==yes){
      active=yes;root.hidden=!yes;
      document.body.classList.toggle('ridge',yes);
      if(!yes){stage?.leave();lastTheme='';document.body.classList.remove('ridge-live');}
    }
    if(!active)return false;
    const r=s.run||s.result;
    split=!!(s.local&&r?.duo);
    const theme=[s.run?.id,s.offer?.ticket,s.result?.id,s.live,split,innerWidth,innerHeight].join('/');
    if(theme!==lastTheme){
      lastTheme=theme;
      root.classList.toggle('rd-split',split);
      root.classList.toggle('rd-stack',split&&innerWidth/innerHeight<1.12);
      document.body.classList.toggle('ridge-live',!!s.run);
      show('game',!!s.run);show('menu',!item);show('offer',!!s.offer);show('end',!!s.result);
      show('mate',!!handle&&!s.live);
      text('how',localOK()?'双人自动分屏　·　甲 WASD ＋ 空格　　乙 方向键 ＋ 回车':
        s.live?'双人邀请已就绪　·　竞速比用时，合滑拼默契':handle?'双人游玩请另开一座':'双人游玩请先邀请同伴入座');
      if(s.offer){
        const my=s.offer.lead===seat;
        text('ask',my?'等同伴回应':('同伴邀你'+routes[s.offer.route]));
        show('accept',!my);text('decline',my?'取消邀请':'先不玩');
      }
      if(s.run){
        show('side0',split||seat===0);show('side1',split||seat===1);
        root.classList.toggle('rd-alone',!split);
        text('tag',routes[r.route]);
      }
    }
    if(s.offer){
      pending=0;
      text('rule',(s.offer.route==='race'?'先到终点的人获胜':'分走两条加速带，一起合拍')+'　·　'+Math.max(0,Math.ceil(s.offer.until-t))+' s');
    }
    if(s.result)result(s.result);
    if(s.run){
      const wait=r.start-t,early=wait>0;
      show('count',wait>-.64);
      text('count',early?String(Math.min(3,Math.ceil(wait))):'出发！');
      text('elapsed',clockText(Math.max(0,Math.min(t-r.start,r.limit))));
      text('view',cameras[mode]);
      for(const i of split?[0,1]:[seat])instrument(i,r,r.elapsed,early);
      show('jump',!split&&!r.people[seat].done);
      show('view',split||!r.people[seat].done);
    }
    return true;
  }
  return {
    tick,action,clear,tap,finish:()=>driver.clear(),get active(){return active;},
    place(){short=false;clear();},
    drive(f,r){
      if(!active&&(!s.run?.route||s.run.kind!=='ski'))return false;
      if(s.run?.route&&!s.run.people[seat].done)driver.drive(s.run,town.time(),f,r);
      return true;
    },
    slope(){return stage??=raceScene(game,seat);},
    set(){return this.slope().set;},
    frame(dt,low,present){
      stage??=raceScene(game,seat);
      const r=s.sample();
      stage.frame(r||preview,split&&!s.result,!r,mode,!!s.result,dt,low,present);
    },
    stats:()=>({active,short,split,mode})
  };
}
