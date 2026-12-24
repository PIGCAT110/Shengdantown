import * as T from 'three';
import {group,workshop} from '../corner/craft.js';
import {smooth} from '../eve/score.js';

const $=id=>document.getElementById(id);
const words={hug:'抱一抱',cocoa:'递杯热可可'};
const centre=123.63;

// A short shared shot on the platform. Use the existing two travellers and
// two-bone arm solver, leaving both walking poses and orbit settings intact.
export function greetings(game,seat,link,quiet){
  const {view,gameBoard:board,signal}=game;
  $('share').insertAdjacentHTML('afterend','<div id="welcome" hidden><b>站台问候</b>'+
    '<small>合奏结束前，两人都在站台时可以邀请。</small>'+
    '<div class="stubActions"><button id="cupHello">递杯热可可</button><button id="hugHello">抱一抱</button></div></div>');
  $('ui').insertAdjacentHTML('beforeend','<div class="pine" id="hello" hidden>'+
    '<span id="helloText" role="status"></span><button id="acceptHello">好呀</button><button id="cancelHello">取消</button></div>');
  let offer=null,state,asking=false,playing=false,since=0,poses,seconds=0,cup=null;
  const wrist=new T.Vector3(),targets=[{},{}],gaps=[null,null];
  const side=i=>i?1:-1;
  function makeCup(){
    const node=group(game.scene),b=workshop(node,game.kit);
    b.put('pole','enamel',0xb32e29,0,0,0,.101,.167,.101);
    for(const s of [-1,1]){
      b.put('ring','enamel',0xc3442a,0,0,s*.118,.063,.048,.087,0,Math.PI/2);
      b.put('ring','copper',0xffc467,0,s*.065,0,.102,.102,.041,Math.PI/2);
    }
    b.dot('felt',0xfff5d9,0,.086,0,.098,.028,.098);
    for(let i=-1;i<=1;i++)b.dot('felt',0xffeab0,.021,.109,i*.041,.019,.013,.02);
    b.finish();node.visible=false;return node;
  }
  const send=(op,kind)=>link.send({type:'greeting',op,kind,key:offer?.key,pair:state.pair});
  function ask(kind){
    if(!state.pair||offer)return;
    quiet();$('panel').close();
    asking=true;send('ask',kind);
  }
  $('cupHello').onclick=()=>ask('cocoa');
  $('hugHello').onclick=()=>ask('hug');
  $('acceptHello').onclick=()=>{if(offer&&!playing)send('accept');};
  function cancel(){if(offer){send('cancel');receive(null);}}
  $('cancelHello').onclick=cancel;
  function sync(s,lost){
    state=s;if(lost)asking=false;
    if(offer&&(lost||!s.pair||s.notes.length===6))receive(null);
    $('welcome').hidden=lost||s.notes.length===6||!s.pair||!!offer;
    for(const id of ['cupHello','hugHello'])$(id).disabled=game.placeId()!==10;
  }
  function receive(next){
    const old=offer;offer=next;
    if(!state)return;
    if(asking&&!next)game.toast('两人回到站台后再试');
    asking=false;
    if(next&&document.hidden){cancel();return;}
    const start=!!next?.playing;
    if(start!==playing){
      playing=start;
      if(start){
        quiet();$('panel').close();$('ui').hidden=false;
        if(view.high)game.change(view.saved);
        since=performance.now();poses=[0,1].map(i=>({epoch:-1,face:-Math.PI/2,x:22.24,
          z:centre+side(i)*(next.kind==='hug'?.319:.458),lift:0,step:0}));
        if(next.kind==='cocoa')cup??=makeCup();
        gaps.fill(null);
      }else{
        view.cinema=null;view.jump=true;
        if(cup)cup.visible=false;
        game.p.epoch++;game.other.epoch++;
      }
      board.clear();board.open=board.onTrain=playing;
      document.body.classList.toggle('greeting',playing);
    }
    $('hello').hidden=!next;
    $('welcome').hidden=!!next||!state.pair||state.notes.length>=6;
    if(!next)return;
    if(!old&&$('panel').open&&next.from!==seat&&!$('stub').hidden&&$('dressing').hidden)$('panel').close();
    const mine=next.from===seat;
    $('acceptHello').hidden=mine||playing;
    $('cancelHello').textContent=playing?'结束':mine?'撤回':'下次吧';
    $('helloText').textContent=playing?words[next.kind]:(mine?'等同伴回应':'同伴邀请你')+' · '+words[next.kind];
  }
  function frame(now){
    if(!playing)return;
    seconds=Math.max(0,(now-since)/1000);
    const hug=offer.kind==='hug',t=seconds;
    const u=view.reduce?1:smooth(t,.28,1.65)*(1-smooth(t,3.8,5.15));
    const from=side(offer.from);
    const travel=view.reduce?0:from*(1-smooth(t,.55,1.95)-smooth(t,2.95,4.47));
    const z=centre+travel*.181,y=.927+.07*(1-Math.abs(travel));
    if(cup){
      cup.visible=!hug;cup.position.set(21.943,y,z);
    }
    for(const i of [0,1]){
      const s=side(i),p=poses[i];
      p.cuddle=hug?s*u:0;
      const takes=view.reduce?1:i===offer.from?1-smooth(t,2.67,3.65):smooth(t,1.26,2.38);
      const h=targets[i];
      h.arm=i;h.weight=hug?u:takes;
      h.x=hug?22.467:21.943;h.y=hug?(i?.849:.995):y;
      h.z=hug?centre-s*.232:z+s*.15;h.greeting=true;
      if(!hug){
        // Raise the free hand only within reach of the approaching handle.
        h.z=centre+s*Math.max(.15,s*(h.z-centre));
      }
    }
    const distance=Math.max(2.53,2.21/view.camera.aspect);
    view.cinema={eye:[22.24-distance,1.13,centre-.19],at:[22.24,.89,centre],fov:43};
  }
  function after(actors){
    if(!playing)return;
    for(const [k,a] of actors.entries()){
      const i=seat^k,h=targets[i];
      a.root.visible=true;
      gaps[i]=h.weight<.999?null:a.palms[i].getWorldPosition(wrist).distanceTo(h);
    }
  }
  window.greeting=()=>({playing,kind:offer?.kind,from:offer?.from,seconds,gaps:gaps.slice()});
  window.addEventListener('keydown',e=>{
    if(!offer||$('panel').open)return;
    if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();cancel();return;}
    if(playing&&!e.target.closest('button'))e.stopImmediatePropagation();
  },{capture:true,signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();},{signal});
  return {sync,receive,frame,after,get playing(){return playing;},pose:k=>poses[seat^k],hand:k=>targets[seat^k]};
}
