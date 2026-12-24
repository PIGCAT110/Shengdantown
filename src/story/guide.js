import * as T from 'three';
import {trailTo,front} from '../yard/sites.js';
import {turnOf} from '../duet/rules.js';
import {stamped,projects} from '../festival/rules.js';
import {surface} from '../corner/locomotion.js';

const $=id=>document.getElementById(id);
const station={x:23.75,z:123.64},plaza={x:-1,z:11.8},hill={x:-44,z:-47};
const task=(id,title,hint,label,goal)=>({id,title,hint,label,goal});
export function objective(s,i,skip=false){
  const f=s.festival,m=s.notes.length,j=1-i,mail=s.pocket,shop=s.town.items.find(o=>o.kind==='shop');
  if(s.town.free||s.keepsake||s.town.sample)return null;
  if(s.drafts?.[j]?.offer)return task('review','同伴选好了位置','看过位置和朝向，再决定是否同意。','查看提议',s.drafts[j].o);
  if(!s.pair)return task('invite','等一位同行旅客','可先独自玩小游戏、逛街或建造。','邀请同伴');
  if(m<6){
    const my=m===0||turnOf(s.notes)===i;
    return task('bells',my?'敲响站台铜铃':'轮到同伴接奏',my?'点铜铃或按 1～4，再敲 '+(3-m%3)+' 下。':'你可以先去逛逛，等下一段旋律。','回铃架',station);
  }
  if(f.offer)return task('offer',f.offer.from===i?'等同伴回应':'同伴发来邀请',f.offer.kind==='fire'?'一起选择夜车烟花':projects[f.offer.kind]?.title||'一起筹备','查看邀请');
  if(mail?.phase==='night'){
    if(mail.inbox?.status==='sealed'&&!skip)return task('mail','邮差留下了线索',mail.inbox.hint+' · 也能留到车上再读。','查看线索');
    return task('train','赶上平安夜末班车','各选一张照片，两人检票后出发。','去检票',station);
  }
  if(f.stamps.length>=2&&!mail?.out&&!skip)return task('write','给同伴留一封信','选一张合影，藏在你们走过的地方。','去寄信');
  const cafe=s.town.items.find(o=>o.kind==='cocoa'&&!o.packed),band=s.town.items.find(o=>o.kind==='stage'&&!o.packed);
  if(!stamped(f,'bake')&&cafe&&(!shop||shop.packed||f.rounds.cocoa))return task('cocoa','开张第一壶热可可','一人倒可可，另一人瞄准杯口落糖。','邀请调饮',front(cafe));
  if(!stamped(f,'sled')&&band&&!f.rounds.sled)return task('stage','和小熊登台合奏','轮流领鼓和接铃，再一起演奏尾曲。','邀请合奏',front(band));
  if(!stamped(f,'bake')){
    if(!shop||shop.packed)return task('build','开一家姜饼店','挑好店址，等同伴一起签下。','试摆店铺',{x:32,z:43});
    return task('bake','一起烤姜饼','到店前擀面，合拍压出姜饼。','邀请开店',front(shop));
  }
  if(!stamped(f,'sled'))return task('sled','送冰鞋去湖边','一人掌舵，一人控速。穿过绿旗，躲开滚雪球和礼物车。','邀请送鞋',hill);
  if(!stamped(f,'wire'))return task('wire','给星光树挂灯','一人牵一端，绕过雪人回树前接线。','邀请牵灯',plaza);
  return task('tower','到钟楼一起点灯','一人一根绳，拉响平安夜的钟。','登钟楼',{x:-11.83,z:-23.6});
}

