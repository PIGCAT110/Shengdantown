// Felt mittens, a brushed coat, and the tiny metal stars on the two hats.
// All layers feed the existing volume/mute bus and share a single cue time.
export function togetherSound(kind,ctx,crunch,voice){
  const t=ctx.currentTime;
  function ring(hz,end,amp,duration,delay=0){
    const tone=ctx.createOscillator(),at=t+delay;
    tone.frequency.setValueAtTime(hz,at);
    tone.frequency.exponentialRampToValueAtTime(end,at+duration);
    voice(tone,at,duration,amp,.005);
  }
  function brush(base,high,power,delay=0){
    for(let i=0;i<4;i++)crunch(t+delay+i*.043,base+(high-base)*i/3,power*[.48,1,.72,.31][i],.143);
  }
  function star(hz,delay){
    ring(hz,hz*.996,.054,.51,delay);
    ring(hz*2.01,hz*2,.014,.32,delay);
  }
  if(kind==='five'){
    crunch(t,1420,.49,.101);crunch(t+.005,3684,.31,.105);
    ring(530,103,.31,.103);star(1568,.047);
  }else if(kind==='hold'){
    brush(630,1720,.11);star(1046.5,.009);star(1318.5,.153);
  }else if(kind==='hug'){
    ring(170,78,.114,.27);
    brush(870,312,.183);brush(470,1290,.067,.23);
    star(783.99,.208);
  }else if(kind==='carry'){
    crunch(t,216,.32,.28);brush(380,1320,.14);star(1174.66,.13);
  }else if(kind==='down'){
    crunch(t,262,.24,.224);crunch(t+.084,397,.22,.19);brush(1102,451,.064);
  }else if(kind==='pack'){
    brush(2720,579,.097);crunch(t+.134,714,.15,.12);
  }else if(kind==='fly'){
    brush(861,3290,.071);brush(2870,527,.046,.128);
  }else if(kind==='hit'){
    crunch(t,271,.42,.27);crunch(t+.014,2693,.154,.17);ring(274,95,.14,.19);
  }else if(kind==='boot'){
    crunch(t,198,.43,.265);crunch(t+.03,2281,.114,.227);
  }else if(kind==='step'){
    crunch(t,285,.24,.207);crunch(t+.025,2841,.064,.177);
  }
}
