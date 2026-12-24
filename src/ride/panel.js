import {$,icon,photoName} from '../memories/book.js';
import {rockets} from '../festival/rules.js';
import {headings,end} from './route.js';
import {hearth} from '../advent/enabled.js';

const brass='<svg viewBox="0 0 24 24"><path d="M4 5h5v3h9l3-3v14l-4-3H9V9H4Zm5 9H3v-4h6m7-2v8M8 16l-1 5h4l1-5"/></svg>';
const stamp='<svg viewBox="0 0 24 24"><path d="M4 15h16M7 19l-3 3m13-3 3 3M5 9h14m-7-5v5M8 12h1m6 0h1M8 3h8q4 0 4 4v7q0 4-4 4H8q-4 0-4-4V7q0-4 4-4Z"/></svg>';
export const mark=i=>i?'乙座':'甲座';
export function reflect(node,key,value){
  if(!hearth||node[key]!==value)node[key]=value;
}
export const label=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s;};
export function mount(){
  $('ticketTower').insertAdjacentHTML('beforebegin','<button id="rideTicket" class="primary" hidden></button><button id="rideAlbum" hidden>沿途相册 · 本机照片</button>');
  document.body.insertAdjacentHTML('beforeend',
    '<dialog id="dispatch" aria-label="末班车检票"><header>'+stamp+'<strong>环镇夜车</strong><span id="seatMark"></span></header>'+
    '<section><figure><div id="still"><span>雪松镇　✧　平安夜</span><img alt="选中的相片" hidden></div><figcaption id="subject"></figcaption></figure>'+
    '<div class="inspection"><label for="preference">想再看一眼哪里？</label><select id="preference"></select>'+
    '<p id="ticketHint"></p><div id="sockets"><span></span><span></span></div><p id="printHint" role="status"></p></div></section>'+
    '<footer><button id="backTown">继续逛</button><button id="punchIn"></button></footer></dialog>');
  $('ui').insertAdjacentHTML('beforeend',
    '<section id="carriage" aria-label="夜车窗边" hidden><div id="pan" aria-label="拖动环视，轻点指给同伴"></div>'+
    '<div id="sill"></div><div id="railNow"><b></b><div><i></i></div></div>'+
    '<figure id="revisit" hidden><img alt="回忆册里的相片"><figcaption></figcaption></figure>'+
    '<span id="pinpoint" hidden></span><div id="trainNote" role="status" hidden></div>'+
    '<div class="pine" id="rideTools"><button id="whistle" aria-label="拉汽笛">'+brass+'汽笛</button>'+
    '<button id="shoot">'+icon('lens')+'拍照</button><button id="recenter">回正</button>'+
    '<button id="envelope">'+icon('post')+'座位信</button></div>'+
    '<aside id="seatMail" hidden><button id="fold">收好</button><b></b><p></p><img hidden alt="随信相片"></aside>'+
    '<section id="resumeRide" hidden class="pine"><b></b><span></span><button id="resumeBoth"></button></section></section>');
}
export function ticket(s,i,busy,photo,offline,opening=false){
  const r=s.ride,night=s.pocket.phase==='night',complete=r.step===end,other=r.checked[1-i],mine=r.checked[i];
  $('rideTicket').hidden=!night||offline;
  $('rideAlbum').hidden=!complete;
  label('rideTicket',other?'同伴已检票 · 去站台':'去站台 · 选照检票');
  if(complete){
    $('stationWalk').hidden=true;label('wayLabel',s.pocket.inbox?.status==='sealed'?'座位信':'已回站');
    label('heading',$('stub').hidden?$('heading').textContent:'夜车已回站 · 四只铃');
    label('receipt','沿途相册只留在这个浏览器。可以接着逛，也能回去布置小镇。');
    if(s.pocket.inbox)label('ticketTower',s.pocket.inbox.status==='sealed'?'座椅上有一封信':'读口袋里的信');
  }else if(night){
    label('wayLabel',other?'去会合':'夜车');
    reflect($('ticket').querySelector('small'),'textContent',s.pocket.inbox?.status==='sealed'?'有信 · 点此':'平安夜');
    if(!$('way').dataset.train){$('way').querySelector('svg').outerHTML=stamp;$('way').dataset.train='yes';}
  }
  if(!opening&&!$('dispatch').open)return;
  const step=r.step,waiting=!!r.loading;
  label('seatMark',mark(i)+'　/　'+(step>=0?'准备上车':'雪松站台'));
  reflect($('preference'),'disabled',mine||step>=0||!!busy);
  const sparks=s.festival.sparks;
  label('ticketHint',step>=0?'两张车票已收好，正在准备沿途风景。':
    '行车约 80 秒。每人可挑一张，也可以随车看看。今晚有'+(sparks.length?sparks.map(k=>rockets[k]).join('、'):'星形')+'烟花。');
  for(const [k,el] of Array.from($('sockets').children).entries()){
    reflect(el,'textContent',mark(k)+(k===i?' · 你':'')+(r.checked[k]?(hearth?'　✓ 已检':'　已检'):'　待检'));
    el.classList.toggle('latched',r.checked[k]);
  }
  label('printHint',offline?'正在找回车票…':r.issue?'保存失败，请两人重新检票':!s.pair?'等同伴回来后一起检票':
    waiting?r.ready[i]?'风景已就绪，等同伴':'正在取回相片和冰痕…':
    mine?'等另一位旅客检票，出发前可收回。':other?'同伴在等你，检票后就出发。':'两人都检票才出发，未拆的信送到各自座位。');
  label('punchIn',busy?'请稍候':mine?'收回车票':'检票上车');
  reflect($('punchIn'),'disabled',!!busy||offline||!s.pair||waiting);
  reflect($('backTown'),'disabled',!!busy||mine||step>=0);
  const select=$('preference');
  if(select.options.length!==s.memories.photos.length+1){
    select.replaceChildren(new Option('随车看看',''));
    s.memories.photos.forEach((o,n)=>select.add(new Option(photoName(o,n),o.id)));
  }
  reflect(select,'value',photo||'');
}
export function resume(s,i,pending,offline){
  const r=s.ride,mine=r.checked[i],q=$('resumeRide');
  q.hidden=!!r.play&&!offline;
  if(q.hidden)return;
  q.querySelector('b').textContent='环镇夜车　·　'+headings[r.step];
  q.querySelector('span').textContent=offline?'连接中断，正在找回座位':r.issue?'未能保存，请两人重新确认':!s.pair?'同伴离线，夜车会等你们':
    r.loading?r.ready[i]?'等同伴的风景就绪':'正在准备相片和灯火':mine?'等同伴准备好':'从这一段的开头继续';
  label('resumeBoth',r.loading?'准备中…':mine?'取消准备':'准备续乘');
  $('resumeBoth').disabled=!!pending||!!r.loading||offline||!s.pair;
}
