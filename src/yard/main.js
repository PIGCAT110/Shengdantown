import {townExtension} from '../duet/main.js';
import {randomKey} from '../duet/channel.js';
import {places} from '../corner/score.js';
import {types,lands,sides,assess,at,same,snap,nearby,plot,bounds,paths,occupied} from './sites.js';
import {streetscape} from './scene.js';
import {shelf,picture} from './shelf.js';
import {planner} from './planner.js';
import {repeatAt} from './streets.js';
import {protectCancel} from '../device/cancel.js';
import {recital} from '../advent/enabled.js';
const $=id=>document.getElementById(id);
const hide=(id,value)=>{$(id).hidden=!!value;};
const label=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text;};
const stationLabel=['甲','乙'];
const festival=document.body.classList.contains('festival');
if(!festival&&!location.hash.startsWith('#invite=')){
  $('begin').insertAdjacentHTML('beforeend','<button type="submit" id="practice">直接试建 · 带一家已开张的小店</button>');
}
$('boarding').querySelector('.express').textContent=festival?'平安夜末班车 · 筹备篇':'平安夜末班车 · 共建篇';
if(!festival)townExtension(district);
export function district({game,link,walk,seat:i,showTicket,quiet}){
  const j=1-i,{view}=game;
  const stage=streetscape(game);
  let waitingKind=null;
  const on=(id,handler)=>$(id).onclick=handler;
  shelf();
  if(recital){
    $('workshop').insertAdjacentHTML('beforeend','<button type="button" id="buildLake" class="pine">去冰湖</button>');
    if(document.body.classList.contains('snowStory')){
      $('buildLake').insertAdjacentHTML('beforebegin','<button type="button" id="buildFair" class="pine">小游戏</button>');
      on('buildFair',()=>{
        if(busy()||current()||flag||review){note('请先完成或取消这次试摆');return;}
        done();game.change('follow');$('soloTown').click();
      });
    }
    on('buildLake',()=>{
      if(busy()||current()||flag||review){note('请先完成或取消这次试摆');return;}
      done();game.change('follow');
      if(!game.gameBoard.sport?.iceInvite)game.place(11);
    });
  }
  if(game.sound.music){
    const settings=$('gear').cloneNode(true);
    settings.id='buildGear';
    settings.className='';
    settings.onclick=()=>game.modal('settings');
    $('finishBuild').before(settings);
  }
  let state,town,enabled=false,editing=false,offline=false,first=true,plotId=2;
  let drafts=[null,null],flags=[null,null],tool='stock',pending=null,latest=null,flag=null,review=null;
  let queued=null,moveTimer=0,noteTimer=0,visitAfter=null,signature='',lastWhole=false;
  const current=()=>drafts[i],theirs=()=>drafts[j],peek=()=>flag||current()?.o;
  const offered=()=>theirs()?.offer;
  const find=id=>town?.items.find(o=>o.id===id);
  const full=()=>view.whole;
  const busy=()=>!!pending||!!latest||!!queued;
  const nowPoint=()=>({x:snap(view.map.x),z:snap(view.map.z),r:0});
  const buttons=['rotate','store','visit','commit','decline','drop'];
  const people=()=>state.players.map((p,k)=>p&&(k===i?game.p:p.pose));
  const plans=$('pageLeft')?planner({stage,people,signal:game.signal,focus:p=>{focus(p,1);draw();},note,
    visit:o=>{if(editing&&!busy()&&!current()&&send('visit',{item:o.id,v:o.v}))pending.sight=o;},
    place:p=>{if(!busy()&&!current()&&!flag&&editing&&tool==='stock')send('take',p);}}):null;
  let repeatReceipt=null;
  const error=o=>assess(town.items,o,people());
  const noMove=d=>{const old=d&&find(d.o.id);return old&&old.packed===d.o.packed&&same(old,d.o);};
  const badge=()=>state.players[j]?.name||'同伴';
  function note(s){
    if(!editing){game.toast(s);return;}
    clearTimeout(noteTimer);hide('notice',false);label('notice',s);
    noteTimer=setTimeout(()=>hide('notice',true),3200);
  }
  function send(op,body={}){
    if(offline||!link.send)return;
    const id=randomKey();
    if(!link.send({type:'yard',op,id,key:current()?.key,...body}))return;
    if(op==='take')game.sound.cue?.('pick');
    if(op==='move')latest=id;else pending={id,op};
    return id;
  }
  function focus(p,zoom=1,ease=true){
    if(ease&&view.high)view.ease(390);
    view.map.level=zoom;view.map.landmark=false;
    view.aim(p.x,p.z);
    if(zoom<=1){
      const bias=innerHeight<540?.65:.8;
      view.aim(p.x-bias*Math.sin(view.map.yaw),p.z+bias*Math.cos(view.map.yaw));
    }
    const region=plot({x:p.x,z:p.z,w:0,d:0});
    if(region>=0)plotId=region;
  }
  function pointPlot(dir){
    if(offline)return;
    plotId=(plotId+3+dir)%3;
    const p=lands[plotId],zoom=innerHeight<540?2:plotId===1||innerWidth<620?0:1;
    focus(p,zoom);
    if(peek()&&!current()?.undo)setPoint({x:p.x,z:p.z,r:peek().r});
    draw();
  }
  function start(center){
    if(!enabled||offline){game.toast(offline?'等连接恢复再建造':'先和同伴奏完六音');return;}
    if($('panel').open)$('panel').close();
    if(!editing){
      quiet();editing=true;tool='stock';review=flag=null;
      game.change('map');view.map.yaw=.29;
      focus(center||lands[plotId],innerHeight<540?2:innerWidth<620||plotId===1?0:1,false);
      hide('ui',false);
    }else if(center)focus(center);
    draw();
  }
  function forget(){
    clearTimeout(moveTimer);queued=latest=null;
  }
  function done(){
    waitingKind=repeatReceipt=null;plans?.close();
    if(current())send('cancel');
    forget();editing=false;review=flag=visitAfter=null;hide('notice',true);
    if(view.high)game.change(view.saved||'first');
    if(town.sample&&!state.players[j])$('ticket').querySelector('small').textContent='试建';
    draw();
  }
  function cancel(){
    if(pending)return;
    plans?.stop();
    if(flag||review){flag=review=null;draw();}
    else if(current()){forget();send('cancel');}
    else done();
  }
  function setPoint(point){
    if(review||current()?.undo||!editing||pending||full())return;
    const o=peek();if(!o)return;
    const clipped=v=>Math.min(150,Math.max(-150,snap(v)));
    const pos={x:clipped(point.x),z:clipped(point.z),r:point.r??o.r};
    if(flag){Object.assign(flag,pos);draw();return;}
    if(same(o,pos)&&!o.packed)return;
    if(current().offer)note('位置已改，重新提议后再一起确认');
    current().offer=null;
    Object.assign(o,pos,{packed:false});
    queued=pos;
    if(!moveTimer)moveTimer=setTimeout(()=>{
      moveTimer=0;if(queued&&current())send('move',queued);
      queued=null;draw();
    },52);
    draw();
  }
  function useFlag(k){
    const f=flags[k];if(!f)return;
    if(!editing)start(f);else focus(f,innerHeight<540?2:innerWidth<620?0:1);
    if(k===i&&!current()){send('pull');note('收回了自己的小旗');}
    else if(peek()&&!current()?.undo){setPoint(f);note('试试旗子这里，确认后才会移动');}
    else note('从木箱挑一件，再点这面旗试摆');
    draw();
  }
  function consult(){
    if(town.free&&(!state.players[j]?.live||!theirs()&&!flags[j])){showTicket();return;}
    if(!editing)start();
    if(!state.players[j]){showTicket();return;}
    if(offered()){
      if(current()||flag){note('先放下手里的布置，再看同伴的提议');return;}
      review=offered();focus(theirs().o,innerHeight<540?2:innerWidth<620?0:1);
    }else if(flags[j])return useFlag(j);
    else if(theirs())focus(theirs().o,0);
    else if(!state.players[j].live)note('已保留同伴的座位，等对方回来');
    draw();
  }
  function take(o){
    if(!o||busy()||full()||current()||review||flag)return;
    if(theirs()?.o.id===o.id){note('同伴正在挪这件'+types[o.kind].name);return;}
    focus(o,innerHeight<540?2:innerWidth<620?0:1);send('take',{item:o.id,v:o.v});
  }
  function create(kind){
    if(full())return note('先点一处街区，放大后再布置');
    if(busy()||current()||review||flag)return;
    // Search with the destination camera, not the view between the rack and
    // the district. Otherwise every valid empty spot appears off screen.
    if((state.keepsake?.town||town.free)&&view.changing){waitingKind=kind;return;}
    if(types[kind].joint){
      plans?.stop();
      const shop=town.items.find(o=>o.kind===kind);
      if(shop)return take(shop);
    }
    const center=nowPoint();
    const near=lands[plotId];
    if(Math.hypot(center.x-near.x,center.z-near.z)<1.8)Object.assign(center,at({...near,r:0}));
    let point=center;
    // Start on nearby free snow instead of hiding a small preview inside a shop.
    if(error({...center,kind})){
      search:for(let r=1;r<=13;r+=.5)for(const angle of [0,Math.PI,.42,2.72,.91,2.22,1.57,-.43,-2.7,-1.57]){
        const x=snap(center.x+r*Math.cos(angle)),z=snap(center.z+r*Math.sin(angle));
        const screen=view.project(x,.09,z);
        if(screen.x<37||screen.x>innerWidth-37||screen.y<95||screen.y>innerHeight-130)continue;
        if(!error({kind,x,z,r:0})&&!stage.choose(screen.x,screen.y)){
          point={x,z,r:0};break search;
        }
      }
    }
    send('take',{kind,...point});
  }
  function accept(){
    if(busy()||full()||view.changing||$('commit').disabled)return;
    if(flag)send('flag',at(flag));
    else if(review&&review===offered())send('agree',{key:theirs().key,offer:review});
    else if(current()){
      const d=current();
      send('submit',{step:d.step,...at(d.o),pack:d.o.packed});
    }
    draw();
  }
  function inventory(){
    const key=town.version+'-'+town.sample;
    if(signature===key)return;
    signature=key;
    $('bag').querySelector('span').textContent='已摆 '+town.items.filter(o=>!o.packed).length;
    $('stockList').replaceChildren();
    if(!town.items.length)$('stockList').textContent='木箱里挑一件，试试放在雪地上。';
    for(const o of town.items){
      const b=document.createElement('button');b.dataset.item=o.id;b.innerHTML=picture(o.kind);
      const s=document.createElement('span');
      s.textContent=o.packed?'找回 · '+o.sign:o.sign;b.append(s);
      if(o.packed)b.className='isPacked';
      b.onclick=()=>take(o);$('stockList').append(b);
    }
  }
  function draw(){
    if(!state)return;
    const available=enabled&&!offline;
    const ready=enabled&&(town.free||town.sample||state.notes.length===6);
    document.body.classList.toggle('hasTown',ready||editing);
    document.body.classList.toggle('building',editing);
    document.body.classList.toggle('sample',!!town?.sample);
    document.body.classList.toggle('freeTown',!!town?.free);
    hide('startYard',!ready||offline||editing);hide('workshop',!editing);hide('ticketBuild',!available);
    // Submitting may consume the draft. Wait for its receipt before letting
    // the close button send a cancellation for an already placed item.
    $('finishBuild').disabled=pending?.op==='submit';
    if(!available)return;
    label('address',town.free?'自由建造':town.sample?'试建街区':'雪松镇 · 选址');
    label('landName',lands[plotId].name);
    const d=current(),other=theirs(),pick=review?other:d,o=flag||pick?.o;
    const action=offered()?'查看'+badge()+'的提议':flags[j]?'试试'+badge()+'的旗位':other?'看'+badge()+'试摆':
      town.free&&!state.players[j]?.live?(i?'等待好友回来':state.players[j]?'邀请好友回来':'邀请好友'):
      !state.players[j]?'邀请同伴':!state.players[j].live?'等同伴回来':town.free?'共建中 · '+badge():'';
    if(town.free)label('inviteMate','邀请好友');
    hide('inviteMate',!!state.players[j]);hide('seeOther',!state.players[j]||!action);
    label('seeOther',action);label('partnerPlan',action);hide('otherAction',!action||review);
    if(!editing)return;
    inventory();
    hide('shelf',!!o);hide('decide',!o);
    const isWhole=full();
    const clue=plans?.draw(plotId,tool,o,!busy(),isWhole);
    label('tip',isWhole?'全镇定位 · 点一处返回街区':!o&&tool==='stock'?'挑一件试摆，或点街上的物件移动':'');
    hide('tip',!$('tip').textContent);
    hide('items',tool!=='stock');hide('stockList',tool!=='bag');
    for(const id of ['stock','bag'])$(id).setAttribute('aria-pressed',String(tool===id));
    $('undo').disabled=!town.last[i]||busy()||isWhole;
    $('plant').disabled=isWhole||busy();
    if(!o)return;
    for(const id of buttons){hide(id,false);$(id).disabled=false;}
    const f=!!flag,seeing=!!review,ret=!!pick?.undo,m=types[o.kind];
    const old=pick?.source?find(o.id):null,packed=o.packed;
    const issue=f?'':error(o);
    const reason=isWhole?'全览只用于定位，点一下地面回街区':issue;
    const wait=!!(d?.offer&&!seeing),fixed=ret||seeing;
    const joint=!f&&m.joint&&!town.free,hold=joint&&!state.pair;
    const name=f?'备选旗':(ret?'撤回 · ':seeing?'同伴提议 · ':'')+(o.opened?o.sign:m.name);
    label('itemName',name+(packed?' · 收起':' · 朝'+sides[o.r]));
    let line=f?'点雪地插旗，同伴可以试摆在这里':seeing?'确认这一版，双方都会看到变化':ret?'只退回你上一次布置':wait?
      '等同伴确认 · 再移动会撤销提议':old?.opened?'保留「'+old.sign+'」和'+old.stamp+'印章':joint?
      (festival?'双方同意选址，收工后点「筹备」':'双方同意后搭建，开业挑战留待后续'):'点地面或拖底座，半米吸附';
    if(packed){
      const names=nearby(town.items,o);
      line='收回木箱'+(names.length?'，会与'+[...new Set(names)].slice(0,2).join('、')+'分开':'')+(o.mail?'，信件改由邮筒保管':'');
      if(state.memories?.perch?.includes(o.id))line='小橘会离座，已拍的照片保留';
      if(state.memories&&!town.free)line+=' · 如有信由邮筒代收';
    }
    if(hold)line='要两人一起确认，等同伴到站';
    if(busy())line='正在核对落点…';
    if(clue&&!issue&&!busy()&&!fixed&&!hold&&!packed&&!noMove(d))line=clue;
    label('hint',reason||line);
    $('proposal').classList.toggle('invalid',!!reason);
    hide('rotate',f?false:fixed||packed);hide('store',!old||fixed||old.packed||packed);
    hide('visit',!old||old.packed||packed||fixed||!noMove(d));
    hide('decline',!seeing);
    $('store').disabled=$('rotate').disabled=$('visit').disabled=!!pending;
    $('commit').disabled=!!(view.changing||busy()||wait||reason||hold||(!f&&!seeing&&noMove(d)));
    label('commit',f?'插在这里':seeing?'同意方案':wait?'已提议':joint?'请同伴确认':ret?'确认撤回':packed?'确认收起':'放在这里');
  }
  function stub(){
    if(!enabled)return;
    if(town.sample){
      label('heading','试建街区 · 双人车票');
      label('receipt','试建样本自带已开店铺，不计入正式旅程。');
      hide('roll',true);hide('replay',true);
    }
  }
  function validReview(){
    if(review&&review!==offered()){
      review=null;note('提议已更新，请查看新的落点');
    }
  }
  function sync(next,lost){
    const prev=town?.version,wasOffline=offline;
    const opened=festival&&next.festival.book>state?.festival.book&&next.festival.ledger.at(-1)?.kind==='bake';
    const released=theirs()&&!next.players[j]?.live&&!next.drafts[j]?theirs().o:null;
    state=next;offline=lost;
    town=state.town;enabled=!!town&&(document.body.classList.contains('snowStory')||town.free||town.sample||state.notes.length===6);
    if(!town)return;
    if(lost){
      drafts=[null,null];flags=[null,null];pending=flag=review=null;forget();visitAfter=null;
      if(editing)done();
      draw();return;
    }
    game.gameBoard.freeTown=!!town.free;
    const completion=plans?.update(town,next.festival?.fair?.prizes);
    if(!plans&&next.festival?.fair)for(const el of $('items').children){
      if(types[el.dataset.kind].prize)el.hidden=!town.free&&!next.festival.fair.prizes.includes(el.dataset.kind);
    }
    stage.update(town,wasOffline,next.festival);
    const change=prev!=null&&town.version!==prev;
    if(change&&!opened){
      const obj=town.items.find(a=>a.id===(current()?.o.id||theirs()?.o.id));
      if(!wasOffline)game.sound.cue?.(obj?.packed?'pack':'place');
      const message=obj?(obj.packed?'已收进木箱':obj.opened?'搬好了，店招和印章都在':'已放好「'+obj.sign+'」'):'街区已更新';
      if(!offered()||review!==offered())review=null;
      note(completion||message);
    }
    if(!latest&&!queued)drafts=state.drafts;
    flags=state.flags;
    if(!current())forget();
    validReview();draw();
    if(released&&editing)note('同伴已离线，'+types[released.kind].name+'可以重新选取');
    if(town.free&&first)start();
    const id=repeatReceipt;repeatReceipt=null;
    if(id&&change&&editing&&plans?.repeat&&!busy()&&!current()){
      const o=find(id);
      if(o&&o.by===i&&!o.packed){
        const point=repeatAt(town.items,o,people());
        if(!point||town.items.length>=96){plans.stop();note('连放到这里 · 前方没有空位');}
        else{
          const pos=view.project(point.x,0,point.z);
          if(pos.x<80||pos.x>innerWidth-80||pos.y<136||pos.y>innerHeight-185)focus(point,view.map.level);
          send('take',point);
        }
      }
    }
    if(town.sample){
      $('ticket').querySelector('small').textContent='试建';
      if(first)start();
    }
    first=false;
  }
  function ack(id){
    if(id&&id===pending?.id){
      if(pending.op==='submit'&&plans?.repeat&&editing&&current()&&!current().source&&!current().undo)
        repeatReceipt=current().o.id;
      pending=null;return true;
    }
    return false;
  }
  function receive(m){
    const op=pending?.op,sight=pending?.sight,ok=ack(m.ack);
    if(m.error)repeatReceipt=null;
    if(m.type==='arrival'){
      done();walk.restore(m.pose);
      if(ok&&sight){
        game.change('first');
        const height={bench:.76,starTree:2.12,birdhouse:1.87,sled:.79,mailbox:1.04,snowman:1.16}[sight.kind];
        view.look.first=Math.atan2(1.32-height,Math.hypot(sight.x-m.pose.x,sight.z-m.pose.z));
        note('到了 · '+m.name+'　点建造返回木箱');return;
      }
      game.change('follow');view.look.follow=.058;
      view.look.arm=3.86;note('到了 · '+m.name);return;
    }
    const last=current(),was=!!last,changed=last?.key!==m.drafts[i]?.key;
    if(m.ack===latest||changed)latest=null;
    drafts=m.drafts;flags=m.flags;
    state.drafts=drafts;state.flags=flags;
    if(current()&&last&&!changed&&(latest||queued))drafts[i]=last;
    if(!current())forget();
    if(was&&!current()&&m.note)review=null;
    if(!editing&&current()&&!pending)send('cancel');
    if(ok&&op==='flag'&&!m.error){flag=null;note('旗子插好了，同伴能看到这里');}
    if(ok&&op==='undo'&&current())focus(current().o);
    if(ok&&op==='cancel'&&visitAfter){
      const target=visitAfter;visitAfter=null;send('visit',{item:target.id,v:target.v});
    }
    if(ok&&['agree','decline'].includes(op))review=null;
    validReview();
    if(m.error||m.note)note(m.error||m.note);
    draw();
  }
  function pageStock(direction){
    const list=$(tool==='stock'?'items':'stockList');
    list.scrollBy({left:direction*Math.max(100,list.clientWidth-90),behavior:view.reduce?'instant':'smooth'});
  }
  if($('pageLeft')){
    on('pageLeft',()=>pageStock(-1));on('pageRight',()=>pageStock(1));
  }
  function toggle(id){if(id!=='stock')plans?.stop();tool=id;draw();$(id).blur();}
  for(const el of $('items').children)el.onclick=()=>create(el.dataset.kind);
  on('openBuild',()=>start());on('ticketBuild',()=>start());on('finishBuild',done);
  on('prevPlot',()=>pointPlot(-1));on('nextPlot',()=>pointPlot(1));on('locate',()=>pointPlot(0));
  on('spinMap',()=>{if(!full()){view.ease(320);view.map.yaw+=Math.PI/4;}});
  on('zoomIn',()=>view.zoom(-1));on('zoomOut',()=>view.zoom(1));
  on('inviteMate',showTicket);on('seeOther',consult);on('partnerPlan',consult);
  on('stock',()=>toggle('stock'));on('bag',()=>toggle('bag'));
  on('plant',()=>{if(!busy()){plans?.stop();flag=nowPoint();draw();}});
  on('undo',()=>{const l=town.last[i];if(l&&!busy())send('undo',{item:l.id,v:l.v});});
  on('rotate',()=>{const o=peek();if(o){game.sound.cue?.('rotate');setPoint({...o,r:(o.r+1)%4});}});
  on('store',()=>{if(current()&&!busy())send('pack',at(current().o));});
  on('visit',()=>{if(current()&&!busy()){visitAfter=current().o;send('cancel');}});
  on('decline',()=>{if(review===offered()&&review&&!pending)send('decline',{key:theirs().key,offer:review});});
  on('commit',accept);on('drop',cancel);
  if(document.body.classList.contains('polish')){
    protectCancel($('drop'),game.signal,
      ()=>editing&&!offline&&!pending&&!review&&!flag&&current()?.key,cancel);
  }
  for(const k of [0,1])on('flag'+k,()=>useFlag(k));
  function action(name){
    if(!enabled||offline)return false;
    if($('townBook')?.open)return true;
    if(name==='build'){if(editing){if(pending?.op!=='submit')done();}else start();return true;}
    if(!editing)return false;
    if(name==='confirm')accept();
    else if(name==='reset')$('rotate').click();
    else if(name==='escape')cancel();
    else if(['plus','minus','turnLeft','turnRight','close','sound','photo'].includes(name))return false;
    return true;
  }
  function pick(x,y){
    if(!editing)return;
    const point=view.groundPoint(x,y);if(!point)return;
    if(full()){focus(point,1);draw();return;}
    if(peek()){setPoint(point);return;}
    if(review)return;
    const id=stage.choose(x,y);
    if(id)take(find(id));
    else note('先从木箱里挑一件，或点「插旗」');
  }
  function marker(x,y){
    const o=peek();
    if(!editing||!o||review||current()?.undo)return null;
    const p=view.project(o.x,.09,o.z);
    if(!flag&&x!=null)p.hit=stage.grab(i,x,y);
    return p;
  }
  let lastKey='',blocked=0,bad=[false,false],transitioning=false;
  function paint(now,dt){
    if(!town)return;
    if(recital&&editing)label('buildLake',game.gameBoard.sport?.iceInvite?'回应冰湖邀请':'去冰湖');
    if(waitingKind&&!view.changing){
      const kind=waitingKind;waitingKind=null;
      if(editing&&!offline&&tool==='stock')create(kind);
    }
    if(enabled&&!editing&&game.placeId()===5){
      const n=plot({x:game.p.x,z:game.p.z,w:0,d:0});
      label('place',n>=0?lands[n].name:places[5].name);
    }
    const ds=offline?[null,null]:drafts;
    // A walker can enter or leave a stationary preview between room snapshots.
    // Only recompute the full route when the footprint changes occupancy.
    let mask=0;
    for(const k of [0,1]){
      const o=ds[k]?.o;
      if(o&&!o.packed&&occupied(bounds(o),people()))mask|=1<<k;
    }
    if(mask!==blocked){
      blocked=mask;lastKey='';
      if(editing)draw();
    }
    const decision=ds.map(d=>d&&[d.o.id,d.o.x,d.o.z,d.o.r,d.o.packed,d.offer]).join('/')+town.version;
    if(decision!==lastKey){
      lastKey=decision;bad=ds.map(d=>!!(d&&error(d.o)));
    }
    if(lastWhole!==full()||transitioning!==view.changing){
      lastWhole=full();transitioning=view.changing;draw();
    }
    const pins=flags.slice();if(flag)pins[i]=flag;
    stage.draw(now,dt,editing,pins,ds,bad);
    for(const k of [0,1]){
      for(const pin of [false,true]){
        const o=pin?pins[k]:ds[k]?.o,el=$((pin?'flag':'mark')+k);
        if(!o||o.packed||!editing&&i===k||full()||offline||
          pin&&ds.some(d=>d&&d.o.x===o.x&&d.o.z===o.z)){el.hidden=true;continue;}
        const point=view.project(o.x,pin?2.61:types[o.kind].h+.43,o.z);
        const visible=point.inFront&&point.x>42&&point.x<innerWidth-42&&point.y>83&&point.y<innerHeight-82;
        el.hidden=!visible;if(!visible)continue;
        el.style.transform='translate3d('+Math.round(point.x)+'px,'+Math.round(point.y)+'px,0) translate(-50%,-100%)';
        const span=el.querySelector('span');
        const text=pin?(k===i?'我的旗':'试摆这里'):stationLabel[k]+'座 · '+(ds[k].offer?'待确认':bad[k]?'换个位置':'试摆');
        if(span.textContent!==text)span.textContent=text;
      }
    }
  }
  window.yard=()=>({editing,enabled,streetScenes:plans?.summary,repeating:plans?.repeat,sample:town?.sample,free:!!town?.free,region:plotId,offline,busy:busy(),whole:full(),
    version:town?.version,items:town?.items,layout:paths(town.items),flags,review:!!review,
    previews:drafts.map(d=>d&&({o:d.o,offer:!!d.offer,step:d.step,undo:d.undo})),
    aim:{...view.map},marker:marker()&&{...marker()},hint:$('hint').textContent,
    companion:state.players[j]?.live?view.project(state.players[j].pose.x,.09,state.players[j].pose.z):null,
    pins:town.items.filter(o=>!o.packed).map(o=>({id:o.id,base:view.project(o.x,.09,o.z),...view.project(o.x,types[o.kind].h*.5,o.z)}))});
  return {action,pick,marker,paint,receive,sync,stub,ack,editing:()=>editing,start,done,send,take,
    preview(kind,point){start(point);if(editing&&!busy()&&!current())send('take',{kind,...at(point)});}};
}
