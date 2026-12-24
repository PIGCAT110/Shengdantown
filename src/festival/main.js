import {front} from '../yard/sites.js';
import {fairMenu} from '../fair/menu.js';
import {streetPlay} from '../story/work.js';
import {jobs} from '../story/street-rules.js';
import {company,beside} from '../fair/rules.js';
import {stallHit} from '../fair/boards.js';
import {venue} from './rules.js';
import {townExtension} from '../duet/main.js';
import {randomKey} from '../duet/channel.js';
import {district} from '../yard/main.js';
import {boardOutfits} from './paint.js';
import {touched} from './boards.js';
import {worktable} from './ticket.js';
import {dough,progress} from './rules.js';
import {keepsakes} from './town.js';

const $=id=>document.getElementById(id);
if(!document.body.classList.contains('memories'))townExtension(celebrate);
export function celebrate(context){
  const {game,link,quiet,seat:i}=context;
  const yard=district(context),book=worktable(i),{panel}=book,townScene=keepsakes(game);
  let state,f,lost=false,frame={},result=null,spending=false,closing=false;
  let hard=document.body.classList.contains('snowStory');
  const street=hard?game.gameBoard.street=streetPlay(context,post,()=>frame):null;
  function single(){
    if(lost||f.active||f.offer||street.active||game.gameBoard.pair?.active){
      warn('请先结束当前活动或答复邀请');return;
    }
    if(panel.open)shut();
    if($('panel').open)$('panel').close();
    quiet();menu.open(!state.town.free&&state.notes.length===6);
  }
  const menu=street&&fairMenu((kind,trial)=>street.solo(kind,trial,single),open);
  if(street){
    $('prep').insertAdjacentHTML('afterend','<button type="button" id="soloTown">小游戏</button>');
    $('trialMode').insertAdjacentHTML('afterend','<button type="button" id="soloMarket">单人小游戏</button>');
    $('soloMarket').onclick=$('soloTown').onclick=single;
  }
  let stall=null,combo={},lastPulse=-1;
  // A second entrance at the actual porch. Never auto-start a round while walking.
  const porch=document.createElement('div');
  porch.id='porch41';porch.hidden=true;
  if(street)$('ui').append(porch);
  porch.onclick=e=>{
    const k=e.target.closest('button')?.dataset.venue;
    if(!k)return;
    if(k==='solo')return single();
    if(!state.pair)return street.solo(k,true,single);
    if(k==='match'||k==='roof')perform('stall',k);
    else perform('start',k);
  };
  function nearby(){
    const p=game.p;
    let site='';
    if(!lost&&f?.fair&&!f.active&&!f.offer&&state.notes.length===6&&!state.town.free&&!yard.editing()&&
       !game.gameBoard.open&&!game.view.cinema&&!game.view.high&&!p.lift&&!game.gameBoard.pair?.active){
      if(Math.hypot(p.x-1,p.z-69.32)<5.8)site='fair';
      else for(const o of state.town.items){
        if(o.packed||o.kind!=='stage'&&o.kind!=='cocoa')continue;
        const a=front(o);
        if(Math.hypot(p.x-a.x,p.z-a.z)<3.4){site=o.kind;break;}
      }
    }
    const key=site+(site&&state.pair?'-pair':'');
    if(key===porch.dataset.site)return;
    porch.dataset.site=key;porch.hidden=!site;
    if(site)porch.innerHTML=site==='fair'?'<button data-venue="match">集市连连看</button><button data-venue="roof">屋顶跳一跳</button>':
      '<button data-venue="'+site+'">'+(state.pair?'邀请同伴':'单人挑战')+' · '+(site==='stage'?'乐台接拍':'可可亭配杯')+'</button>';
    if(site&&state.pair)porch.innerHTML+='<button data-venue="solo">单人玩</button>';
  }
  function gameAtStand(){
    if(!stall)return null;
    const m=f.fair[stall];
    if(!m)return null;
    const expired=stall==='match'&&m.end<=Date.now()&&m.score<6;
    return {...m,kind:stall,expired,done:expired||m.step===6||m.score===6};
  }
  function play(op,value){
    const m=gameAtStand();
    return post(op,{mode:stall,serialGame:m?.serial??0,value,score:m?.score,revision:m?.revision});
  }
  let gas,drag,aimPending,lastMove=0,repeat,heldStep;
  const current=()=>f?.rounds[f.active?.kind];
  function post(op,body={}){
    if(lost||!link.send({type:'festival',op,id:randomKey(),pair:state.pair,key:f.active?.key??null,
      round:current()?.id??null,step:current()?.count,serial:f.serial,book:f.book,offer:f.offer?.id,...body})){
      warn('等连接恢复，再试一次');return false;
    }
    return true;
  }
  function warn(s){if(street?.active)street.toast(s);else if(panel.open)book.warn(s);else game.toast(s);}
  function redraw(){
    if(panel.open)book.show(f,state.town,!!state.pair&&!lost,result,spending,gameAtStand(),combo);
  }
  function release(){
    clearInterval(repeat);repeat=null;drag=aimPending=null;
    if(gas){
      clearInterval(gas);gas=null;
      const r=current();
      if(r?.kind==='sled'&&r.switcher!==i&&!r.crashed&&heldStep===r.count&&!lost)post('coast');
    }
  }
  function shut(){
    stall=null;release();closing=false;spending=false;result=null;
    panel.close();game.gameBoard.open=false;game.gameBoard.clear();book.warn('');
  }
  function open(){
    if(street?.active||f?.offer?.street||lost||state.notes.length!==6||yard.editing())return;
    quiet();$('panel').close();game.gameBoard.clear();game.gameBoard.open=true;
    if(!panel.open)panel.showModal();
    redraw();panel.scrollTop=0;
  }
  function back(){
    if(stall){stall=null;panel.scrollTop=0;redraw();return;}
    if(current()){closing=post('pause');return;}
    if(!lost&&f.offer&&f.offer.from===i)post('cancel');
    shut();
  }
  function sync(next,offline){
    boardOutfits(next.players);
    const before=f,prev=current();
    if(next.festival?.fair&&state?.town.version!==next.town.version)combo=company(next.town.items);
    state=next;f=next.festival;lost=offline;
    yard.sync(next,offline);
    if(!f)return;
    townScene.update(f);
    const active=current(),changed=before?.active?.key!==f.active?.key;
    book.ticket(f,next.town,next.notes.length===6&&!lost);
    const managed=street?.sync(next,lost,()=>{
      if(yard.editing())yard.done();
      if(panel.open)shut();
      if($('panel').open)$('panel').close();
      stall=result=null;
    });
    if(lost||f.active||f.offer)menu?.close();
    if(menu&&$('soloFair')?.dataset.open&&next.town.free&&!lost){
      delete $('soloFair').dataset.open;
      if(yard.editing())yard.done();
      single();
    }
    if(managed){
      if(changed||active?.kind!=='sled'&&prev?.count!==active?.count)frame={};
      return;
    }
    if(f.offer?.street&&street&&panel.open)shut();
    if(lost){
      if(panel.open)shut();
      return;
    }
    if(changed||prev?.count!==active?.count||prev?.switcher!==active?.switcher||active?.crashed){
      release();frame={};spending=false;
    }
    if(changed&&active){
      stall=null;lastPulse=-1;
      if(yard.editing())yard.done();
      closing=false;result=null;book.warn('');open();
    }
    if(prev&&active?.kind==='stage'&&active.count===prev.count){
      if(active.beats.length>prev.beats.length)game.sound.drum();
      if(active.echo.length>prev.echo.length)game.sound.chime(active.echo.at(-1));
    }
    if(prev&&active&&prev.count!==active.count)game.sound.chime(active.count%4);
    if(prev&&active?.crashed&&!prev.crashed)game.sound.step(1);
    if(active?.kind==='wire'&&active.path.length>prev?.path?.length)game.sound.chime(i+1);
    if(before&&before.book<f.book){
      stall=null;
      result=f.ledger.at(-1);game.sound.chime(3);spending=closing=false;
      if(!panel.open)open();panel.scrollTop=0;
    }else if(prev&&!active){
      if(closing)shut();
      else if(panel.open)book.warn((state.pair?'同伴暂停了':'等同伴回来')+' · 已保留 '+progress(f.rounds[prev.kind]||prev));
    }
    if(!f.offer?.street&&f.offer?.id&&f.offer.id!==before?.offer?.id){
      spending=false;result=null;
      if(f.offer.from!==i){
        if(panel.open)panel.scrollTop=0;
        else game.toast('同伴发来了邀请 · 点「筹备」查看');
      }
    }
    redraw();
  }
  function receive(m){
    if(m.type==='arrival'&&state.town.items.some(o=>o.opened&&o.sign===m.name)){
      yard.receive(m);game.change('first');game.view.look.first=-.127;return;
    }
    if(m.type!=='festival')return yard.receive(m);
    if(m.windup){street?.windup(m.windup);return;}
    if(m.error){closing=false;warn(m.error);}
    if(m.animation&&m.key===f.active?.key){
      frame=m.animation;
      if(street?.active)street.frame(frame);
    }
  }
  function go(){
    const r=current();
    if(gas||r?.kind!=='sled'||r.switcher===i||r.crashed)return;
    heldStep=r.count;
    post('go');
    gas=setInterval(()=>{if(current()?.count===heldStep)post('go');else release();},360);
  }
  function nudge(n){
    const r=current();
    if(!r||r.kind!=='bake'||r.count===3)return;
    const size=i?2:3,value=Math.max(-size,Math.min(size,r.axis[i]+n));
    if(value!==r.axis[i])post('aim',{value});
  }
  function tour(kind){
    const shop=state.town.items.find(o=>o.kind===venue(kind)&&!o.packed);
    shut();
    if(venue(kind)){
      if(shop)yard.send('visit',{item:shop.id,v:shop.v});
      else game.toast('店铺已收起，可以在木箱里找回');
    }else{
      if(game.view.high)game.change('follow');
      game.place(kind==='wire'?17:11);
      game.change(kind==='wire'?'first':'follow');
    }
  }
  function perform(op,arg){
    if(op!=='back')book.warn('');
    switch(op){
      case 'back':return back();
      case 'album':result=null;spending=false;return redraw();
      case 'build':{
        shut();
        if(!f.fair||arg==='shop')return yard.start();
        const old=state.town.items.find(o=>o.kind===arg);
        if(old){yard.start(old);return yard.take(old);}
        const point=arg==='stage'?{x:32,z:39,r:0}:{x:-35,z:33,r:0};
        return yard.preview(arg,point);
      }
      case 'beside':{
        const p=beside(state.town.items,state.players.map(o=>o.pose),arg);
        if(!p)return warn('附近没有合适的空位，试试在木箱里挪动家具。');
        shut();return yard.preview(arg,p);
      }
      case 'stall':
        if(street){
          if(f.offer)return warn('先答复邀请，再去集市');
          shut();return state.pair?street.visit(arg):street.solo(arg,hard,single);
        }
        stall=arg;panel.scrollTop=0;
        if(!gameAtStand()||gameAtStand().done)return play('play');
        return redraw();
      case 'play':case 'baton':case 'jump':case 'tile':return play(op,+arg);
      case 'hint':{
        const a=arg.split('-').map(Number);
        return warn('试试第 '+(a[0]+1)+' 格和第 '+(a[1]+1)+' 格，从左上按行数。');
      }
      case 'help':return post(i?'sweet':'cup',{value:+arg});
      case 'cup':case 'sweet':case 'beat':return post(op,{value:+arg});
      case 'tour':return tour(arg);
      case 'spend':spending=true;return redraw();
      case 'dismiss':spending=false;return redraw();
      case 'start':{
        const on=!!street&&jobs.includes(arg);
        if(on&&panel.open)shut();
        return post(op,{kind:arg,trial:hard,street:on});
      }
      case 'mode':hard=!hard;book.mode(hard);return;
      case 'eye':case 'pass':case 'fire':return post(op,{option:+arg});
      case 'nudge':return nudge(+arg);
      case 'snap':return post('aim',{value:0,snap:true});
      case 'turn':return post(op,{value:+arg});
      case 'hang':case 'walk':case 'plug':return post(op,{hook:arg});
      case 'go':return;
      case 'brake':release();return post(op);
      default:return post(op);
    }
  }
  panel.addEventListener('cancel',e=>{e.preventDefault();back();});
  panel.addEventListener('click',e=>{
    const b=e.target.closest('button[data-op]');
    if(!b||b.disabled)return;
    if(b.dataset.op==='go'&&e.detail===0){post('go');return;}
    perform(b.dataset.op,b.dataset.arg);
  });
  function touch(e){
    if(stall){
      const rect=$('board').getBoundingClientRect(),k=stallHit(stall,800*(e.clientX-rect.left)/rect.width,500*(e.clientY-rect.top)/rect.height);
      if(k!=null&&!gameAtStand()?.done)play(stall==='match'?'tile':'jump',k);
      return;
    }
    const r=current();
    if(!r)return;
    const choice=touched($('board'),e,r,i);
    if(choice){
      const {op,...args}=choice;
      if(op==='aim'&&args.value===aimPending)return;
      aimPending=args.value;post(op,args);
    }
  }
  panel.addEventListener('pointerdown',e=>{
    const button=e.target.closest('button');
    if(button?.dataset.op==='go'){
      panel.setPointerCapture(e.pointerId);go();
    }else if(e.target===$('board')){
      drag=e.pointerId;panel.setPointerCapture(e.pointerId);touch(e);
    }
  });
  panel.addEventListener('pointermove',e=>{
    if(e.pointerId===drag&&current()?.kind==='bake'&&e.timeStamp-lastMove>45){touch(e);lastMove=e.timeStamp;}
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])panel.addEventListener(name,e=>{
    if(name==='pointerup'&&e.pointerId===drag&&current()?.kind==='bake')touch(e);
    release();
  });
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',release);
  window.addEventListener('keydown',e=>{
    if(!panel.open||e.ctrlKey||e.metaKey||e.altKey)return;
    e.stopImmediatePropagation();
    const r=current(),k=e.code;
    if(!r||k==='Escape'||k==='Tab'||k==='Enter')return;
    if(k.startsWith('Arrow')||k==='Space')e.preventDefault();
    if(e.repeat)return;
    if(r.kind==='bake'&&r.count<3){
      if(r.trial&&k==='Space'){perform('press');return;}
      const delta=(i?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight']).indexOf(k);
      if(delta!==-1){
        release();const n=delta*2-1;nudge(n);
        repeat=setInterval(()=>{if(current()?.axis?.[i]===(r.targets||dough)[r.count][i])release();else nudge(n);},
          (frame.elapsed||0)>=45000?420:210);
      }
    }
    if(r.kind==='sled'){
      if(i===r.switcher&&['ArrowLeft','ArrowRight'].includes(k))post('turn',{value:k==='ArrowLeft'?-1:1});
      if(i!==r.switcher&&k==='ArrowUp')go();
      if(i!==r.switcher&&k==='Space')perform('brake');
    }
  },true);
  window.addEventListener('keyup',e=>{if(panel.open&&e.code.startsWith('Arrow'))release();});
  $('ticketGames').onclick=$('prep').onclick=open;
  return {...yard,sync,receive,open,shut,
    invite(kind,trial){hard=trial;book.mode(hard);if(!street||!jobs.includes(kind))open();perform('start',kind);},
    stub(){yard.stub();if(f)book.ticket(f,state.town,state.notes.length===6&&!lost);},
    paint(now,dt,...rest){
      yard.paint(now,dt,...rest);
      townScene.paint(now);
      if(street)nearby();
      if(!panel.open)return;
      const m=gameAtStand();
      if(m?.expired&&$('choices').querySelector('[data-op=tile]'))redraw();
      if(current()?.kind==='stage'&&lastPulse!==frame.pulse){
        lastPulse=frame.pulse;
        for(const b of $('choices').querySelectorAll('[data-op=beat]'))b.classList.toggle('lit',+b.dataset.arg===lastPulse);
      }
      book.paint(current()??m,frame,game.view.reduce?0:now/1000);
    }};
}
