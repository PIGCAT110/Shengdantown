import {townExtension} from '../duet/main.js';
import {randomKey} from '../duet/channel.js';
import {remember} from '../memories/main.js';
import {$} from '../memories/book.js';
import {ledge} from '../corner/lookout.js';
import {cues,titles,length,night,smooth} from './score.js';
import {rigging} from './ropes.js';
import {lighting,warmth} from './lights.js';
import {shot} from './camera.js';

const label=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s;};
const bell='<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M5 19c6-6 0-12 9-14 9 2 3 8 9 14Zm7 3q2 4 4 0M14 2v3M5 7l-2 4m20-4 2 4"/></svg>';
const mark=i=>i?'乙':'甲';
const side=i=>i?'右':'左';
document.querySelector('.express').textContent='平安夜末班车 · 钟楼之夜';
if(!document.body.classList.contains('ride'))townExtension(christmas);
export function christmas(context){
  const {game,link,seat:i,walk,quiet}=context,{view,p,other,gameBoard,sound}=game;
  const parent=remember(context),j=1-i;
  const ropes=rigging(game,i),lights=lighting(game);
  let state,e,offline=true,pending=null,origin=0,seen=false,ring=false,t=-1;
  let shop,stage,snow,onDeck=false,playing=false;
  const tree=view.tree={tiers:0,star:0};
  document.querySelector('.express').textContent='平安夜末班车 · 钟楼之夜';
  $('ticketGames').insertAdjacentHTML('beforebegin',
    '<button id="ticketTower" class="primary" hidden></button><button id="stationWalk" hidden>去站台 · 暂不检票</button>');
  $('startYard').insertAdjacentHTML('afterbegin','<button id="way" hidden>'+bell+'<span id="wayLabel"></span></button>');
  $('market').insertAdjacentHTML('beforeend','<button id="marketTower" class="chosen" hidden>上钟楼 · 俯瞰雪松镇</button>');
  $('ui').insertAdjacentHTML('beforeend',
    '<section id="balcony" hidden aria-label="钟楼观景台"><div class="pine" id="ropes">'+
    '<div id="twins"><b id="cord0"></b><b id="cord1"></b></div><div id="ropeHint" role="status"></div></div>'+
    '<div id="tugs" class="pine"><button id="down">下楼</button><button id="tug">'+bell+'<span id="pullLabel"></span></button></div></section>');
  const unread=()=>state.pocket.inbox?.status==='sealed';
  const ended=()=>e.step===night;
  const locked=()=>e.step>=0&&!ended();
  const flag=(name,val)=>document.body.classList.toggle(name,!!val);
  function post(op){
    if(!e||offline)return;
    const id=randomKey(),silent=['seen','away'].includes(op);
    if(!silent&&pending)return;
    if(!link.send({type:'eve',op,id,turn:e.turn,step:e.step,play:e.play,pair:state.pair}))return;
    if(!silent){pending=id;draw();}
    return true;
  }
  function up(){
    if(parent.editing())return;
    if($('market').open)parent.shut();
    $('panel').close();quiet();post('up');
  }
  function trigger(){
    if(!onDeck||playing||offline||!state.pair)return;
    sound.warm();post(e.held[i]?'release':'pull');
  }
  function stroll(){
    $('panel').close();quiet();
    game.place(10);game.change('follow');
    game.toast('夜车还在等你们 · 可以继续逛');
  }
  $('ticketTower').onclick=()=>ended()?parent.openBook('post'):up();
  $('way').onclick=()=>ended()?unread()?parent.openBook('post'):context.showTicket():up();
  $('marketTower').onclick=up;$('stationWalk').onclick=stroll;
  $('down').onclick=()=>post('down');$('tug').onclick=trigger;
  function draw(){
    const active=state.festival.stamps.length===3&&!offline;
    const ready=active&&!ended(),mate=e.deck[j],pressed=e.held[i];
    flag('aloft',onDeck);flag('showtime',playing);flag('night',ended());
    $('way').hidden=!active;
    label('wayLabel',ended()?unread()?'看线索':'夜游':mate?'去会合':'钟楼');
    $('way').classList.toggle('calling',ready&&mate||ended()&&unread());
    $('ticketTower').hidden=!active||ended()&&!state.pocket.inbox;
    $('stationWalk').hidden=!(active&&ended());
    $('marketTower').hidden=!ready||!!state.festival.active||!!state.festival.offer;
    $('ticketTower').disabled=$('marketTower').disabled=$('way').disabled=!!pending;
    if(active){
      label('ticketTower',ended()?unread()?'邮差送来了线索':'读口袋里的信':mate?'同伴在钟楼等你':'上钟楼 · 一起点灯');
      $('ticket').querySelector('small').textContent=ended()?'平安夜':'三印齐';
      if(!$('stub').hidden){
        label('heading',ended()?'平安夜 · 夜车会等你':'三印齐了 · 钟楼开门');
        label('receipt',ended()?'两个人都检票才出发，想逛多久都可以。':'两根钟绳都拉下，才会开始点灯。寄信请在钟响前封好。');
      }
    }
    $('balcony').hidden=!onDeck||playing;
    if(!onDeck)return;
    for(const k of [0,1]){
      label('cord'+k,side(k)+'绳 · '+mark(k)+(k===i?'（你）':'')+(e.held[k]?'已拉好':e.deck[k]?'在楼上':'未到'));
      $('cord'+k).classList.toggle('tied',e.held[k]);
    }
    $('down').hidden=locked();$('down').disabled=offline||!!pending;
    $('tug').disabled=offline||!state.pair||!!pending;
    label('pullLabel',pressed?'松开钟绳':locked()?'准备续看':'拉下'+side(i)+'绳');
    label('ropeHint',offline?'连接中断，等回到原座再拉绳':e.issue?'未能保存，请两人重新拉绳':!state.pair?'等同伴回镇，再一起拉绳':
      locked()?'续看「'+(e.step===1&&stage?'店铺和乐台':titles[e.step])+'」 · '+(pressed?'等同伴确认':'两人重新确认后继续'):
      pressed?'绳结已扣好，随时可以松开':e.held[j]?'同伴已准备好，拉下就会点灯':'不用同时拉，绳结会等另一位');
  }
  function sync(next,lost){
    const prev=e,was=onDeck,prior=playing;
    offline=lost;state=next;e=next.eve;
    onDeck=e.deck[i];playing=!!e.play&&!lost;
    if(lost||prev?.turn!==e.turn||prev?.play!==e.play)pending=null;
    if(onDeck){
      if($('book').open)parent.closeBook();
      if($('market').open)parent.shut();
      if(parent.editing())parent.done();
      $('panel').close();$('ui').hidden=false;
    }
    if(playing&&(!prior||prev.play!==e.play||prev.step!==e.step)){
      origin=performance.now()-e.elapsed;seen=false;ring=false;
      if(!prior)sound.quiet();
    }
    if(prior&&!playing&&!ended())sound.quiet();
    const transition=ended()&&prev&&prev.step!==night;
    if(was!==onDeck||transition||onDeck&&game.placeId()!==16){
      quiet();game.change('follow');
      walk.restore(next.players[i].pose);
      if(transition){view.look.follow=-.141;view.look.arm=4.53;}
    }
    p.lift=onDeck?ledge:0;other.lift=e.deck[j]?ledge:0;
    view.companionDeck=e.deck[j]&&next.players[j]?.live;
    if(onDeck){gameBoard.open=true;gameBoard.clear();}
    else if(was){gameBoard.open=false;gameBoard.clear();}
    if(onDeck||was!==onDeck)game.refresh();
    if(onDeck&&(!was||prior!==playing))label('place','钟楼');
    if(onDeck&&!locked()&&!was)document.querySelector('[data-time="1"]').click();
    if((locked()||ended())&&(!prev||prev.step<0||transition))document.querySelector('[data-time="2"]').click();
    if(next.festival.stamps.length>=2&&!prev&&!ended()&&!locked())document.querySelector('[data-time="1"]').click();
    flag('night',ended());parent.sync(next,lost);
    shop=next.town.items.find(o=>o.kind==='shop'&&!o.packed&&o.opened);
    shop??=next.town.items.find(o=>o.kind==='cocoa'&&!o.packed&&o.opened);
    stage=next.town.items.find(o=>o.kind==='stage'&&!o.packed&&o.opened);
    snow=next.festival.route.some(h=>h.hook==='snow');
    lights.update(next);
    if(transition)game.toast(unread()?document.body.classList.contains('ride')?'车票里有线索 · 也可以留到车上':'邮差送来一条线索 · 点「看线索」':'灯亮了 · 慢慢逛，夜车会等你们');
    if(!onDeck&&e.deck[j]&&!prev?.deck[j])game.toast('同伴在钟楼等你 · 点「去会合」');
    draw();
  }
  function receive(m){
    if(m.type!=='eve'){
      parent.receive(m);
      if(m.pocket)draw();
      return;
    }
    if(pending===m.ack)pending=null;
    draw();
    if(m.error){
      if(onDeck)label('ropeHint',m.error);
      else game.toast(m.error);
    }
  }
  function before(now,dt){
    if(!e)return;
    if(playing){
      const ms=now-origin;
      t=(cues[e.step]+Math.max(e.step?0:-850,Math.min(length(e.step)-1,ms)))/1000;
      if(!ring&&ms>=0){
        ring=true;
        if(e.step<3&&ms<530&&!document.hidden)sound.toll(e.step);
      }
      if(!seen&&ms>=length(e.step)-148&&!document.hidden)seen=post('seen');
    }else t=ended()?15:locked()?cues[e.step]/1000:-1;
    if(onDeck)p.face=state.players[i].pose.face;
    const scene=onDeck?shot(view,playing&&now>=origin?t:-1,shop,snow,stage):null;
    view.cinema=scene;
    ropes.tick(dt,e,t,scene?.deck||!scene&&view.companionDeck);
    // Only the isolated, post-ceremony preview can rehearse the unlit view.
    // Never change the room clock, progress, train or any interaction cues.
    const shown=ended()&&view.previewMode<2&&!view.cinema?-1:t;
    tree.tiers=Math.min(6,Math.max(0,(shown-9.51)*2.58));
    tree.star=smooth(shown,12.13,12.86);
    view.streetTime=shown;
    lights.paint(shown);
  }
  gameBoard.director={tree,before,hand:k=>ropes.hand(k),warmth:o=>warmth(o,t)};
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&onDeck&&(e.held.some(Boolean)||pending))post('away');
    if(!document.hidden&&onDeck)link.send({type:'sync'});
  });
  window.addEventListener('keydown',event=>{
    if(!onDeck||event.ctrlKey||event.altKey||event.metaKey)return;
    if(event.code==='Tab'||event.code==='Space'||event.code==='Enter'&&event.target.closest('button'))return;
    event.stopImmediatePropagation();
    if(event.repeat)return;
    if(['KeyE','Enter'].includes(event.code))trigger();
    if(event.code==='Escape'&&!playing){
      if(e.held[i])post('release');else if(!locked())post('down');
    }
  },true);
  window.eve=()=>({step:e.step,deck:e.deck,held:e.held,onDeck,playing,issue:e.issue,seconds:t,
    shot:view.cinema?.name,tiers:tree.tiers,star:tree.star,tolls:sound.state.tolls,gaps:ropes.gaps(),
    ...lights.stats,shopPosition:shop&&[shop.x,shop.z,shop.r],phase:state.pocket.phase,inbox:state.pocket.inbox?.status});
  return {...parent,sync,receive,
    stub(){parent.stub();draw();},
    action(name){
      if(onDeck)return name!=='sound'&&name!=='photo';
      return parent.action(name);
    }
  };
}
