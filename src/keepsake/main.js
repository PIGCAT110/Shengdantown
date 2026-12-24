import {townExtension} from '../duet/main.js';
import {randomKey} from '../duet/channel.js';
import {$} from '../memories/book.js';
import {shopOf} from '../memories/rules.js';
import {label} from '../ride/panel.js';
import {smooth} from '../eve/score.js';
import {reveal} from '../reveal/main.js';
import {pulse} from '../reveal/score.js';
import {displayFrame} from '../reveal/camera.js';
import {mount} from './panel.js';
import {orbit,snowfall} from './winter.js';
import {postcards} from './postcard.js';

townExtension(context=>reveal(context,keepsake));

function keepsake({game,link,seat:i,quiet,walk},parent,box){
  mount();
  const {sound,view}=game,flakes=snowfall(game),card=postcards(parent,box);
  const pane=$('pane'),tools=$('winterTools'),name=$('naming'),input=$('proposedName');
  const icing=$('icing'),desk=$('case');
  let s,k,offline=true,visible=false,opened=false,pending=null,error='',tried=false;
  let turn=0,target=0,drag=null,close='town',age=Infinity,shakes=0,shaken=-Infinity;
  let start=-Infinity,beat=0,playing=false,scheduled=false,info='',until=0;
  let lastName=null,mode='';
  const seen=[];
  const show=()=>visible&&opened;
  const solo=()=>!s.pair||offline;
  const canUse=()=>show()&&k.saved&&!offline&&!pending;
  function tell(text,ms=2850){info=text;until=performance.now()+ms;}
  function send(op,data={}){
    if(!k||offline||pending)return false;
    const id=randomKey();
    if(!link.send({type:'keepsake',id,op,pair:s.pair,serial:k.serial,key:k.proposal?.key??null,...data}))return false;
    if(!['play','snow'].includes(op)){
      pending={op,id};error='';draw();
    }
    return true;
  }
  function ack(id){if(pending?.id===id)pending=null;}
  function seal(){
    if(!visible||k.saved||!s.players[i].live||offline||tried)return;
    tried=send('seal');
  }
  function namePanel(){
    const q=k.proposal,own=q?.from===i,disabled=solo()||!!pending;
    label('currentTown','现在叫「'+k.title+'」');
    $('proposed').hidden=!q;
    if(q){
      $('proposed').querySelector('small').textContent=own?'你的提议，等待同伴点头':'同伴提议';
      $('proposed').querySelector('b').textContent=q.text;
    }
    label('declineName',own?'撤回':'再想想');
    $('declineName').disabled=$('agreeName').disabled=$('sendName').disabled=disabled;
    $('agreeName').hidden=own;input.disabled=disabled;
    label('sendName',q?'换一个':'提议');
    label('nameStatus',error||(disabled&&!pending?'两人都在看水晶球时，可以一起取名。':'名字印在题签上，首夜的布置和六音会留在原处。'));
  }
  function draw(){
    if(!k)return;
    if(k.town){ticket();return;}
    if(!visible)return;
    label('sealStatus',k.saved?'首夜留影　·　取名':error?'首夜未保存':'正在保存首夜');
    label('townLabel',k.title);
    $('townName').classList.toggle('reply',!!k.proposal&&k.proposal.from!==i);
    $('townName').disabled=!canUse();
    $('retrySeal').hidden=offline||k.saved||!error;
    tools.hidden=!k.saved;
    for(const id of ['enterTown','wind','shake','keyHotspot'])$(id).disabled=!canUse();
    $('makeCard').disabled=!k.saved;
    $('keyHotspot').hidden=!k.saved;
    if(name.open)namePanel();
  }
  function ticket(){
    if(!k?.town)return;
    const heading=$('ticket').querySelector('.words b');
    if(heading.firstChild.nodeType===3)heading.firstChild.replaceWith(document.createElement('span'));
    heading.firstChild.textContent=k.title;
    $('returnRack').hidden=true;
    $('backNight').hidden=false;
    $('backNight').disabled=$('way').disabled=!!pending||offline;
    label('wayLabel','首夜');$('way').classList.remove('calling');
    if(!$('stub').hidden){
      label('heading',k.title+' · 平安夜');
      label('receipt',error||'这里的改动会保留，首夜留影不会改变。');
    }
    const shop=shopOf(s.town.items);
    icing.hidden=!shop?.eyes;
    if(!icing.hidden){
      icing.querySelector('b').textContent=shop.sign+' · 换'+(i?'右':'左')+'眼糖霜';
      for(const [n,b] of [...icing.querySelectorAll('button')].entries()){
        b.disabled=offline||!!pending||n===shop.eyes[i];
        b.setAttribute('aria-pressed',String(n===shop.eyes[i]));
      }
    }
  }
  function sync(next,lost,active){
    const prior=k,was=visible;
    s=next;k=s.keepsake;offline=lost;visible=active;
    if(!k)return;
    if(lost){pending=null;tried=false;}
    if(k.saved&&pending?.op==='seal')pending=null;
    if(visible!==was){
      opened=visible&&(!prior||prior.town);
      drag=null;close='town';target=turn=0;
      shaken=start=-Infinity;playing=false;until=0;error='';
      if(name.open)name.close();
      if(!visible){
        sound.quiet();$('panel').close();$('backNight').hidden=icing.hidden=!k.town;
      }
      desk.hidden=!opened;document.body.classList.toggle('displayNight',opened);
    }
    if(visible){
      if(k.saved)error='';
      if(prior?.serial!==k.serial&&prior&&k.serial){
        name.close();tell('平安夜，留在了'+k.title+'。',4200);
      }
      if(k.proposal&&k.proposal.from!==i&&lastName!==k.proposal.key){
        tell('同伴提议「'+k.proposal.text+'」 · 点左上角回应',6200);
      }
      lastName=k.proposal?.key;
      if(!k.saved)seal();
      // Preserve the original pair at the rack even if the other seat is
      // disconnected or is currently moving in the live town.
      walk.partner({pose:s.players[1-i].pose,jump:true});
    }else if(k.town){
      if(prior?.town&&prior.other!==k.other&&k.other==='town')game.toast('同伴也回镇了');
    }
    draw();
  }
  function receive(m){
    if(visible&&(m.type==='yard'||m.type==='arrival'||m.type==='memories'&&m.point))return true;
    if(m.type!=='keepsake')return false;
    if(m.ack)ack(m.ack);
    if(m.error){
      error=m.error;
      if(!visible)game.toast(error);else tell(error);
      draw();return true;
    }
    if(visible&&m.op==='snow'){
      shakes=m.snow;shaken=performance.now();sound.box('air');
      tell((m.seat!==i?'同伴摇了摇水晶球':'又下雪了')+(shakes%2===0&&k&&s.memories.pot!=null?' · 看看红锅下的鼻尖':''));
    }
    if(visible&&m.op==='play'){
      start=performance.now();playing=true;beat=0;seen.length=0;
      scheduled=false;
      sound.box('key');tell(m.seat===i?'听听这一晚的六个音':'同伴拧动了发条');
    }
    draw();return true;
  }
  function inspect(next){
    if(!show())return;
    if(next==='town')target=turn;
    close=next;
    $('inspect').querySelector('span').textContent=next==='town'?'看近些':'换一处';
    tell(({town:k.title+'全景',station:'四只铃下的你们',shop:shopOf(s.town.items)?.sign,cocoa:'窗台上的三杯可可',stage:'小熊的四拍乐台',pot:'红锅下的雪人'})[next]);
  }
  function nextScene(){
    const list=['town','station'];
    if(shopOf(s.town.items))list.push('shop');
    for(const kind of ['cocoa','stage'])if(s.town.items.some(o=>o.kind===kind&&!o.packed&&o.opened))list.push(kind);
    if(s.memories.pot!=null)list.push('pot');
    inspect(list[(list.indexOf(close)+1)%list.length]);
  }
  function rotate(direction){
    if(close!=='town')inspect('town');
    target+=direction*Math.PI/3;
  }
  function keys(e){
    if(!show()||e.repeat)return;
    const fn={ArrowLeft:()=>rotate(-1),ArrowRight:()=>rotate(1),KeyE:()=>$('wind').click(),
      Space:()=>$('shake').click(),KeyP:()=>$('makeCard').click(),Enter:nextScene,
      Escape:()=>{target=0;inspect('town');}}[e.code];
    if(fn){e.preventDefault();fn();}
  }
  function returnToGlobe(){
    if(!k?.town||offline||pending)return;
    if(parent.editing())return game.toast('先收工，再看首夜留影');
    quiet();walk.send(performance.now(),true);send('return');
  }
  $('backNight').onclick=returnToGlobe;
  for(const [eye,b] of [...icing.querySelectorAll('button')].entries())b.onclick=()=>send('icing',{eye,v:shopOf(s.town.items).v});
  $('townName').onclick=()=>{error='';input.value='';namePanel();name.showModal();if(!solo()&&!k.proposal)input.focus();};
  name.querySelector('header button').onclick=()=>name.close();
  name.querySelector('form').onsubmit=e=>{e.preventDefault();if(send('propose',{text:input.value}))input.value='';};
  $('agreeName').onclick=()=>send('agree');$('declineName').onclick=()=>send('dismiss');
  $('turn').onclick=()=>rotate(1);$('inspect').onclick=nextScene;
  $('shake').onclick=()=>{sound.warm();send('snow');};
  $('wind').onclick=$('keyHotspot').onclick=()=>{sound.warm();if(!playing)send('play');};
  $('enterTown').onclick=()=>{quiet();send('enter');};
  $('makeCard').onclick=()=>card(s);
  $('retrySeal').onclick=()=>{tried=false;seal();};
  pane.addEventListener('pointerdown',e=>{
    if(!show()||!e.isPrimary)return;
    pane.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle:turn,moved:false};
  });
  pane.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x;
    if(!drag.moved&&Math.hypot(dx,e.clientY-drag.y)<6)return;
    if(close!=='town')inspect('town');
    drag.moved=true;target=turn=drag.angle-dx*3.6/Math.min(innerWidth,innerHeight);
  });
  pane.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const tap=!drag.moved;drag=null;
    const r=box.sample.radius*innerHeight;
    if(tap&&Math.hypot(e.clientX-innerWidth/2,e.clientY-innerHeight*(.5-box.sample.raise))<r)nextScene();
  });
  pane.addEventListener('pointercancel',()=>drag=null);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){playing=false;drag=null;}});
  window.addEventListener('keydown',e=>{
    if(name.open||$('cardDesk').open)e.stopImmediatePropagation();
  },true);
  function frame(now,dt,frames,shop){
    if(!opened&&frames.time>=35.45){
      opened=true;desk.hidden=false;document.body.classList.add('displayNight');
      $('inspect').querySelector('span').textContent='看近些';draw();
    }
    if(!opened)return;
    const aspect=view.camera.aspect,narrow=innerWidth<=660&&innerHeight>500,short=innerHeight<=500;
    const intro=view.reduce?1:smooth(frames.time,35.45,36.25);
    const initial=displayFrame(aspect,36,view.reduce);
    const top=narrow?145:short?13:Math.min(48,innerHeight*.061);
    const bottom=narrow?190:short?75:132;
    const radius=Math.min(aspect*.405,.331,(1-(top+bottom)/innerHeight)/2.35);
    const rise=.5-radius-(innerHeight-top-bottom-2.35*radius*innerHeight)*.45/innerHeight-top/innerHeight;
    const r=initial.r+intro*(radius-initial.r),up=initial.up+intro*(rise-initial.up);
    if(mode!==[innerWidth,innerHeight,r,up].join()){
      mode=[innerWidth,innerHeight,r,up].join();
      $('keyHotspot').style.left=innerWidth/2+r*innerHeight*1.04+'px';
      $('keyHotspot').style.top=(.5-up+.965*r)*innerHeight+'px';
    }
    age=(now-shaken)/1000;
    turn+=view.reduce?target-turn:(target-turn)*(1-Math.exp(-dt*5.7));
    const shake=view.reduce||age>2?0:.049*Math.sin(13*age)*Math.exp(-age*3.9);
    const venue=close==='cocoa'||close==='stage'?s.town.items.find(o=>o.kind===close):shop;
    orbit(frames.shot,turn,close,venue,aspect,shake);
    let music=32;
    if(playing){
      const at=23120+now-start;
      if(!scheduled&&beat===0&&!document.hidden)scheduled=sound.schedule(frames.song,at);
      music=at/1000;
      while(beat<6&&at>=frames.song[beat].at){
        const n=frames.song[beat++];
        if(!document.hidden){
          if(!scheduled&&at-n.at<330)sound.box('tine',n.bell);
          seen.push({bell:n.bell,seat:n.seat,enabled:sound.state.enabled,ms:Math.round(now-start),scheduled});
        }
      }
      frames.energy=frames.song.reduce((a,n)=>Math.max(a,pulse(at,n.at)),0);
      if(at>frames.song[5].at+930)playing=false;
    }
    frames.inspect={r,up,music,close:close!=='town'};
    $('wind').classList.toggle('playing',playing);
    label('whisper',offline?'正在重连，保留原座位…':!k.saved?error?'首夜没有存好，仍可重试':'正在保存首夜…':
      now<until?info:k.proposal&&k.proposal.from!==i?'点左上角回应同伴的镇名提议':
      close!=='town'?'轻点换一处  ·  拖动回全景':'拖动转一转  ·  轻点球面看近些');
  }
  window.keepsake=()=>({saved:!!k?.saved,town:!!k?.town,opened,offline,other:k?.other,title:k?.title,
    pending:pending?.op,angle:turn,scene:close,shakes,playing,notes:seen.slice(),age:age<6?age:null});
  return {frame,sync,ack,ticket,receive,keys,returnToGlobe,
    pose(actors){
      if(view.reduce||age>=4||shakes%2===0)return;
      const headUp=.29*smooth(age,.19,.92)*(1-smooth(age,2.19,3.95));
      for(const a of actors)a.head.parent.rotation.x-=headUp;
    },
    paint(active){flakes(active&&opened?age:-1,close,shakes%2===0);}
  };
}
