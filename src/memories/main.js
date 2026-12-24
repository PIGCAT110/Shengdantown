import {townExtension} from '../duet/main.js';
import {randomKey} from '../duet/channel.js';
import {celebrate} from '../festival/main.js';
import {iceAt} from '../corner/locomotion.js';
import {captions,messages,suggestion,stops} from './rules.js';
import {mount,$,mat,cameraPage,postPage,albumPage,drawLine,seal} from './book.js';
import {darkroom} from './darkroom.js';
import {streetMemories} from './scene.js';

if(!document.body.classList.contains('eve'))townExtension(remember);
export function remember(context){
  const {game,link,seat:i,quiet,walk}=context;
  const parent=celebrate(context),street=streetMemories(game),book=mount();
  let state,offline=false,tab='lens',kind='snow',pose=0,points=[],selected=null;
  let current=null,waiting=null,arriving=false,drawAt=0,incoming=false,request=null,iceTimer;
  const print=darkroom(game),draft={target:'station',body:'',photo:null};
  const m=()=>state.memories;
  const address=()=>stops(state.town,state.festival,m());
  const inFrame=()=>state.players.map((p,j)=>j===i?game.p:p.pose);
  function tell(msg){
    if(!book.open&&msg)return game.toast(msg);
    $('bookAlert').hidden=!msg;$('bookAlert').textContent=msg;
  }
  function send(op,args={}){
    const id=randomKey();
    if(offline||!link.send({type:'memories',id,op,pair:state.pair,...args})){
      tell('等连接恢复后再试');return;
    }
    return id;
  }
  function close(){
    clearTimeout(iceTimer);
    book.close();$('leaf').replaceChildren();$('mount').replaceChildren();
    game.gameBoard.clear();game.gameBoard.open=false;
    tell('');
  }
  function open(where){
    if(offline||!m()||state.notes.length!==6||parent.editing()||state.festival.active)return;
    quiet();$('panel').close();
    if($('market').open)parent.shut();
    game.gameBoard.clear();game.gameBoard.open=true;
    if(!book.open)book.showModal();
    tab=where||'lens';incoming=tab==='post'&&!!state.pocket.inbox;
    if(m().invite)kind=m().invite.kind;
    else if(tab==='lens'&&iceAt(game.p.x,game.p.z)>.58)kind='ice';
    else if(tab==='lens'&&m().perch&&game.placeId()===5)kind='cat';
    if(tab==='album'&&!selected)selected=m().photos.at(-1).id;
    tell('');book.scrollTop=0;draw();
  }
  async function capture(photo){
    const target=$('exposure'),button=book.querySelector('[data-do=download]');
    if(button)button.disabled=true;
    try{
      const src=await print(photo);
      if(!target.isConnected)return;
      target.src=src;await target.decode();
      if(!target.isConnected)return;
      target.hidden=false;
      if(button)button.disabled=false;
    }catch(e){
      if(!target.isConnected)return;
      tell('相机暂时没有对焦。重开相册再试。');
      console.error(e);
    }
  }
  function preview(){
    const seat=m().invite?.from;
    const poses=[0,0];poses[i]=pose;if(seat!=null)poses[seat]=m().invite.pose;
    const anchor=kind==='cocoa'?state.town.items.find(o=>o.kind==='cocoa'&&o.opened&&!o.packed)?.id:kind==='cat'?m().perch?.[2]:kind;
    if(!anchor||kind==='ice'&&(!points.length||!inFrame().every(p=>iceAt(p.x,p.z)>.58)))return null;
    return {kind,poses,anchor,looks:state.players.map(p=>p.look),pot:m().pot,
      items:kind==='cat'||kind==='cocoa'?state.town.items.filter(o=>!o.packed):[],route:kind==='snow'?state.festival.route:[],
      points:kind==='ice'?points:[],feet:kind==='ice'?inFrame().map(({x,z,face})=>({x,z,face})):[]};
  }
  function develop(id,foot){
    const j=m().photos.findIndex(a=>a.id===id),o=m().photos[j];
    if(!o){$('mount').innerHTML=seal();return;}
    $('mount').innerHTML=mat(captions[o.kind],foot||'雪松镇　/　No. '+String(j+1).padStart(2,'0'));
    if(current?.id===id)capture(current);
    else if(request!==id&&send('photo',{photo:id}))request=id;
  }
  function count(){
    if(!$('letters'))return;
    const n=Array.from(draft.body).length;
    $('letters').textContent=n+' / 80';
    book.querySelector('[data-do=post]').disabled=n>80||!draft.photo&&!draft.body.trim();
  }
  function draw(){
    if(!book.open)return;
    const leaf=$('leaf'),mount=$('mount'),memos=m();
    for(const b of book.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(tab===b.dataset.tab));
    book.dataset.page=tab;
    if(tab==='lens'){
      if(memos.invite)kind=memos.invite.kind;
      leaf.innerHTML=cameraPage(state,i,kind,pose,points);
      const scene=preview();
      if(scene){
        mount.innerHTML=mat(captions[kind],'取景中　·　'+(i?'乙':'甲')+'座');
        capture(scene);
      }else{
        const sample=memos.photos.find(o=>o.kind==='opening')||memos.photos[0];
        develop(sample.id,'相册　·　赠照');
      }
    }else if(tab==='album'){
      selected??=memos.photos.at(-1).id;
      const photo=current?.id===selected?current:null;
      leaf.innerHTML=albumPage(memos,selected,photo);develop(selected);
      drawAt=game.clock();
      leaf.querySelector('.prints .inked')?.scrollIntoView({block:'nearest'});
    }else{
      const active=document.activeElement,focus=active?.id,from=active?.selectionStart,to=active?.selectionEnd;
      const {out,inbox}=state.pocket;
      const item=address().find(o=>o.id===draft.target);
      if(!item){
        draft.target='station';tell('原来的物件收起来了。请重新确认藏信处。');
      }
      leaf.innerHTML=postPage(state,i,draft,incoming);
      const photo=incoming?inbox?.photo:out?.status==='sent'?out.photo:draft.photo;
      if(photo)develop(photo,'随信相片');else mount.innerHTML=seal();
      count();
      if(focus==='noteText'&&$(focus)){$(focus).focus({preventScroll:true});$(focus).setSelectionRange(from,to);}
      for(const b of leaf.querySelectorAll('button'))if(waiting)b.disabled=true;
    }
  }
  function sync(next,lost){
    const old=state,wasLost=offline,prior=old?.memories;
    state=next;offline=lost;
    if(lost){
      if(book.open)close();
      waiting=request=null;
    }
    if(book.open&&next.festival.active)close();
    parent.sync(next,lost);
    if(!m())return;
    street.update(next);
    const enabled=state.notes.length===6&&!lost;
    $('ticketScrap').hidden=!enabled;
    if(!enabled)return;
    if(next.players[i].live&&(!prior||old.notes.length!==6||wasLost||!old.players[i].live||old.keepsake?.town!==next.keepsake?.town))send('tracks');
    const invite=m().invite,more=prior&&m().photos.length>prior.photos.length;
    const offer=invite&&invite.from!==i,newMail=next.festival.stamps.length>=2&&!next.pocket.out&&next.pocket.phase==='day';
    $('scrap').classList.toggle('call',!!offer||newMail);
    $('scrap').querySelector('span').textContent=offer?'来合影':newMail?'回忆 · 信':'回忆';
    $('ticketScrap').textContent=offer?'同伴邀你合影':newMail?'打开回忆册 · 邮差在等你':'打开回忆册';
    $('marketScrap').hidden=!!next.festival.offer;
    if(next.festival.stamps.length>=2&&old?.festival.stamps.length<2){
      document.querySelector('[data-time="1"]').click();
    }
    if(offer&&invite.key!==prior?.invite?.key){
      if(book.open&&tab==='lens')kind=invite.kind;
      tell('同伴邀请你拍「'+captions[invite.kind]+'」 · 点合影查看');
    }
    if(m().perch&&!prior?.perch&&old&&next.town.version!==old.town.version){
      kind='cat';game.toast('小橘坐上长椅了 · 收工后点「回忆」合影');
    }
    if(prior?.invite&&!invite&&!more&&book.open&&tab==='lens')tell('邀请已收回，随时可以再拍。');
    if(more){
      const photo=m().photos.at(-1);selected=photo.id;
      if(['cat','snow','ice','cocoa'].includes(photo.kind)){
        game.sound.chime(2);
        if(book.open&&tab==='lens'){
          tab='album';tell('两人已入镜，照片收进相册了。');
          if(!game.view.reduce)$('mount').animate([{opacity:.23},{opacity:1}],{duration:540});
        }else tell('合影已收进回忆册');
      }
    }
    if(book.open&&old!==next)draw();
  }
  function receive(msg){
    if(msg.type!=='memories'){
      parent.receive(msg);
      if(arriving&&msg.type==='arrival'){arriving=false;game.change('first');game.view.look.first=.159;}
      return;
    }
    if(msg.ack===waiting)waiting=null;
    if(msg.arrival){
      if(book.open)close();
      walk.restore(msg.arrival);game.change('follow');game.toast('到了 · 回忆册里可以拆信');return;
    }
    if(msg.error){request=null;tell(msg.error);draw();return;}
    if(msg.pocket){
      state.pocket=msg.pocket;
      if(['sent','skip'].includes(msg.pocket.out?.status)&&!incoming)Object.assign(draft,{target:'station',body:'',photo:null});
      if(msg.pocket.out?.status==='skip')tell('已跳过。点灯前都可以回来。');
      sync(state,false);draw();return;
    }
    if(msg.photo){
      if(msg.photo.id!==request)return;
      request=null;current=msg.photo;
      if(book.open)draw();
    }
    if(msg.points||msg.point){
      if(msg.points)points=msg.points;
      else {points.push(msg.point);if(points.length>512)points.shift();}
      street.trace(points);
      if(book.open&&tab==='lens'&&kind==='ice'){
        // Avoid developing a full-resolution photo at every skate sample.
        clearTimeout(iceTimer);
        iceTimer=setTimeout(()=>{if(tab==='lens'&&kind==='ice')draw();},250);
      }
    }
  }
  function visit(){
    close();
    if(kind==='cocoa'){
      const o=state.town.items.find(a=>a.kind==='cocoa'&&!a.packed);
      if(o)parent.send('visit',{item:o.id,v:o.v});
      return;
    }
    if(kind==='cat'){
      const o=game.p.perch;
      if(o){arriving=true;parent.send('visit',{item:o.id,v:o.v});}
      return;
    }
    game.place(kind==='ice'?11:17);
    game.change(kind==='ice'?'follow':'first');
  }
  function post(op){
    if(waiting)return;
    const a=address().find(o=>o.id===draft.target);
    waiting=send(op,op==='post'?{...draft,v:a?.v}:{});
    if(waiting)draw();
  }
  function doIt(op,arg){
    tell('');
    const invite=m().invite;
    switch(op){
      case 'close':return close();
      case 'visit':return visit();
      case 'build':close();return parent.start();
      case 'work':close();return parent.open();
      case 'near':{
        const o=suggestion(state.town.items,inFrame());
        if(!o)return tell('周围太挤了。移开一件，或自己从木箱里摆一摆。');
        close();return parent.preview(o.kind,o);
      }
      case 'place':kind=arg;break;
      case 'pot':return send('pot',{choice:+arg,previous:m().pot});
      case 'face':pose=+arg;break;
      case 'clear':return send('clear');
      case 'cancel':return send('cancel',{key:invite?.key});
      case 'invite':case 'pose':
        walk.send(performance.now(),true);
        return send(op,{key:invite?.key,kind,pose});
      case 'see':selected=arg;break;
      case 'download':{
        const a=document.createElement('a');
        a.download='雪松镇-'+captions[current.kind]+'.jpg';
        a.href=$('exposure').src;a.click();return;
      }
      case 'attach':
        if(state.pocket.out?.status==='sent'||state.pocket.out?.status==='read')return tell('这封信已寄出，照片留在相册里。');
        draft.photo=selected;incoming=false;tab='post';break;
      case 'joke':draft.body=messages[+arg];break;
      case 'in':incoming=true;break;
      case 'out':incoming=false;break;
      case 'lead':return send('lead');
      case 'skip':case 'post':case 'delegate':case 'guide':case 'read':return post(op);
    }
    draw();
  }
  $('ticketScrap').onclick=$('scrap').onclick=()=>open('lens');
  $('marketScrap').onclick=()=>open(state.pocket.inbox||state.pocket.phase==='day'&&state.festival.stamps.length>=2&&!state.pocket.out?'post':'lens');
  book.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    if(b.dataset.tab)return open(b.dataset.tab);
    doIt(b.dataset.do,b.dataset.value);
  });
  book.addEventListener('input',e=>{
    if(e.target.id==='noteText'){
      draft.body=e.target.value;count();
      for(const b of book.querySelectorAll('[data-do=joke]'))b.classList.toggle('inked',draft.body===messages[+b.dataset.value]);
    }
  });
  book.addEventListener('change',e=>{
    if(e.target.id==='to')draft.target=e.target.value;
    if(e.target.id==='gift'){draft.photo=e.target.value||null;draw();}
  });
  window.addEventListener('keydown',e=>{if(book.open)e.stopImmediatePropagation();},true);
  book.addEventListener('cancel',e=>{e.preventDefault();close();});
  return {...parent,sync,receive,openBook:open,closeBook:close,print,
    paint(...args){
      parent.paint(...args);street.paint();
      if(!book.open||tab!=='album'||!current?.points)return;
      const canvas=$('iceTape');
      if(canvas)drawLine(canvas,current,game.view.reduce?1:Math.min(1,((game.clock()-drawAt)%5)/3.5));
    }};
}
