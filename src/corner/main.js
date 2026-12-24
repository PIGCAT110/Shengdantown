import * as T from 'three';
import {mittenPlay} from '../play/mittens.js';
import {playBar} from '../play/bar.js';
import {stops} from '../life/stops.js';
import {conversation} from '../life/schedule.js';
import {advent,clay,noel,solstice,hearth,ridge,rink,recital} from '../advent/enabled.js';
import {stopID} from '../advent/turn.js';
import {snowArrival} from '../advent/stamp.js';
import {lamplitAir} from '../advent/air.js';
import {distanceDetails} from '../advent/distance.js';
import {clockFace} from '../advent/street.js';
import {neighbours} from '../advent/neighbours.js';
import {christmas} from '../advent/decor.js';
import {installTrim} from '../advent/trim.js';
import {finishing} from '../advent/surfaces.js';
import {makeTown} from '../town.js';
import {props} from '../visit/layout.js';
import {room} from '../visit/room.js';
import {barriers} from '../visit/obstructions.js';
import {turn} from '../visit/camera.js';
import {CornerView,lookout,terrace,ledge,plaza} from './lookout.js';
import {bakery,bakeSpot} from './bakery.js';
import {brook} from './brook.js';
import {controls} from '../visit/input.js';
import {decorate,icon} from '../visit/icons.js';
import {textileKit} from './craft.js';
import {streets,special,bellFrame} from './street.js';
import {station,eastFrame} from './platform.js';
import {alpine} from './alpine.js';
import {finishPass} from './finish.js';
import {indirect} from './irradiance.js';
import {traveller,sleeves} from './friends.js';
import {cat,chimes,snowman,tracks} from './props.js';
import {garland} from './garland.js';
import {winter,labels,times} from './winter.js';
import {booth} from '../rink/bank.js';
import {Rehearsal,bells,places as basicPlaces,keys,route,stand,collision,nearPlatform,platformBells} from './score.js';
import {drive,surface,iceAt} from './locomotion.js';
import {piste,grooves,paceFriend} from './piste.js';
import {grove} from './grove.js';
import {grounding} from './contact.js';
import {vista} from './vista.js';
import {stationSound} from './sound.js';
import {preferences,meter} from '../device/meter.js';
import {pixelRatio} from '../device/budget.js';

