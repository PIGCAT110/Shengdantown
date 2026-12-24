// The canvas and offscreen passes have separate caps. A budget only changes
// the resolution of drawing, never the CSS hit areas or camera aspect.
export function pixelRatio(w,h,dpr,low,coarse){
  const limit=low?900000:coarse?1650000:8294400;
  return Math.min(dpr,low?1:coarse?1.35:1.6,Math.sqrt(limit/Math.max(1,w*h)));
}
export function historyBin(){
  const counts=new Uint32Array(2002);
  let n=0,sum=0,max=0,over100=0;
  function percentile(p){
    const target=Math.ceil(n*p);
    let seen=0;
    for(let i=0;i<counts.length;i++)if((seen+=counts[i])>=target)return i===2001?'>200':i/10;
    return max;
  }
  return {
    push(ms){
      if(!(ms>0&&Number.isFinite(ms)))return;
      n++;sum+=ms;max=Math.max(ms,max);
      if(ms>100)over100++;
      counts[ms>200?2001:Math.round(ms*10)]++;
    },
    summary(){
      return {frames:n,seconds:+(sum/1000).toFixed(2),p50:percentile(.5),p95:percentile(.95),
        max:+max.toFixed(2),over100};
    }
  };
}
export function qualityName(low,fine){return low?'精简':fine?'精细':'标准';}
