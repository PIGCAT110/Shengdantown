import {recital} from '../advent/enabled.js';
import {arrivalShot} from '../story/arrival.js';
import {townExtension} from '../duet/main.js';
import {spawn} from '../duet/positions.js';
import {randomKey} from '../duet/channel.js';
import {$} from '../memories/book.js';
import {railway} from '../ride/main.js';
import {end} from '../ride/route.js';
import {label} from '../ride/panel.js';
import {smooth} from '../eve/score.js';
import {cues,caption,catDelay,duration,finale,flake,melody,pulse} from './score.js';
import {cameraPath,framing} from './camera.js';
import {lookingGlass} from './glass.js';
import {lanterns} from './lanterns.js';
import {flurry} from './flurry.js';

const title='平安夜末班车';
document.querySelector('.express').textContent=title;
if(!document.body.classList.contains('keepsake'))townExtension(reveal);
export function reveal(context,afterwards){
  const parent=railway(context);
  const {seat:i,game,link,quiet,walk}=context,{gameBoard,view,sound}=game;
  document.querySelector('.express').textContent=title;
  $('rideAlbum').insertAdjacentHTML('beforebegin','<button id="returnRack" class="primary" hidden>回到四只铃</button>');
  $('ui').insertAdjacentHTML('beforeend',
    '<section id="lastSnow" hidden><div id="pane"></div><button id="snowPearl" aria-label="轻碰雪花"></button>'+
    '<section id="snowWait" class="pine"><b></b><span role="status"></span><button id="resumeSnow"></button></section>'+
    '<div id="afterSnow" hidden><button id="seeRail">沿途相册</button><button id="seeBook">回忆册</button></div>'+
    '<span id="credits" role="status"></span></section>');
  const layer=$('lastSnow'),panel=$('snowWait'),pearl=$('snowPearl'),after=$('afterSnow'),pane=$('pane');
  pearl.style.left=flake.x*100+'%';pearl.style.top=flake.y*100+'%';
  const director=gameBoard.director,flakes=flurry(game),glow=lanterns(game);
  const box=lookingGlass(game);
  gameBoard.preflight=box.prepare;
  const intro=recital&&context.arriving?arrivalShot(game,i,box):null;
  let s,r,active=false,show=false,playing=false,offline=true,request=null;
  let origin=0,seen=false,last=-1,started=0,aspect=0,path,shop;
  let down=null,inkAt=-Infinity,remote=0,auto=false,focus=0;
  const frames={time:0,shot:null,names:[],song:[],energy:0,shown:false};
  const keepsake=afterwards?.(context,parent,box);
  const notes=[];
  let scheduled=false;
  const waiting=()=>playing&&r.step<0;
  const rack=()=>s?.ride.step===end;
  function post(op,args={}){
    if(!r||offline||!s.pair||show)return false;
    const id=randomKey(),ask=op==='ready'||op==='cancel';
    if(ask&&request)return false;
    if(!link.send({type:'reveal',id,op,turn:r.turn,pair:s.pair,play:r.play,step:r.step,...args}))return false;
    if(ask){request=id;draw();}
    return true;
  }
  function prepare(){
    if(!rack()||document.hidden||offline||!s.pair||parent.editing()||request)return;
    if(r.ready[i])return post('cancel');
    if(r.step<0){
      quiet();$('panel').close();
      if($('book').open)parent.closeBook();
      if($('market').open)parent.shut();
      if(game.placeId()!==10||game.p.x<=15||game.p.x>=33||game.p.z<=116)game.place(10);
      walk.send(performance.now(),true);
    }
    post('ready');
  }
  const previous=$('way').onclick;
  $('way').onclick=()=>s?.keepsake?.town?keepsake.returnToGlobe():rack()?prepare():previous();
  $('returnRack').onclick=$('resumeSnow').onclick=()=>{sound.warm();prepare();};
  $('seeRail').onclick=()=>$('rideAlbum').click();
  $('seeBook').onclick=()=>{
    const exit=$('book').querySelector('[data-do="close"]');
    exit.textContent='合上';exit.setAttribute('aria-label','合上');
    parent.openBook(s.pocket.inbox?.status==='sealed'?'post':'album');
  };
  function draw(){
    if(!rack())return;
    if(s.keepsake?.town){layer.hidden=true;keepsake.ticket();return;}
    const mine=r.ready[i],again=r.step>=0;
    $('returnRack').hidden=again;
    const message=r.ready[1-i]?'同伴在等你 · 回铃架':'回到四只铃';
    label('returnRack',message);label('wayLabel',r.ready[1-i]?'去会合':'回铃架');
    $('returnRack').disabled=$('way').disabled=!!request||offline||!s.pair;
    label('receipt',r.issue?'没有存好，等两人再回铃架。':'两人回到铃架下，看看眼前那片雪。');
    layer.hidden=!active;
    if(!active)return;
    panel.hidden=playing||show;pearl.hidden=!waiting();
    if(!show)after.hidden=true;
    if(!panel.hidden){
      panel.querySelector('b').textContent=again?'一起续看　·　'+caption[r.step]:'雪松站台　·　四只铃';
      panel.querySelector('span').textContent=offline?'正在找回车票…':r.issue?'未能保存，等两人重新确认':
        !s.pair?'同伴离线，已留住这一段':mine?'等同伴回到铃架下':again?'从这段的开头一起看':'等两人一起回到站台';
      label('resumeSnow',mine?'取消准备':again?'准备续看':'回铃架');
      $('resumeSnow').disabled=!!request||offline||!s.pair;
    }
    if(playing||show)$('linkState').hidden=true;
    if(show){
      $('credits').textContent='两个人的水晶球　'+frames.names.join(' · ');
      document.title='两个人的水晶球';
    }
  }
  function sync(next,lost){
    const prev=r,station=rack(),was=active,ran=playing;
    s=next;r=s.reveal;offline=lost;
    parent.sync(next,lost);
    if(!rack())return;
    if(lost||!s.pair||prev?.turn!==r.turn)request=null;
    show=r.step===finale&&!s.keepsake?.town;
    playing=!!r.play&&!lost&&!!s.pair;
    active=show||r.step>=0&&r.step<finale||r.ready[i]&&!lost;
    if(active){
      if(!was||!prev||!ran&&playing){
        quiet();$('panel').close();$('ui').hidden=false;
        document.activeElement?.blur();
        if(parent.editing())parent.done();
        if($('book').open)parent.closeBook();
        if($('market').open)parent.shut();
        game.change('first');
        walk.restore(spawn(i));walk.partner({pose:spawn(1-i),jump:true});
        frames.song=melody(s.notes);frames.names=s.players.map(p=>p.name);
        shop=s.town.items.find(o=>o.kind==='shop'&&!o.packed)??s.town.items.find(o=>o.kind==='cocoa'&&o.opened&&!o.packed);
        aspect=0;glow.set(s.town.items);
        gameBoard.compose=(finish,low,fine)=>box.frame(finish,low,fine,frames);
      }
      gameBoard.onTrain=gameBoard.open=true;gameBoard.clear();
      const restart=!ran||prev?.play!==r.play;
      if(!show&&(!playing||restart)){
        sound.quiet();box.reset();down=null;
      }
      if(show&&(!was||prev?.step!==finale))started=performance.now()-(prev?.step===finale||!prev&&keepsake?4000:prev?0:2120);
      if(playing&&(restart||prev.step!==r.step)){
        seen=false;origin=performance.now()-r.elapsed;last=(cues[r.step]??0)-1;
        // The audio clock continues through a long GPU frame. A cancelled
        // segment stops these sources through quiet() before a fresh cue.
        if(r.step===finale-1){
          notes.length=0;
          scheduled=!document.hidden&&sound.schedule(frames.song,cues[r.step]+r.elapsed);
        }
      }
      if((playing||r.ready[i])&&document.hidden)post('away');
    }else if(was){
      gameBoard.onTrain=gameBoard.open=false;view.cinema=gameBoard.compose=null;
      // Switch before restoring the visitor. The last globe shot might be
      // hundreds of metres away and cannot be used as a walking transition.
      if(s.keepsake?.town)game.change('follow');
      walk.restore(s.players[i].pose);walk.partner({pose:s.players[1-i].live?s.players[1-i].pose:null,jump:true});
      if(!s.keepsake?.town)game.change('follow');
      gameBoard.clear();sound.roomTone(1);
      if(s.keepsake?.town)game.toast('回到'+s.keepsake.title+' · 新布置只留在镇里');
      else if(r.issue)game.toast('未能保存，请两人重新回到铃架');
      else game.toast('等两人都准备好，点「回铃架」');
    }
    document.body.classList.toggle('unfold',active);
    draw();
    keepsake?.sync(s,lost,show);
    if(!station&&prev&&s.pair&&!parent.editing()&&!active&&!lost){
      auto=true;
      requestAnimationFrame(()=>{if(auto&&!active)prepare();auto=false;});
    }
  }
  function wipe(x,y,first){
    if(!playing||r.step<0||r.step>1)return;
    const now=performance.now();if(!first&&now-inkAt<53)return;
    inkAt=now;
    if(post('wipe',{x,y,down:first}))box.stroke(i,x,y,frames.time,first);
  }
  function touch(){
    if(!waiting())return;
    sound.warm();post('touch');
  }
  pearl.onclick=touch;
  pane.onpointerdown=e=>{
    if(!e.isPrimary||!playing||r.step>1)return;
    const x=e.clientX/innerWidth,y=e.clientY/innerHeight;
    if(waiting()){touch();return;}
    down=e.pointerId;pane.setPointerCapture(down);wipe(x,y,true);
  };
  pane.onpointermove=e=>{
    if(e.pointerId===down)wipe(Math.min(1,Math.max(0,e.clientX/innerWidth)),Math.min(1,Math.max(0,e.clientY/innerHeight)),false);
  };
  pane.onpointerup=pane.onpointercancel=()=>down=null;
  function receive(m){
    if(keepsake?.receive(m))return;
    if(m.type!=='reveal'){parent.receive(m);return;}
    if(m.ack===request)request=null;
    if(m.error){game.toast(m.error);draw();return;}
    if(m.op==='wipe'&&playing&&r.play===m.play&&m.step===r.step){
      box.stroke(1-i,m.x,m.y,(cues[m.step]+m.ms)/1000,m.down);remote++;
    }
  }
  function score(ms){
    if(!playing||r.step<0||document.hidden||ms<0)return;
    const at=frames.time*1000;
    const hit=t=>last<t&&at>=t&&at-t<270;
    if(hit(0))sound.box('tap');
    if(hit(4100))sound.box('air');
    if(hit(8350))sound.train('strings',146.83);
    if(hit(23120))sound.box('key');
    for(const n of frames.song)if(last<n.at&&at>=n.at){
      if(!scheduled&&hit(n.at))sound.box('tine',n.bell);
      notes.push({...n,time:frames.time,enabled:sound.state.enabled,scheduled});
    }
    last=at;
  }
  gameBoard.director={...director,
    before(now,dt){
      director.before(now,dt);
      if(intro?.step(now,active))return;
      if(!active)return;
      const ms=playing?now-origin:0,waitAge=waiting()?Math.max(0,ms)/1000:0;
      const time=show?32+Math.max(0,now-started)/1000:r.step<0?0:
        (cues[r.step]+Math.max(0,Math.min(duration(r.step),ms)))/1000;
      if(view.camera.aspect!==aspect){
        aspect=view.camera.aspect;path=cameraPath(i,aspect,shop);
      }
      const shot=framing(path,time,view.reduce);
      shot.paw=waiting()?smooth(ms,catDelay-735,catDelay-64):
        r.source==='cat'?1-smooth(time,.12,.83):0;
      view.cinema=shot;
      game.p.face=spawn(i).face;
      focus=shot.t;
      const energy=frames.song.reduce((a,n)=>Math.max(a,pulse(time*1000,n.at)),0);
      Object.assign(frames,{time,shot,energy,waiting:r.step<0,waitAge,shown:show,source:r.source,inspect:null});
      sound.roomTone(!playing&&!show?.26:r.step<0?1:.69-.61*smooth(time,1.3,18.9));
      score(ms);
      if(show){
        gameBoard.open=true;after.hidden=time<35.45;
        if(keepsake)keepsake.frame(now,dt,frames,shop);
      }
      if(playing&&r.step>=0&&!seen&&!document.hidden&&ms>=duration(r.step)-115)seen=post('seen');
    },
    actors(actors){
      if(!active){director.actors(actors);intro?.actors(actors);return;}
      actors[0].root.visible=focus>=5.49;actors[1].root.visible=true;
      if(show)keepsake?.pose(actors);
    }};
  window.addEventListener('keydown',e=>{
    if(!active||e.metaKey||e.ctrlKey||e.altKey||e.code==='Tab'||e.target.closest('dialog'))return;
    if(e.target.closest('button')&&['Space','Enter'].includes(e.code))return;
    e.stopImmediatePropagation();
    if(show&&keepsake)return keepsake.keys(e);
    if(e.repeat)return;
    if(['Enter','Space','KeyE'].includes(e.code)){e.preventDefault();touch();}
    if(e.code==='Escape'&&r.step<0)post('cancel');
  },true);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&(active||request)&&!show){
      auto=false;post('away');sound.quiet();
    }
  });
  window.reveal=()=>({step:r.step,ready:r.ready,active,playing,waiting:waiting(),show,issue:r.issue,
    seconds:frames.time,source:r.source,wait:frames.waitAge,paw:frames.shot?.paw,strokeCount:remote,
    energy:frames.energy,shot:frames.shot?.eye,aim:frames.shot?.at,low:$('low').checked,reduce:view.reduce,
    notes:[...notes],score:frames.song,angle:box?.sample.angle,radius:box?.sample.radius,phase:box?.sample.phase,
    shop:shop&&[shop.x,shop.z,shop.r]});
  return {...parent,sync,receive,
    ack(id){if(request===id)request=null;keepsake?.ack(id);return parent.ack(id);},
    stub(){parent.stub();draw();},
    paint(...args){
      parent.paint(...args);
      const close=show&&frames.inspect?.close;
      flakes(close?0:active?Math.min(37,frames.time):-1,args[3],view.reduce);
      glow.draw(active&&!close?frames.time:-1,frames.energy,view.reduce);
      keepsake?.paint(show);
    },
    action(name){return active?name!=='sound':parent.action(name);}
  };
}
