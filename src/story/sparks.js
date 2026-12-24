import * as T from 'three';
import {plazaShells,plazaScore,shellTrack} from './shell-score.js';
import {lights,shells} from './fireworks.js';
import {seeded,tau} from '../corner/craft.js';

const $=id=>document.getElementById(id);
const kinds=['猫爪','雪花','爱心','牡丹','双环','金柳'];
function sparkler(game){
  const rod=new T.Group(),shaft=new T.Mesh(new T.CylinderGeometry(.005,.008,1,9),
    new T.MeshBasicMaterial({color:0xffbc61})),head=new T.Mesh(new T.SphereGeometry(.018,10,8),
    new T.MeshBasicMaterial({color:0xfff6ce}));
  const {dot,flush,scale}=lights(game,.032,660);
  const start=new T.Vector3(),end=new T.Vector3(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
  rod.add(shaft,head);game.scene.add(rod);rod.visible=false;
  const random=seeded(457),warm=[2.6,1.43,.36],white=[2.4,2.15,1.3],orange=[2,.47,.065];
  const spray=Array.from({length:103},()=>{
    const a=random()*tau,speed=.22+random()*.84;
    return [Math.cos(a)*speed,.28+Math.sin(a)*speed,(random()-.5)*.95,random(),.17+random()*.35];
  });
  return function(age,rig,pose,hand){
    rod.visible=age>=0&&age<14&&rig.root.visible;
    if(rod.visible){
      scale(hand?1:2.6);
      if(hand){
        const camera=game.view.camera;
        const k=Math.min(camera.aspect,1.5)*Math.tan(camera.fov*Math.PI/360);
        hand.position.set(.305*k,-.238,-.665);hand.visible=true;
        start.copy(hand.position);start.y+=.033;start.z-=.05;
        end.set(.28*k,-.025,-.77);
        camera.localToWorld(start);camera.localToWorld(end);
      }else{
        rig.palm.getWorldPosition(start);
        const a=pose.face+1.46;
        end.set(start.x+.48*Math.sin(a),start.y+.52,start.z-.48*Math.cos(a));
      }
      head.position.copy(end);
      shaft.position.lerpVectors(start,end,.5);dir.subVectors(end,start);
      shaft.scale.y=dir.length();shaft.quaternion.setFromUnitVectors(up,dir.normalize());
      const {x,y,z}=end;
      const fade=Math.min(1,age*8,(14-age)*3);
      for(const [dx,dy,dz,o,l] of spray){
        const t=(age+o)%l;
        for(let k=0;k<(game.view.reduce?1:5);k++){
          const s=t-k*.008;
          if(s<0)break;
          const a=fade*(1-t/l)*(1-k*.19);
          dot(x+s*dx,y+s*(dy-1.87*s),z+s*dz,o>.66?white:o>.3?warm:orange,a);
        }
      }
    }
    flush();
  };
}

export function fireworks(game,seat,send){
  const {view,p,other,actors,gameBoard:g}=game;
  $('ui').insertAdjacentHTML('beforeend','<button id="spark31" aria-expanded="false">✧ 烟花</button>'+
    '<div id="sparks31" hidden><b>星光广场　·　选一束烟花</b><div>'+
    kinds.map((k,i)=>'<button data-bloom="'+i+'">'+k+'</button>').join('')+'</div>'+
    '<button id="goPlaza31">去广场看夜景</button><button id="wand31">点燃手持仙女棒</button></div>'+
    '<button id="endShow31" hidden>结束仰望</button>');
  const menu=$('sparks31'),button=$('spark31'),wand=$('wand31'),end=$('endShow31');
  const hands=[sparkler(game),sparkler(game)],set=[-99,-99],sky=shells(game),shots=[];
  const close=()=>Math.hypot(p.x,p.z)<35;
  let until=-1,now=0,lastMenu=-1,crackle=-1;
  function toggle(on){
    lastMenu=-1;menu.hidden=!on;button.setAttribute('aria-expanded',String(on));
    document.body.classList.toggle('sparkPicker',on);
  }
  button.onclick=()=>toggle(menu.hidden);
  end.onclick=()=>until=-1;
  $('goPlaza31').onclick=()=>{
    game.change('first');game.place(5);document.querySelector('[data-time="2"]').click();
  };
  wand.onclick=()=>{send(now-set[seat]<14?'off':'wand');toggle(false);};
  for(const b of menu.querySelectorAll('[data-bloom]'))b.onclick=()=>{
    if(!close()){game.toast('先到星光广场，再选要放的烟花');return;}
    send(Number(b.dataset.bloom));toggle(false);
  };
  window.addEventListener('keydown',e=>{if(e.code==='Escape'){toggle(false);until=-1;}},{signal:game.signal});
  function receive(m){
    if(m.kind==='off'||m.kind==='wand')set[m.seat]=m.kind==='off'?-99:m.start;
    else{
      shots.push({...m,advance:shellTrack(plazaScore)});
      if(m.seat===seat&&close())until=m.start+5.8;
      else if(close())game.toast('同伴放了一束'+kinds[m.kind]+'烟花');
    }
  }
  function before(t){
    now=t;
    if(view.cinema||g.open||g.onTrain||g.pair?.active||g.greeting?.playing||view.high||!close()||document.querySelector('dialog[open]'))until=-1;
    const watching=until>t;
    end.hidden=!watching;
    document.body.classList.toggle('stargazing',watching);
    if(watching){
      const narrow=Math.max(0,1-view.camera.aspect);
      view.cinema={name:'广场烟花',eye:[-3,3.1,36+11*narrow],at:[0,14,-3],fov:53+15*narrow};
    }
  }
  function frame(t,busy,gloves){
    const hide=busy||!!view.cinema||view.high;
    button.hidden=hide;
    if(hide&&!menu.hidden)toggle(false);
    if(!menu.hidden&&Math.floor(10*t)!==lastMenu){
      lastMenu=Math.floor(10*t);
      const burning=t-set[seat]<14;
      wand.textContent=burning?'熄灭仙女棒':'点燃手持仙女棒';
      $('goPlaza31').hidden=close()&&document.querySelector('[data-time="2"]').getAttribute('aria-pressed')==='true';
      for(const b of menu.querySelectorAll('[data-bloom]'))b.disabled=!close();
    }
    if(!hide&&!game.song.active&&t>=set[seat]&&t-set[seat]<14&&t>=crackle){game.sound.cue('ember');crackle=t+.33+Math.random()*.178;}
    for(let j=0;j<2;j++)hands[j](hide||game.song.active?-1:t-set[j?1-seat:seat],actors[j],j?other:p,
      !j&&view.mode==='first'&&view.showGloves?gloves.right:null);
    while(shots.length&&t-shots[0].start>6.2)shots.shift();
    for(const s of shots){
      if(g.onTrain||!close())continue;
      const age=t-s.start,side=s.seat?-1:1;
      for(const [at,kind,x,y,z,r,hue] of plazaShells)sky.burst(age-at,kind??s.kind,x*side,y,z,r,hue);
      s.advance(age,(name,power,pan,lag)=>{
        const distance=Math.hypot(p.x-pan*47*side,24,p.z+8);
        const near=Math.min(1,33/distance);
        const together=shots.some(q=>q!==s&&Math.abs(q.start-s.start)<2.8);
        game.sound.shell(name,power*near*(together?.68:1),pan*side,lag,distance);
      });
    }
    sky.flush();
  }
  return {receive,before,frame};
}

