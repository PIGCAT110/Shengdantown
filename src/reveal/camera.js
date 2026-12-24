import {smooth} from '../eve/score.js';
import {clamp} from '../world.js';

// Cubic Hermite interpolation in metres. Slope-limited at turning points
// so a knot above the parked train never overshoots down into its roof.
function sample(keys,t){
  let k=0;
  while(k<keys.length-2&&keys[k+1][0]<t)k++;
  const a=keys[k],b=keys[k+1],span=b[0]-a[0],u=clamp((t-a[0])/span,0,1);
  return a.slice(1).map((x,j)=>{
    const i=j+1;
    function slope(n){
      const p=keys[n-1],q=keys[n],r=keys[n+1];
      if(!p||!r)return 0;
      const left=(q[i]-p[i])/(q[0]-p[0]),right=(r[i]-q[i])/(r[0]-q[0]);
      return left*right>0?2*left*right/(left+right):0;
    }
    return x+(b[i]-x)*u*u*(3-2*u)+span*u*(1-u)*((1-u)*slope(k)-u*slope(k+1));
  });
}
export function cameraPath(seat,aspect,shop){
  const narrow=1-smooth(aspect,.47,1.34);
  const side=clamp((shop?.x??0)*.36,-15,15);
  const wide=2*Math.atan(Math.tan(.371)/Math.min(1,aspect))*180/Math.PI;
  const start=seat?[22.74,1.43,125.49,23.65,1.39,123.3,65+40*narrow]:
    [20.43,1.43,124.33,23.96,1.39,123.57,53+36*narrow];
  return [
    [3.9,...start],
    [5.62,...(seat?[22.52,2.33,125.87,23.8,2,122.85,62+39*narrow]:
      [20.01,2.35,124.37,24,2,123.51,54+37*narrow])],
    [7.36,17.76,2.42,125.36,22.15,1.38,124.01,44+36*narrow],
    [9.18,17.46,3.12,126.16,22.34,1.37,123.94,43+30*narrow],
    [10.91,17.53,9.5,131.86,21.58,1.6,123.21,46+27*narrow],
    [12.56,18.2,26.3,146.8,18.7,2.3,114.8,53+23*narrow],
    [14.26,20,66.5,168.1,10,3,80,54+28*narrow],
    [16.35,27,116.1,213.6,side*.8,7.1,32,wide+4],
    [19.7,36,136.3,259,side*.42,8.5,8.6,wide],
    [26.8,46,108,265,0,4.3,3,wide]
  ];
}
// A reduced-motion shot holds its final composition throughout the tune.
export function displayFrame(aspect,time,reduce){
  const title=reduce?1:smooth(time,31.12,33.62);
  return {r:Math.min(.379-title*.048,aspect*.413),
    up:(.077+.066*title)*Math.min(1,aspect*1.26)};
}
export function framing(path,time,reduce=false){
  let t=time,fade=0;
  if(reduce){
    t=0;
    for(const [when,still] of [[6.5,8.3],[11.6,12.61],[15.2,16.49],[19.1,20.3],[23.2,26.8]]){
      if(time>=when)t=still;
      fade=Math.max(fade,1-smooth(Math.abs(time-when),.035,.52));
    }
  }
  const [x,y,z,ax,ay,az,fov]=sample(path,t);
  return {eye:[x,y,z],at:[ax,ay,az],fov,fade,t,liftSnow:true,
    mist:.0051-.00386*smooth(t,10,19),key:[[21.4,2.43,121.43,9],[24.2,2.94,125.6,7]]};
}
