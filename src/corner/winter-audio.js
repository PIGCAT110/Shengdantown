// The regular build embeds one short MP3. Decode once, after the same
// gesture as the town music, then play regions with the audio clock.
const clips=typeof __WINTER_CLIPS__==='undefined'?{}:__WINTER_CLIPS__;
const mp3=typeof __WINTER_MP3__==='undefined'?'':__WINTER_MP3__;
const clamp=x=>Math.max(0,Math.min(1,x));
const jitter=width=>1+width*(2*Math.random()-1);

export function shellRate(name,distant,variation=Math.random()){
  const lift=name==='lift';
  const speed=(name==='bloom'?.935:1)*(1+(variation*2-1)*(lift?.025:.064));
  // Keep even the longest train tail within the shot, including sound travel.
  return distant&&!lift?Math.max(.9,speed*.92):speed;
}
export function winterAudio(live){
  let ctx,bus,buffer,state=mp3?'idle':'absent';
  const voices=new Set(),counts={},recent=[];
  let stepAt=-1,wand=0,foot=-1,scuff=0;
  async function warm(context,target){
    if(state!=='idle')return;
    state='loading';ctx=context;bus=target;
    try{
      const bytes=Uint8Array.from(atob(mp3),ch=>ch.charCodeAt(0));
      const decoded=await ctx.decodeAudioData(bytes.buffer);
      if(Object.values(clips).some(([t,d])=>t+d>decoded.duration))throw Error('音效长度不足');
      buffer=decoded;state='ready';
    }catch{state='fallback';}
  }
  function play(name,amp,speed,pan,delay=0){
    const [start,length]=clips[name],now=ctx.currentTime;
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=buffer;source.playbackRate.value=speed;
    gain.gain.value=amp;source.connect(gain);
    const stereo=ctx.createStereoPanner?.();
    if(stereo){
      stereo.pan.value=pan;gain.connect(stereo).connect(bus);
    }else gain.connect(bus);
    live.add(source);voices.add(source);
    source.onended=()=>{
      source.disconnect();gain.disconnect();stereo?.disconnect();
      voices.delete(source);live.delete(source);
    };
    source.start(now+delay,start);
    source.stop(now+delay+length/speed);
    counts[name]=(counts[name]||0)+1;
  }
  // Use the actual planted foot, never a repeating walk timer. The last two
  // takes are excluded to avoid an audible two-step loop.
  function step(side,speed=1.5,light=false,heavy=false){
    if(!buffer)return false;
    const now=ctx.currentTime;
    if(now-stepAt<.072)return true;
    stepAt=now;
    const run=clamp((speed-1.55)/1.07),weight=clamp(speed/1.45);
    let name;
    if(light||speed<.44)name=scuff++%2?'scuff':'scuff2';
    else{
      const options=[0,1,2,3,4,5].filter(k=>!recent.includes(k));
      const k=options[Math.floor(Math.random()*options.length)];
      recent.unshift(k);recent.length=Math.min(recent.length,2);
      name='boot'+k;
    }
    const amp=(light?.158:.165+.118*weight+.045*run)*(heavy?1.14:1);
    play(name,amp*jitter(.058),(.934+.124*run-(heavy?.075:0))*jitter(.047),side*.095);
    return true;
  }
  function pair(kind){
    if(kind!=='step'&&kind!=='boot')return false;
    foot=-foot;
    return step(foot,1.4,false,kind==='boot');
  }
  function ember(){
    if(!buffer)return false;
    wand=(wand+1+Math.floor(Math.random()*2))%3;
    play('wand'+wand,.105*jitter(.13),1.01*jitter(.08),.115);
    return true;
  }
  function sky(name,volume,pan,delay,distant){
    if(!buffer)return false;
    play(name,volume*(distant?.62:1),shellRate(name,distant),pan,delay);
    return true;
  }
  function stop(){
    for(const v of voices)v.stop();
    stepAt=-1;
  }
  return {warm,step,pair,sky,ember,stop,
    stats:()=>({state,counts:{...counts},playing:voices.size})};
}
