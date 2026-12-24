import {partnership} from '../pair/session.js';
import {together,life,playing as interactive} from '../advent/enabled.js';
import {townClock} from '../life/clock.js';
import {launch} from '../corner/main.js';
import {fireworks} from '../story/sparks.js';
import {guidance} from '../story/guide.js';
import {frost,noel,recital} from '../advent/enabled.js';
import {winterGames} from '../frost/session.js';
import {stationSound} from '../corner/sound.js';
import {nearPlatform,route} from '../corner/score.js';
import {phrase,turnOf} from './rules.js';
import {channel,randomKey} from './channel.js';
import {$,boarding,ticket,explain} from './ticket.js';
import {spawn} from './positions.js';
import {walking} from './walk.js';
import {greetings} from '../device/greeting.js';

const sound=stationSound();
let game,walk,state,seat,kept,first,running=false,offline=true,pending=null,attempt,cat=false;
let catTimer,finalTimer,glowTimer,playing=false,replayTimer,saveIssue=false;
const active=()=>!offline&&state?.players[seat]?.live;
const ownTurn=()=>turnOf(state.notes)===seat||state.notes.length===0;
const outfits=()=>[state.players[seat].look,state.players[1-seat]?.look??1-state.players[seat].look];
const link=channel({open:free=>gate.open(free),boarded,lost,fail,message});
const town=life?townClock(m=>link.send(m)):null;
if(interactive){
  town.playing=true;
  town.interact=(op,role,choice='')=>{
    if(!town.synced||!active())return false;
    const id=randomKey();
    walk?.send(performance.now(),true);
    return link.send({type:'interact',op,role,id,choice})&&id;
  };
}
const gate=boarding(link);
const showTicket=()=>game.modal('stub');
const stub=ticket(link,{
  open:showTicket,help,face:()=>walk.focus(),place:i=>game.place(i),
  cat:()=>game.callCat(),places:()=>game.modal('places'),replay,dress
});
$('begin').addEventListener('submit',()=>{
  // The boarding form disables the button only after accepting a valid ticket.
  // Start both audio paths inside that gesture, before the socket round trip.
  if($('enter').disabled)sound.warm();
});
if(location.protocol==='file:')$('boarding').style.background='#214e46';
let builder,install;
if(!document.body.classList.contains('district'))link.start();
export function townExtension(fn){install=fn;duet.build=true;link.start();}

