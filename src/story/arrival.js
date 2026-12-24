import {cameraPath,framing} from '../reveal/camera.js';
import {smooth} from '../eve/score.js';

// Descend along the same clear corridor as the final pull-back.
// No room actions, stamps, or playback of the undiscovered melody.
export function arrivalShot(game,seat,box){
  const {gameBoard:g,view}=game;
  let elapsed=0,previous,done=false,skip=false,last;
  const song=Array.from({length:6},(_,i)=>({seat:i<3?0:1,at:90000}));
  const curtain=document.createElement('div');
  curtain.id='arrival31';
  curtain.innerHTML='<button>跳过入镇　›</button>';
  document.body.append(curtain);document.body.classList.add('inArrival');
  const fast=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cancel=()=>skip=true;
  curtain.onclick=cancel;
  const key=e=>{if(e.code==='Escape'||e.code==='Space'||e.code==='KeyM')cancel();};
  window.addEventListener('keydown',key,true);
  const resolve=(...args)=>box.frame(...args,last);
  function leave(){
    game.actors[0].root.visible=true;
    done=true;curtain.remove();document.body.classList.remove('inArrival');
    window.removeEventListener('keydown',key,true);
    if(g.compose===resolve){view.cinema=null;g.compose=null;g.open=false;g.clear();}
  }
  return {
    actors(pair){
      if(done||!last)return;
      // Keep the camera clear while descending into the traveller's eye line.
      const [x,y,z]=last.shot.eye;
      for(const [i,rig] of pair.entries()){
        const q=rig.root.position;
        const clear=y>q.y+2.38||Math.hypot(q.x-x,q.z-z)>.94;
        if(!i)rig.root.visible=clear&&last.time>6.12;
        else if(!clear)rig.root.visible=false;
      }
    },
    step(now,other){
    if(done)return false;
    // Shader compilation may stall the first submitted frame. Count only visible time.
    if(document.getElementById('loading').hidden&&!document.hidden&&previous!=null)elapsed+=Math.min(.1,Math.max(0,(now-previous)/1000));
    previous=now;
    const sec=elapsed,reduce=fast||view.reduce;
    if(other||skip||sec>=(reduce?1.6:8.2)){leave();return false;}
    const t=reduce?26.8:26.8-22.9*smooth(sec,.85,8.2);
    const shot=framing(cameraPath(seat,view.camera.aspect),t);
    last={shot,time:t,song,energy:0,inspect:{r:Math.min(.36,view.camera.aspect*.385),up:.056,music:0}};
    g.open=true;g.compose=resolve;view.cinema=shot;
    curtain.style.opacity=String(1-smooth(sec,7.35,8.2));
    return true;
  }};
}
