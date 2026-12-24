import {looks,profile,turnOf} from './rules.js';
import {icon} from '../visit/icons.js';
import {tickets} from './channel.js';
import {keys} from '../corner/score.js';

export const $=id=>document.getElementById(id);
const hat='<svg aria-hidden="true"><use href="#wool"/></svg>';
const messages={
  file:'请双击同目录的「启动雪松镇-T04.cmd」，由房间服务打开车站。',
  full:'两席已满。旅客暂时离开，座位也会保留。',
  denied:'这张回程票属于原来的浏览器，请用原浏览器返回。',
  missing:'没有找到这张车票，请检查邀请是否完整。',
  version:'车票版本不同，请重新载入页面。',
  profile:'请写 1～10 个字的昵称，去掉控制符和尖括号。',
  invalid:'这次操作没有生效，请再试一次。',
  replaced:'你的座位已在另一页打开。可关闭此页。',
  save:'这次未保存，请重试。',
  busy:'这条网络刚领了很多车票，请等一分钟再领。',
  checkpoint:'位置暂未保存，正在重试。',
  changed:'同伴先敲响了，已按车票上的顺序更新。',
  shareClosed:'房主已关闭邀请，请等房主重新开启后刷新页面。',
  paused:'两个人到齐才能继续，已确认的音都在。',
  turn:'请让同伴接着敲。',
  finished:'六个音已经齐了。',
  range:'回到铃架前再试一次。'
};
export const explain=code=>messages[code]||messages.invalid;
const online=typeof document!=='undefined'&&!!document.querySelector('meta[name=cedar-online]');
function coats(node,look){
  const select=i=>{
    look=i;
    for(const b of node.children)b.setAttribute('aria-pressed',String(+b.dataset.look===i));
  };
  for(const [i,name] of looks.entries()){
    const b=document.createElement('button');
    b.type='button';b.dataset.look=i;b.innerHTML=hat+name;b.onclick=()=>select(i);node.append(b);
  }
  select(look);
  return {select,get value(){return look;}};
}
export function boarding(link){
  if(typeof __RECITAL__!=='undefined'&&__RECITAL__)document.body.classList.add('snowStory');
  const guest=link.guest,wardrobe=coats($('outfits'),+guest);
  const note=$('boardingNotice');
  if(online)note.insertAdjacentHTML('afterend','<small style="display:block;text-align:center;font-size:12px;line-height:1.5;color:#725139">昵称、信件和小镇保存在云端，请勿填写敏感信息。<br>回程票仅保存在此浏览器，请勿清除站点数据。</small>');
  const remote=!!document.querySelector('meta[name=guest-only]');
  const home=!remote&&!guest&&typeof __RECITAL__!=='undefined'&&__RECITAL__&&!document.querySelector('meta[name=t26-preview]');
  let joinFree=false;
  if(home){
    $('boarding').classList.add('choice');
    $('enter').insertAdjacentHTML('afterend','<button type="submit" formnovalidate id="freeBuild" class="primary">'+icon('hammer')+'自由建造</button>');
    $('freeBuild').insertAdjacentHTML('afterend','<button type="submit" formnovalidate id="soloFair">✦　单人小游戏</button>');
    $('nickname').placeholder='单人游玩或建造可留空';
  }
  $('begin').hidden=true;
  $('passType').textContent=guest?'第二座 · 受邀入站':'双人车票';
  $('seatLabel').textContent=guest?'第二位旅客':'第一位旅客';
  $('vacancy').hidden=guest||home;
  $('enter').textContent=guest?'到站会合':'领取双人车票';
  $('begin').onsubmit=e=>{
    e.preventDefault();
    const alone=home&&e.submitter?.id==='soloFair';
    const free=alone||home&&e.submitter?.id==='freeBuild',name=$('nickname').value.trim();
    const choice=profile({name:name||(free?'小满':joinFree?'阿岚':''),look:wardrobe.value});
    if(free&&choice)choice.free=true;
    if(!choice){note.textContent=explain('profile');$('nickname').focus();return;}
    if(!guest&&e.submitter?.id==='practice')choice.sample=true;
    if($('enter').disabled)return;
    $('enter').disabled=true;
    if(home){$('soloFair').disabled=$('freeBuild').disabled=true;if(alone)$('soloFair').dataset.open='1';}
    link.claim(choice);note.textContent=alone?'正在点亮集市…':free||joinFree?'正在打开建造木箱…':'正在核对座位…';
  };
  function list(){
    $('returns').replaceChildren();
    for(const t of tickets()){
      const a=document.createElement('a');
      a.href='#return='+t.handle;a.textContent=(t.claim?'重试入座':'回到车站')+' · '+t.name+'　'+(t.seat?'乙':'甲')+'座';
      if(t.free){
        a.className='savedTown';
        a.textContent='继续建造 · '+t.name+' · '+(t.seat?'乙':'甲')+'座';
        const time=document.createElement('small');
        time.textContent=new Date(t.used).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
        a.append(time);
      }
      if(location.hash===a.hash)a.onclick=()=>location.reload();
      $('returns').append(a);
    }
  }
  return {
    open(free){
      $('begin').hidden=false;
      if(remote&&!guest){
        $('begin').hidden=true;$('passType').textContent='自由建造';
        note.textContent='请打开好友发送的完整邀请，或用下方的回程票继续建造。';list();return;
      }
      if(guest&&free){
        joinFree=true;
        $('passType').textContent='自由建造 · 好友邀请';
        $('nickname').required=false;$('nickname').placeholder='输入昵称，或直接加入';
        $('enter').textContent='加入建造';note.textContent='一起布置这座小镇，改动会自动保存。';
        return;
      }
      if(home){
        $('seatLabel').textContent='旅客昵称';$('passType').textContent='选择你的旅程';
        note.textContent='自由建造可单人开始，随时邀请好友。';
        list();return;
      }
      note.textContent=guest?'各敲三下，给这趟车留一段旋律。':'领票后，你可以邀请另一位旅客。';
      if(!guest)list();
    },
    fail(code){
      $('passType').textContent=code==='full'?'两席已满':'车票提示';
      $('begin').hidden=true;note.textContent=code==='file'&&document.body.classList.contains('district')?
        '请双击同目录的「启动雪松镇-'+(typeof __RECITAL__!=='undefined'&&__RECITAL__?'T31':typeof __RINK__!=='undefined'&&__RINK__?'T25':typeof __RIDGE__!=='undefined'&&__RIDGE__?'T24':typeof __FROST__!=='undefined'&&__FROST__?'T23':typeof __HEARTH__!=='undefined'&&__HEARTH__?'T22':typeof __SOLSTICE__!=='undefined'&&__SOLSTICE__?'T21':typeof __NOEL__!=='undefined'&&__NOEL__?'T20':typeof __CLAY__!=='undefined'&&__CLAY__?'T19':typeof __TOGETHER__!=='undefined'&&__TOGETHER__?'T18':typeof __PLAY__!=='undefined'&&__PLAY__?'T17':typeof __LIFE__!=='undefined'&&__LIFE__?'T16':typeof __ADVENT__!=='undefined'&&__ADVENT__?'T15':document.body.classList.contains('polish')?'T13':document.body.classList.contains('fair')?'T12':document.body.classList.contains('keepsake')?'T11':document.body.classList.contains('reveal')?'T10':document.body.classList.contains('ride')?'T09':document.body.classList.contains('eve')?'T08':document.body.classList.contains('memories')?'T07':document.body.classList.contains('festival')?'T06':'T05')+'.cmd」，由房间服务打开车站。':explain(code);
      if(code!=='file'){$('fresh').hidden=false;list();}
    },
    loading(){ $('boarding').hidden=true; },
    lost(){note.textContent='车站暂时离线，正在重试…';}
  };
}
function holes(node,state){
  node.replaceChildren();
  for(let i=0;i<6;i++){
    const n=state.notes[i],el=document.createElement('span');
    if(node.id==='roll'&&i%3===0&&n){
      const initial=document.createElement('small');initial.textContent=n.seat?'乙':'甲';
      initial.style.marginLeft=i?'8px':'0';node.append(initial);
    }
    el.dataset.seq=i+1;
    el.className='pit';
    if(n){
      el.classList.add('filled');el.classList.toggle('green',!!state.players[n.seat].look);
      el.textContent=keys[n.bell];el.title=(n.seat?'乙':'甲')+'座'+(n.cat?' · 小橘代敲':'');
    }
    node.append(el);
  }
}
function nextText(state,seat,offline,pending,cat){
  const count=state.notes.length,turn=turnOf(state.notes);
  if(offline)return '离线散步 · 合奏暂停';
  if(pending)return '等车站确认…';
  if(state.phase==='ticket')return '六音齐了 · 翻开车票';
  if(state.phase==='wait')return '等候时可试音';
  if(state.phase==='pause')return state.players[1-seat]?.live?'正在会合':'等同伴回来';
  if(cat)return '小橘在帮你敲铃';
  if(turn===null)return '谁先敲，谁先奏三音';
  return (turn===seat?'轮到你':'等同伴')+' · 还差 '+(3-count%3)+' 音';
}