const $=id=>document.getElementById(id);
const modes={first:'第一人称',follow:'近跟',map:'斜俯视'};
function start(duet){
  const town=duet?.town,places=town?[...basicPlaces,...stops]:basicPlaces;
  const polish=document.body.classList.contains('polish');
  decorate();
  const life=new AbortController(),{signal}=life;
  const canvas=$('town'),panel=$('panel'),scene=ridge?new T.Group():new T.Scene(),kit=textileKit(advent);
  // A single lit world. The town, lake and pass are sets in that world.
  const world=ridge?new T.Scene().add(scene):scene;
  let mounted=scene,focus=null;
  function mount(root){
    if(root===mounted)return;
    mounted.removeFromParent();world.add(root);mounted=root;
    renderer.shadowMap.needsUpdate=true;
  }
  const walls=recital?collision.concat(booth):duet?.build?collision.slice():collision;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  if(advent)installTrim(kit);
  const street=streets(scene,kit);
  const clocks=[];
  const grey=makeTown(scene,{props:props.filter(p=>!special(p)),room,minutes:995,dressed:true,
    paintDial:advent?clockFace:null,registerClock:draw=>clocks.push(draw)});
  grey.hero.group.removeFromParent();grey.train.removeFromParent();
  const forest=grove(scene,advent);
  street.finish(ridge);
  const platformRoot=eastFrame(scene,kit,bellFrame),train=station(scene,kit,clocks,duet?.ride);
  const skiField=piste(scene,kit),evergreens=vista(scene,kit);
  const p={step:0},other={step:0},view=new CornerView(p,barriers(scene));
  scene.add(view.camera);
  const air=advent?lamplitAir():null;
  const landscape=alpine(scene,kit,renderer,world),finish=finishPass(renderer,air);
  const deck=terrace(scene,kit,duet?.eve),biscuits=bakery(scene,kit),stream=brook(scene,kit);
  snowman(scene,kit);const plazaSnow=snowman(scene,kit,true);
  // Coat choice, seat and camera ownership are independent. Build the two
  // visible rigs first and keep at most one spare outfit per traveller.
  const wardrobe=[[],[]],mitts=[];
  function model(slot,look){
    return wardrobe[slot][look]??=traveller(scene,kit,look,slot===0);
  }
  function cuffs(look){
    if(!mitts[look]){
      mitts[look]=sleeves(view.camera,kit,look);
      view.camera.traverse(o=>{o.castShadow=false;});
    }
    return mitts[look];
  }
  const [mine,theirs]=duet?duet.looks():[0,1];
  let me=model(0,mine),friend=model(1,theirs),gloves=cuffs(mine);
  const actors=[me,friend];
  const lights=garland(scene,kit,me,friend,gloves);
  const tabby=cat(scene,kit),streetRack=chimes(scene,kit),eastRack=chimes(platformRoot,kit);
  const lines=grooves(scene,kit);
  const shade=grounding(scene,kit,actors,tabby);
  $('reduce').checked=view.reduce;
  $('fine').checked=finish.hdr&&!matchMedia('(pointer: coarse)').matches;
  const coarse=polish&&preferences(finish.hdr,view);
  let low=polish&&$('low').checked;
  if(low){kit.quality(true);forest.set(true);}
  const marks=tracks(scene),weather=winter(world,renderer,kit,low,air,scene);
  const trim=advent?christmas(scene,kit,platformRoot):null;
  const locals=advent?neighbours(scene,kit,view,town,duet?.sound):null;
  const mittens=town?.playing?mittenPlay(scene,kit,view,town):null;
  const surfaces=advent?finishing():null;
  const bounce=indirect(world,actors,tabby,surfaces);
  const detail=advent?distanceDetails(scene):null;
  function dress(a,b){
    if(me===wardrobe[0][a]&&friend===wardrobe[1][b])return;
    me.root.visible=friend.root.visible=false;gloves.hide();
    me=actors[0]=model(0,a);friend=actors[1]=model(1,b);gloves=cuffs(a);
    me.root.visible=true;p.epoch++;other.epoch++;
    bounce.refit();
  }
  const rackHere=()=>nearPlatform(p)?platformBells:bells;
  const activeRack=()=>song.east?eastRack:streetRack;
  view.camera.traverse(o=>{o.castShadow=false;});
  const sound=duet?.sound??stationSound(),song=new Rehearsal();
  const baseTurn=new T.Quaternion();
  function followHand(grip){
    if(!grip||!view.changing||view.arm>=2.25||view.arm<=.001)return;
    // Pass over the right shoulder, keeping the moving cord in sight. Both
    // endpoints stay unchanged and the camera never drives the hand pose.
    const c=view.camera,smooth=T.MathUtils.smoothstep;
    const u=smooth(view.arm,.02,.41)*(1-smooth(view.arm,.78,2.25));
    baseTurn.copy(c.quaternion);
    c.position.x+=.39*u*Math.cos(p.face);c.position.z+=.39*u*Math.sin(p.face);c.position.y+=.169*u;
    c.lookAt(grip.x,grip.y+.1,grip.z);
    c.quaternion.slerp(baseTurn,1-u);c.updateMatrixWorld(true);
  }
  let mode=0,placeId=0,clock=0,last=0,frames=0,raf=0,save=false,light=0;
  let steps=0,contacts=0,lastHit=null,readyMs,ringTimer,toastTimer;
  let firstReady=0,drag=null,poles=false;
  const on=(el,name,fn)=>el.addEventListener(name,fn,{signal});
  function toast(text){
    $('toast').textContent=text;$('toast').hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,1800);
  }
  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    renderer.setPixelRatio(polish?pixelRatio(w,h,devicePixelRatio,low,coarse):
      low?Math.min(devicePixelRatio,.8):Math.min(devicePixelRatio,1.6));
    renderer.setSize(w,h,false);view.camera.aspect=w/h;
  }
  function quality(){
    low=$('low').checked;$('fine').disabled=low||!finish.hdr;kit.quality(low);forest.set(low);
    if(polish)weather.quality(low);
    size();
    toast(low?'精简画质':$('fine').checked?'精细画质':'标准画质');
  }
  function refresh(){
    const label=modes[view.mode];
    if($('mode').textContent!==label)$('mode').textContent=label;
    $('zoom').hidden=!view.high;
    $('map').setAttribute('aria-pressed',String(view.high));
    $('stop').hidden=!song.active;$('rack').hidden=song.active;
    const sport=placeId===18||placeId===19;
    $('exitDeck').hidden=!p.lift;$('music').hidden=!!p.lift||sport;
    $('activity').hidden=!sport||view.high;
    $('activity').textContent=placeId===18?'回到坡顶  R':'逗小橘  C';
    $('stick').hidden=view.high||!!p.lift;
    $('rack').querySelector('span').textContent=placeId===1||placeId===10?'回铃架':'去铃架';
    const speaker=sound.state.enabled?'sound':'mute';
    if($('sound').dataset.speaker!==speaker){
      $('sound').dataset.speaker=speaker;$('sound').innerHTML=icon(speaker);
    }
    $('sound').setAttribute('aria-label',sound.state.enabled?'静音':'开启声音');
    for(const b of document.querySelectorAll('[data-time]'))b.setAttribute('aria-pressed',String(+b.dataset.time===mode));
    for(const b of $('notes').children)b.classList.toggle('chosen',song.active&&+b.dataset.bell===song.i);
  }
  function cancel(){
    if(song.active){song.cancel();refresh();}
  }
  function change(next){view.switchTo(next);input.clear();refresh();}
  function place(i,restore){
    gameBoard.sport?.place(i,restore);
    cancel();input.clear();placeId=i;p.puppy=null;p.crouch=0;p.pat=0;
    const base=duet&&(restore||duet.spawn(i));
    const a=base?{...places[i],x:base.x,z:base.z,yaw:base.face}:
      view.camera.aspect<.68&&i===1?{...places[i],x:6.85,z:113.32,yaw:0}:
      view.camera.aspect<.9&&i===10?{...places[i],x:19.22,z:123.65,yaw:Math.PI/2}:places[i];
    Object.assign(p,{x:a.x,z:a.z,face:a.yaw,step:0,epoch:(p.epoch||0)+1,moving:false,raise:0,vx:0,vz:0,edging:0,brake:0,eyeDrop:0,ski:i===18,lift:a===lookout?ledge:0});
    if(!duet){
      const [x,z]=a.friend;
      Object.assign(other,{x,z,epoch:p.epoch,partner:i===11||i===18,ski:i===18,distance:0,edging:0,face:Math.atan2(p.x-x,z-p.z),welcome:i===1||i===10});
      if(view.camera.aspect<.7&&i===0){other.x=.61;other.z=112.5;other.face=Math.PI+.17;}
    }else if(restore)p.ski=!!restore.ski;
    view.place(a);
    if(noel&&(i===2||i===5)){
      view.look.first=i===5?(solstice?-.229:-.218):-.174;
      view.look.follow=i===5?-.093:.014;
    }
    p.vista=noel&&(i===2||i===5)?{x:a.x,z:a.z,yaw:a.yaw,kind:i,margin:solstice?(i===5?4.5:2.65):0}:null;
    p.watchSpot=town&&i>=21?{x:a.x,z:a.z,yaw:a.yaw,kind:i}:null;
    if(town&&i>=21){
      view.look.first=(i===22?.118:a.tilt)*(view.camera.aspect<.9?.7:1);
      view.look.arm=2.81;view.look.follow=.177;
    }
    if(i===17&&gameBoard.hideSample)view.look.first=.015;
    if(advent&&i===stopID){
      view.look.first=view.camera.aspect<.9?.081:.155;
      view.look.arm=3.33;view.look.follow=.172;
    }
    if(i===18){
      view.look.arm=3.92;view.look.follow=.176;p.raise=.18;
    }else if(i===19){view.look.arm=2.705;view.look.follow=.218;}
    $('place').textContent=a.name;
    if(i===10&&view.camera.aspect>=.9){
      const wide=T.MathUtils.smoothstep(view.camera.aspect,1.33,1.767);
      view.look.follow=.145-.023*wide;view.look.arm=3.911-.337*wide;p.raise=.067+.027*wide;
    }
    p.platform=i===10;p.arrival=p.platform?1:0;p.stationLens=0;
    p.workshop=i===15;p.lanternPath=i===12;p.terrace=a===lookout;
    if(!duet){other.workshop=p.workshop;other.terrace=p.terrace;}
    p.cat=i===19;p.watch=p.cat?1:0;p.playAt=-100;p.pivoting=false;p.gather=p.depart=0;p.orbit=p.orbitHold=0;
    if(!duet&&i===10)other.face=.484;
    if(!duet&&i===1)other.face=1.629;
    if(i===11){view.look.arm=3.72;view.look.follow=.131;p.raise=.097;}
    if(recital&&i===11&&p.z>-31){
      view.look.arm=view.camera.aspect<.9?4.82:4.15;
      view.look.follow=.097;view.look.first=.012;
    }
    p.square=a===plaza;p.holding=other.holding=p.square?1:0;
    p.composition=p.cat?.657+.188*T.MathUtils.smoothstep(view.camera.aspect,.43,1.12):
      p.square?-.581*T.MathUtils.smoothstep(view.camera.aspect,.9,1.51):0;
    if(p.square){view.look.arm=3.741;view.look.follow=.097;p.raise=.026;other.face=-1.982;}
    if(p.lanternPath){view.look.arm=3.658;view.look.follow=.121;p.raise=.058;}
    p.counter=p.workshop?1:0;
    if(p.workshop){
      const wide=T.MathUtils.smoothstep(view.camera.aspect,.91,1.6);
      view.look.arm=2.76+.18*wide;view.look.follow=.23+.067*wide;p.raise=.032;
      p.composition=-.271*wide;if(!duet)other.face=-Math.PI/2;
    }
    if(a===lookout){
      const wide=T.MathUtils.smoothstep(view.camera.aspect,1.01,1.69);
      other.face=a.yaw-.897;
      view.look.arm=3.88-.371*wide;view.look.follow=.177-.019*wide;
      p.composition=.108*wide;p.raise=.047+.102*wide;
    }
    if(view.high){
      view.mode=view.saved;view.switchTo('map');view.transition=null;view.jump=true;
    }
    for(const b of $('places').children)b.setAttribute('aria-pressed',String(b.id==='place-'+i));
    if(duet&&!restore)duet.jump(i);
    refresh();
  }
  function modal(which){
    cancel();input.clear();
    $('places').hidden=which!=='places';$('settings').hidden=which!=='settings';
    $('heading').textContent=which==='places'?'下车去哪里':'设置与操作';
    if(locals&&which==='places')for(const b of $('places').children)
      b.setAttribute('aria-pressed',String(b.id===(p.puppy?'meet-'+p.puppy:'place-'+placeId)));
    if(duet){
      $('stub').hidden=which!=='stub';
      if(which==='stub')duet.open();
    }
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
  }
  function play(i){
    if(duet?.editing?.()||p.lift)return;
    if(song.active)return;
    if(view.high)change(view.saved);
    if(!route(p,i)){
      toast('先回到铃架前，再选一只铃');place(nearPlatform(p)?10:1);return;
    }
    if(duet&&!duet.begin())return;
    sound.warm();
    p.vx=p.vz=0;input.clear();song.start(p,i);refresh();
  }
  function flash(i,east){
    (east?eastRack:streetRack).hit(i);sound.chime(i);
    if(duet){p.bellAt=clock;p.sharedBell=town?.time();p.bellSide=i<2?-1:1;}
    for(const b of $('notes').children)b.classList.remove('lit','byCat');
    const el=$('notes').children[i];el.classList.add('lit');
    clearTimeout(ringTimer);ringTimer=setTimeout(()=>el.classList.remove('lit'),390);
  }
  function hit(i){
    if(duet)duet.hit(i,song.east);else flash(i,song.east);
  }
  function action(name){
    if(gameBoard.sport?.action(name))return;
    if(gameBoard.pair?.act(name)||duet?.action?.(name))return;
    switch(name){
      case 'activity':
        if(placeId===18)place(18);
        if(placeId===19){
          if(Math.hypot(p.x-22.65,p.z-122.861)>.15)place(19);
          if(clock-p.playAt>8.6){
            p.playAt=clock;town?.act('tabby','play');
          }
        }
        break;
      case 'exitDeck':place(13);break;
      case 'ticket':modal(duet?'stub':'places');break;
      case 'location':modal('places');break;
      case 'gear':modal('settings');break;
      case 'close':panel.close();break;
      case 'view':change(view.mode==='first'?'follow':'first');break;
      case 'map':case 'build':change(view.high?view.saved:'map');break;
      case 'plus':case 'minus':view.zoom(name==='plus'?-1:1);break;
      case 'turnLeft':case 'turnRight':if(view.high)view.map.yaw+=(name==='turnLeft'?-1:1)*Math.PI/6;break;
      case 'escape':case 'stop':if(song.active)cancel();else if(view.high)change(view.saved);break;
      case 'reset':place(placeId);break;
      case 'friend':case 'rack':
        if(view.high)change(view.saved);place(nearPlatform(p)?10:1);break;
      case 'photo':save=true;break;
      case 'sound':
        sound.set(!sound.state.enabled);
        $('volume').value=Math.round(sound.state.level*100);
        refresh();break;
    }
  }
  const input=controls({canvas,stick:$('stick'),view,player:p,dialog:panel,action,signal,collision:walls,
    drive:(player,camera,f,r,...args)=>{
      if(!gameBoard.pair?.drive(camera,f,r)&&!gameBoard.sport?.drive(f,r,...args))drive(player,camera,f,r,...args);
    },
    place:(...pos)=>duet?.pick?.(...pos),preview:(x,y)=>duet?.marker?.(x,y),photo:()=>false,refresh});
  const observe=new ResizeObserver(size);observe.observe(canvas);
  size();
  for(const [i,{name}] of places.entries()){
    const b=document.createElement('button');b.textContent=name;b.id='place-'+i;
    if(duet&&i===16)continue;
    on(b,'click',()=>{
      panel.close();
      if(recital&&i===11)change('follow');else if(town&&i>=21)change('first');
      place(i);
    });$('places').append(b);
  }
  if(duet?.sports){
    const help=document.createElement('p');
    help.textContent='按 M 选双板雪坡或冰湖。雪坡左右过门，金箭头前按空格起跳，再等金圈亮起压板。两人分道并反向转体有额外奖励。送到冰鞋后，沿冰上的星环滑出爱心，进光点圈按空格旋转。手机用摇杆和右侧按钮。点收起可以回到小镇操作。';
    $('settings').append(help);
    if(rink&&!recital)help.textContent='花滑场按空格和回车牵手、旋转，左右 Shift 先后按完成托举。松手用 X 或 /。'+help.textContent;
    if(recital)help.textContent='走到冰湖南岸木屋前，按回车或点检查站选择玩法。单人动作挑战按空格旋转或稳落，Shift 起跳。跟拍表演旋转按 F。双人时各自按空格牵手和双旋，按提示先后按 Shift 托举，X 松手。'+help.textContent.replace('送到冰鞋后，','');
    if(ridge)help.textContent='林间长道 420 米。左右转向，前推加速，后拉刹车。蓝色跳台末端起跳，落地前再按一次加速。石堆需绕行，横木可跳过。'+help.textContent;
    $('place-18').textContent=ridge?'双板雪坡 · 林间竞速':'双板雪坡 · 追风';$('place-11').textContent=recital?'冰湖检查站 · 滑冰':rink?'大冰场 · 双人花滑':'冰湖 · 冰舞';
  }
  if(locals){
    const hint=document.createElement('p');
    hint.textContent='点一下身边的镇民，听听他们说什么。按 M 或点左上角车票，可以找小狗和驯鹿。抬头看雪夜，流星会划过树梢。';
    if(town)hint.textContent='按 M 或点左上车票，去看街坊聊天、孩子堆雪人和小狗追逐。点点身边的小动物，你们都能看到它回应。';
    if(town?.playing)hint.textContent='点身边的街坊问好、挑话题。用下方的动作和孩子堆雪人、打雪仗，或扔个雪球给小狗捡。车票里可以直接找他们。';
    if(clay)hint.textContent+='第一人称下点放大镜，看清街坊的表情。拖动镜头或走动就会恢复。';
    $('settings').append(hint);
    if(town){
      const shortcuts=$('callCat')?.parentElement;
      for(const [id,label,where] of [['kids','看孩子玩雪',21],['dogs','看小狗追逐',22],['chat','看街坊聊天',23]]){
        const b=document.createElement('button');b.id='find-'+id;
        b.textContent=town.playing?({kids:'和孩子玩雪',dogs:'和小狗玩',chat:'找街坊聊天'})[id]:label;
        on(b,'click',()=>{
          panel.close();change('first');
          place(id==='chat'?conversation(town.time()):where);
        });
        if(town.playing&&shortcuts){
          let group=$('playTickets');
          if(!group){
            group=document.createElement('div');group.id='playTickets';group.className='stubActions';
            $('stub').prepend(group);
          }
          group.append(b);
        }else shortcuts?.insertBefore(b,$('callCat'));
      }
    }
    for(const [i,role,name] of [[10,'corgi','小栗'],[5,'spaniel','可可']]){
      const b=document.createElement('button');b.id='meet-'+role;b.textContent='找'+name;
      b.setAttribute('aria-pressed','false');
      on(b,'click',()=>{
        panel.close();change('first');place(i);
        if(locals.call(role,p,friend.root.visible?other:null)){
          view.look.first=.258;
          b.setAttribute('aria-pressed','true');
          $('place-'+i).setAttribute('aria-pressed','false');
          toast(view.reduce?'试着点点'+name:'蹲下来，等'+name+'跑近吧');
        }else toast(name+'就在附近，试着点一下它');
      });
      $('places').append(b);
      const pets=$('callCat')?.parentElement;
      if(pets){
        const find=document.createElement('button');find.id='find-'+role;
        find.textContent=role==='corgi'?'找柯基小栗':'找垂耳犬可可';
        on(find,'click',()=>b.click());pets.append(find);
      }
    }
    const pets=$('callCat')?.parentElement;
    if(pets){
      const b=document.createElement('button');b.id='find-deer';b.textContent='去看驯鹿与雪橇';
      on(b,'click',()=>{panel.close();change('first');place(stopID);});pets.append(b);
    }
  }
  for(const [i,key] of keys.entries()){
    const b=document.createElement('button');b.dataset.bell=i;b.setAttribute('aria-label',(duet?'敲铃 ':'试奏 ')+key);
    b.innerHTML=key+' <small>'+(i+1)+'</small>';
    on(b,'click',()=>play(i));$('notes').append(b);
  }
  for(const b of document.querySelectorAll('button[id]:not(#places button)'))on(b,'click',()=>action(b.id));
  const previewTime=noel&&!!document.querySelector('meta[name="t20-preview"],meta[name="t21-preview"],meta[name="t22-preview"],meta[name="t23-preview"],meta[name="t24-preview"],meta[name="t25-preview"],meta[name=t26-preview]');
  if(previewTime)$('light').title='点击切换晴日、蓝调、雪夜，仅本窗口生效';
  for(const b of document.querySelectorAll('[data-time]'))on(b,'click',event=>{
    const advance=previewTime&&event.isTrusted&&b.getAttribute('aria-pressed')==='true';
    mode=(Number(b.dataset.time)+Number(advance))%3;
    if(previewTime)view.previewMode=mode;
    refresh();
    const [hour,minute]=times[mode].split(':').map(Number);
    for(const draw of clocks)draw(hour*60+minute);
  });
  on($('reduce'),'change',()=>view.reduce=$('reduce').checked);
  on($('low'),'change',quality);
  on($('fine'),'change',quality);
  if(sound.music){
    const row=$('volume').parentElement;
    row.firstChild.textContent='总音量';
    row.insertAdjacentHTML('afterend',
      '<label>圣诞背景音乐<input type="range" id="musicVolume" min="0" max="100"></label>'+
      '<p id="musicError" role="status" hidden>圣诞音乐暂时无法播放，其他音效仍可使用。</p>');
    $('musicVolume').value=Math.round(sound.music.level*100);
    $('musicError').hidden=!sound.music.failed;
    on($('musicVolume'),'input',e=>sound.music.set(e.target.value/100));
  }
  on($('volume'),'input',e=>{sound.set(+e.target.value>0,e.target.value/100);refresh();});
  on(panel,'click',e=>{
    const r=panel.getBoundingClientRect();
    if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close();
  });
  on(window,'pointerdown',e=>{if(!e.target.closest('#sound'))sound.warm();});
  on(window,'keydown',e=>{
    if(panel.open||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
    sound.warm();
    if(/^Digit[1-4]$/.test(e.code))play(+e.code.slice(-1)-1);
    if(e.code==='KeyP')action('photo');
    if(e.code==='KeyH'&&!duet?.editing?.()&&!p.lift)$('ui').hidden=!$('ui').hidden;
    if(e.code==='KeyC'&&placeId===19)action('activity');
    if(e.code==='Escape')$('ui').hidden=false;
  });
  on(canvas,'pointerdown',e=>{drag=drag?null:[e.clientX,e.clientY];});
  on(canvas,'pointercancel',()=>drag=null);
  on(canvas,'pointerup',e=>{
    const start=drag;drag=null;
    if(!start||view.high||Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>7)return;
    const ray=new T.Raycaster();ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},view.camera);
    if(document.body.classList.contains('rink')||gameBoard.sport?.pickDesk(ray.ray))return;
    if(document.body.classList.contains('inFrost')||gameBoard.pair?.active||gameBoard.pair?.choose(ray.ray))return;
    if(clay&&placeId===19&&!gameBoard.open&&!song.active){
      const head=tabby.nodes.root.getObjectByName('Skull').getWorldPosition(new T.Vector3());
      if(ray.ray.distanceToPoint(head)<.25){action('activity');return;}
    }
    const east=nearPlatform(p),row=rackHere(),axis=east?'x':'z',across=east?'z':'x';
    if(Math.abs(ray.ray.direction[axis])>=.01){
      const normal=new T.Vector3();normal[axis]=1;
      const hit=ray.ray.intersectPlane(new T.Plane(normal,-row[0][axis]),new T.Vector3());
      if(hit&&hit.y>1.12&&hit.y<2.49){
        const i=row.findIndex(b=>Math.abs(b[across]-hit[across])<.29);
        if(i>=0&&route(p,i)){play(i);return;}
      }
    }
    if(locals&&!gameBoard.open&&!song.active&&!duet?.editing?.()){
      const hello=locals.greet(ray.ray,p,friend.root.visible?other:null,sound);
      if(hello)toast(hello);
    }
  });
  on(document,'visibilitychange',()=>{
    last=0;if(document.hidden){cancel();sound.hush();}else if(sound.state.context!=='idle')sound.warm();
  });
  let prepareStreet=recital;
  function frame(now){
    const begin=solstice?performance.now():0;
    const dt=last?Math.max(0,Math.min(.1,(now-last)/1000)):0;last=now;clock+=dt;
    p.moving=false;
    if(!p.lift&&!gameBoard.open)input.walk(dt);
    if((p.moving||song.active)&&p.composition){
      if(view.mode==='follow')view.look.yaw+=p.composition;
      p.composition=0;
    }
    if(p.moving)cancel();
    if(song.active){
      song.update(p,dt,hit);
      if(song.active){
        const goal=stand(song.i,song.east);
        const distance=Math.hypot(p.x-goal.x,p.z-goal.z);
        const a=Math.min(1,dt*9);
        const bell=rackHere()[song.i],head=Math.atan2(bell.x-p.x,p.z-bell.z);
        view.look.yaw=turn(view.look.yaw,view.mode==='first'?head:distance<1?(song.east?Math.PI/2:0)-.44:head,a);
        view.look.first+=(.042-Math.min(.104,distance*.132)-view.look.first)*a;
        view.look.follow+=(.155-view.look.follow)*a;
      }else refresh();
    }else if(view.mode==='first'&&!p.moving&&!p.ski){
      const yaw=view.look.yaw;
      p.face=view.reduce||Math.abs(p.face-yaw)<.0005?yaw:turn(p.face,yaw,1-Math.exp(-dt*12));
    }
    const shared=town?.time(),duo=gameBoard.pair;
    if(clay)gameBoard.townTime=shared;
    if(duet)duet.tick(now,dt,shared);else paceFriend(p,other,placeId,dt);
    const venue=ridge&&gameBoard.sport?.venue();
    if(recital&&venue){
      gameBoard.guide?.frame(clock,true);
      gameBoard.fires?.frame(shared,true,gloves);
    }
    // On a direct ticket the street would otherwise miss its first complete
    // draw until the player returns. Run it once beneath the arrival curtain.
    const arrival=prepareStreet&&venue;
    prepareStreet=false;
    if(arrival)change('follow');
    if(!venue||arrival){
      mount(scene);
      updateTown(now,dt,shared,duo);
    }
    const fine=$('fine').checked;
    let submit;
    // The same finish pass and frame accounting serve every camera, including
    // both halves of a race. A location supplies poses and framing only.
    function present(v,area=null){
      focus=v.set?v.focus:null;
      if(v.set){
        mount(v.set);
        const step=area?.index?0:dt;
        light=weather(v,clock,step,mode,low);
        landscape.horizon(v,light);
        v.ice?.update(v,light,low);
        air?.update(v,light*.5);
        surfaces?.update(step,v);
        bounce.update(light*.5,low,v);
        if(frames%15===0&&!area?.index)sound.ambiance(light*.5);
      }
      submit??=solstice?performance.now():0;
      if(!v.set&&gameBoard.compose)gameBoard.compose(finish,low,fine);
      else finish.draw(world,v.camera,low,fine,null,area,v.time);
    }
    if(arrival){
      present(view);
      raf=requestAnimationFrame(frame);
      return;
    }
    if(venue)venue.frame(dt,low,present);
    else present(view);
    finishFrame(begin,submit,solstice?performance.now():0);
  }
  function updateTown(now,dt,shared,duo){
    if(p.platform){
      const distance=Math.hypot(p.x-places[10].x,p.z-places[10].z);
      p.stationLens=T.MathUtils.smoothstep(view.camera.aspect,1.33,1.767)
        *(1-T.MathUtils.smoothstep(distance,.238,2.73));
      const framing=Math.cos(view.look.yaw-places[10].yaw);
      const arrived=!p.puppy&&!p.moving&&!song.active&&distance<.061&&framing>.97?1:0;
      p.arrival=view.reduce?arrived:T.MathUtils.clamp(arrived,p.arrival-dt*4.6,p.arrival+dt*2.6);
    }
    if(p.square&&!duo?.active){
      const handoff=1-T.MathUtils.smoothstep(Math.hypot(p.x-plaza.x,p.z-plaza.z),.064,.92);
      const alignment=T.MathUtils.smoothstep(Math.cos(p.face-plaza.yaw),.18,.834);
      const weight=handoff*alignment;
      p.holding=other.holding=view.reduce?weight:p.holding+(weight-p.holding)*(1-Math.exp(-13*dt));
    }
    if(p.cat){
      const near=1-T.MathUtils.smoothstep(Math.hypot(p.x-22.65,p.z-122.861),.073,.862);
      const face=T.MathUtils.smoothstep(Math.cos(p.face-places[19].yaw),.18,.847);
      const crouch=!p.moving&&!song.active?near*face:0;
      p.watch=view.reduce?crouch:T.MathUtils.clamp(crouch,p.watch-dt*2.49,p.watch+dt*1.97);
    }
    if(p.workshop){
      const offset=Math.hypot(p.x-bakeSpot.x,p.z-bakeSpot.z);
      const lean=p.moving?0:(1-T.MathUtils.smoothstep(offset,.042,.28))
        *T.MathUtils.smoothstep(Math.cos(p.face-bakeSpot.yaw),.83,.982);
      p.counter=view.reduce?lean:T.MathUtils.clamp(lean,p.counter-dt*5.6,p.counter+dt*3.93);
    }
    p.eyeDrop=p.ski?-.149:p.skates!==false&&iceAt(p.x,p.z)>.58?-.028:-.51*p.watch;
    if(locals){
      if(p.moving||view.high||song.active||view.cinema)p.puppy=null;
      const down=p.puppy?1:0;
      p.crouch=view.reduce?down:p.crouch+(down-p.crouch)*(1-Math.exp(-dt*6));
      p.eyeDrop-=.66*p.crouch;
    }
    if(games)p.receiving=games.receiving();
    const show=gameBoard.director;
    show?.before(now,dt);
    const activity=gameBoard.street;
    activity?.before(clock,dt);
    gameBoard.fires?.before(shared);
    const greeting=gameBoard.greeting?.playing?gameBoard.greeting:null;
    greeting?.frame(now);
    view.update(now,dt,null);forest.update(view);evergreens(view,polish&&low);
    eastRack.update(dt,view.reduce);streetRack.update(dt,view.reduce);
    const rings=activeRack();
    const grip=song.active&&!song.path.length?{...rings.target(song.i),t:song.elapsed}:null;
    followHand(grip);detail?.(view,low);
    const lake=gameBoard.lake;
    const a=lake?.pose(0)??activity?.pose(0)??duo?.pose(0)??greeting?.pose(0)??p,b=lake?.pose(1)??activity?.pose(1)??duo?.pose(1)??greeting?.pose(1)??other;
    const actorTime=duo?.active?shared:clock;
    mittens?.before(shared,a,b,!duo?.active&&!view.high&&!view.cinema&&!p.lift&&!gameBoard.open&&!song.active);
    const reach=me.pose(a,a.lift+surface(a.x,a.z),actorTime,dt,view,low,lake?.hand(0)??activity?.hand(0)??duo?.hand(0)??greeting?.hand(0)??show?.hand(0)??grip??mittens?.grip(0));
    const partnerHand=duet?.partnerHand();
    if(duet)friend.root.visible=!b.hide&&(!!lake?.pose(1)||activity?.active||duo?.active&&view.showBody||duet.visible());
    friend.pose(b,(duet?b.lift||0:p.lift)+surface(b.x,b.z),actorTime,dt,view,low,
      lake?.hand(1)??activity?.hand(1)??duo?.hand(1)??greeting?.hand(1)??show?.hand(1)??(partnerHand?{...(nearPlatform(other)?eastRack:streetRack).target(partnerHand.bell),t:partnerHand.t}:mittens?.grip(1)));
    p.step=me.gait.pace;
    show?.actors?.(actors);
    activity?.after(actors,clock);
    lake?.after();
    greeting?.after(actors);
    duo?.after();
    if(!a.rink&&!a.seated&&!gameBoard.onTrain&&!(a.pair?.rider&&a.pair.lift>.05))for(const stamp of me.gait.events){
      steps++;marks.print(stamp.x,stamp.z,stamp.yaw,clock,0);
      duet?.print(stamp);
      if(a.pair?.kind!=='hold'&&a.pair?.kind!=='carry')sound.step(stamp.s,me.gait.speed,!!me.gait.pivot||!me.gait.moving);
    }
    lines(me.gait,friend.gait,p,dt,view.reduce||low);skiField(view);
    if(grip&&reach>.999){
      const palm=me.palm.getWorldPosition(new T.Vector3()),target=rings.target(song.i);
      contacts++;lastHit={i:song.i,t:grip.t,gapM:palm.distanceTo(target),palm:palm.toArray(),target:target.toArray()};
    }
    poles=gloves(view,me.gait,reach,p.holding,clock,low);
    if(gameBoard.hideSample||duo?.active)lights.hide();else lights.update(p.holding,view,clock,low);
    mittens?.after(gloves,friend);
    if(recital){
      const busy=!!(gameBoard.open||duet.editing?.()||gameBoard.onTrain||greeting||duo?.active||p.lift||
        $('ui').hidden||document.body.classList.contains('rink')||document.body.classList.contains('inFrost')||document.querySelector('dialog[open]'));
      gameBoard.guide?.frame(clock,busy||!!view.cinema||gameBoard.pair?.expanded);
      gameBoard.fires?.frame(shared,busy,gloves);
    }
    if(town){
      const playAt=town.events.cat??-100;
      const viewer={...p,shared:true,playAt,cat:shared-playAt<8.6,bellAt:p.sharedBell};
      if(clay){
        const bell=town.events.catBell;
        viewer.bellAt=bell?.east===nearPlatform(p)?bell.start:null;
        viewer.bellSide=bell?.side;
        viewer.square=Math.hypot(p.x+1.543,p.z-10.281)<23;
      }
      tabby(shared,view.reduce,nearPlatform(p),dt,viewer,view,low);
    }else tabby(clock,view.reduce,nearPlatform(p),dt,p,view,low);
    marks.update(clock,tabby);
    shade(view,low);
    view.inCoach=!!view.cinema?.seated;
    light=weather(view,clock,dt,noel&&view.cinema&&(view.previewMode!=null||view.cinema.name==='广场烟花')?2:mode,low);
    duet?.paint?.(now,dt,light,low);
    air?.update(view,light*.5);
    surfaces?.update(dt,view);
    trim?.(view,dt,light*.5,low);
    locals?.update(now,dt,p,friend.root.visible?b:null,low,shared,lake?.pose(0));
    games?.update();
    bounce.update(light*.5,low,view);
    street.update(low,light*.5,view);
    train(view,clock,low);
    deck(view,low);
    stream(view,clock,light,low);
    biscuits(view.camera,clock,light,low||view.reduce,view.reduce);
    landscape(view,clock,light,low,show?show.tree:!!p.lift);
    if(frames%15===0)sound.ambiance(light*.5);
  }
  function finishFrame(begin,submit,submitted){
    gameBoard.expose?.(canvas);
    if(!frames){firstReady=performance.now();$('loading').hidden=true;duet?.ready();}
    if(frames===1)readyMs=performance.now();
    if(save){
      save=false;
      canvas.toBlob(blob=>{
        if(!blob){toast('未能保存，请重试');return;}
        const a=document.createElement('a');a.download='雪松镇-'+places[placeId].name+'-'+labels[mode]+'.png';
        a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
      });
    }
    recordFrame?.(begin,submit,submitted,placeId);
    frames++;raf=requestAnimationFrame(frame);
  }
  on(window,'pagehide',e=>{
    if(e.persisted)return;
    clearTimeout(ringTimer);clearTimeout(toastTimer);
    cancelAnimationFrame(raf);life.abort();observe.disconnect();sound.close();
    const resources=new Set();
    mount(scene);world.traverse(o=>{
      for(const obj of [o.geometry,o.material,o.shadow,o.isInstancedMesh?o:null])if(obj)resources.add(obj);
      if(o.skeleton)resources.add(o.skeleton);
      if(o.material)for(const tex of Object.values(o.material))if(tex?.isTexture)resources.add(tex);
    });
    for(const item of resources)item.dispose();forest.dispose();evergreens.dispose();landscape.dispose();finish.dispose();weather.dispose?.();surfaces?.dispose();bounce.dispose();renderer.dispose();
  });
  const actorPosition=()=>{const a=gameBoard.lake?.pose(0)??p;return [a.x,a.lift+surface(a.x,a.z),a.z];};
  window.corner=probe=>({
    ...(probe==='fair'&&{fair:gameBoard.street?.probe()}),
    ...(probe==='counter'&&{clearance:gameBoard.street?.clearance()}),
    frames,firstReady,readyMs,position:actorPosition(),other:[other.x,other.z],lightPreview:!!p.lift&&!duet,
    mode:view.mode,camera:view.camera.position.toArray(),yaw:view.frame?.yaw,tilt:view.frame?.tilt,
    arm:view.arm,vFov:view.camera.fov,changing:view.changing,exposure:renderer.toneMappingExposure,
    place:placeId,time:times[mode],light,low,reduce:view.reduce,steps,contacts,lastHit,
    active:song.active,i:song.i,seconds:song.elapsed,strikes:song.strikes,audio:sound.state,
    memory:{...renderer.info.memory,programs:renderer.info.programs.length},render:{...renderer.info.render},
      sport:gameBoard.sport?.stats(),pair:gameBoard.pair?.stats(),weather:weather.stats?.(),residents:locals?.stats(),
    trees:{tiles:forest.tiles,instances:forest.count},
    sampling:{...finish.sampling(),focus:focus?[focus.x,focus.z]:null},shadowSize:weather.shadowSize(),
    garland:p.square?lights.report():null,
    size:[canvas.width,canvas.height],body:me.core.visible,head:me.head.visible,gloves:view.showGloves,poles,
    pose:me.report(),friendPose:friend.report(),catPose:tabby.report?.(),probes:bounce.stats,hdr:finish.hdr,bells:rackHere().map(b=>view.project(b.x,2.133,b.z))
  });
  const gameBoard={open:false,route:false,clear:input.clear};
  const games=town?.playing?playBar({p,view,town,sound,toast,signal,place:()=>placeId,
    open:()=>!gameBoard.pair?.expanded&&!view.high&&!view.cinema&&!p.lift&&!gameBoard.open&&!song.active&&!duet.editing?.()&&!panel.open&&!document.querySelector('dialog[open]')}):null;
  if(duet)duet.mount({p,other,view,song,place,modal,toast,dress,flash,cancel,change,sound,scene,world,kit,walls,signal,refresh,gameBoard,renderer,plazaSnow,actors,
    placeId:()=>placeId,clock:()=>clock,print:(m,age)=>marks.print(m.x,m.z,m.yaw,clock-age,0),
    callCat:()=>{place(19);action('activity');}});
  else place(10);
  $('phase').textContent='正在准备灯光与材质';
  const recordFrame=polish?meter({renderer,sound,scene:world,signal,gameBoard},window.corner):null;
  // Compile additional locations under the same world lighting while the
  // station is loading. Keep avatars at home until the first actual frame.
  const sets=gameBoard.sport?.sets()??[];
  for(const root of sets){
    bounce.fit(root);world.add(root);
  }
  function warm(compiled=false){
    const begin=solstice?performance.now():0;
    finish.prepare(world,view.camera,solstice||!low&&$('fine').checked,solstice,compiled);
    for(const root of sets)root.removeFromParent();
    const worldReady=solstice?performance.now():0;
    gameBoard.preflight?.(finish,low,$('fine').checked);
    if(solstice)gameBoard.warmMs={...gameBoard.warmMs,world:Math.round(worldReady-begin),globe:Math.round(performance.now()-worldReady)};
    raf=requestAnimationFrame(frame);
  }
  // Give the second loading caption an actual paint before GPU preparation.
  if(advent)raf=requestAnimationFrame(async()=>{
    try{
      if(hearth){
        const at=performance.now();
        const schedule=await finish.compile(world,view.camera,signal);
        if(signal.aborted)return;
        gameBoard.warmMs={at:Math.round(at),...schedule};
      }
      warm(hearth);
    }catch(error){
      $('phase').textContent='灯光未能打开，请检查浏览器是否支持 WebGL 2。';throw error;
    }
  });
  else warm();
}
// Present the station card once before the synchronous modelling pass.
export function launch(duet){
  if(advent)snowArrival();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
  try{start(duet);}catch(error){
    $('phase').textContent='站台未能打开，请检查浏览器是否支持 WebGL 2。';throw error;
  }
  }));
}
if(!document.body.classList.contains('duet'))launch();