function draw(){
  sound.music?.scene(state);
  stub.draw(state,seat,{offline,pending,cat,kept});
  const mate=state.players[1-seat];
  if(walk){
    walk.label(mate);
    game.dress(...outfits());
    builder?.sync(state,offline);
    game.gameBoard.guide?.sync();
    game.gameBoard.greeting?.sync(state,offline);
  }
}
function fail(code){
  if(!running){sound.hush();return gate.fail(code);}
  game?.gameBoard.sport?.reset();
  offline=true;stopCat();game?.cancel();walk?.partner({});draw();
  stub.status(explain(code));
}
function lost(loaded){
  if(!loaded){sound.hush();return gate.lost();}
  if(state?.town?.free)stub.sharing(null);
  game?.gameBoard.sport?.reset();
  game?.gameBoard.pair?.reset();
  town?.reset(seat);
  offline=true;game?.cancel();walk?.hold();walk?.partner({});stopCat();draw();
  stub.status('连接中断 · 正在重连，点此重试');
}
function boarded(next,me,saved,fresh){
  town?.reset(me);
  first=fresh;
  state=next;seat=me;kept=saved;offline=false;pending=null;saveIssue=false;
  if(!running){
    running=true;gate.loading();
    launch(duet);
  }else{
    walk?.restore(state.players[seat].pose);
    stub.status(state.town?.free?'已恢复自由建造':state.town?.sample?'已重新入座 · 试建街区已恢复':'已重新入座 · 保留 '+state.notes.length+' 音');
    setTimeout(()=>{if(active()&&!saveIssue)stub.status('');},2200);
  }
  draw();
}
function mark(note){
  if(document.hidden)return;
  game.flash(note.bell,note.east);
  if(note.cat)$('notes').children[note.bell].classList.add('byCat');
  stub.glow(note.seq);
  clearTimeout(glowTimer);glowTimer=setTimeout(()=>stub.glow(0),365);
}
function message(m){
  if(m.type==='spark'){game?.gameBoard.fires?.receive(m);return;}
  if(m.type==='sharing')return stub.sharing(m);
  if(frost&&m.type==='sport'){game?.gameBoard.sport?.receive(m);return;}
  if(together&&m.type==='pairEnd'){
    town.receive(m);game?.gameBoard.pair?.finish(m);return;
  }
  if(interactive&&m.type==='interaction'){
    if(!game?.gameBoard.pair?.reply(m))town.confirm?.(m);
    return;
  }
  if(town&&(m.type==='chime'||m.type==='neighbour'))return town.receive(m);
  if(m.type==='greeting'){game?.gameBoard.greeting?.receive(m.offer);return;}
  if(m.type==='keepsake'){builder?.receive(m);return;}
  if(m.type==='yard'||m.type==='arrival'||m.type==='festival'||m.type==='memories'||m.type==='eve'||m.type==='ride'||m.type==='reveal'){builder?.receive(m);if(m.type==='yard'||m.pocket)game?.gameBoard.guide?.sync();return;}
  if(m.type==='error'){
    if(m.id===pending?.id){pending=null;stopCat();}
    if(m.code==='checkpoint'){saveIssue=true;stub.status(explain(m.code));}
    else if($('panel').open&&!$('stub').hidden)stub.say(explain(m.code));
    else game?.toast(explain(m.code));
    draw();return;
  }
  if(m.type==='saved'){saveIssue=false;stub.status('');return;}
  if(m.type==='motion'){
    if(state?.keepsake&&!state.keepsake.town)return;
    const mate=state?.players[1-seat];
    if(mate&&state.town)mate.pose=m.pose;
    walk?.partner(m);return;
  }
  if(m.type==='correct'){walk?.restore(m.pose);return;}
  if(m.type==='print'){walk?.receive(m);return;}
  if(m.type!=='state')return;
  const previous=state;
  state=m.state;
  builder?.ack(m.ack);
  const mate=state.players[1-seat];
  if(walk)walk.partner({pose:mate?.live?mate.pose:null});
  const ack=pending&&pending.id===m.ack?pending:null;
  if(ack){
    pending=null;
    if(ack.kind==='dress'){
      $('dressing').hidden=true;stub.say('已换好冬装。');
    }
  }
  if(!state.pair||!ownTurn())stopCat();
  if(game&&previous.pair!==state.pair){
    if(previous.pair){
      game.cancel();
      game.toast(state.town?.free?'好友暂时离开，你可以继续建造':state.keepsake?.town?(state.keepsake.other==='globe'?'同伴在看首夜留影':'同伴暂时离开，仍可继续布置'):
        state.town?.sample?'已为同伴留座，还可以继续摆放小物件':'等同伴回来 · 已留住 '+state.notes.length+' 音');
    }
    if(state.pair){
      if($('panel').open&&!$('stub').hidden)$('panel').close();
      game.toast(state.town?.free?'好友已加入，一起建造吧':state.town?.sample?'两位都到站了，一起布置吧':state.notes.length?'两位都到站了':'两位都到站了，谁先敲都可以');
    }
  }
  draw();
  // A snapshot is complete. Never sound an old note on entry, resume or a gap.
  if(!game||!state.pair||previous.pair!==state.pair||state.notes.length!==previous.notes.length+1)return;
  const note=state.notes.at(-1);
  mark(note);
  if(note.seq===3){
    if(note.seat===seat&&!note.cat)walk.retreat();
    game.toast(note.seat===seat?'前三音齐了，换同伴接':'轮到你了，接三音');
  }
  if(note.seq===6){
    if(note.seat===seat&&!note.cat)walk.retreat();
    clearTimeout(finalTimer);
    if(!recital)finalTimer=setTimeout(()=>{
      if(!document.hidden&&!document.querySelector('dialog[open]')&&!playing)showTicket();
    },note.cat?900:2650);
  }
  if(cat&&ownTurn())catTimer=setTimeout(catNote,620);
}
function submit(body){
  if(!active()||pending)return false;
  const cmd={type:'act',id:randomKey(),...body};
  if(!link.send(cmd))return false;
  pending=cmd;draw();return true;
}
function dress(look){
  if(!submit({kind:'dress',name:state.players[seat].name,look}))stub.say('连接恢复后可以换装。');
}
function stopCat(){clearTimeout(catTimer);cat=false;}
function catNote(){
  if(!cat||!active()||!state.pair||!ownTurn())return;
  const east=nearPlatform(game.p);
  walk.send(performance.now(),true);
  if(!submit({kind:'cat',east,pair:state.pair,after:state.notes.length})){stopCat();draw();}
}
function help(){
  if(cat){stopCat();draw();return;}
  if(game.song.active||pending)return game.toast('松开铃绳后再请小橘帮忙');
  if(!route(game.p,0)){game.place(10);return game.toast('已回站台，再点一次请猫代敲');}
  sound.warm();cat=true;catNote();
}
function stopPlayback(){clearTimeout(replayTimer);playing=false;stub.glow(0);}
function replay(){
  if(state.notes.length!==6||playing)return;
  clearTimeout(finalTimer);
  game.cancel();sound.warm();playing=true;
  const song=phrase(state.notes);
  function next(){
    const n=song.shift();
    if(!n){stopPlayback();return;}
    mark({...n,east:nearPlatform(game.p)});
    replayTimer=setTimeout(next,song[0]?.delay??780);
  }
  next();
}
document.addEventListener('visibilitychange',()=>{
  if(!game&&document.hidden)sound.hush();
  if(document.hidden){stopPlayback();stopCat();if(state)draw();}
  else if(state)town?.wake();
});
const duet={
  town,sports:frost,
  ride:document.body.classList.contains('ride'),
  eve:document.body.classList.contains('eve'),
  looks:outfits,sound,spawn:i=>spawn(seat,i,innerWidth<innerHeight*.9,!!state.festival,noel,frost,recital),open:()=>{clearTimeout(finalTimer);stub.show();builder?.stub();},
  action:name=>builder?.action(name),pick:(...p)=>builder?.pick(...p),marker:(x,y)=>builder?.marker(x,y),
  editing:()=>builder?.editing(),paint:(...args)=>builder?.paint(...args),
  mount(instance){
    game=instance;walk=walking(game,seat,link);
    walk.restore(state.players[seat].pose,first);
    const mate=state.players[1-seat];
    walk.partner({pose:mate?.live?mate.pose:null});
    const quiet=()=>{stopCat();stopPlayback();clearTimeout(finalTimer);walk.hold();game.cancel();};
    builder=install?.({game,seat,link,walk,showTicket,quiet,arriving:first&&!state.notes.length&&!state.town?.free&&!state.town?.sample});
    if(document.body.classList.contains('polish'))game.gameBoard.greeting=greetings(game,seat,link,quiet);
    if(recital)game.gameBoard.fires=fireworks(game,seat,kind=>{
      walk.send(performance.now(),true);link.send({type:'spark',kind});
    });
    if(recital)game.gameBoard.guide=guidance(game,seat,()=>state,builder,showTicket);
    if(together)game.gameBoard.pair=partnership(game,seat,link,walk,town,()=>active()&&!!state.pair);
    if(frost)game.gameBoard.sport=winterGames(game,seat,link,walk,town,()=>active()&&!!state.pair,quiet);
    draw();
    if(!kept)stub.status('无法保留回程票 · 请保持本页打开');
    window.duet=()=>({
      seat,phase:state.phase,revision:state.revision,connected:active(),pending:!!pending,cat,playing,
      looks:outfits(),live:state.players.map(p=>!!p?.live),turn:turnOf(state.notes),
      notes:state.notes.map(n=>({...n})),partnerVisible:walk.visible,footprints:walk.footprints,
      remoteGrip:walk.hand?.bell??null
    });
  },
  ready(){link.ready();town?.time();},
  begin(){
    if(game.gameBoard.greeting?.playing||game.gameBoard.pair?.active)return false;
    if(playing||pending||cat){game.toast('稍等，上一音还没结束');return false;}
    if(state.phase==='duet'&&active()&&!ownTurn()){game.toast(explain('turn'));return false;}
    // Freeze intent at press time. Meeting someone while walking to the
    // rope cannot turn a private rehearsal into the first recorded note.
    walk.hold();
    attempt=state.phase==='duet'&&active()?{pair:state.pair,after:state.notes.length}:null;
    if(!attempt&&state.phase!=='ticket')game.toast('试音 · 不计入合奏');
    return true;
  },
  hit(bell,east){
    if(!attempt){game.flash(bell,east);walk.retreat();return;}
    if(!active()||state.pair!==attempt.pair){game.toast(explain('paused'));return;}
    walk.send(performance.now(),true);
    if(!submit({kind:'ring',bell,east,...attempt}))game.toast('尚未确认，请再试一次');
  },
  tick(now,dt,t){
    if(!game.gameBoard.onTrain&&!game.gameBoard.pair?.update(now,dt,t))walk.tick(now,dt);
    game.gameBoard.sport?.tick(t,dt);
  },
  jump(){stopCat();stopPlayback();walk.jump();draw();},
  print:s=>walk.print(s),partnerHand:()=>walk.hand,visible:()=>walk.visible
};
