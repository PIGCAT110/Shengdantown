import {phrase} from '../duet/rules.js';

// Milliseconds on the server. The end is a committed state, never a local timeout.
export const cues=[0,4000,9000,16000,23000,32000];
export const finale=cues.length-1;
export const duration=step=>cues[step+1]-cues[step];
export const catDelay=9000;
export const flake={x:.486,y:.462};
export function melody(notes){
  let at=24900;
  return phrase(notes).map(({seq,bell,seat,delay})=>{
    at+=delay+(seq===4?310:0);
    return {seq,bell,seat,at};
  });
}
export function pulse(t,at){
  const s=(t-at)/1000;
  return s<0?0:Math.min(1,s*27)*Math.exp(-s*5.4);
}
export const caption=['窗前的雪','逆飞的雪','越过站台','灯火之外','六只簧片'];
