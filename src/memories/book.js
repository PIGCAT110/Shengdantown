import {company,shapes} from '../fair/rules.js';
import {completed} from '../festival/rules.js';
import {captions,gestures,pots,messages,stops,shopOf,lengths,limit} from './rules.js';

const art={
  lens:'<rect x="2" y="6" width="20" height="15" rx="3"/><circle cx="12" cy="13.5" r="4.5"/><path d="M7 6l2-3h6l2 3M4 9h3"/>',
  album:'<rect x="5" y="3" width="16" height="18" rx="2"/><path d="M2 7h5M2 12h5M2 17h5M10 16l3-4 2 2 2-3 2 5"/><circle cx="12" cy="8" r="1"/>',
  post:'<rect x="2" y="5" width="20" height="15" rx="2"/><path d="M3 6l9 7 9-7M3 19l6-8m12 8-6-8"/>',
  cat:'<path d="M4 12V4l5 3h6l5-3v8a8 8 0 1 1-16 0Z"/><path d="M8 11v1m8-1v1m-6 4 2-1 2 1M2 14h4m12 0h4"/>',
  snow:'<circle cx="12" cy="15" r="7"/><path d="M3 9h18m-14 0V3h10v6m-8 4v1m6-1v1m-5 3q2 2 4 0"/>',
  ice:'<path d="M3 17V4h8v5l8 4 1 4ZM3 21h15q3 0 4-3M6 17v4m10-4v4M8 7h3m-3 3h4"/>',
  paw:'<path fill="currentColor" d="M5 17c0-3 4-8 7-8s7 5 7 8-3 4-7 2c-4 2-7 1-7-2"/><g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.1" ry="3"/><ellipse cx="9" cy="5" rx="2.1" ry="3"/><ellipse cx="15" cy="5" rx="2.1" ry="3"/><ellipse cx="20" cy="10" rx="2.1" ry="3"/></g>'
};
export const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+art[id]+'</svg>';
export const $=id=>document.getElementById(id);
export function mount(){
  $('boarding').querySelector('.express').textContent='平安夜末班车 · 共同回忆';
  $('openBuild').insertAdjacentHTML('afterend','<button id="scrap">'+icon('lens')+'<span>回忆</span></button>');
  $('ticketBuild').insertAdjacentHTML('beforebegin','<button id="ticketScrap" class="primary" hidden>打开回忆册</button>');
  $('inscription').insertAdjacentHTML('afterend','<button id="marketScrap">合影 · 相册 · 秘密邮局</button>');
  document.body.insertAdjacentHTML('beforeend',
    '<dialog id="book" aria-label="回忆册"><header><b>雪松镇<small> / 共同回忆</small></b><nav>'+
    [['lens','合影'],['album','相册'],['post','邮局']].map(([id,n])=>'<button data-tab="'+id+'">'+icon(id)+n+'</button>').join('')+
    '</nav><button data-do="close" aria-label="回镇">回镇</button></header><div id="bookAlert" role="status" hidden></div>'+
    '<div id="pages"><div id="mount"></div><div id="leaf"></div></div></dialog>');
  return $('book');
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const row=(...buttons)=>'<div class="line">'+buttons.join('')+'</div>';
function btn(op,title,arg='',active=false,disabled=false){
  return '<button data-do="'+op+'" data-value="'+esc(arg)+'"'+(active?' class="inked"':'')+(disabled?' disabled':'')+'>'+title+'</button>';
}
const heading=(k,title,description='')=>'<small class="eyebrow">'+k+'</small><h2>'+title+'</h2>'+(description?'<p>'+description+'</p>':'');
const slip=s=>'<div class="slip">'+s+'</div>';
const choice=(a,active,op)=>row(...a.map((title,n)=>btn(op,title,n,n===active)));
const faces=(pose)=>choice(gestures,pose,'face');
const seat=i=>i?'乙':'甲';
export const photoName=(o,i)=>String(i+1).padStart(2,'0')+'　'+captions[o.kind];
export function mat(title,foot=''){
  return '<div class="polaroid"><div class="negative"><span>'+icon('lens')+'相片冲洗中，可以继续选动作</span><img id="exposure" alt="'+esc(title)+'" hidden></div>'+
   '<div class="under"><b>'+esc(title)+'</b><small>'+esc(foot)+'</small></div></div>';
}
export function cameraPage(s,i,k,pose,points){
  const m=s.memories,f=s.festival,ask=m.invite,invited=ask&&ask.from!==i;
  const shop=shopOf(s.town.items),spot=!!m.perch;
  const atLake=completed(f,'sled'),length=lengths(points);
  const count=m.photos.filter(o=>o.kind!=='station'&&o.kind!=='opening').length;
  const title={cocoa:'炉边碰杯',cat:'给小橘留个座',snow:'给雪人戴顶锅',ice:'在冰上画一笔'}[k];
  const tabs=row(...[['cat','长椅'],['snow','雪人'],['ice','冰湖'],...(f.fair?[[ 'cocoa','碰杯']]:[])].map(([id,n])=>btn('place',(id==='cocoa'?'♨ ':icon(id))+n,id,id===k)));
  let line='',actions='',ok=false;
  if(k==='cat'){
    line=!shop?'开一间姜饼店，店主会送你们一张开张照。':spot?'小橘占了中间。你们一人坐一边，店主来拍。':
      '把猫窝和长椅摆在店旁，三处相距 6 米以内。记得给椅子前面留出路。';
    actions=spot?btn('visit','去长椅边'):shop?row(btn('near','帮我找个空位','',true),btn('build','自己摆')):btn('work','去筹备','',true);
    ok=spot;
  }else if(k==='cocoa'){
    const pair=company(s.town.items);ok=!!pair.seat;
    line=ok?'炉上正烤着棉花糖，来碰一碰杯。':'开好可可亭，在同一街区 6 米内摆好壁炉和双人躺椅或长椅。';
    actions=ok?btn('visit','去可可亭'):btn('work','去筹备','',true);
  }else if(k==='snow'){
    line=m.pot===null?'广场的雪人还少一顶帽子。给它挑个戴法吧。':
      '红锅'+pots[m.pot]+'。'+(f.route.some(p=>p.hook==='snow')?'围巾下还有你们挂过的灯。':'牵灯时也可以绕过它的围巾。');
    actions=choice(pots,m.pot,'pot')+btn('visit','去广场');
    ok=m.pot!==null;
  }else{
    line=!atLake?'先把冰鞋送到湖岸，再去试试新冰刀。':'到湖上各滑出 1.5 米，再打开回忆册合影。滑过的线会按顺序留在照片里。';
    actions=!atLake?btn('work','去送冰鞋','',true):slip('甲 · 朱红 '+length[0].toFixed(1)+' m　乙 · 湖蓝 '+length[1].toFixed(1)+' m')+
      row(btn('visit','去滑冰'),btn('clear','擦掉我的线','',false,!length[i]));
    ok=atLake&&length.every(a=>a>=1.5);
  }
  if(ask){
    return heading('合影邀请　/　'+seat(i)+'座',captions[k],invited?'同伴选了「'+gestures[ask.pose]+'」。选好你的动作就能拍。':'已经选了「'+gestures[ask.pose]+'」。等另一位入镜。')+
      (invited?faces(pose):'')+row(btn('cancel',invited?'下次再拍':'撤回邀请'),invited?btn('pose','一起拍','',true):'');
  }
  const room=count<limit;
  return tabs+heading('双人相机　·　'+count+' / '+limit,title,line)+actions+
    (ok&&room?'<hr><b>我的动作</b>'+faces(pose)+row(btn('invite',s.pair?'邀请合影':'等同伴回来','',true,!s.pair)):'')+
    (!room?slip('相册已满，原照已保留。'):'');
}
export function albumPage(m,id,photo){
  const n=m.photos.findIndex(a=>a.id===id),o=m.photos[n];
  const detail=!photo?'':o.kind==='ice'?slip('朱红是甲座，湖蓝是乙座。按当时的顺序重画。')+'<canvas width="640" height="288" id="iceTape" aria-label="两人的滑冰轨迹"></canvas>':
    o.kind==='cocoa'?slip(photo.items.find(a=>a.id===o.anchor).cups.map(n=>shapes[n]).join(' · ')):
    o.kind==='snow'?slip('红锅'+pots[photo.pot]+' · '+photo.route.length+' 处挂点'):
    o.kind==='cat'||o.kind==='opening'?slip(photo.items.find(a=>a.kind==='shop').sign+'　·　'+(o.kind==='cat'?'小橘在场':'店主赠照')):'';
  return heading('相册　·　'+(n+1)+' / '+m.photos.length,captions[o.kind])+
    '<div class="prints">'+m.photos.map((a,j)=>btn('see',photoName(a,j),a.id,j===n)).join('')+'</div>'+detail+
    row(btn('download','保存照片','',true,!photo),btn('attach','夹进信里','',false,!photo))+
    '<small>保存的画面不含昵称、私信或回程票。</small>';
}
function letter(l){
  return '<blockquote>'+esc(l.body||'送你一张合影。')+'<cite>—— '+esc(l.author)+'</cite></blockquote>';
}
export function postPage(s,i,draft,incoming){
  const {out,inbox,phase}=s.pocket;
  if(incoming&&inbox){
    if(inbox.status==='read')return heading('给'+seat(i)+'座 · 已收进口袋',esc(inbox.place))+letter(inbox)+btn('out','看我的寄件');
    return heading('邮差的线索',esc(inbox.hint),inbox.guide?esc(inbox.guide.name):'可以请邮差带一段路，也可以留到车上。')+
      row(btn(inbox.guide?'lead':'guide',inbox.guide?'跟邮差走':'请邮差带路','',false,phase==='train'),btn('read','拆信','',true))+btn('out','看我的寄件');
  }
  const intro=inbox?btn('in','看我的收件','',true):'';
  if(s.festival.stamps.length<2)return heading('秘密邮局','等邮差抵达','集齐两枚不同印章，就可以给同行的人写一封信。')+btn('work','再去盖一枚','',true);
  if(out?.status==='read')return intro+heading('寄件回执','同伴已经收到了','纸条收在对方的口袋里。');
  if(out?.status==='sent')return intro+heading('已封好　/　'+seat(i)+'座寄件',phase==='day'?'等灯亮，再投递':'邮差已送到',esc(out.location))+letter(out)+
    slip('这张回执只有你能看见。对方拆开后，纸条只留在对方的口袋里。');
  if(phase!=='day')return intro+heading('秘密邮局','今晚已收班');
  const targets=stops(s.town,s.festival,s.memories);
  const option=(id,name,active)=>'<option value="'+esc(id)+'"'+(active?' selected':'')+'>'+esc(name)+'</option>';
  return intro+heading('秘密邮局　/　仅自己可见','寄给'+seat(1-i)+'座的同伴',out?.status==='skip'?'这次先不寄。点灯前还能改变主意。':'等灯亮了，邮差会给对方一条线索。')+
    '<label>藏在哪里<select id="to">'+targets.map(a=>option(a.id,a.name,a.id===draft.target)).join('')+'</select></label>'+
    '<label>夹张相片<select id="gift">'+option('','不夹照片',!draft.photo)+s.memories.photos.map((a,j)=>option(a.id,photoName(a,j),a.id===draft.photo)).join('')+'</select></label>'+
    '<label for="noteText">写句话 <small id="letters"></small></label><textarea id="noteText" rows="2" maxlength="160" spellcheck="false" placeholder="可以只寄照片，也可以挑个玩笑">'+esc(draft.body)+'</textarea>'+
    row(...['镇长任命','本猫批准','冰上的画'].map((name,j)=>btn('joke',name,j,messages[j]===draft.body)))+
    row(btn('skip','先不寄'),btn('delegate','邮差代寄'),btn('post','封好寄出','',true))+
    '<small>每人一封。代寄会选最新相片，由邮差署名。草稿只留在此页，刷新后清除。</small>';
}
export function seal(){
  return '<div class="envelope"><div class="mailmark">'+icon('paw')+'<b>雪松镇</b></div><em>平安夜</em><strong>一封藏在雪里的信</strong><span>末班车邮路　·　雪松镇邮局</span></div>';
}
export function drawLine(canvas,photo,progress){
  const g=canvas.getContext('2d'),points=photo.points;
  const x=points.map(a=>a[1]),z=points.map(a=>a[2]),u=(Math.max(...x)+Math.min(...x))/2,v=(Math.max(...z)+Math.min(...z))/2;
  const scale=Math.min(532/(Math.max(...x)-Math.min(...x)||1),207/(Math.max(...z)-Math.min(...z)||1));
  const ink=['#ff9e63','#72ebff'],prev=[];
  g.clearRect(0,0,640,288);g.lineWidth=5;g.lineCap='round';
  for(const [i,a,b,cut] of points.slice(0,Math.ceil(progress*points.length))){
    const next=[320+(a-u)*scale,144+(b-v)*scale];
    if(prev[i]&&!cut){
      g.beginPath();g.strokeStyle=ink[i];g.moveTo(...prev[i]);g.lineTo(...next);g.stroke();
    }
    prev[i]=next;
  }
  for(const [i,p] of prev.entries())if(p){
    g.beginPath();g.arc(...p,8,0,Math.PI*2);g.fillStyle=ink[i];g.fill();
  }
}
