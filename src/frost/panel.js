import {names,flags,heart,ringRadius,flight,spinTime,gateWidth} from './course.js';
import {ridge,rink,recital} from '../advent/enabled.js';

const $=id=>document.getElementById('frost-'+id);
const icon='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2v28M4 9l24 14M28 9 4 23M12 5l4 4 4-4M12 27l4-4 4 4M5 14l5-2-1-5M23 25l-1-5 5-2M5 18l5 2-1 5M23 7l-1 5 5 2"/></svg>';
const label=(id,text)=>{const el=$(id);if(el.textContent!==text)el.textContent=text;};
const show=(id,on)=>{const el=$(id);if(el.hidden===!!on)el.hidden=!on;};
const button=(id,text)=>'<button id="frost-'+id+'" type="button">'+text+'</button>';
const arrows=['↑','↗','→','↘','↓','↙','←','↖'];
function direction(dx,dz,yaw){
  const angle=Math.atan2(dx,-dz)-yaw;
  return arrows[(Math.round(angle*4/Math.PI)%8+8)%8];
}
function mapPath(a,b,stroke){
  return '<path stroke="'+stroke+'" stroke-width=".57" d="M60 -37 '+a.map(q=>'L'+q.x+' '+q.z).join(' ')+'"/>'+
    a.map((q,i)=>'<circle cx="'+q.x+'" cy="'+q.z+'" r="'+(i===b?1.35:.49)+'" stroke-width=".21" stroke="#123432" fill="'+(i===b?'#ffd568':i<b?stroke:'#f6efd5')+'"/>').join('');
}
export function sportPanel(game,seat,press,go){
  const {signal,view,p,other}=game;
  const el=document.createElement('section');el.id='frost';el.hidden=true;
  el.setAttribute('aria-label','冰雪挑战');
  el.innerHTML='<div id="frost-head" class="pine"><div id="frost-title">'+icon+
      '<strong id="frost-name"></strong><span id="frost-score"></span><b id="frost-watch"></b></div>'+
      '<div id="frost-marks"></div><div id="frost-tip"></div></div>'+
    '<div id="frost-call" role="status"></div>'+
    '<div id="frost-route" class="pine"><svg viewBox="46 -59 28 25"><g id="frost-outline"></g>'+
      '<circle id="frost-other" r=".72" stroke="#fff" stroke-width=".26" fill="#9eb9ec"/>'+
      '<circle id="frost-self" r=".84" stroke="#0b3634" stroke-width=".33" fill="white"/></svg></div>'+
    '<div id="frost-end"><small id="frost-rank"></small><strong id="frost-result"></strong>'+
      '<div id="frost-breakdown"></div><div id="frost-goal"></div></div>'+
    '<div class="pine" id="frost-dock">'+
      button('solo','单人挑战')+button('local','同屏双人')+button('invite','双人挑战')+
      '<a id="frost-mate" target="_blank" rel="noopener"></a>'+
      button('accept','一起出发')+button('decline','先不玩')+
      button('reset','回坡顶')+button('long','长雪道')+button('rink','大冰场')+button('switch','去冰湖')+button('fold','收起')+
      button('retry','再来一局')+button('save','保存冰舞照')+button('exit','结束')+'</div>'+
    '<div id="frost-pace" class="pine"></div><button id="frost-skill"><strong></strong><small></small></button>'+
    '<button id="frost-open" class="pine">'+icon+'冰雪挑战</button>';
  document.getElementById('ui').append(el);
  const handle=document.querySelector('meta[name=t23-preview],meta[name=t24-preview],meta[name=t25-preview],meta[name=t26-preview]')?.dataset['seat'+(1-seat)];
  const touch=matchMedia('(pointer:coarse)');
  if(handle){$('mate').href='#return='+handle;$('mate').textContent='另开'+(seat?'甲':'乙')+'座';}
  const skill=$('skill');
  skill.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();press();}},{signal});
  skill.addEventListener('click',e=>{if(!e.detail)press();},{signal});
  el.addEventListener('click',e=>{
    const id=e.target.closest('button')?.id.slice(6);
    if(id&&id!=='skill'){go(id);document.getElementById('town').focus({preventScroll:true});}
  },{signal});
  let prev='',map='',strip='';
  function render(s,t){
    const {kind,run:r,result:end,offer,fold,live,notice,trick}=s;
    const showing=!!(kind||offer||r||end)&&!s.hide,mini=fold&&!offer&&!r&&!end;
    el.hidden=!showing;
    document.body.classList.toggle('inFrost',showing&&!mini);
    document.body.classList.toggle('onCourse',showing&&!!(r||end));
    if(!showing)return;
    show('open',mini&&(!recital||kind!=='ice'));
    const ski=(r?.kind||offer?.kind||end?.kind||kind)==='ski';
    const a=r?.people[seat],b=r?.people[1-seat],waiting=offer?.lead===seat;
    const action=!offer&&!mini&&!end;
    const key=[kind,r?.id,end?.id,offer?.ticket,mini,live,s.local,innerWidth,touch.matches].join('.');
    if(key!==prev){
      prev=key;
      const idle=action&&!r;
      if(recital){
        label('rink','冰湖检查站');
        label('solo',ski?'单人挑战':'轨迹挑战');
      }
      el.classList.toggle('atRink',!!end?.stars&&!ski);
      el.classList.toggle('shared',!!s.local);
      for(const [id,on] of Object.entries({head:!end&&!mini,dock:!mini,end,skill:action,
        local:idle&&handle&&!live&&!touch.matches&&innerWidth>=760,pace:r,save:end?.stars&&!ski,
        route:r&&!ski,score:r,marks:r,watch:!!r||!!offer,solo:idle,invite:idle&&(!handle||live),
        mate:idle&&handle&&!live,reset:idle&&ski&&!ridge,long:idle&&ski&&ridge,switch:idle,fold:idle,accept:offer&&!waiting,
        rink:!ski&&rink&&(idle||recital&&end),decline:offer,retry:end,exit:end||r}))show(id,on);
      label('name',names[ski?'ski':'ice']+(offer?waiting?' · 邀请已发出':' · 同伴邀请你':r?(r.duo?' · 双人':' · 单人'):''));
      label('decline',waiting?'撤回':'先不玩');label('switch',ski?'去冰湖':'去雪坡');
      label('exit',end?'自由滑行':'退出挑战');
      if(end){
        const mine=end.people[seat],mate=end.people[1-seat],n=end.total;
        label('rank',end.stars?'★'.repeat(end.stars)+'☆'.repeat(3-end.stars):'时间到');
        label('result',end.score+' 分'+(end.record?'  ·  新纪录':'  ·  最佳 '+end.best));
        label('breakdown',(ski?'过门 ':'星环 ')+mine.hits+'/'+n+(end.duo?'　同伴 '+mate.hits+'/'+n+'　合拍 '+end.sync:
          ski?'　稳落 '+mine.perfect:'　旋转 '+mine.spins)+'　'+end.elapsed.toFixed(1)+' 秒');
        label('goal',end.stars===3?end.duo?'三星达成 · 镜像双旋 '+end.mirrors+' 次':'三星达成！再来一轮换条路线':end.duo?'三星目标 · 两人全中，合拍 3 次':ski?'三星目标 · 五门全中，空中过门后稳落一次':'三星目标 · 38 秒内滑完爱心');
        label('retry',end.duo?'再约一局':'再来一局');
      }
    }
    const pop=notice&&t<notice.until&&!end&&!mini;
    show('call',pop);if(pop)label('call',notice.text);
    if(mini||end)return;
    if(offer){
      label('watch',Math.max(0,Math.ceil(offer.until-t))+' s');
      label('tip',waiting?'等同伴回应，两人一起到起点':ski?'两人分走左右门，金色箭头上起跳':'各滑半颗心，进圈后一起旋转');
      return;
    }
    let caption=ski?'起跳':'旋转',note='空格',fill=1,hot=false;
    const stick=touch.matches;
    let hint=ski?stick?'上推摇杆起滑，转弯时点起跳可转体':'W 起滑，S 刹车，A / D ＋ 空格转体':
      stick?'摇杆控制方向，点旋转后加速':'方向键滑行，空格旋转后加速';
    if(stick)note='轻点';
    if(r){
      const remain=r.start-t,early=remain>0;
      const gap=other.z-p.z;
      const where=Math.abs(gap)<.8?'并肩':(gap>0?'同伴领先 ':'同伴落后 ')+Math.abs(gap).toFixed(1)+' m';
      const pace=Math.round(Math.hypot(p.vx,p.vz)*3.6)+' km/h';
      const timing=early?'反向旋转有额外奖励':s.boost?'加速中':ski?where:'等星环亮起一起旋转';
      const keys=(seat?'乙':'甲')+' WASD ＋ 空格　'+(seat?'甲':'乙')+' 方向键 ＋ 回车';
      label('pace',s.local?keys:r.duo?timing+(ski&&!early?'　'+pace:''):ski?pace:'旋转后向前冲刺');
      label('score',r.score+' 分');
      label('watch',early?'准备 '+Math.ceil(remain):Math.max(0,Math.ceil(r.limit+remain))+' s');
      const bar=[r.id,a.index,b?.index,r.sync].join('/');
      if(strip!==bar){
        strip=bar;
        $('marks').innerHTML=Array.from({length:r.total},(_,j)=>'<i class="'+(j<a.index?a.marks[j].lane<0?'miss':'lit':j===a.index?'now':'')+'"></i>').join('')+
          '<small>'+(r.duo?'同伴 '+b.hits+'　合拍 '+r.sync:'连击 × '+a.chain)+'</small>';
      }
      if(ski){
        const row=flags(r.variant)[a.index];
        const side=r.duo?seat:row?.gold;
        const dist=row?row.z-p.z:0;
        if(row){
          const left=side===0,good=Math.abs(p.x-row.lanes[side])<gateWidth;
          hot=row.jump&&dist>0&&dist<3.95;
          hint=hot?'现在起跳！空中再按一次压板':(left?'◀ 左':'右 ▶')+(r.duo?'道 · 和同伴分开走':'侧金旗 · 加分')+(row.jump?'　准备起跳':good?'　已对准':'');
        }else hint=a.done?'冲线了！等同伴到达':'冲向终点！';
        if(early)hint=r.duo?'分走左右门，1.6 秒内通过算合拍':'自动下滑，左右选门，金色箭头处起跳';
      }else{
        const path=heart(r.duo,seat,r.variant),target=path[a.index];
        if(map!==bar){
          map=bar;
          $('outline').innerHTML=(r.duo?mapPath(heart(true,1-seat,r.variant),b.index,'#b1c7ff'):'')+
            mapPath(path,a.index,'#53f4df');
          $('other').style.display=r.duo?'':'none';
        }
        for(const [id,q] of [['self',p],['other',other]]){
          $(id).setAttribute('cx',q.x.toFixed(1));$(id).setAttribute('cy',q.z.toFixed(1));
        }
        if(a.done||r.duo&&a.index>b.index)hint='你的星环已亮，等同伴接上';
        else if(target){
          const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);
          hot=target.spin&&d<=ringRadius;
          hint=hot?'圈内 · 现在旋转！':direction(dx,dz,view.yaw)+' '+d.toFixed(1)+' m　'+(target.spin?'进圈后按旋转':'滑过星环');
        }
        if(early)hint=r.duo?'各滑半颗心，1.6 秒内点亮算合拍':'沿虚线滑过星环，进光点圈按旋转';
        if(s.local)hint=early?'沿各自颜色滑行，带光点的圈要旋转':a.done||b.done?'等同伴完成最后一圈':a.index!==b.index?'等另一侧的星环亮起':target?.spin?'进圈后一起旋转！':'滑过两侧的星环';
      }
      if(early||a.done){caption=early?'预备':'完成';note='';}
    }
    if(trick){
      const age=t-trick.at;
      if(ski&&age<flight&&!trick.used){
        caption='压板';fill=age/flight;hot=age>=.48;
        note=hot?'现在按':'等金圈';hint=hot?'现在压板 · 稳稳落地':'金圈亮起再按一次';
      }else{
        fill=age/(ski?flight+.12:spinTime+.11);
        if(fill<1){caption=ski?'收板':'冰舞';note='';hot=false;}
      }
    }
    if(s.local&&r&&ski&&s.remote?.u>=.48)hint='回车压板！'+(hot?'　空格压板！':'');
    label('tip',hint);
    const [actionLabel,small]=skill.children;
    if(actionLabel.textContent!==caption)actionLabel.textContent=caption;
    if(small.textContent!==note)small.textContent=note;
    skill.style.setProperty('--charge',Math.round(360*Math.min(1,Math.max(0,fill)))+'deg');
    skill.classList.toggle('gold',hot);
  }
  return render;
}
