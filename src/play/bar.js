import {clay} from '../advent/enabled.js';
import {cast} from '../life/schedule.js';
import {choices} from './chat.js';

const id=k=>document.getElementById(k);
const people=cast.filter(r=>!r.height);
const byRole=Object.fromEntries(people.map(r=>[r.role,r]));
const child=r=>r==='child'||r==='pippin';
const {hypot,sin,cos}=Math;
const icons={
  focus:'<circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
  wide:'<circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6M7 10h6"/>',
  throw:'<circle cx="15" cy="8" r="5"/><path d="M3 13l4-4M3 19l7-7M9 20l5-5"/>',
  build:'<circle cx="12" cy="15.5" r="6"/><circle cx="12" cy="6" r="4"/><path d="M6 14l-4-4m16 4 4-4M8 10l8 1m-3 0 2 5"/>',
  talk:'<path d="M8 19l-5 2 1.8-5.5a7 7 0 0 1-2-5C2.8 1 21 1 21 11c0 5-5 9-13 8Z"/><path d="M8 11h.2m3.8 0h.2m3.8 0h.2"/>',
  swap:'<path d="M3 8h17l-4-4M21 16H4l4 4"/>',
  close:'<path d="M6 6l12 12M6 18L18 6"/>'
};
function button(key,label,icon,action){
  const b=document.createElement('button');b.id='play-'+key;
  if(icon)b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[icon]+'</svg>';
  if(label)b.append(document.createTextNode(label));
  b.onclick=action;
  return b;
}
const fetchWords={ready:'盯住雪球',throw:'追出去了',chase:'追出去了',pick:'找到啦',carry:'叼回来啦',drop:'送到脚边',home:'摇摇尾巴'};
export function playBar({p,view,town,toast,signal,place,open}){
  const bar=document.createElement('section');
  bar.id='playBar';bar.hidden=true;bar.setAttribute('aria-label','和街坊一起玩');
  const status=document.createElement('div');status.id='playStatus';status.setAttribute('aria-live','polite');
  const tools=document.createElement('div');tools.id='playActions';tools.className='pine';
  bar.append(status,tools);id('ui').append(bar);
  let role=null,detail='',stamp='',jump,chosen=false,pending=null,notice='',until=0,collapsed=false;
  const near=(q,range)=>q&&hypot(q.x-p.x,q.z-p.z)<range;
  function unfocus(){
    if(!view.neighbour)return;
    view.neighbour=null;stamp='';
    if(!view.pairShot&&!view.high&&!view.cinema)view.ease(340);
  }
  function focusOn(r){
    if(view.neighbour){unfocus();return;}
    chosen=true;stamp='';view.ease(440);
    view.neighbour={r,yaw:view.look.yaw,tilt:view.look.first,get at(){return town.frame?.points[r.role];}};
  }
  function select(r,manual=false){
    if(role!==r)unfocus();
    role=r;chosen=manual;detail='';stamp='';notice='';collapsed=false;
  }
  town.choose=r=>{select(r.role,true);update();};
  town.confirm=m=>{
    if(m.id&&pending?.id===m.id)pending=null;
    if(m.text){
      notice=m.text;until=performance.now()+(m.ok?1700:2300);
      if(bar.hidden||!m.id)toast(m.text);
    }
  };
  function send(op,choice=''){
    if(pending)return;
    const req=town.interact(op,role,choice);
    if(!req){toast('等重新入座后再试');return;}
    pending={id:req,at:performance.now()};
    if(op==='build')detail='';
    chosen=true;
  }
  function update(){
    const f=town.frame;
    if(!f||!open()){unfocus();bar.hidden=true;return;}
    const lens=view.neighbour;
    if(lens&&(view.mode!=='first'||collapsed||p.moving||Math.abs(view.look.yaw-lens.yaw)>.024||
      Math.abs(view.look.first-lens.tilt)>.025||near(lens.at,.97)))unfocus();
    if(jump!==p.epoch){jump=p.epoch;select(null);pending=null;}
    const t=f.t,k=place(),focus=f.points;
    if(pending&&performance.now()-pending.at>3000)pending=null;
    if(role&&!near(focus[role],11.45))select(null);
    // When wandering, prefer the person in front of the player. An explicit
    // tap or a ticket destination keeps the target stable as they move.
    let target=null,best=Infinity;
    const faces=[];
    for(const r of people){
      const q=focus[r.role];
      if(!near(q,11.4))continue;
      faces.push(r.role);
      const dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz);
      const dot=(dx*sin(view.look.yaw)-dz*cos(view.look.yaw))/Math.max(d,.01);
      const score=d+2.1*(1-dot);
      if(d<5.8&&dot>.48&&score<best){target=r.role;best=score;}
    }
    if(!chosen){
      let fixed=k===21?'child':k===22?'spaniel':k===23?'post':k===24?'baker':null;
      if(k===23&&!near(focus.post,9.5))fixed='lantern';
      const want=clay&&p.cat?null:fixed&&near(focus[fixed],11.4)?fixed:target;
      if(want!==role)select(want);
    }
    const r=byRole[role];
    bar.hidden=!r||!town.events.play;
    if(bar.hidden)return;
    const dog=!!r.dog,kid=child(role),snow=f.snow,fetch=f.fetch;
    const suited=faces.filter(key=>kid?child(key):dog?byRole[key].dog:!child(key)&&!byRole[key].dog);
    const next=suited[(suited.indexOf(role)+1)%suited.length];
    const busy=snow&&snow.busyUntil>t;
    const more=busy&&snow.busyUntil-t>=1.26&&!snow.seats.includes(town.seat);
    const n=snow?.step||0;
    const speak=detail==='chat';
    if(detail==='hat'&&(n!==2||busy))detail='';
    const options=speak?choices(role,town.events.play,t,town.seat):[];
    const replying=f.chats?.find(c=>c.role===role);
    const waiting=town.events.play.relay;
    const mine=waiting?.seat===town.seat;
    const fetching=town.events.play.fetch;
    const group=dog&&fetch&&((fetch.role==='corgi')===(role==='corgi'));
    const running=fetching?.end>t;
    const relay=running&&fetching.seat!==town.seat;
    const action=town.events.play.hands[town.seat]?.find(h=>h.end>t);
    const seat=town.seat;
    const round=town.events.play.snow?.rounds?.find(s=>t>=s.start&&s.end>t&&s.seat===seat);
    let caption='';
    if(kid&&n)caption=['','雪人 · 滚雪球','雪人 · 抬起头','雪人 · 戴帽子'][n]+(busy?'　一起加油！':n===3?'　完成啦！':'　'+n+'/3');
    if(kid&&round)caption=byRole[round.role].name+(t<round.hit?'，接招！':t<round.back?'正准备反击':'扔回来啦！');
    if(group)caption=byRole[fetch.role].name+' · '+fetchWords[fetch.stage];
    if(dog&&waiting)caption=(mine?'你':'同伴')+'和'+byRole[waiting.role].name+'接下一棒';
    if(replying)caption=f.chatShown===role?replying.queued?'下一句已排好':'':replying.name+'　'+replying.text;
    if(notice&&performance.now()<until&&!replying)caption=notice;
    if(pending&&performance.now()-pending.at>380)caption='等候回应…';
    if(!town.synced)caption='正在重新入座…';
    if(status.textContent!==caption)status.textContent=caption;
    status.hidden=!caption||collapsed;
    const queued=!!replying?.queued;
    const zoomable=clay&&view.mode==='first'&&!near(focus[role],1.02);
    const stampNew=[role,zoomable,!!view.neighbour,queued,detail,next,collapsed,n,!!busy,more,!!running,relay,mine,!!waiting,!!round,options.map(q=>q.id),!!pending,!!action,town.synced].join('|');
    if(stamp===stampNew)return;
    stamp=stampNew;
    const nodes=[];
    function add(key,label,icon,fn,lock=false){
      const b=button(key,label,icon,fn);
      if(lock)b.disabled=true;
      nodes.push(b);return b;
    }
    const locked=!!pending||!!action||!town.synced||mine;
    if(collapsed){
      add('open',r.name,'talk',()=>{collapsed=false;});
    }else if(speak||detail==='hat'){
      add('back','返回',null,()=>{detail='';});
      if(speak){
        if(kid)add('hello','问好',null,()=>send('hello'),locked||queued);
        for(const o of options)add('ask-'+o.id,o.label,null,()=>send('talk',o.id),locked||queued);
      }else{
        add('pine','松绿礼帽',null,()=>send('build','pine'),locked);
        add('berry','红莓绒帽',null,()=>send('build','berry'),locked);
      }
    }else{
      const swap=next&&next!==role;
      const name=add('target',r.name,swap?'swap':null,()=>{if(swap)select(next,true);});
      name.title=swap?'换成'+byRole[next].name:r.line;
      if(kid){
        const label=more?'一起加力':busy?'正在堆…':['堆雪人','抬雪球','戴帽子','堆好啦'][n];
        add('build',label,'build',()=>n===2&&!busy?detail='hat':send('build'),locked||busy&&!more||n===3&&!more||!!round);
        add('throw',round?'等回球':'打雪仗','throw',()=>send('throw'),locked||busy||!!round);
        add('chat','聊天',null,()=>{detail='chat';chosen=true;});
      }else if(dog){
        if(mine)add('cancel','取消接力',null,()=>send('cancel'),!!pending||!town.synced);
        else add('fetch',relay?'接下一棒':running?'捡球中…':'扔雪球','throw',()=>send('fetch'),locked||running&&!relay);
        add('pat','逗一逗',null,()=>{town.act(role);chosen=true;},locked);
      }else{
        add('hello','打招呼',null,()=>send('hello'),locked||queued);
        add('chat','聊聊天','talk',()=>{detail='chat';chosen=true;});
      }
      if(zoomable){
        const button=add('focus','',view.neighbour?'wide':'focus',()=>focusOn(r));
        button.title=view.neighbour?'回到原景':'看近些';
        button.setAttribute('aria-label',button.title);
        button.setAttribute('aria-pressed',String(!!view.neighbour));
      }
      add('close','','close',()=>{collapsed=true;}).setAttribute('aria-label','收起互动');
    }
    tools.classList.toggle('topics',speak);
    tools.replaceChildren(...nodes);
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!bar.hidden){if(detail)detail='';else collapsed=!collapsed;}
  },{signal});
  function receiving(){
    const f=town.frame?.fetch;
    if(!f||f.seat!==town.seat||p.moving||view.high||view.cinema)return 0;
    const age=town.frame.t-f.drop;
    const original=f.route.origin;
    if(!near(original,1.3))return 0;
    const u=Math.max(0,Math.min(1,(age+1.28)/.99,(2.11-age)/.94));
    return u*u*(3-2*u);
  }
  return {update,receiving};
}