export function guidance(game,seat,get,build,showTicket){
  const {view,p,scene,gameBoard:g}=game;
  $('ui').insertAdjacentHTML('beforeend',`
    <section id="quest31" hidden>
      <button id="foldQuest" aria-label="收起主线">−</button>
      <div id="track31"><small id="stage31"></small><b id="goal31"></b><span id="hint31"></span>
      <div class="actions31"><button id="do31"></button><button id="extra31"></button></div></div>
    </section>
    <button id="beacon31" hidden><i>➤</i><span></span></button>
    <button id="early31" hidden>建造</button>`);
  $('do31').title='执行当前目标 (G)';$('foldQuest').title='收起或恢复引导 (J)';
  const panel=$('quest31'),pin=$('beacon31'),early=$('early31');
  const root=new T.Group();scene.add(root);
  const beads=new T.InstancedMesh(new T.OctahedronGeometry(.077),new T.MeshBasicMaterial({color:0xffd159,toneMapped:false}),19);
  const glow=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({size:.54,map:game.kit.radial,
    blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.83,color:0xffbb3f}));
  const pos=new T.BufferAttribute(new Float32Array(57),3);glow.geometry.setAttribute('position',pos);
  glow.frustumCulled=beads.frustumCulled=false;root.add(beads,glow);
  let q,last='',folded=false,skip=false,path,dots=[],lastCell='',lastDist;
  const temp=new T.Object3D();
  function sync(){
    const s=get();if(!s?.festival)return;
    if(s.pocket?.phase==='night'&&q?.id==='tower')skip=false;
    q=objective(s,seat,skip);
    const key=[q?.id,q?.title,q?.hint,q?.goal?.x,q?.goal?.z,s.notes.length,s.town.version,s.festival.book,s.pocket?.phase].join('/');
    if(last===key)return;
    last=key;lastCell='';lastDist=null;
    if(!q)return;
    path=q.goal?trailTo(s.town.items,q.goal):null;
    $('goal31').textContent=q.title;$('hint31').textContent=q.hint;$('do31').textContent=q.label;
    $('stage31').textContent='✦  主线   /   '+(s.notes.length<6?'合奏 '+s.notes.length+' / 6':s.pocket?.phase==='night'?'平安夜':'筹备 '+s.festival.stamps.length+' / 3');
    const extra=({invite:'小游戏',bells:'小游戏',mail:'先乘车',write:'稍后写',tower:'选烟花',stage:'悠闲合奏',cocoa:'悠闲调饮',bake:'悠闲开店',wire:'悠闲牵灯',sled:'悠闲送鞋'})[q.id];
    $('extra31').hidden=!extra;$('extra31').textContent=extra||'';
    panel.classList.toggle('urgent',q.id==='offer'||q.id==='review');
  }
  function fold(){
    folded=!folded;panel.classList.toggle('folded',folded);
    const b=$('foldQuest');b.textContent=folded?'✦ 主线':'−';
    b.setAttribute('aria-label',folded?'恢复主线':'收起主线');
  }
  function act(casual=false){
    if(!q)return;
    const s=get(),id=q.id;
    if(casual&&['invite','bells'].includes(id))return $('soloTown').click();
    if(casual&&['write','mail'].includes(id)){skip=true;sync();return;}
    if(casual&&id==='tower'){build.open();$('sparkles').scrollIntoView({block:'center'});return;}
    switch(id){
      case 'invite':return showTicket();
      case 'bells':return game.place(10);
      case 'review':return $('seeOther').click();
      case 'offer':return build.open();
      case 'mail':case 'write':return build.openBook('post');
      case 'tower':case 'train':return $('way').click();
      case 'build':{
        const old=s.town.items.find(o=>o.kind==='shop');
        if(old){build.start(old);return build.take(old);}
        return build.preview('shop',{x:32,z:39,r:0});
      }
      default:
        return build.invite(id,!casual);
    }
  }
  $('do31').onclick=pin.onclick=()=>act();$('extra31').onclick=()=>act(true);
  $('foldQuest').onclick=fold;early.onclick=()=>build.start();
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||panel.hidden||document.querySelector('dialog[open]'))return;
    if(e.code==='KeyJ')fold();
    if(e.code==='KeyG'&&!folded)act();
  },{signal:game.signal});
  function frame(time,hidden){
    const s=get();
    panel.hidden=!q||hidden;
    early.hidden=hidden||s.notes.length===6||s.town.free;
    const hide=()=>{if(!pin.hidden)pin.hidden=true;root.visible=false;};
    if(panel.hidden||folded||!path||game.song.active)return hide();
    const d=Math.hypot(p.x-q.goal.x,p.z-q.goal.z);
    if(d<5.5)return hide();
    const cell=Math.round(p.x)+','+Math.round(p.z);
    if(cell!==lastCell){dots=path(p);lastCell=cell;}
    const v=dots[Math.min(5,dots.length-1)]||[q.goal.x,q.goal.z];
    const at=view.project(v[0],surface(...v)+1.14,v[1]);
    const limit=innerHeight<520?92:134;
    const x=at.inFront?Math.max(50,Math.min(innerWidth-50,at.x)):innerWidth*.5;
    const top=x<310?Math.min(innerHeight*.65,innerWidth<540?340:300):x>innerWidth-190?Math.min(innerHeight*.64,innerWidth<540?300:210):limit;
    const y=at.inFront?Math.max(top,Math.min(innerHeight-limit,at.y)):innerHeight*.54;
    const dir=Math.atan2(v[0]-p.x,p.z-v[1])-view.frame.yaw;
    pin.hidden=false;pin.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';
    pin.firstChild.style.transform='rotate('+(dir-Math.PI/2)+'rad)';
    if(lastDist!==Math.round(d)){lastDist=Math.round(d);pin.lastChild.textContent=lastDist+' m';}
    root.visible=true;let n=0;
    for(const [x,z] of dots){
      if(Math.hypot(x-p.x,z-p.z)<1.45)continue;
      const t=view.reduce?0:time*3-n*.59;
      const y=surface(x,z)+.154+Math.sin(t)*.048;
      temp.position.set(x,y,z);temp.scale.setScalar(.87+Math.cos(t)*.32);temp.rotation.y=t*.51;temp.updateMatrix();
      beads.setMatrixAt(n,temp.matrix);pos.setXYZ(n,x,y,z);if(++n>=19)break;
    }
    beads.count=n;beads.instanceMatrix.needsUpdate=true;glow.geometry.setDrawRange(0,n);pos.needsUpdate=true;
  }
  return {sync,frame};
}