export function ticket(link,actions){
  $('ui').append($('hud').content.cloneNode(true));
  $('panel').append($('boardingStub').content.cloneNode(true));
  $('ticket').setAttribute('aria-label','双人车票与地点');
  const picker=coats($('newCoats'),0);
  let current,seat,offline,privateOnly=false;
  let lan='',networkNote='';
  const panel=$('panel'),say=text=>$('receipt').textContent=text;
  if(document.body.classList.contains('eve')){
    // Keep the two seats visible together for the shared performance.
    $('another').onclick=e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const w=Math.max(420,Math.round(screen.availWidth/2)-20);
      const other=window.open('','_blank','popup,width='+w+',height='+Math.min(820,screen.availHeight-90)+',left='+(screen.availWidth-w));
      if(!other)return;
      e.preventDefault();other.opener=null;other.location.replace($('another').href);
    };
  }
  $('progress').onclick=actions.open;
  $('assist').onclick=()=>current.phase==='wait'?actions.open():current.phase==='ticket'?actions.replay():actions.help();
  $('partner').onclick=actions.face;
  $('linkState').onclick=()=>{if(offline)link.retry();};
  $('toBell').onclick=()=>{panel.close();actions.place(10);};
  $('callCat').onclick=()=>{panel.close();actions.cat();};
  $('placesMenu').onclick=()=>{panel.close();actions.places();};
  $('replay').onclick=()=>{panel.close();actions.replay();};
  $('tailor').onclick=()=>{
    $('dressing').hidden=!$('dressing').hidden;
    if(!$('dressing').hidden)picker.select(current.players[seat].look);
    $('wear').scrollIntoView({block:'nearest'});
  };
  $('wear').onclick=()=>actions.dress(picker.value);
  function sharing(m){
    if(online){
      $('copyInvite').textContent='复制好友邀请链接';
      $('shareHelp').textContent=current.players[1]?'好友座位已保留，请用原浏览器回访。':'将邀请私发给一位好友。对方用浏览器打开，点「加入建造」。';
      $('manualLink').hidden=true;
      return;
    }
    lan=m?.origin||'';networkNote=m?.error||'';
    if($('lanInvite')){
      $('lanInvite').disabled=false;
      $('share').hidden=!!current.players[1]?.live&&!lan;
      $('lanInvite').textContent=lan?'关闭局域网邀请':'开启局域网邀请';
      $('copyInvite').textContent=lan?'复制好友邀请链接':'复制本机链接';
      $('manualLink').hidden=true;
      const occupied=!!current.players[1];
      const help=lan?
        (occupied?'座位已保留。请好友用原浏览器打开链接。关闭邀请会断开局域网连接。':'把链接发给同一 Wi-Fi 或局域网的好友，保持本页开启。仅限一位好友。'):
        (occupied?'座位已保留。请好友用上次的浏览器回来。':'同一台电脑可另开一窗。好友用其他设备时，请先开启局域网邀请。');
      $('shareHelp').textContent=networkNote||help;
    }
  }
  function freeTicket(){
    const mate=current.players[1-seat],editing=document.body.classList.contains('building');
    $('heading').textContent='自由建造';
    $('roll').hidden=true;
    $('share').hidden=!!seat||!!mate?.live&&!lan;
    const saved=mate&&!seat&&tickets().find(t=>t.free&&t.seat===1&&link.link.endsWith('#invite='+t.room));
    $('another').href=saved?'#return='+saved.handle:link.link;
    $('another').hidden=!!mate&&!saved||!!mate?.live;
    if(saved)$('another').textContent='在本机重新打开好友座位 ↗';
    $('ticketBuild').textContent=editing?'继续建造':'打开建造木箱';
    if(!online&&!seat&&!$('lanInvite')){
      $('copyInvite').insertAdjacentHTML('beforebegin','<button type="button" id="lanInvite" class="primary">开启局域网邀请</button>');
      $('lanInvite').onclick=()=>{
        if(link.send({type:'sharing',enabled:!lan}))$('lanInvite').disabled=true;
        else say('连接恢复后再邀请好友。');
      };
    }
    sharing({origin:lan,error:networkNote});
    say(privateOnly?'请保持本页打开，浏览器未能保存回程票。':'布置自动保存。回到首页，点「继续建造」就能回来。');
  }
  $('copyInvite').onclick=async()=>{
    if(current.players[1]&&!current.town?.free)return;
    const url=lan?link.link.replace(location.origin,lan):link.link;
    try{
      await navigator.clipboard.writeText(url);
      $('copyInvite').textContent='邀请已复制';
    }catch{
      const input=$('manualLink');input.hidden=false;input.value=url;input.select();
      say('选中上方地址，长按或按 Ctrl+C 复制。');
    }
  };
  function status(text){
    $('linkState').hidden=!text;$('linkState').textContent=text;
    if(panel.open&&!$('stub').hidden&&text)say(text);
  }
  function show(){
    const done=current.phase==='ticket';
    $('heading').textContent=done?'平安夜筹备 · 0 / 3':'双人车票';
    $('share').hidden=!!current.players[1]||!!seat;
    $('another').href=$('share').hidden?'#':link.link;
    $('manualLink').hidden=true;$('manualLink').value='';
    $('copyInvite').textContent='复制第二座邀请';
    $('stamps').hidden=$('replay').hidden=!done;
    $('dressing').hidden=true;
    if(current.town?.free)return freeTicket();
    if(privateOnly)say('浏览器未能保留回程票，请保持本页打开。');
    else if(done)say('六音已经记在车票上。三枚印章留待后续旅程。');
    else say('回访时，用这台设备的同一浏览器打开车站。');
  }
  return {
    show,status,say,sharing,
    draw(state,me,options){
      current=state;seat=me;offline=options.offline;privateOnly=!options.kept;
      const {notes,players,phase}=state;
      const turn=turnOf(notes);
      const title=nextText(state,seat,offline,options.pending,options.cat);
      const label=$('whosNext');label.replaceChildren();
      if(phase==='duet'&&turn===seat)label.innerHTML='<svg aria-hidden="true"><use href="#mitt"/></svg>';
      label.append(document.createTextNode(title));
      holes($('punch'),state);holes($('roll'),state);
      $('assist').hidden=offline||phase==='pause'||(phase==='duet'&&turn!==null&&turn!==seat);
      $('assist').disabled=!!options.pending;
      $('assist').querySelector('span').textContent=phase==='wait'?'邀请同伴':phase==='ticket'?'再听六音':options.cat?'停下':'请猫代敲';
      $('assist').querySelector('svg').style.display=phase==='duet'?'':'none';
      $('ticket').querySelector('small').textContent=phase==='free'?'自由建造':phase==='ticket'?'筹备 0/3':phase==='wait'?'邀请同伴':notes.length+' / 6 音';
      $('duoSeats').replaceChildren();
      players.forEach((p,i)=>{
        const row=document.createElement('div');
        row.className='passenger';row.dataset.look=p?.look??1;
        row.innerHTML=hat+'<small>'+(i?'乙':'甲')+'座</small><strong></strong><small></small>';
        row.querySelector('strong').textContent=p?p.name+(i===me?' · 你':''):'留给同伴';
        row.lastElementChild.textContent=p?(phase==='free'?(offline||!p.live?'暂离':'在线'):offline||!p.live?'候车中':notes.filter(n=>n.seat===i).length+' / 3 音'):'空座';
        $('duoSeats').append(row);
      });
      if(phase==='free'){
        if(panel.open&&!$('stub').hidden&&$('share').hidden!==!!(seat||players[1]?.live&&!lan))show();
      }else if((players[1]&&!$('share').hidden)||(phase==='ticket'&&!$('stub').hidden&&$('stamps').hidden))show();
      $('wear').disabled=offline||!!options.pending;
      if(phase==='ticket')$('replay').hidden=false;
    },
    glow(seq){
      for(const node of [$('punch'),$('roll')])for(const b of node.children)b.classList.toggle('playing',+b.dataset.seq===seq);
    }
  };
}
