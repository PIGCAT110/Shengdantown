import {winterAudio} from './winter-audio.js';
import {streetAudio} from '../story/foley.js';
import {orchestra} from '../rink/music.js';
import {togetherSound} from '../pair/foley.js';
import {seeded} from './craft.js';
import {pitch} from './score.js';
import {recital} from '../advent/enabled.js';
import {christmasMusic} from './christmas.js';

// One output bus per window. Copper partials have independent decays, with
// a short wooden clapper transient and a quieter reflection off the canopy.
export function stationSound(){
  let ctx,bus,wind,master,snow,level=.56,enabled=true,tones=0,tolls=0,horns=0;
  const concert=orchestra(),street=streetAudio();
  const music=recital?christmasMusic():null;
  const live=new Set(),pairCues={};
  const winter=winterAudio(live);
  let veil=1,plucks=0,nextReply=0,visitorSounds=0,snowSounds=0;
  function sample(seconds){
    const rng=seeded(821);
    const b=ctx.createBuffer(1,ctx.sampleRate*seconds,ctx.sampleRate),data=b.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=rng()*2-1;
    return b;
  }
  function warm(){
    if(!enabled||!window.AudioContext)return;
    if(!ctx){
      ctx=new AudioContext();
      bus=ctx.createGain();master=ctx.createGain();master.gain.value=level;
      bus.connect(master).connect(ctx.destination);
      snow=sample(.31);
      winter.warm(ctx,bus);
      const air=ctx.createBufferSource();air.buffer=sample(3);air.loop=true;
      const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=360;filter.Q.value=.68;
      wind=ctx.createGain();wind.gain.value=.017;
      air.connect(filter).connect(wind).connect(master);air.start();
    }
    if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume();
    music?.warm(ctx,master);
  }
  function voice(source,start,duration,amp,attack,filter){
    const volume=ctx.createGain();
    if(filter)source.connect(filter).connect(volume);else source.connect(volume);
    volume.connect(bus);
    volume.gain.setValueAtTime(.00001,start);
    volume.gain.linearRampToValueAtTime(amp,start+attack);
    volume.gain.exponentialRampToValueAtTime(.00001,start+duration);
    live.add(source);source.onended=()=>{
      source.disconnect();filter?.disconnect();volume.disconnect();live.delete(source);
    };
    source.start(start);source.stop(start+duration);
  }
  function crunch(t,frequency,amp,duration){
    const src=ctx.createBufferSource();src.buffer=snow;
    const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.69;
    voice(src,t,duration,amp,.016,filter);
  }
  const canPlay=()=>enabled&&level>0&&ctx?.state==='running';
  return {warm,music,
    cue(id,n=0){
      if(!canPlay()||document.hidden)return;
      if(id==='ember'&&winter.ember())return;
      street.cue(ctx,voice,crunch,id,n);
    },
    runners(speed=0,turn=0){
      if(!canPlay()||document.hidden||!speed)return street.stop();
      street.slide(ctx,bus,snow,Math.min(1,speed/.46),Math.min(1,Math.abs(turn)/2.07));
    },
    recital(id,elapsed){
      music?.concert(id!=null);
      if(id==null||!canPlay())concert.stop();
      else concert.play(ctx,voice,id,elapsed);
    },
    sport(cue,step=0){
      if(!canPlay())return;
      const t=ctx.currentTime;
      if(cue==='jump'||cue==='turn'||cue==='land'){
        crunch(t,cue==='land'?350:cue==='jump'?920:1980,.19,.29);
        if(cue!=='turn')return;
      }
      const note=[523.25,587.33,659.25,784,880,1046.5][step%6];
      const tune=cue==='finish'?[523,659,784,1046]:cue==='sync'?[659,988,1318]:
        cue==='miss'?[246,196]:cue==='count'?[392]:cue==='turn'?[784,988]:[note,note*1.5];
      tune.forEach((hz,i)=>{
        const at=t+i*(cue==='finish'?.117:.072),osc=ctx.createOscillator();
        osc.frequency.value=hz;voice(osc,at,.36,i?.049:.094,.009);
      });
    },
    pair(kind){
      if(!canPlay())return;
      if(!winter.pair(kind))togetherSound(kind,ctx,crunch,voice);
      pairCues[kind]=(pairCues[kind]||0)+1;
    },
    drum(){
      if(!enabled||!ctx)return;
      music?.duck();
      const t=ctx.currentTime,s=ctx.createOscillator();
      s.frequency.setValueAtTime(184,t);s.frequency.exponentialRampToValueAtTime(63,t+.104);
      voice(s,t,.25,.32,.003);
    },
    get state(){return {winter:winter.stats(),street:street.counts,concert:concert.stat(),enabled,level,tones,tolls,horns,plucks,visitorSounds,snowSounds,pairCues,live:live.size,context:ctx?.state??'idle'};},
    shell(name,volume,pan,lag=0,distance=28,train=false){
      if(!canPlay()||document.hidden)return;
      const lift=name==='lift';
      const delay=Math.max(0,(lift?0:distance/343-.027)-lag);
      if(winter.sky(name,volume,pan,delay,train))return;
      if(lift)street.cue(ctx,voice,crunch,'fuse',0);
      else if(name!=='trail')this.train('bloom',volume);
    },
    train(kind,power=1){
      if(!canPlay())return;
      const t=ctx.currentTime;
      if(kind==='rail'){
        for(const at of [t,t+.097]){
          crunch(at,147,.31*power,.178);
          crunch(at,1410,.071*power,.077);
        }
      }else if(kind==='horn'){
        horns++;
        for(const [hz,amp] of [[349.23,.15],[440,.091],[523.25,.078],[698.46,.037],[1046.5,.023]]){
          for(const [delay,level] of [[0,1],[.43,.23]]){
            const note=ctx.createOscillator(),at=t+delay;
            note.frequency.setValueAtTime(hz*.89,at);
            note.frequency.exponentialRampToValueAtTime(hz,at+.12);
            note.frequency.linearRampToValueAtTime(hz*.95,at+1.32);
            voice(note,at,1.89,amp*level,.184);
          }
        }
        crunch(t,740,.139,.3);
      }else if(kind==='bloom'){
        crunch(t,132,.68*power,.31);crunch(t+.066,650,.186*power,.31);
        for(let j=0;j<12;j++)crunch(t+.23+j*.077,2480+j*136,.09*power,.14);
      }else if(kind==='door'){
        for(let n=0;n<5;n++)crunch(t+n*.082,688,.15,.289);
        crunch(t+.39,177,.35,.158);
      }else if(kind==='shutter'){
        crunch(t,2560,.193,.088);crunch(t+.091,833,.23,.084);
      }else if(kind==='strings'){
        for(const ratio of [1,1.005,2,3]){
          const tone=ctx.createOscillator();
          tone.frequency.value=power*ratio;
          voice(tone,t,5.41,.041/ratio,.754);
        }
      }
    },
    roomTone(scale){veil=scale;},
    schedule(song,elapsedMs){
      if(!canPlay())return false;
      const origin=ctx.currentTime-elapsedMs/1000;
      for(const n of song)if(n.at>=elapsedMs)this.box('tine',n.bell,origin+n.at/1000);
      return true;
    },
    box(kind,i=0,when){
      if(!canPlay())return;
      const t=when??ctx.currentTime;
      function sing(hz,amp,duration,on=.003,at=t){
        const source=ctx.createOscillator();source.frequency.value=hz;
        voice(source,at,duration,amp,on);
      }
      if(kind==='tap'){
        crunch(t,1260,.12,.057);
        sing(866,.154,.242);sing(1662,.064,.346);sing(2753,.031,.198);
      }else if(kind==='key'){
        for(let k=0;k<9;k++){
          const at=t+.042*k+.0098*k*k;
          crunch(at,1530+k*77,.093,.097);
          sing(1077+64*(k%2),.027,.155,.003,at);
          sing(243,.023,.162,.006,at);
        }
      }else if(kind==='air'){
        const src=ctx.createBufferSource();src.buffer=sample(7);
        const filter=ctx.createBiquadFilter();filter.type='bandpass';
        filter.frequency.value=245;filter.frequency.linearRampToValueAtTime(1360,t+5.2);
        voice(src,t,6.71,.079,2.93,filter);
      }else if(kind==='tine'){
        plucks++;
        const hz=pitch[i];
        crunch(t,3700,.055,.038);
        for(const [ratio,a,d] of [[1,.221,2.17],[1.004,.054,1.44],[2.004,.078,1.03],
          [3.006,.041,.678],[4.127,.036,.325],[5.54,.017,.213],[.5,.043,1.16]])
          sing(hz*ratio,a,d);
        sing(hz,.046,1.65,.027,t+.112);
        sing(2*hz,.013,1.07,.041,t+.219);
      }
    },
    toll(index){
      if(!canPlay())return;
      tolls++;
      const now=ctx.currentTime,f=[196,246.94,293.66][index];
      // A low hum, a minor third and two slightly beating bronze partials.
      crunch(now,1287,.113,.093);
      for(const [multiple,amp,tail] of [[.5,.096,7.6],[1,.245,7.1],[1.006,.134,5.6],
        [1.192,.071,5.15],[1.502,.061,4.1],[2.006,.139,4.49],[2.74,.081,2.48],
        [3.623,.053,1.72],[4.242,.036,1.03],[5.38,.024,.72],[6.123,.018,.49]]){
        const partial=ctx.createOscillator();
        partial.frequency.value=f*multiple;
        voice(partial,now,tail,amp,.009);
        if(multiple<2.1){
          const echo=ctx.createOscillator();echo.frequency.value=f*multiple*.998;
          voice(echo,now+.192,tail*.87,amp*.24,.085);
        }
      }
    },
    quiet(){for(const source of live)source.stop();},
    set(on,value=level){
      enabled=on;level=on&&!value ? .56 : value;
      if(on)warm();else{music?.hush();concert.stop();street.stop();winter.stop();}
      if(ctx)master.gain.setTargetAtTime(on?level:0,ctx.currentTime,.01);
    },
    // Keep the little collar and robin replies separate from the only
    // four pitches that count as notes. User gestures only, never on a loop.
    snowPlay(kind,distance){
      if(!canPlay()||distance>=12)return;
      const t=ctx.currentTime,power=Math.min(1,(12-distance)/8)**2;
      if(kind==='paws'){
        crunch(t,510,.052*power,.135);crunch(t+.074,2380,.024*power,.09);
      }else if(kind==='throw'){
        crunch(t,1720,.042*power,.204);crunch(t+.053,2430,.027*power,.21);
      }else{
        crunch(t,293,.31*power,.237);crunch(t+.01,2550,.095*power,.224);
        if(kind==='tumble')for(let i=1;i<=4;i++)crunch(t+.16*i,400-58*i,.194*power,.291);
      }
      snowSounds++;
    },
    visitor(role){
      if(!canPlay()||ctx.currentTime<nextReply)return false;
      const dog=role==='corgi'||role==='spaniel'||role==='husky',bird=role.startsWith('robin-');
      if(!dog&&!bird&&role!=='hare'&&role!=='deer')return false;
      const t=ctx.currentTime;
      nextReply=t+.55;
      if(dog){
        const base=role==='corgi'?1527:role==='husky'?1117:1273;
        for(const [delay,k] of [[0,.71],[.116,1]])for(const [ratio,gain] of [[1,.022],[1.49,.016],[2.13,.007],[3.285,.004]]){
          const q=ctx.createOscillator();
          q.frequency.value=base*ratio*(delay?1.036:1);
          voice(q,t+delay,.478/ratio,gain*k,.003);
        }
        crunch(t+.08,2930,.031,.114);
      }else if(role==='deer'){
        for(const [delay,base] of [[0,1218],[.114,1701],[.297,1332]]){
          for(const [k,g] of [[1,.028],[1.504,.013],[2.127,.006],[3.186,.003]]){
            const q=ctx.createOscillator();
            q.frequency.value=base*k;
            voice(q,t+delay,.61/k,g,.004);
          }
        }
      }else if(bird){
        for(const [dt,f,up] of [[0,2317,1.32],[.158,2410,1.16],[.28,2599,.88]]){
          const q=ctx.createOscillator(),at=t+dt;
          q.frequency.setValueAtTime(f,at);q.frequency.exponentialRampToValueAtTime(f*up,at+.049);
          q.frequency.exponentialRampToValueAtTime(.82*f,at+.099);
          voice(q,at,.155,.016,.028);
        }
      }else{
        crunch(t,617,.074,.138);crunch(t+.099,380,.095,.17);
      }
      visitorSounds++;return true;
    },
    step(side,speed,light=false){
      if(!canPlay()||document.hidden)return;
      if(winter.step(side,speed,light))return;
      const t=ctx.currentTime;
      crunch(t,248+side*22,.37,.236);crunch(t+.022,3280+side*246,.086,.251);
    },
    chime(i){
      if(!canPlay())return;
      music?.duck();
      tones++;
      const t=ctx.currentTime;
      crunch(t,2300,.065,.052);
      for(const [ratio,amp,length] of [[.5,.042,1.06],[1,.225,3.68],[1.004,.09,2.74],
        [2.012,.084,1.95],[2.703,.041,1.12],[3.917,.028,.74],[5.36,.018,.44],[6.8,.014,.27]]){
        const osc=ctx.createOscillator();osc.frequency.value=pitch[i]*ratio;
        voice(osc,t,length,amp,.004);
      }
      const bounce=ctx.createOscillator();bounce.frequency.value=pitch[i];
      voice(bounce,t+.106,1.88,.038,.023);
    },
    ambiance(light){
      if(wind)wind.gain.setTargetAtTime((.017+.015*light)*veil,ctx.currentTime,.32);
    },
    hush(){
      music?.hush();concert.stop();street.stop();
      if(!ctx)return;
      for(const source of live)source.stop();
      ctx.suspend();
    },
    close(){music?.close();street.stop();ctx?.close();}
  };
}
