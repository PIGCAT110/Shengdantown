import {shellTrack,trainScore} from '../story/shell-score.js';
import {recital} from '../advent/enabled.js';
import * as T from 'three';
import {townExtension} from '../duet/main.js';
import {randomKey} from '../duet/channel.js';
import {christmas} from '../eve/main.js';
import {smooth} from '../eve/score.js';
import {clamp} from '../world.js';
import {$} from '../memories/book.js';
import {captions} from '../memories/rules.js';
import {stops,duration,trainAt,end} from './route.js';
import {slot,labels,lens,travellers,guardCoaches} from './camera.js';
import {scenery} from './effects.js';
import {mount,label,mark,resume,ticket,reflect} from './panel.js';
import {album} from './album.js';
import {hearth,solstice} from '../advent/enabled.js';
import {prepareFare} from './fare.js';

const title='平安夜末班车 · 环镇夜车';
document.querySelector('.express').textContent=title;
if(!document.body.classList.contains('reveal'))townExtension(railway);
export function railway(context){
  const {game,link,seat:i,walk,quiet}=context,j=1-i;
  const parent=christmas(context),{view,gameBoard,sound}=game;
  guardCoaches(view);
  const print=album(game),show=scenery(game),rig=travellers(game,i);
  mount();
  document.querySelector('.express').textContent=title;
  const desk=$('dispatch'),pan={x:0,y:0},aim=new T.Vector3(),photos=new Map(),requests=new Map();
  if(solstice)desk.classList.add('winterFare');
  if(hearth){desk.classList.add('stampedFare');prepareFare(desk,$('loading'));}
  let s,r,offline=true,choice=null,busy=null,loading=null,active=false,playing=false;
  let base=0,seen=false,seconds=-5,lastDist=0,lastT=0,chord=-1,burst=-1;
  let scene=null,marker=null,drag=null,previousPhoto=null,noticeUntil=0,hornOff=0,stampAt=-1,iceAt=-1,buildAfter=false;
  let trainSounds=shellTrack(trainScore);
  let counts={horn:0,point:0,photos:0,fireworks:0},closest=[null,null];
  const inCar=()=>active&&playing&&r.step>0&&r.step<end-1;
  const archiveKey=()=>r.rideId+'-'+i;
  function note(text,hold=2300){
    if(!active){game.toast(text);return;}
    noticeUntil=performance.now()+hold;
    label('trainNote',text);$('trainNote').hidden=false;
  }
  function send(op,args={}){
    if(offline)return false;
    const id=randomKey(),action=op==='check'||op==='cancel';
    if(action&&busy)return false;
    if(!link.send({type:'ride',id,op,pair:s.pair,play:r.play,step:r.step,turn:r.turn,loading:r.loading,
      revision:s.revision,photo:choice,...args}))return false;
    if(action){busy=id;draw();}
    return true;
  }
  function mail(op,extra={}){
    const id=randomKey();
    return link.send({type:'memories',op,id,...extra})?id:null;
  }
  function fetchPhoto(id){
    if(!photos.has(id)){
      const request=mail('photo',{photo:id});
      if(!request)return Promise.resolve(null);
      const promise=new Promise(resolve=>{
        const timer=setTimeout(()=>{requests.delete(request);resolve(null);},16500);
        requests.set(request,photo=>{
          clearTimeout(timer);requests.delete(request);
          if(photo)parent.print(photo).then(resolve,()=>resolve(null));else resolve(null);
        });
      });
      photos.set(id,promise);
      // A failed print is retryable. A late result must not evict a newer
      // request for the same photograph after a reconnect.
      promise.then(url=>{
        if(photos.get(id)!==promise)return;
        if(!url)photos.delete(id);
        else if(photos.size>10)photos.delete(photos.keys().next().value);
      });
    }
    return photos.get(id);
  }
  async function preview(){
    const img=$('still').querySelector('img'),id=choice;
    img.hidden=true;
    label('subject',id?captions[s.memories.photos.find(o=>o.id===id).kind]:'把车窗交给站长');
    $('still').querySelector('span').textContent=id?'相片冲洗中…':'雪松镇　✧　平安夜';
    if(!id)return;
    const url=await fetchPhoto(id);
    if(choice!==id)return;
    if(url){img.src=url;img.hidden=false;}
    else $('still').querySelector('span').textContent='相片暂未冲洗好，仍可按地点选景';
  }
  async function load(serial){
    loading=serial;
    const entries=[...new Set(r.plan.picks.filter(Boolean))];
    await Promise.all(entries.map(async id=>{
      const url=await fetchPhoto(id);
      if(!url)return;
      const img=new Image();img.src=url;
      await img.decode().catch(()=>{});
    }));
    if(loading!==serial||r.loading!==serial||offline)return;
    if(document.hidden){send('away');return;}
    requestAnimationFrame(()=>{if(loading===serial&&r.loading===serial)send('ready');});
  }
  function draw(opening=false){
    ticket(s,i,busy,choice,offline,opening);
    if(active)resume(s,i,busy,offline);
    $('carriage').hidden=!active||desk.open;
    $('rideTools').hidden=!inCar();
    $('envelope').hidden=!s.pocket.inbox;
    if(s.pocket.inbox) $('envelope').classList.toggle('sealed',s.pocket.inbox.status==='sealed');
  }
  function go(){
    if(active||offline||s.pocket.phase!=='night'||parent.editing())return;
    quiet();$('panel').close();
    if($('book').open)parent.closeBook();
    if($('market').open)parent.shut();
    game.place(10);game.change('follow');gameBoard.open=true;
    // A modal lays out its controls synchronously to choose the initial
    // focus. Populate them first, keeping native focus and cancel handling.
    if(hearth){draw(true);preview();}
    if(!desk.open)desk.showModal();
    if(!hearth){draw();preview();}
  }
  function close(){
    if(r.checked[i]||busy||active)return;
    desk.close();gameBoard.open=false;gameBoard.clear();
  }
  function ask(){
    sound.warm();
    if(!active)walk.send(performance.now(),true);
    send(r.checked[i]?'cancel':'check');
  }
  $('preference').onchange=e=>{choice=e.target.value||null;preview();};
  $('punchIn').onclick=$('resumeBoth').onclick=ask;
  $('backTown').onclick=close;
  desk.oncancel=e=>{e.preventDefault();if(r.checked[i]&&!active)ask();else close();};
  $('rideTicket').onclick=go;
  $('rideAlbum').onclick=()=>print.show(archiveKey());
  const original=$('way').onclick;
  $('way').onclick=()=>s.pocket.phase==='night'?go():original();
  $('fold').onclick=()=>$('seatMail').hidden=true;
  $('envelope').onclick=()=>{
    if(!$('seatMail').hidden){$('seatMail').hidden=true;return;}
    if(s.pocket.inbox?.status==='sealed')mail('read');else envelope();
  };
  function envelope(){
    const inbox=s.pocket.inbox,card=$('seatMail');
    if(inbox?.status!=='read'||!inCar())return;
    card.hidden=false;card.querySelector('b').textContent=inbox.author;
    card.querySelector('p').textContent=inbox.body||'给你一张今晚的照片。';
    const img=card.querySelector('img');img.hidden=true;
    if(inbox.photo)fetchPhoto(inbox.photo).then(url=>{if(url){img.src=url;img.hidden=false;}});
  }
  function whistle(){
    if(!inCar()||performance.now()<hornOff)return;
    sound.warm();send('horn');
  }
  function expose(){
    if(!inCar()||performance.now()<stampAt)return;
    stampAt=performance.now()+640;
    sound.train('shutter');
    print.shoot(archiveKey(),scene.name+' · '+Math.floor(seconds)+'秒',message=>{counts.photos++;note(message);});
  }
  function center(){pan.x=pan.y=0;drag=null;}
  $('whistle').onclick=whistle;$('shoot').onclick=expose;$('recenter').onclick=center;
  $('pan').onpointerdown=e=>{
    if(!inCar()||!e.isPrimary)return;
    drag={x:e.clientX,y:e.clientY,px:pan.x,py:pan.y};
    $('pan').setPointerCapture(e.pointerId);
  };
  $('pan').onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    const k=scene?.name==='靠窗的座位'?.16:.39;
    pan.x=clamp(drag.px+(e.clientX-drag.x)*.00183,-k,k);
    pan.y=clamp(drag.py+(e.clientY-drag.y)*.00164,-.195,.195);
  };
  $('pan').onpointercancel=()=>drag=null;
  $('pan').onpointerup=e=>{
    if(!drag||!e.isPrimary)return;
    const moved=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);drag=null;
    if(!inCar()||moved>7)return;
    // Intersect the image ray with the current focal plane. A partner's
    // private pan and screen ratio must not shift the world-space hint.
    const cam=view.camera;
    aim.set(e.clientX*2/innerWidth-1,1-e.clientY*2/innerHeight,.5).unproject(cam).sub(cam.position);
    aim.multiplyScalar(view.arm/aim.dot(cam.getWorldDirection(new T.Vector3()))).add(cam.position);
    send('point',{x:aim.x,y:aim.y,z:aim.z});
    marker={at:aim.clone(),until:performance.now()+2400,own:true};
  };
  function point(now){
    const el=$('pinpoint');
    reflect(el,'hidden',!marker||now>marker.until);
    if(el.hidden)return;
    const v=aim.copy(marker.at).project(view.camera);
    const x=clamp((v.x+1)*innerWidth*.5,50,innerWidth-50),y=clamp((1-v.y)*innerHeight*.5,88,innerHeight-94);
    el.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
    label('pinpoint',marker.own?'看这里':mark(j)+' 指这里');
  }
  function reset(next){
    base=performance.now()-r.elapsed;seen=false;lastT=stops[r.step]-.01;
    lastDist=trainAt(lastT).distance;chord=Math.floor(lastT/3.1);burst=-1;
    marker=null;center();previousPhoto=null;$('revisit').hidden=true;
    $('seatMail').hidden=true;iceAt=-1;
    trainSounds=shellTrack(trainScore);
    if(next)sound.quiet();
    if(r.step===1)note('拖动看窗外　·　轻点指给同伴',4600);
  }
  function sync(state,lost){
    const prev=r,was=active,ran=playing;
    s=state;r=state.ride;offline=lost;
    gameBoard.rideStep=r.step;
    active=r.step>=0&&r.step<end;playing=active&&!!r.play&&!lost;
    if(lost||prev?.turn!==r.turn||prev?.play!==r.play)busy=null;
    if(lost||!r.loading)loading=null;
    if(lost){
      for(const finish of requests.values())finish(null);
      requests.clear();photos.clear();
    }
    parent.sync(state,lost);
    if(active){
      if(!was||!ran&&playing){
        quiet();game.change('follow');walk.restore(s.players[i].pose);
        walk.partner({pose:s.players[j].pose,jump:true});
      }
      if(parent.editing())parent.done();
      if($('book').open)parent.closeBook();
      if($('market').open)parent.shut();
      $('panel').close();$('ui').hidden=false;
      if(!r.loading||lost)desk.close();
      if(playing&&prev?.step!==r.step)$('linkState').hidden=true;
      gameBoard.clear();gameBoard.open=gameBoard.onTrain=true;
      if(r.loading&&loading!==r.loading&&!lost)load(r.loading);
      if(playing&&(!ran||prev.play!==r.play||prev.step!==r.step))reset(!ran);
      if(!playing){
        if(ran)sound.quiet();
        $('seatMail').hidden=$('revisit').hidden=true;center();marker=null;
      }
    }else if(was){
      gameBoard.onTrain=gameBoard.open=false;gameBoard.clear();desk.close();
      rig.clear();scene=view.cinema=null;show(null,-5,null);game.change('follow');
      walk.restore(s.players[i].pose);walk.partner({pose:s.players[j].pose,jump:true});
      $('ui').hidden=false;
      game.toast(buildAfter?'到了，打开木箱继续布置':'雪松站到了 · 小橘在铃架下等你们');
      if(buildAfter){buildAfter=false;parent.start();}
    }else if(r.checked[j]&&!prev?.checked[j]&&!desk.open)game.toast('同伴检好了票 · 点「去会合」');
    document.body.classList.toggle('riding',active);
    draw();
    if(document.hidden&&(playing||r.checked[i])&&!lost)send('away');
  }
  function receive(m){
    const resolve=requests.get(m.ack);
    if(resolve&&m.type==='memories'){
      requests.delete(m.ack);resolve(m.photo);return;
    }
    if(m.type!=='ride'){
      parent.receive(m);
      if(m.pocket){
        draw();if(m.ack&&m.pocket.inbox?.status==='read')envelope();
      }
      return;
    }
    if(m.ack&&busy===m.ack)busy=null;
    if(m.error){
      draw();if(desk.open)label('printHint',m.error);else note(m.error);return;
    }
    if(!playing||r.play!==m.play||r.step!==m.step)return;
    if(m.op==='horn'){
      counts.horn++;sound.train('horn');hornOff=performance.now()+2600;
      if(scene?.name==='两双冰刀')iceAt=seconds;
      note(mark(m.seat)+'拉响汽笛'+(scene?.name==='两双冰刀'?' · 冰痕又亮了':''));
    }
    if(m.op==='point'){
      counts.point++;marker={at:new T.Vector3(m.x,m.y,m.z),own:false,until:performance.now()+2600};
    }
  }
  function corner(q){
    if(!q?.photos.length||!playing)return;
    const idx=q.photos.length===2&&seconds-stops[r.step]>4.9?1:0;
    const id=q.photos[idx];
    if(previousPhoto===id)return;
    previousPhoto=id;
    const f=$('revisit'),reason={cold:'炉边座位已挪走',packed:'已收起，看看'+labels[q.kind],blocked:'换个地方看','moved-cat':'小橘去散步了'};
    f.hidden=false;f.querySelector('img').hidden=true;
    f.querySelector('figcaption').textContent=(q.seats.length===2?'两人都选了':mark(q.seats[idx])+' · ')+
      (reason[q.reason]||(q.moved?'搬家后的店':captions[s.memories.photos.find(p=>p.id===id).kind]));
    fetchPhoto(id).then(url=>{
      if(url&&id===previousPhoto){f.querySelector('img').src=url;f.querySelector('img').hidden=false;}
    });
  }
  function music(){
    if(!playing||document.hidden)return;
    const t=seconds,{distance,speed}=trainAt(t);
    if(distance-lastDist>6.4){
      lastDist=distance;sound.train('rail',.25+.055*speed);
    }
    if(lastT<80.02&&t>=80.02||lastT<-.48&&t>=-.48)sound.train('door');
    const chordNo=Math.floor(t/3.1);
    if(chordNo!==chord&&t>=0&&t<85){
      chord=chordNo;
      sound.train('strings',[146.83,220,246.94,185,196,164.81,146.83,110][chord%8]);
    }
    if(r.step===8&&recital){
      trainSounds(t-57,(name,power,pan,lag)=>{
        if(name!=='lift')counts.fireworks++;
        sound.shell(name,power,pan,lag,64,true);
      });
    }else if(r.step===8){
      const n=Math.floor(((t-57)*r.plan.sparks.length-1.98)/8.54);
      if(n>burst&&n>=0){burst=n;counts.fireworks++;sound.train('bloom');}
    }
    lastT=t;
  }
  const director=gameBoard.director;
  gameBoard.director={...director,
    hand:k=>active?rig.hand(k):director.hand(k),
    actors(a){
      if(!active)return;
      rig.actors(a);
      for(const [k,d] of rig.gaps().entries())if(d!==null)closest[k]=Math.max(closest[k]??0,d);
    },
    before(now,dt){
      director.before(now,dt);
      if(!active)return;
      const ms=playing?clamp(now-base,0,duration(r.step)-.01):0;
      seconds=stops[r.step]+ms/1000;
      if(playing&&!seen&&!document.hidden&&ms>duration(r.step)-155)seen=send('seen');
      const elapsed=iceAt<0?ms/1000:seconds-iceAt;
      rig.walk(seconds);
      scene=view.cinema=lens(seconds,r.step,r.plan,view,pan,view.reduce?1:smooth(elapsed,.54,iceAt<0?4.87:2.06));
      show(scene,seconds,r.plan);
      reflect($('sill'),'hidden',!(scene.window||view.reduce&&inCar()));
      const badge=$('railNow');reflect(badge,'hidden',r.step===8);
      if(badge.firstChild.textContent!==scene.name)badge.firstChild.textContent=scene.name;
      badge.querySelector('i').style.transform='scaleX('+clamp(seconds/80,0,1)+')';
      reflect($('trainNote'),'hidden',now>noticeUntil);reflect($('whistle'),'disabled',now<hornOff);
      reflect($('recenter'),'hidden',!pan.x&&!pan.y);
      corner(r.plan.shots[slot(r.step)]);music();
    }};
  window.addEventListener('keydown',e=>{
    if(!(active||desk.open||$('landscapes').open)||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.code==='Tab'||e.target.closest('button')&&['Space','Enter'].includes(e.code))return;
    e.stopImmediatePropagation();
    if(desk.open||$('landscapes').open||e.repeat)return;
    if(e.code==='KeyP')expose();
    if(e.code==='KeyE')whistle();
    if(e.code==='KeyB'){buildAfter=!buildAfter;note(buildAfter?'回站后打开建造木箱':'已取消回站建造');}
    if(e.code==='Escape'){$('seatMail').hidden=true;center();}
  },true);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&(active||r?.checked[i]||busy))send('away');
    if(!document.hidden&&r)link.send({type:'sync'});
  });
  window.ride=()=>({seconds,step:r.step,active,playing,checked:r.checked,loading:!!r.loading,ready:r.ready,issue:r.issue,
    scene:scene?.name,train:trainAt(seconds),gaps:active?rig.gaps():[],maxGrip:closest,pan:{...pan},counts:{...counts},
    shot:active?slot(r.step):-1,tracks:scene?.stroke,skater:!!scene?.skater,mail:s.pocket.inbox?.status,fire:r.plan?.sparks,
    memory:r.plan?.shots.map(q=>({kind:q.kind,moved:q.moved,reason:q.reason,x:q.x,z:q.z,angle:q.camera?.angle,seats:q.seats}))});
  return {...parent,sync,receive,fetchPhoto,
    landscapes:()=>print.list(archiveKey()),
    ack(id){if(busy&&id===busy)busy=null;return parent.ack(id);},
    stub(){parent.stub();draw();},
    paint(...args){parent.paint(...args);if(active)point(args[0]);},
    action(name){if(active)return name!=='sound';return parent.action(name);}
  };
}
