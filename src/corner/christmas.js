const preference='cedar.t26.music';

// The train's strings lead directly into the reveal and the music box.
// Only the seat that returns to the live town should hear the loop again.
export function scoredScene(state){
  return !!state.eve?.play||state.festival?.active?.kind==='stage'||
    (state.ride?.step>=0&&!state.keepsake?.town);
}

export function christmasMusic(){
  let level=.32,ctx,output,player,source,fader,awake=false,scored=false,recital=false;
  let fadeTimer,duckTimer,ducked=false,failed=false;
  try{
    const saved=sessionStorage.getItem(preference);
    if(saved!==null&&Number.isFinite(+saved)&&+saved>=0&&+saved<=1)level=+saved;
  }catch{/* Storage is optional. */}

  const mix=()=>level*(ducked?.18:1);
  function volume(target,seconds){
    fader.gain.setTargetAtTime(target,ctx.currentTime,seconds);
  }
  function pause(){
    clearTimeout(fadeTimer);fadeTimer=null;
    if(!player)return;
    player.pause();
    if(!fader)return;
    fader.gain.cancelScheduledValues(ctx.currentTime);
    fader.gain.setValueAtTime(0,ctx.currentTime);
  }
  function unavailable(){
    failed=true;
    pause();
    const message=document.getElementById('musicError');
    if(message)message.hidden=false;
  }
  function sync(){
    if(!awake||!level||document.hidden||failed)return pause();
    if(scored||recital){
      if(player&&!player.paused&&!fadeTimer){
        volume(0,.035);
        fadeTimer=setTimeout(pause,180);
      }
      return;
    }
    if(!player){
      try{
        player=new Audio();
        player.loop=true;
        fader=ctx.createGain();fader.gain.value=0;
        source=ctx.createMediaElementSource(player);
        source.connect(fader).connect(output);
        player.addEventListener('error',unavailable);
        player.src='/christmas.mp3';
      }catch{return unavailable();}
    }
    if(!player.paused&&!fadeTimer)return;
    clearTimeout(fadeTimer);fadeTimer=null;
    volume(mix(),.24);
    // A saved ticket may open without a gesture. warm() retries on input.
    if(player.paused)player.play().catch(error=>{
      if(error.name!=='AbortError'&&error.name!=='NotAllowedError')unavailable();
    });
  }
  return {
    get level(){return level;},
    get failed(){return failed;},
    warm(context,master){ctx=context;output=master;awake=true;sync();},
    hush(){awake=false;pause();},
    scene(state){
      const next=scoredScene(state);
      if(next!==scored){scored=next;sync();}
    },
    concert(active){
      if(active!==recital){recital=active;sync();}
    },
    // Give repeated bell strikes room to decay without restarting the track.
    duck(){
      if(!player||player.paused||recital||scored)return;
      clearTimeout(duckTimer);ducked=true;
      volume(mix(),.055);
      duckTimer=setTimeout(()=>{
        ducked=false;
        if(!player.paused&&!recital&&!scored)volume(level,.42);
      },2100);
    },
    set(value){
      level=value;
      try{sessionStorage.setItem(preference,String(level));}catch{}
      if(player&&!player.paused&&level&&!recital&&!scored)volume(mix(),.04);
      sync();
    },
    close(){
      clearTimeout(duckTimer);
      this.hush();
      if(!player)return;
      player.removeEventListener('error',unavailable);
      player.removeAttribute('src');player.load();
      source?.disconnect();fader?.disconnect();
    }
  };
}
