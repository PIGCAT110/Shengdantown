import {contact} from './path.js';

export const titles={hold:'牵手',hug:'抱一抱',five:'击掌',snow:'打雪仗',carry:'背你走'};
const labels={hold:'牵手散步',hug:'抱一抱',five:'击掌',snow:'打雪仗',carry:'背着你逛'};
const icons={
  duo:'<path d="M12 20C-6 10 5 0 12 7c7-7 18 3 0 13Z"/><path d="M4 5 2 2m18 3 2-3M3 18l-2 1m20-1 2 1"/>',
  hold:'<path d="m2 9 4-5 4 3 4-.5 8 7-4 5-3-1-3 2-8-7-2-4Zm10-2-4 4q1 2 4 0l1-1 5 5m-4-9 4-2 4 4-2 4"/>',
  hug:'<circle cx="8" cy="7" r="4"/><circle cx="16" cy="7" r="4"/><path d="M5 12c-4 2-4 6 0 8h14c4-2 4-6 0-8m-13 2 7 3 5-3"/>',
  five:'<path d="M5 21 2 11l3 1 2 3V6q3-2 3 1v14m9 0 3-10-3 1-2 3V6q-3-2-3 1v14M12 4V1m-4 2L6 1m10 2 2-2"/>',
  snow:'<circle cx="14" cy="10" r="7"/><path d="m3 14-2 2m6 0-5 5m9-2-2 2M11 9q0-2 3-3"/>',
  carry:'<circle cx="9" cy="6" r="4"/><circle cx="17" cy="9" r="3.5"/><path d="M7 10 4 17h6v4m-2-9 7 2 3 7M14 14l-3 2m4 1-1 4"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>';
const el=id=>document.getElementById(id);
export function pairMenu(game,seat,town,send){
  const {signal,gameBoard:g,view,p}=game;
  const tray=document.createElement('section');
  tray.id='forTwo';tray.hidden=true;
  tray.setAttribute('aria-label','双人互动');
  tray.innerHTML='<button class="pine" id="pairMenu">'+icon('duo')+'双人互动</button>'+
    '<div class="pine" id="duoSheet" hidden><div id="duoNote" role="status"></div><div id="duoChoices"></div></div>';
  el('ui').append(tray);
  const menu=el('pairMenu'),sheet=el('duoSheet'),words=el('duoNote'),buttons=el('duoChoices');
  const handle=document.querySelector('meta[name=t18-preview],meta[name=t19-preview],meta[name=t20-preview],meta[name=t21-preview],meta[name=t22-preview],meta[name=t23-preview],meta[name=t24-preview],meta[name=t25-preview],meta[name=t26-preview]')?.dataset['seat'+(1-seat)];
  const invite=handle&&document.createElement('a');
  if(invite){
    invite.id='pair-mate';invite.className='pine';
    invite.textContent=seat?'另开甲座 · 小满':'另开乙座 · 阿岚';
    invite.href='#return='+handle;invite.target='_blank';invite.rel='noopener';
    tray.append(invite);
  }
  let state=null,open=false,stamp,loading=false;
  menu.onclick=()=>{open=true;};
  function hide(){
    if(open)open=false;
  }
  function outside(e){if(open&&!tray.contains(e.target))hide();}
  document.addEventListener('pointerdown',outside,{signal});
  function ask(op,kind){if(!loading)send(op,kind);}
  function ready(t){
    return state&&t>=state.start&&state.release==null&&
      !state.shots?.some(q=>q.seat===seat&&t<q.start+1.46);
  }
  function update(s,t,live,waiting){
    state=s;loading=waiting;
    if(s)open=false;
    const active=s?.start!=null;
    const hidden=!!(g.open||g.onTrain||game.song.active||p.lift||p.ski||view.cinema||
      document.querySelector('dialog[open]')||!el('hello')?.hidden);
    tray.hidden=hidden||!live&&!s&&!invite;
    if(invite)invite.hidden=live||!!s;
    document.body.classList.toggle('togetherNow',active);
    if(!live||hidden)hide();
    const k=s?.kind,mine=s?.lead===seat,engaged=active&&s.release!=null&&t>=s.release;
    const canThrow=k==='snow'&&active&&ready(t),arrived=active&&t>=s.start+contact[k];
    let note='';
    if(open)note='邀请'+(el('partner').dataset.name||'同伴')+'一起…';
    else if(s&&!active){
      const act=k==='carry'?(mine?'背着同伴逛':'背你逛小镇'):labels[k];
      note=(mine?'等待回应 · ':k==='carry'?'同伴想':'同伴邀你')+act;
    }else if(active){
      note=engaged?(k==='carry'?'慢慢放下':k==='snow'?'拍拍雪':k==='five'?'太棒啦':'松开双手'):!arrived?'走近一点…':{
        five:'击掌！',hug:'抱一抱',hold:mine?'你来带路':'跟着同伴走',
        carry:mine?'背着同伴走':'坐稳啦',snow:'雪仗 · 移动可躲开'
      }[k];
    }
    if(note!==words.textContent)words.textContent=note;
    const next=[live,s?.ticket,k,active,engaged,canThrow,mine,open,arrived,loading].join('/');
    if(next===stamp)return;
    stamp=next;
    menu.hidden=!live||!!s||open;sheet.hidden=!s&&!open;
    tray.classList.toggle('choosing',open);
    const controls=[];
    function add(id,label,cb,art,primary=false,disabled=false){
      const b=document.createElement('button');b.id='pair-'+id;
      if(art)b.innerHTML=icon(art);
      b.append(document.createTextNode(label));b.onclick=cb;
      if(!label)b.setAttribute('aria-label','收起');
      b.disabled=disabled||loading;b.classList.toggle('gold',primary);controls.push(b);
    }
    if(open){
      for(const [id,label] of Object.entries(titles))add(id,label,()=>ask('invite',id),id);
      add('close','',hide,'close');
    }else if(s&&!active){
      if(!mine)add('accept','好呀',()=>ask('accept'),null,true);
      add('decline',mine?'撤回':'下次吧',()=>ask('decline'));
    }else if(active){
      if(k==='hold'&&arrived&&!engaged&&mine)add('swap','换你带路',()=>ask('swap'),null,true);
      if(k==='snow'&&!engaged)add('throw',canThrow?'扔雪球':'捏雪中',()=>ask('throw'),'snow',true,!canThrow);
      add('stop',k==='hold'?'松手':k==='carry'?(mine?'放下来':'下来'):'结束',()=>ask('stop'),null,false,engaged);
    }
    buttons.replaceChildren(...controls);
  }
  return {update,get expanded(){return !!state||open;},hide,
    choose(){if(!tray.hidden&&!state)open=true;},
    shortcut(t){if(state?.kind==='snow'&&state.start!=null&&ready(t))ask('throw');},
    close(){if(state)ask(state.start!=null?'stop':'decline');else hide();}};
}
