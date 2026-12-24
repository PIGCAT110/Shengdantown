import {beat,routine} from './recital.js';

// 20 bars in D major, written for the station's bell, soft strings and bass.
// Each row is [bass, chord, tune]. Zeros let the previous note ring.
const D=[62,66,69],A=[61,64,69],Bm=[59,62,66],G=[59,62,67],Em=[59,64,67];
const bars=[
  [38,D,[69,74,76,78]], [43,G,[79,78,74,71]], [38,D,[78,81,0,78]], [45,A,[76,73,69,73]],
  [47,Bm,[74,78,81,86]], [43,G,[83,81,79,78]], [45,A,[76,0,73,69]],
  [38,D,[74,76,78,81]], [42,Bm,[83,81,78,74]], [43,G,[79,83,0,81]], [40,Em,[79,76,71,74]],
  [45,A,[73,76,81,85]], [47,Bm,[86,81,78,0]], [43,G,[79,78,74,71]],
  [38,D,[78,81,86,88]], [45,A,[85,81,76,73]], [47,Bm,[74,78,83,86]],
  [43,G,[91,86,83,79]], [45,A,[81,76,73,69]], [38,D,[74,0,0,0]]
];
const accents=new Set(routine[0].flatMap(q=>q.kind==='lift'?[q.n,q.n+1]:[q.n]));
const pitch=n=>440*2**((n-69)/12);
export function orchestra(){
  let cursor=-6,round=null;
  const playing=new Set();
  function stop(){
    for(const source of playing)source.stop();
    playing.clear();round=null;
  }
  function play(ctx,voice,id,elapsed){
    if(id!==round){stop();round=id;cursor=-6;}
    // Schedule ahead on the existing output bus. Do not restart the song
    // after a lost frame or a background tab. Skip notes already played.
    cursor=Math.max(cursor,Math.ceil((elapsed-.055)/beat));
    const lag=Math.min(.12,(ctx.outputLatency||0)+(ctx.baseLatency||0));
    while(cursor<bars.length*4&&cursor*beat<elapsed+.72){
      const n=cursor++,t=ctx.currentTime+Math.max(.002,n*beat-elapsed-lag);
      function note(midi,volume,tail,attack=.008,delay=0,type='sine'){
        const tone=ctx.createOscillator();
        tone.type=type;tone.frequency.value=pitch(midi);
        playing.add(tone);tone.addEventListener('ended',()=>playing.delete(tone),{once:true});
        voice(tone,t+delay,tail,volume,attack);
      }
      if(n<0){note(n%2?81:86,.078,.21);continue;}
      const [bass,chord,tune]=bars[Math.floor(n/4)],j=n%4;
      if(!j){
        for(const key of chord)note(key,.041,3.64,.29);
        note(bass,.15,1.83,.028,0,'triangle');
      }else if(j===2&&n<76)note(bass+7,.088,1.2,.034);
      if(n<76){
        note(chord[j%3]+12,.069,.74,.016,beat/2);
        note(j%2?83:71,j%2?.037:.059,.109,.003,0,'triangle');
      }
      const high=tune[j];
      if(high){
        note(high,.163,j===0?2.26:1.61);
        note(high+12,.048,1.19,.005);
        note(high,.032,1.08,.03,.135);
      }
      if(accents.has(n)){
        note(86,.094,1.09,.004);
        note(93,.037,.49,.002);
      }
    }
  }
  return {play,stop,stat:()=>({round,scheduled:cursor,voices:playing.size})};
}
