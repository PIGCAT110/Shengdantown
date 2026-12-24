// Wood, brass and snow share the game's gain bus. Only the running sleigh
// uses a continuous voice. Its cutoff and amplitude follow the driver's input.
export function streetAudio(){
  const counts={},last={};
  let rush,variation=0;
  function stop(){
    if(!rush)return;
    const {air,gain,ctx}=rush,t=ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(0,t,.032);air.stop(t+.16);
    rush=null;
  }
  function slide(ctx,bus,noise,speed,turn){
    if(!speed&&!turn){stop();return;}
    if(!rush){
      const air=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
      air.buffer=noise;air.loop=true;
      filter.type='bandpass';filter.Q.value=.69;gain.gain.value=0;
      air.connect(filter).connect(gain).connect(bus);
      air.onended=()=>{air.disconnect();filter.disconnect();gain.disconnect();};
      air.start();rush={ctx,air,filter,gain};
    }
    const t=ctx.currentTime;
    rush.air.playbackRate.setTargetAtTime(.54+.69*speed,t,.076);
    rush.filter.frequency.setTargetAtTime(390+1250*speed+680*turn,t,.08);
    rush.gain.gain.setTargetAtTime(.14*speed+.083*turn,t,.062);
  }
  function cue(ctx,voice,crunch,id,n){
    const now=ctx.currentTime;
    if(now-(last[id]??-1)<(id==='runner'?.34:.052))return;
    last[id]=now;counts[id]=(counts[id]||0)+1;
    const detune=1+[0,.008,-.011,.013,-.005][variation++%5];
    const at=(delay=0)=>now+delay;
    function note(hz,gain,duration,delay=0,wave='sine',end=hz,attack=.005){
      const s=ctx.createOscillator(),t=at(delay);s.type=wave;
      s.frequency.setValueAtTime(hz,t);
      if(hz!==end)s.frequency.exponentialRampToValueAtTime(end,t+duration*.61);
      voice(s,t,duration,gain,attack);
    }
    const brush=(hz,level,len,d=0)=>crunch(at(d),hz*detune,level,len);
    function wood(hz,delay=0,amp=.145){
      note(hz*detune,amp,.17,delay,'triangle',hz*.7,.002);
      note(hz*2.69,.37*amp,.078,delay,'sine',hz*1.8);
      brush(1250,.123,.078,delay);
    }
    function pluck(hz,d=0,amp=.133,len=.61){
      note(hz,amp,len,d);note(hz*2.003,amp*.36,len*.52,d,'triangle');
      note(hz*3.014,amp*.13,len*.28,d+.006);
    }
    function phrase(notes,gap=.087,amp=.102){
      notes.forEach((v,i)=>pluck(v,i*gap,amp,.79));
    }
    switch(id){
      case 'tick41':wood(n?492:724,0,n?.042:.074);break;
      case 'cup':pluck(823+n*79,0,.13,.23);wood(334,.042);break;
      case 'pour':for(let j=0;j<8;j++)note(270+j*34,.058,.188,j*.089,'sine',465+j*42);break;
      case 'froth':brush(1279,.21,.38);pluck(936,.147,.084);break;
      case 'cocoa':phrase([493.88,659.25,987.77],.107);break;
      case 'stage':phrase([392,493.88,587.33,784,987.77],.094);break;
      case 'pair41':phrase([440,554.37,659.25,880,1108.73].slice(0,Math.min(5,1+n)),.064);break;
      case 'leap':brush(762,.19,.25);note(241,.112,.353,0,'sine',657);break;
      case 'land':brush(458,.24,.29);pluck(391*2**(n/12),.047,.1,.42);break;
      case 'pick':wood(222);brush(680,.144,.16,.042);pluck(392,.061,.066,.3);break;
      case 'rotate':wood(444,0,.102);wood(598,.063,.086);break;
      case 'place':brush(285,.32,.23);wood(169,.032,.22);phrase([329.63,493.88],.072,.079);break;
      case 'pack':wood(303);wood(173,.115);brush(585,.17,.19,.023);break;
      case 'fuse':brush(1070,.23,.217);note(418,.062,.94,.085,'sine',1540,.23);break;
      case 'ember':
        for(let j=0;j<8;j++)brush(2920+j*356,.081+.055*Math.sin(j*4.1+variation),.056+.028*(j%3),j*.061+.013*Math.cos(j*7)+.02);
        break;
      case 'invite':phrase([392,587.33],.116);break;
      case 'ready':wood(405);pluck(659.25,.058,.083);break;
      case 'pause':wood(338);wood(244,.071,.085);break;
      case 'view':brush(1311,.085,.157);wood(523,.043,.065);break;
      case 'roll':
        wood(245+17*n,0,.134);
        for(let j=0;j<7;j++)brush(330+62*j,.18+.052*Math.sin(j*.63),.194,j*.056);
        wood(194,.324,.085);break;
      case 'sync':phrase(n===2?[659.25,880,987.77]:[493.88,659.25],.073,.098);break;
      case 'slideX':wood(364+n*20);break;
      case 'slideZ':brush(2410,.113,.098);pluck(554+n*32,0,.097,.27);break;
      case 'lock':pluck(587.33);pluck(880,.035,.09);break;
      case 'press':wood(148,0,.27);brush(510,.31,.208);note(1080,.052,.26,.039);break;
      case 'miss':note(321,.12,.32,0,'triangle',161);brush(420,.123,.235);break;
      case 'baked':phrase([[392,493.88,587.33],[440,587.33,739.99],[523.25,659.25,784,1046.5]][n-1],.081);break;
      case 'squeeze':brush(2770,.21,.183);note(480+n*97,.158,.212,.016,'sine',1020+n*110,.015);pluck([392,493.88,587.33][n-1],.092,.086);break;
      case 'icing':
        for(let j=0;j<3;j++){
          brush(2250,.126,.17,j*.39);note(446+j*102,.127,.17,j*.39+.041,'sine',936+j*125,.021);
        }break;
      case 'launch':wood(184);brush(740,.18,.31,.06);break;
      case 'runner':brush(1670,.118,.204);brush(2740,.062,.172,.094);break;
      case 'brake':for(let j=0;j<5;j++)brush(2430-410*j,.36-j*.034,.242,j*.038);wood(190,.18,.13);break;
      case 'gate':phrase([[392,440,493.88,587.33,659.25][n-1],[587.33,659.25,739.99,880,987.77][n-1]],.067);break;
      case 'crash':wood(131,0,.38);wood(231,.074,.16);note(152,.31,.574,.01,'sine',46);
        for(let j=0;j<6;j++)brush(360+j*292,.42-j*.053,.31,.03+j*.045);break;
      case 'box':wood(168,0,.32);wood(276,.064,.22);wood(410,.116,.17);wood(173,.25,.14);brush(651,.31,.24);break;
      case 'retry':phrase([293.66,392,493.88],.083);break;
      case 'slack':for(let j=0;j<5;j++)wood(390+j*33,j*.043,.078);break;
      case 'clip':wood(954,0,.073);pluck([523.25,587.33,659.25,784,880,1046.5][(n-1)%6],.027,.156,.92);break;
      case 'undo':brush(1440,.115,.169);note(480,.094,.198,.008,'triangle',248);break;
      case 'plug':wood(840);phrase([659.25,987.77],.052);break;
      case 'bake':phrase([392,493.88,587.33,784],.116);break;
      case 'sled':phrase([293.66,440,587.33,739.99,880],.074);break;
      case 'wire':phrase([329.63,493.88,659.25,987.77,1318.5],.123);
        [261.63,392,523.25].forEach(f=>note(f,.063,1.81,.28,'sine',f,.12));break;
    }
  }
  return {cue,slide,stop,counts};
}
