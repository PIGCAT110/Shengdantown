import {ease,length,liftPose,clamp} from './course.js';
const {cos,sin,PI}=Math;
const signs=[-1,1];
// The rig expects world-space mitten targets and boot targets in body space.
function wrist(p,x,y,z,weight=1,arm=Math.sign(x)){
  const c=cos(p.face),s=sin(p.face);
  return {x:p.x+c*x-s*z,y:p.y+y,z:p.z+s*x+c*z,weight,pole:[arm*.68,-.89,.84]};
}
function foot(x,y,z,tilt,weight){
  return {at:[x,y,z],rot:[tilt,0,0],weight,pole:[Math.sign(x)*.3,0,-1]};
}
function linkedHands(p,i,mate,t,grip=1,f=0,bow=0){
  const side=i?1:-1,span=Math.hypot(p.x-mate.x,p.z-mate.z)||1;
  const h=.753-.13*bow+.08*f+.035*sin(3*t),own=(1-.092/span)/2;
  const hands=[];
  hands[1-i]={x:p.x+(mate.x-p.x)*own,z:p.z+(mate.z-p.z)*own,y:h,
    weight:grip,pole:[-side*.47,-1,.78],arc:[0,.077,-.079]};
  hands[i]=wrist(p,side*(.61-.137*f),.808+.335*f+.29*bow+.046*sin(t*2+side),-.062-.121*f,grip);
  return hands;
}
export function dancePose(i,actors,m,t,reduce){
  const p={...actors[i],y:0,rink:true,skates:true},side=i?1:-1;
  const duet=p.pair={weight:1,stride:.65,look:0},targets=[];
  const age=m?t-m.at:0;
  let glow=0;
  if(!p.linked&&m?.kind==='turn')p.spin={at:m.at,sign:m.sign,duration:m.duration};
  if(p.spin){
    const u=clamp((t-p.spin.at)/(p.spin.duration||length.solo)),w=sin(PI*u);
    p.face+=p.spin.sign*PI*(reduce?2:4)*ease(u);
    p.trick={turn:p.spin.sign,weight:w,air:0,yaw:0};
    duet.stride=1-w;duet.slant=side*.156*w;
    glow=w;
  }
  if(m?.kind==='jump'){
    // Bend into takeoff, pull in during flight, then glide out on one blade.
    const show=m.duration>2,launch=show?1.04:.27,air=clamp((age-launch)/.68);
    const h=4*air*(1-air),hold=ease((age-launch-.49)/.4)*(1-ease((age-m.duration+.46)/.46));
    const bend=u=>sin(PI*clamp(u))**2;
    p.y=.56*h;p.face+=2*PI*m.sign*ease(air);
    duet.dip=.103*bend((age-launch+.27)/.32)+.118*bend((age-launch-.62)/.45);
    duet.stride=0;duet.bow=.14*hold;duet.roll=side*.12*hold;
    duet.feet=signs.map(d=>d===side?foot(d*.18,.32,.24,-.86,Math.max(hold,h)):foot(.106*d,.148,.025,0,1));
    for(const [j,d] of signs.entries())targets[j]=wrist(p,d*(.6-.38*h),.85+.34*h,-.11-.07*h);
    glow=Math.max(h,hold);
  }else if(!p.linked&&m&&(m.kind==='join'||m.kind==='bow')){
    const w=sin(PI*clamp(age/m.duration));
    if(m.kind==='bow'){duet.bow=.42*w;duet.dip=.084*w;duet.pitch=-.29*w;}
    for(const [j,d] of signs.entries())targets[j]=wrist(p,d*.585,.83+.19*w,-.105,w);
    glow=w;
  }else if(m?.kind==='lift'){
    const {tuck,rise,dip,y}=liftPose(age),base=i===m.base;
    const s=m.base?-1:1;
    duet.stride=1-tuck;duet.dip=dip*(base?1:.51);
    glow=rise;
    if(!base){
      p.y=y;
      duet.bow=.29*rise;
      duet.tilt=-.119*rise*s;duet.look=.37*s*rise;duet.pitch=.023-.17*rise;
      duet.feet=signs.map(j=>j===s?foot(j*.33,.333,.217,-.96,rise):foot(j*.206,.172,-.148,-.38,rise));
      for(const [j,d] of signs.entries())targets[j]=wrist(p,d*(d===s?.591:.454),d===s?.937:1.16,-.164,tuck);
    }else{
      duet.bow=-.073*rise;duet.pitch=.185*rise;duet.look=-s*.09*rise;
      const flyer=actors[1-i],steady=ease(age/.55)*(1-ease((age-3.73)/.56));
      for(const [j,d] of signs.entries()){
        // Meet the support point behind each hip, accounting for the flyer’s
        // upward displacement and the bend at take-off and landing.
        const pin=wrist({...flyer,y},d*.182,.477-.51*dip,.235,steady,d);
        pin.pole=[d*.81,-.67,.3];
        targets[j]=pin;
      }
      duet.feet=signs.map(j=>foot(.148*j,.146,j*.072,0,tuck));
    }
    // Transfer contact directly from mitten to hip and back. A zero-weight
    // target would let the arm swing free during the last few landing frames.
    const w=ease((age-.07)/.49)*(1-ease((age-3.65)/.46));
    if(w<1){
      const joined=linkedHands(p,i,actors[1-i],t);
      for(const [j,target] of targets.entries()){
        const hand=joined[j];
        for(const k of ['x','y','z'])target[k]=hand[k]+w*(target[k]-hand[k]);
        target.pole=target.pole.map((v,k)=>hand.pole[k]+w*(v-hand.pole[k]));
        target.weight=1;
      }
    }
  }else if(p.linked){
    const f=m?.kind==='turn'?sin(PI*clamp(age/m.duration)):0;
    const grip=m?.kind==='join'?ease((age-.22)/.46):1;
    const bow=m?.kind==='bow'?sin(PI*clamp(age/m.duration)):0;
    if(bow){duet.bow=.36*bow;duet.dip=.108*bow;duet.pitch=-.29*bow;glow=bow;}
    targets.push(...linkedHands(p,i,actors[1-i],t,grip,f,bow));
    duet.stride=.52-.34*f;duet.look=side*.243*grip;duet.roll=-side*(.045+.093*f)*grip;
    duet.tilt=-side*.092*f;
    if(f){
      duet.feet=signs.map(j=>j===side?foot(j*.311,.33,.262,-.97,f):foot(j*.114,.146,.023,0,f));
      glow=f;
    }
  }
  return {p,grip:{pair:true,targets},glow};
}
