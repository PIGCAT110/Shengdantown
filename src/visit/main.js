import * as T from 'three';
import {buildings,scale,clamp} from '../world.js';
import {spots,partnerAt,inside,previewError} from './layout.js';
import {floorAt,townLevel} from './camera.js';
import {stage} from './stage.js';
import {controls} from './input.js';
import {pair} from './pair.js';
import {decorate,icon} from './icons.js';
import {badges} from './badges.js';

const $=id=>document.getElementById(id);
const labels={first:'第一人称',follow:'近跟',map:'斜俯视'};
const waves=['来这里','等等我','好呀','真好看'];
const btn=(name,text,hot=false)=>'<button data-do="'+name+'"'+(hot?' class="primary"':'')+'>'+text+'</button>';
const grid=(...buttons)=>'<div class="grid">'+buttons.join('')+'</div>';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const otherMode=mode=>mode==='first'?'follow':'first';

function start(){
  decorate();
  const life=new AbortController(),{signal}=life;
  const canvas=$('town'),panel=$('panel'),content=$('content');
  const second=location.hash==='#aran'&&!!window.opener;
  const peerName=second?'小满':'阿岚',mine=second?'阿岚':'小满';
  const a=spots[0],b=partnerAt(a);
  const p={x:a.x,z:a.z,face:0,step:0,moving:false};
  const friend={...b,step:0,moving:false};
  if(second){Object.assign(friend,p);Object.assign(p,b);}
  const {view,render,resize,renderer,scene,me,other}=stage(canvas,p,friend,second);
  const badgesAt=badges(view,p,friend,peerName);
  const settingsKey='cedar-t02-'+mine;
  let sound=false,volume=.45,large=false,audio,sheet='',photo=false,shot=false;
  let toastTimer,agreed=false,waiting=false,pending=0,shownInvite=0;
  let flag=null,draft=null,previous=0,frames=0,raf=0,lastLabel='',lastAct='',lastTime=0;
  let startYaw=p.face,startTilt=.035;
  function note(message){
    clearTimeout(toastTimer);$('note').textContent=message;$('note').hidden=false;
    toastTimer=setTimeout(()=>$('note').hidden=true,2280);
  }
  function remember(){
    try{
      sessionStorage.setItem(settingsKey,JSON.stringify({
        mode:view.high?view.saved:view.mode,reduce:view.reduce,large,volume,sound
      }));
    }catch{ /* file: storage may be disabled. The live view still works. */ }
  }
  function ring(){
    if(!sound||volume===0||!window.AudioContext)return;
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume();
    const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
    osc.frequency.value=659;osc.connect(gain).connect(audio.destination);
    gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.09*volume+.001,t+.009);
    gain.gain.exponentialRampToValueAtTime(.001,t+.18);
    osc.start(t);osc.stop(t+.2);
  }
  function poseFriend(spot){
    const next=partnerAt(spot);
    if(innerWidth<innerHeight*.7){
      const u=spot.x+(next.x-spot.x)*.45+Math.sin(spot.yaw)*1.95;
      const v=spot.z+(next.z-spot.z)*.45-Math.cos(spot.yaw)*1.95;
      if(!previewError(u,v))Object.assign(next,{x:u,z:v,face:Math.atan2(spot.x-u,v-spot.z)});
    }
    Object.assign(friend,next,{step:0,moving:false});
  }
  view.place({...p,yaw:p.face,tilt:startTilt});
  if(!second)poseFriend(a);
  try{
    const prefs=JSON.parse(sessionStorage.getItem(settingsKey)||'{}');
    if(prefs.mode==='follow')view.mode='follow';
    if(typeof prefs.reduce==='boolean')view.reduce=prefs.reduce;
    if(Number.isFinite(prefs.volume))volume=clamp(prefs.volume,0,1);
    sound=!!prefs.sound;large=!!prefs.large;
  }catch{ /* Optional session preferences. */ }
  const link=pair({player:p,friend,second,signal,receive});
  const input=controls({canvas,stick:$('stick'),view,player:p,dialog:panel,action,
    place,preview,photo:()=>photo,refresh,signal});
  function receive(kind,value){
    if(kind==='invite'){
      pending=value;note(peerName+' 邀你过去，点名字回应');
    }else if(kind==='reply'){
      waiting=false;agreed=value;
      note(peerName+(value?' 接受了邀约':' 想再逛一会儿'));
    }else if(kind==='wave')note(peerName+'说「'+waves[value]+'」');
    else {
      agreed=waiting=false;pending=0;
      if(sheet==='invitation'||sheet==='ticket')close();
      note(kind==='connected'?'本机双窗已连接':'另一窗口已离开');
    }
    refresh();
  }
  function close(){
    if(panel.open)panel.close();
    sheet='';input.clear();canvas.focus({preventScroll:true});
  }
  function open(type,title,html){
    input.clear();sheet=type;
    $('note').hidden=true;$('heading').textContent=title;
    content.innerHTML=html;
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;$('close').focus({preventScroll:true});
  }
  function ticket(){
    const linkButton=link.live?'<small>本机双窗 · '+mine+' 与 '+peerName+'</small>':
      (second?'<small>请从主窗口重新打开双窗试走。</small>':btn('pair','打开双窗试走'));
    open('ticket','平安夜筹备　0/3',
      '<div class="stamps"><span>温暖</span><span>欢乐</span><span>星光</span></div>'+
      '<p>共享卡 0 张　·　'+(link.live?'在同一台电脑上散步':'本机试走，印章暂未开放')+'</p>'+
      btn('invite',pending?'回应'+peerName+'的邀约':link.live?waiting?'已发出，等对方回应':'邀请'+peerName+'来这里':'体验'+peerName+'的邀约',true)+
      grid(btn('location','选个地点'),btn('face','看向'+peerName))+linkButton);
    if(link.live&&waiting&&!pending)content.querySelector('[data-do=invite]').disabled=true;
  }
  function invite(){
    if(pending||!link.live){
      shownInvite=pending;
      open('invitation',peerName+'的邀约',
        (link.live?'<p>「来我这边看看？」</p><small>接受后可以点车票看向同伴。</small>':
          '<p>「一起去湖畔散步吧？」</p><small>本机示例 · 接受后可从地点菜单前往湖畔长椅。</small>')+
        grid(btn('decline','先逛逛'),btn('accept','接受邀请',true)));
    }else{
      if(waiting)return;
      link.invite();waiting=true;close();note('已邀请'+peerName);
    }
  }
  function settings(){
    open('settings','旅行设置',
      grid(...['first','follow','map'].map(k=>btn(k,labels[k],view.mode===k)),btn('help','操作说明'))+
      '<label>减少动态<input id="reduce" type="checkbox" '+(view.reduce?'checked':'')+'></label>'+
      '<label>放大正文<input id="large" type="checkbox" '+(large?'checked':'')+'></label>'+
      '<label>按键音量<input id="volume" aria-label="按键音量" type="range" value="'+Math.round(volume*100)+'" min="0" max="100"></label>'+
      grid(btn('sound',sound?'关闭按键音':'开启按键音'),btn('home','回到车站'))+
      '<small>本机试镜 · '+mine+'　｜　'+(link.live?'双窗已连接':'点车票可体验邀约')+'</small>');
  }
  content.oninput=({target})=>{
    if(target.id==='reduce')view.reduce=target.checked;
    if(target.id==='large')large=target.checked;
    if(target.id==='volume'){volume=+target.value/100;sound=volume>0;}
    refresh();remember();
    if(target.id==='volume')content.querySelector('[data-do=sound]').textContent=sound?'关闭按键音':'开启按键音';
  };
  function locations(){
    open('places','去哪里走走？','<div class="grid places">'+spots.map((s,i)=>
      btn('spot-'+i,s.name,dist(s,p)<1)).join('')+'</div>'+
      '<small>点地点直接到达。小屋朝南开门，沿花园小巷向西可以到门前。</small>');
  }
  function travel(i){
    const s=spots[i];close();draft=null;
    if(view.high)view.mode=view.saved;
    Object.assign(p,{x:s.x,z:s.z,face:s.yaw,moving:false,step:0});
    startYaw=s.yaw;startTilt=s.tilt;view.place(s);
    if(!link.live)poseFriend(s);
    refresh();
  }
  function setMode(mode){
    if(mode===view.mode){close();return;}
    close();input.clear();
    if(mode==='map'){
      const tx=p.x+Math.sin(view.yaw)*5.4-Math.cos(view.yaw)*3.9;
      const tz=p.z-Math.cos(view.yaw)*5.4-Math.sin(view.yaw)*3.9;
      draft={x:tx,z:tz,yaw:0,draft:true,error:previewError(tx,tz)};
    }else draft=null;
    view.switchTo(mode);
    refresh();remember();
  }
  function preview(){
    return draft?view.project(draft.x,floorAt(draft.x,draft.z)+.85,draft.z):null;
  }
  function place(x,y){
    const spot=view.groundPoint(x,y);
    if(!spot)return;
    if(view.whole){
      view.aim(spot.x,spot.z);view.ease(540);view.map.level=2;
    }else if(draft){
      Object.assign(draft,{x:spot.x,z:spot.z,error:previewError(spot.x,spot.z)});
    }
    refresh();
  }
  function refresh(){
    $('hud').hidden=photo;$('finder').hidden=!photo;
    $('planner').classList.toggle('full',view.whole);
    $('normal').hidden=view.high;$('planner').hidden=!view.high;
    $('quest').textContent=pending?'回应'+peerName+'的邀约':waiting?'等待'+peerName+'回应':agreed?
      link.live?'和'+peerName+'一起走':'一起去湖畔':link.live?'邀请'+peerName+'同行':'和'+peerName+'逛雪镇';
    document.documentElement.style.fontSize=large?'18px':'16px';
    $('sound').innerHTML=icon(sound?'sound':'mute');
    $('sound').setAttribute('aria-label',sound?'关闭按键音':'开启按键音');
    if(!view.high){
      $('view').querySelector('span').textContent=labels[view.mode];
      $('view').querySelector('i').innerHTML=icon(view.mode==='first'?'eye':'person');
    }else{
      $('confirm').disabled=view.whole||!!draft?.error;
      $('rotate').disabled=view.whole;
      $('plus').disabled=view.map.level===0;$('minus').disabled=view.whole;
      $('turnLeft').disabled=$('turnRight').disabled=view.whole;
      $('instruction').textContent=view.whole?'全镇 · 点地点返回街区':draft?.error||
        '街区 '+Math.round(view.width)+' m · 轻点选址，拖动平移';
    }
  }
  function action(id){
    const now=performance.now();
    if(id===lastAct&&now-lastTime<260&&['build','confirm','accept','invite','pair','shutter'].includes(id))return;
    lastAct=id;lastTime=now;
    if(photo){
      if(id==='escape'||id==='exitPhoto'){photo=false;refresh();input.clear();}
      if(id==='shutter')shot=true;
      return;
    }
    if(id.startsWith('spot-'))return travel(+id.slice(5));
    if(id.startsWith('wave-')){
      const index=+id.slice(5);close();link.wave(index);note(mine+'说「'+waves[index]+'」');return;
    }
    if(id!=='sound')ring();
    switch(id){
      case 'close':close();break;
      case 'ticket':ticket();break;
      case 'friend':pending||!link.live?invite():ticket();break;
      case 'invite':invite();break;
      case 'accept':case 'decline':{
        const yes=id==='accept';
        if(link.live&&pending&&pending===shownInvite){link.reply(pending,yes);pending=0;}
        agreed=yes;close();note(yes?'已接受邀约':'继续散步吧');break;
      }
      case 'pair':close();if(!link.open())note('未能打开双窗，请允许本地弹窗');break;
      case 'settings':settings();break;
      case 'sound':
        sound=!sound;if(sound&&!volume)volume=.45;ring();remember();
        if(sheet==='settings')settings();else note(sound?'按键音已开启':'已静音');break;
      case 'help':open('help','操作说明',
        '<p>方向键或 WASD 行走，按住 Shift 快走。拖动环视，R 回正，V 切视角，M 换地点，E 看邀约。</p>'+
        '<p>触屏用左下摇杆，另一只手拖动或捏合。点建造或按 B 俯视，轻点试摆，拖旗调整，R 转旗。</p>'+
        '<p>俯视时拖地图，右键拖动或 Q、F 旋转，滚轮或加减缩放。Esc 退出。放旗只留在当前窗口。</p>'+btn('settings','回到设置'));break;
      case 'home':travel(0);break;
      case 'location':if(!view.high||panel.open)locations();break;
      case 'first':case 'follow':case 'map':setMode(id);break;
      case 'view':if(!view.high)setMode(otherMode(view.mode));break;
      case 'reset':case 'face':{
        const face=id==='face';
        if(view.high&&!face){action('rotate');return;}
        close();view.ease(460);
        const yaw=face?Math.atan2(friend.x-p.x,p.z-friend.z):startYaw;
        if(view.high){
          view.map.level=2;view.aim(friend.x,friend.z);
        }else{
          view.look.yaw=yaw;view.look.first=face?.02:startTilt;view.look.follow=.205;
          if(!face)view.look.arm=4.74;
        }
        break;
      }
      case 'build':setMode(view.high?view.saved:'map');break;
      case 'escape':case 'leave':if(view.high)setMode(view.saved);else input.clear();break;
      case 'plus':case 'minus':view.zoom(id==='plus'?-1:1);break;
      case 'turnLeft':case 'turnRight':
        if(view.high&&!view.whole){view.ease(320);view.map.yaw+=(id==='turnLeft'?-1:1)*Math.PI/6;}
        break;
      case 'here':view.ease(470);view.aim(p.x,p.z);view.map.level=2;break;
      case 'rotate':if(draft&&!view.whole)draft.yaw+=Math.PI/2;break;
      case 'confirm':
        if(!draft||view.whole||draft.error)return;
        flag={...draft,draft:false};setMode(view.saved);note('集合旗已放好 · 仅本机可见');break;
      case 'bag':
        open('bag','随身背包','<p>集合旗 × 1　·　'+(flag?'已放在镇里':'可以试摆')+'</p>'+
          '<small>只在本次试走中保留，重新放置会移走原来的旗。</small>'+
          (flag?grid(btn('take','收起旗子'),btn('find','查看位置',true)):btn('build','试摆集合旗',true)));break;
      case 'take':flag=null;close();note('集合旗已收起');break;
      case 'find':setMode('map');view.aim(flag.x,flag.z);draft={...flag,draft:true};break;
      case 'photo':photo=true;input.clear();$('note').hidden=true;break;
      case 'emote':open('emote','打个招呼',grid(...waves.map((word,i)=>btn('wave-'+i,word)))+
        '<small>'+(link.live?'另一窗口也能收到。':'本机预览，点车票可打开双窗。')+'</small>');break;
    }
    refresh();
  }
  for(const button of document.querySelectorAll('button[id]'))button.onclick=()=>action(button.id);
  content.onclick=e=>{const b=e.target.closest('button[data-do]');if(b)action(b.dataset.do);};
  panel.oncancel=e=>{e.preventDefault();close();};
  panel.onclick=e=>{
    const {top,left,right,bottom}=panel.getBoundingClientRect();
    if(e.target===panel&&(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom))close();
  };
  const observer=new ResizeObserver(()=>{resize();refresh();});
  observer.observe(canvas);
  window.addEventListener('resize',()=>{resize();input.clear();refresh();},{signal});
  document.addEventListener('visibilitychange',()=>{previous=0;},{signal});
  function frame(now){
    const dt=previous?Math.min(.1,(now-previous)/1000):0;previous=now;
    input.walk(dt);
    if(view.mode==='first')p.face=view.look.yaw;
    link.tick(now);
    render(now,dt,view.whole?null:draft||flag);
    if(shot){
      shot=false;
      canvas.toBlob(blob=>{
        if(!blob){note('画面保存失败，请重试');return;}
        const a=document.createElement('a');a.download='雪松镇.png';
        a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
      });
    }
    if(!photo){
      badgesAt(pending,view.high&&!view.whole?preview():null);
      if(frames%8===0){
        const label=inside(p.x,p.z)?'花园小屋':spots.find(s=>dist(s,p)<6)?.name||'雪松镇';
        if(label!==lastLabel){$('location').querySelector('span').textContent=label;lastLabel=label;}
      }
    }
    if(!frames)$('loading').hidden=true;
    frames++;raf=requestAnimationFrame(frame);
  }
  window.addEventListener('pagehide',e=>{
    if(e.persisted)return;
    observer.disconnect();life.abort();cancelAnimationFrame(raf);clearTimeout(toastTimer);audio?.close();
    const resources=new Set();
    scene.traverse(o=>{
      if(o.geometry)resources.add(o.geometry);
      if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map);}
      if(o.shadow)resources.add(o.shadow);
    });
    for(const res of resources)res.dispose();
    renderer.dispose();
  },{signal});
  // Snapshot of this window for reproducible camera and input checks.
  window.visit=()=>{
    const c=view.camera;
    const here=(x,z,y=0)=>view.project(x,floorAt(x,z)+y,z);
    const inFrame=pt=>pt.inFront&&pt.x>=0&&pt.x<=innerWidth&&pt.y>=0&&pt.y<=innerHeight;
    const homes=buildings.concat({x:0,z:122+5/6}).filter(b=>inFrame(here(b.x,b.z)));
    return {frames,mode:view.mode,changing:view.changing,whole:view.whole,look:{...view.look},plan:{...view.map},
      position:[p.x,floorAt(p.x,p.z),p.z],other:[friend.x,friend.z],paired:link.live,waiting,pending,agreed,
      camera:c.position.toArray(),yaw:view.frame?.yaw,tilt:view.frame?.tilt,vFov:c.fov,arm:view.arm,
      body:me.group.visible,gloves:view.showGloves,occluded:view.blocked,cutouts:view.cutouts,
      avatarM:new T.Box3().setFromObject(me.group).getSize(new T.Vector3()).y,
      otherM:new T.Box3().setFromObject(other.group).getSize(new T.Vector3()).y,
      heightFraction:(here(p.x,p.z).y-here(p.x,p.z,scale.height).y)/innerHeight,
      friendFace:here(friend.x,friend.z,1.13),streetM:view.width,buildings:homes.length,
      corners:[[-150,-150],[150,-150],[150,150],[-150,150]].map(([x,z])=>inFrame(here(x,z))),
      draft,flag,mark:preview(),sheet,photo,reduce:view.reduce,inside:inside(p.x,p.z),moving:p.moving};
  };
  refresh();raf=requestAnimationFrame(frame);
}
try{start();}catch(error){
  $('loading').textContent='场景暂时打不开，请使用支持 WebGL 2 的浏览器后重试。';
  throw error;
}
