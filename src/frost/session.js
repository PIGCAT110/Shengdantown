import {motionBuffer} from './motion.js';
import {drive as slide,surface} from '../corner/locomotion.js';
import {field,flight,spinTime,trickPose,flags} from './course.js';
import {localPartner} from './keyboard.js';
import {sportPanel} from './panel.js';
import {markers} from './markers.js';
import {ridge,rink,recital} from '../advent/enabled.js';
import {checkpoint} from '../rink/checkpoint.js';
import {skatingSession} from '../rink/session.js';
import {mountainSession} from '../ridge/session.js';

export function winterGames(game,seat,link,walk,town,paired,quiet){
  const {p,other,signal,view,gameBoard:g,sound}=game;
  const art=markers(game.scene,seat),draw=sportPanel(game,seat,press,go);
  const motion=motionBuffer();
  const s={desk:false,sample:()=>s.run?motion.sample(s.run,town.time()):s.result,kind:'',fold:false,run:null,offer:null,result:null,trick:null};
  const guest=localPartner(game,seat,town,(kind,route)=>send('invite',{kind,route}));
  const training=flags(0);
  const practice={id:0,kind:'ski',variant:0,duo:false,people:[{index:0},{index:0}]};
  // The first ticket is restored before this session is mounted. A reset to
  // that same start line must retain the selected practice course.
  let remote=null,right=0,boostUntil=0,count=null,previousPlace=game.placeId();
  const spot={};
  const valid=()=>{
    spot.x=p.x;spot.z=p.z;spot.ski=p.ski;spot.place=game.placeId();
    return field(spot,p.skates===true);
  };
  const hidden=()=>!!(view.high||view.cinema||g.open||g.onTrain||g.pair?.active||p.lift||
    game.song.active||g.greeting?.playing||document.querySelector('dialog[open]'));
  const send=(op,data={})=>{
    if(!town.synced||!link.send({type:'sport',op,...data})){
      game.toast('等待房间连接');return false;
    }
    return true;
  };
  function notice(text,span=1.34){
    s.notice={text,until:town.time()+span};
  }
  const downhill=ridge?mountainSession(game,seat,s,go,send,guest,town,walk):null;
  const skate=rink?skatingSession(game,seat,s,go,send,guest,town,walk):null;
  const lake=recital?checkpoint(game,openDesk,press):null;
  function openDesk(){
    if(!lake?.available||hidden()||s.run||s.offer||s.result)return;
    p.vx=p.vz=0;g.clear();s.desk=true;view.ease(340);
  }
  function clearAction(){
    s.trick=null;p.trick=null;boostUntil=0;p.boost=false;right=0;
  }
  function release(){
    if(s.run){
      view.look.follow=s.run.kind==='ice'?.24:.263;
      p.vx=p.vz=0;
    }
    motion.clear();s.run=null;p.race=null;count=null;
  }
  function reset(keepGuest=false){
    s.desk=false;downhill?.clear();
    skate?.clear();
    if(!keepGuest)guest?.close();
    view.sportShot=null;
    release();clearAction();s.result=s.offer=s.notice=remote=other.trick=null;
  }
  function place(i,restore){
    if(!restore||i!==previousPlace)skate?.place();
    if(!restore||i!==previousPlace)downhill?.place(i);
    if(!restore||i!==previousPlace){
      reset(!!restore);s.fold=false;
      practice.people[seat].index=0;
    }
    previousPlace=i;
  }
  function press(){
    if(skate?.active){skate.tap();return;}
    if(downhill?.active){downhill.tap();return;}
    const kind=valid(),r=s.run,t=town.time();
    if(!kind||s.fold||s.result||s.offer||hidden()||!town.synced||r&&(t<r.start||r.people[seat].done))return;
    sound.warm();
    const ski=kind==='ski',old=s.trick,age=old?t-old.at:Infinity;
    const turn=Math.abs(right)>.2?Math.sign(right):ski?0:seat?1:-1;
    const info={turn,round:r?.id||0};
    if(ski&&age<flight&&!old.used){
      old.used=true;
      if(send('land',info)&&age>=.48){
        boostUntil=t+.86;notice('稳落 · 加速',.84);sound.sport('land');
      }
      return;
    }
    if(age<(ski?flight+.12:spinTime+.11))return;
    walk.send(performance.now(),true);
    if(!send('trick',info))return;
    s.trick={kind,at:t,turn};p.trick=trickPose(s.trick,t,view.reduce);
    sound.sport(ski?'jump':'turn');
    if(!ski)boostUntil=t+1.42;
    if(!r||ski)notice(ski?turn?(turn>0?'右转体 360°':'左转体 360°'):'收膝腾空':'燕式旋转',.7);
  }
  function go(id){
    if(id==='rink'){
      if(s.result)go('exit');
      game.change('follow');game.place(11);return;
    }
    if(id==='long'){game.change('follow');game.place(18);return;}
    if(id==='save'){document.getElementById('photo').click();return;}
    if(id==='local'){if(recital&&valid()==='ice')return;sound.warm();guest?.open(valid());return;}
    if(id==='fold'||id==='open'){s.fold=id==='fold';return;}
    if(id==='switch'||id==='reset'){
      const to=id==='reset'||s.kind==='ice'||s.desk?18:11;
      game.change('follow');game.place(to);return;
    }
    if(id==='exit'){
      if(s.run)send('leave',{round:s.run.id});
      else {guest?.close();s.result=null;clearAction();view.sportShot=null;view.ease(470);}
      return;
    }
    if(id==='accept'||id==='decline'){
      if(s.offer)send(id,{ticket:s.offer.ticket});
      return;
    }
    if(id==='retry')id=s.result?.duo?'invite':'solo';
    if(id==='solo'||id==='invite'){
      if(id==='invite'&&!paired()){game.toast('等同伴入座，车票里可以邀请');return;}
      walk.send(performance.now(),true);
      if(send(id,{kind:s.desk?'ice':valid()}))s.result=null;
    }
  }
  function action(name){
    if(skate?.active&&skate.action(name))return true;
    if(downhill?.active&&downhill.action(name))return true;
    if(guest?.active&&name==='view'&&s.run)return true;
    if(lake?.available&&name==='confirm'&&!hidden()){openDesk();return true;}
    if(!valid()||s.fold||hidden())return false;
    if(recital&&name==='escape'&&s.kind==='ice'){
      if(!s.offer&&!s.run&&!s.result)return false;
      go(s.offer?'decline':'exit');return true;
    }
    if(name==='reset'||name==='activity'){
      if(s.run){go('exit');return true;}
      if(s.result){go('retry');return true;}
    }
    return false;
  }
  window.addEventListener('keydown',e=>{
    if(e.code!=='Space'||e.ctrlKey||e.metaKey||e.altKey||!valid()||s.fold||hidden()||s.offer||s.result||
      e.target.closest('input,textarea,select,[contenteditable]'))return;
    e.preventDefault();
    if(!e.repeat)press();
  },{signal});
  function receive(m){
    switch(m.op){
      case 'progress':
        if(s.run?.route&&m.run.id===s.run.id){motion.push(m.run);s.run=m.run;}
        break;
      case 'trick': remote=m.trick;break;
      case 'notice': if(guest?.active&&!s.run)guest.close();
        if(s.kind&&!s.fold&&!downhill?.active&&!skate?.active)notice(m.text);else game.toast(m.text);break;
      case 'invite':
        s.desk=false;s.offer=m.offer;s.result=null;s.notice=null;s.fold=false;
        if(m.offer.lead!==seat)sound.sport('sync');
        break;
      case 'withdraw':s.offer=null;downhill?.clear();skate?.clear();game.toast(m.text);break;
      case 'stop':
        reset();if(m.pose)Object.assign(p,m.pose);game.toast(m.text);break;
      case 'skate':
        quiet();reset();game.change('follow');walk.restore(m.pose);
        game.toast('自由滑行 · 空格或点「旋转」滑出冰花');break;
      case 'start':
        quiet();reset(true);s.fold=false;
        document.getElementById('toast').hidden=true;
        game.change('follow');walk.restore(m.pose);
        motion.push(m.run);s.run=m.run;p.race=m.run.kind;
        view.look.follow=p.race==='ski'?.338:.907;
        view.look.first=p.race==='ski'?.24:.37;
        view.transition=null;view.jump=true;
        break;
      case 'update':{
        if(m.run.id!==s.run?.id)return;
        s.run=m.run;
        const {i,label,points,sync,mirror,j}=m.event;
        const text=(i!==seat?'同伴 · ':'')+label+(points?' +'+points:'');
        if(i===seat||sync||s.run.kind==='ice')notice(mirror?'镜像双旋 +400 · 共同加速':sync?'双人合拍 +240 · 共同加速':text,1.01);
        if(i===seat||sync){
          sound.sport(sync?'sync':points?'pass':'miss',j||0);
          if(points)art.flash(p,town.time(),sync);
        }
        if(sync){boostUntil=town.time()+.94;art.pair(town.time(),mirror);}
        break;
      }
      case 'finish':
        if(m.run.id!==s.run?.id)return;
        if(m.pose)Object.assign(p,m.pose);
        s.result=m.run;release();s.notice=null;boostUntil=0;
        if(m.run.route)(m.run.kind==='ice'?skate:downhill)?.finish();
        if(!m.run.route&&m.run.kind==='ice'&&m.run.stars){game.change('follow');view.ease(810);}
        g.clear();if(m.run.route!=='recital')sound.sport('finish');art.flash(p,town.time(),true);
        break;
    }
  }
  function drive(f,r,run,dt,walls){
    right=r;
    guest?.step(town.time(),dt);
    if(skate?.drive(f,r))return true;
    if(downhill?.drive(f,r))return true;
    if(guest?.active&&p.race==='ice')view.look.yaw=0;
    if(s.result||s.run&&(town.time()<s.run.start||s.run.people[seat].done)){
      p.vx=p.vz=0;return true;
    }
    if(!p.trick||p.trick.ski)return false;
    const power=1-.94*p.trick.weight;
    slide(p,view,f*power,r*power,run,dt,walls);
    return true;
  }
  function frameSport(r,dt){
    view.sportShot=null;
    if(!r||s.hide||view.mode!=='follow'){s.distance=0;return;}
    const ice=r.kind==='ice',wide=view.camera.aspect;
    if(ice&&s.result?.stars){
      const arm=wide>1.22?24.5:Math.max(27,20/wide);
      view.sportShot={x:wide>1.22?54:60,z:wide>1.22?-48:-44.2,y:0,arm,yaw:0,tilt:1.29,fov:65,high:0};
      return;
    }
    if(!r.duo||!s.local&&(ice||wide<1.14||Math.abs(p.orbit||0)>.08))return;
    const dx=other.x-p.x,dz=other.z-p.z;
    const near=Math.max(0,Math.min(1,(8-Math.abs(dz))/3));
    if(!s.local&&near===0)return;
    const blend=s.local?.5:.32*near;
    const x=p.x+dx*blend,z=p.z+dz*blend;
    const goal=ice?Math.max(12,Math.abs(dx)*.68+5,Math.abs(dz)+6):
      Math.max(6.2,Math.abs(dx)*.7+3.9,Math.abs(dz)*1.45+7.15);
    s.distance=(s.distance||goal)+(goal-(s.distance||goal))*(view.reduce?1:1-Math.exp(-dt*5));
    const w=s.local?1:near;
    view.sportShot={x,z,y:surface(x,z)+1.25,arm:view.look.arm*(1-w)+s.distance*w,
      yaw:s.local?(ice?0:Math.PI):view.look.yaw,tilt:ice?1.08:s.local?.52:view.look.follow+.063*w,
      fov:ice?63:60,high:0};
  }
  function tick(t,dt){
    const kind=valid();
    if(s.kind!==kind){
      s.fold=false;s.kind=kind;
      if(!kind){clearAction();s.result=null;}
    }
    s.hide=!!(kind||s.run||s.offer||s.result)&&hidden();s.live=paired();s.local=!!guest?.active;
    if(game.placeId()===11&&p.skates===false&&previousPlace!==-2){
      game.toast('先在筹备里送到冰鞋，就能挑战冰舞');previousPlace=-2;
    }
    if(s.trick&&t-s.trick.at>(s.trick.kind==='ski'?flight+.12:spinTime+.11))s.trick=null;
    p.trick=trickPose(s.trick,t,view.reduce);other.trick=trickPose(remote,t,view.reduce);
    if(remote&&!other.trick&&remote.at<t)remote=null;
    p.boost=!!kind&&t<boostUntil;
    if(s.run&&s.run.route!=='recital'){
      const tick=Math.max(0,Math.ceil(s.run.start-t));
      if(tick!==count){
        count=tick;sound.sport(tick?'count':'pass');
        if(!tick)notice('出发！',.69);
      }
    }
    view.sportShot=null;
    if(s.desk&&hidden())s.desk=false;
    const mountain=downhill?.tick(t),arena=skate?.tick(t);
    const free=!mountain&&!arena&&!s.run&&!s.offer&&!s.result;
    if(lake&&s.desk&&arena)lake.frameDesk();
    lake?.tick(free&&!hidden()&&!g.street?.active,kind==='ice');
    if(mountain||arena||recital&&free&&kind==='ice'){
      s.hide=true;
      art.draw(null);draw(s,t);return;
    }
    let track=s.run||s.result;
    frameSport(track,dt);
    s.boost=p.boost;
    s.remote=other.trick;
    if(!track&&kind==='ski'&&!s.fold){
      const mine=practice.people[seat];
      const rows=training;
      while(mine.index<rows.length&&p.z>rows[mine.index].z)mine.index++;
      mine.marks??=rows.map(()=>({lane:-1}));
      track=practice;
    }
    art.draw(!s.hide&&track,t,view.reduce,p,other,s.local);draw(s,t);
  }
  return {tick,receive,place,drive,action,reset,
    pickDesk(ray){
      if(!lake?.hit(ray))return false;
      openDesk();return true;
    },
    get iceInvite(){return s.offer?.kind==='ice'&&s.offer.lead!==seat;},
    sets:()=>[!recital&&skate,downhill].filter(Boolean).map(v=>v.set()),
    slope:()=>downhill.slope(),
    venue:()=>g.street?.ride??(!recital&&skate?.active?skate:downhill?.active?downhill:null),
    stats:()=>({
    rink:skate?.stats(),
    ridge:downhill?.stats(),sled:g.street?.ride?.sample(),
    kind:s.kind,run:s.run,offer:s.offer,result:s.result,fold:s.fold,local:s.local,now:town.time(),
    trick:p.trick,remote:other.trick,speed:Math.hypot(p.vx,p.vz),boost:p.boost
  })};
}
