import {surface} from '../corner/locomotion.js';
import {handPoint} from '../play/gesture.js';
import {contact,throwOrigin} from './path.js';

const {sin,cos,min,max,PI}=Math;
const ease=(a,b,t)=>{const x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x);};
const mix=(a,b,k)=>a+(b-a)*k;
const pulse=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));
const Y=p=>surface(p.x,p.z);
const sides=[-1,1];

function target(point,weight,pole,other={}){
  return {...point,weight,pole,...other};
}
function grip(targets,arm=1){
  const main=targets[arm];
  return main?{pair:true,targets,arm,x:main.x,y:main.y,z:main.z,weight:main.weight}:null;
}

// The contact plane is shared by both travellers. Keep a small separation
// between wrist centres for the thickness of the two knitted mittens.
function hold(p,b,other,t,s){
  const k=b.weight,beat=sin(4.62*t),glance=.5+.5*cos(t*1.83);
  const across=.071*s,forward=.103+.035*beat;
  const at={x:(p.x+other.x)*.5+forward*sin(p.face)-across*cos(p.face),
    y:(Y(p)+Y(other))*.5+.563+.021*beat,
    z:(p.z+other.z)*.5-forward*cos(p.face)-across*sin(p.face)};
  b.look=-s*k*(.17+.61*glance);b.twist=-.077*s*k;
  b.roll=s*.103*k*glance;b.pitch=.064*k*glance;
  p.expression='happy';
  const hands=[null,null],i=s>0?1:0;
  hands[i]=target(at,k,[s*.52,-.16,1],{clavicle:.123,rot:[.328,-.12*s,.207*s],arc:[.019*s,.082,-.035]});
  return grip(hands,i);
}

function hug(p,b,other,t,i){
  const k=b.weight,upper=i===0,rock=.013*sin(3.36*t);
  // Both torsos tilt towards their own right so their cheeks can meet
  // beside each other while the lower arms pass under the upper arms.
  b.stride=1-k;b.bow=.151*k;b.shift=.035*k;b.tilt=-.21*k;b.slide=-.025*k;
  b.slant=-.164*k;b.roll=(upper?.14:.068)*k;b.neck=(upper?.226:.364)*k;
  b.look=(upper?-.957:1.262)*k;b.pitch=(upper?.112:-.459)*k;b.dip=(upper?.082:.008)*k;
  if(upper)b.feet=[{at:[-.116,.147,.027],rot:[-.33,.062,.021],pole:[-.25,-.13,-1],weight:k},null];
  p.expression=k>.57?'soft':'happy';
  return grip(sides.map(s=>{
    const point=handPoint(other,.036-s*.252,(upper?.882:.659)+rock+.58*(Y(p)-Y(other)),.022);
    return target(point,k,[s*.87,upper?.072:-.81,.1],{
      clavicle:.389,arc:[s*.112,upper?.113:.078,.028]
    });
  }));
}

function five(p,b,other,age,i){
  const k=b.weight,s=i?1:-1;
  const wind=pulse(age,0,.17,.192,.516),follow=ease(.776,1.12,age);
  const reach=.058+.158*follow,side=.243*s;
  const point={x:(p.x+other.x)*.5+side*cos(p.face)-reach*sin(p.face),
    y:min(Y(p),Y(other))+1.204-.087*follow,
    z:(p.z+other.z)*.5+side*sin(p.face)+reach*cos(p.face)};
  b.bow=k*.243;b.slide=.079*k;b.tilt=.084*k*s;b.shift=-.021*k*s;b.look=-s*.686*k;
  b.pitch=.12*k;b.roll=.074*s*k;b.dip=.081*wind+.037*k*follow;
  p.expression=k>.52?'laugh':'happy';
  b.feet=[null,null];
  if(!i)b.feet[1]={at:[.161,.284,.367],rot:[-.85,-.12,-.113],pole:[.1,-.2,-1],weight:k};
  else b.feet[0]={at:[-.132,.093+.058*sin(k*PI),.239],rot:[0,.148,0],pole:[-.15,0,-1],weight:k};
  const hands=sides.map(h=>h===s?
    target(point,k,[s*.51,-1,.21],{clavicle:.421,rot:[PI,-s*.21,-s*.086],arc:[s*.175,.068,.093]}):
    target(handPoint(p,h*.411,.712,-.361),k,[h*.68,-.714,.053],{clavicle:-.412}));
  return grip(hands,i);
}

function carry(p,b,other,t,rider){
  const k=b.weight,fold=4*k*(1-k),rock=sin(5.21*t),sway=cos(2.605*t);
  b.rider=rider;b.stride=1-.81*k;
  b.look=(rider?-.465:.105)*k+.077*k*sway;
  b.tilt=(rider?-.198:.033)*k;
  b.slant=rider?-.236*k:0;
  b.pitch=(rider?.087:.189)*k;
  b.roll=(rider?-.092:.06)*k;
  if(rider){
    p.expression=k>.64?'laugh':'happy';
    const level=Y(other)-Y(p);
    b.lift=(.302+.009*rock+level)*k;
    b.dip=.061*fold;
    b.slide=-.081*k;b.bow=.264*k;
    b.feet=sides.map(s=>({
      at:[s*.316,.525+level+.019*rock+.026*s*sway,-.239+.061*s*rock],
      rot:[-.324-.077*s*sway,-s*.224,-s*.091],
      pole:[.683*s,-.067,-1],weight:k
    }));
    return grip(sides.map(s=>target(handPoint(other,s*.294,.869+.011*rock,.081),k,
      [s,.28,.096],{clavicle:.338,arc:[s*.086,.207,-.062]})));
  }
  p.expression='happy';b.bow=.565*k+.121*fold;b.slide=.035*k;
  b.dip=.048*k+.117*fold;
  return grip(sides.map(s=>target(handPoint(other,s*.279,.621+.009*rock+Y(p)-Y(other),.223),k,
    [s*.34,-1,.421],{clavicle:-.352,arc:[s*.069,-.045,.046]})));
}

function snow(record,state,t,i){
  const p=record.pose,b=p.pair;
  b.weight=0;
  for(const shot of state.shots||[]){
    if(shot.seat!==i&&shot.reason!=='stop'){
      const when=shot.hit?shot.impact:shot.at;
      if(when==null||t<when-.28||t>when+.76)continue;
      const watch=pulse(t,when-.28,when-.02,when+.16,when+.69);
      const hit=shot.hit?pulse(t,when,when+.146,when+.238,when+.658):0;
      const side=i?1:-1;
      b.weight=max(b.weight,watch);b.tilt=-.174*side*watch;
      b.shift=.083*side*watch;b.dip=.095*watch;b.bow=-.201*hit;
      b.pitch=.128*watch;b.roll=.23*hit*side;
      p.expression=hit>.24?'blink':watch>.58?'surprise':'laugh';
      record.hand=grip(sides.map(s=>target(handPoint(p,s*.362,.711+.187*watch,.119),
        watch,[s*.667,-1,.27],{arc:[s*.047,.116,0]})));
    }
  }
  const shot=state.shots?.findLast(v=>v.seat===i&&v.reason!=='stop'&&t>=v.start&&t<v.release+.51);
  if(!shot)return;
  const u=t-shot.start,wind=pulse(u,0,.22,.278,.54),pass=ease(.55,.806,u);
  const k=pulse(u,0,.139,.752,1.06),toss=ease(.258,.55,u);
  // Once the snow leaves the hand, follow-through travels with the
  // thrower. The projectile alone stays on the original world path.
  const release=t>shot.release?throwOrigin(p):shot.from??throwOrigin(shot.actor??p);
  const local=handPoint(p,.398+.158*wind,.623+.333*wind,.156-.331*wind);
  const aim={x:mix(local.x,release.x-.095*sin(p.face),toss),
    y:mix(local.y,release.y-.085,toss)-.278*pass,
    z:mix(local.z,release.z+.095*cos(p.face),toss)};
  b.weight=max(k,b.weight);b.twist=-.34*wind+.083*toss*k;
  b.bow=.179*toss*k-.095*wind;b.dip=.085*wind;
  b.look=.23*wind;b.pitch=.115*k;
  p.expression=toss>.57?'laugh':'happy';
  if(t<shot.release){
    const finish=ease(.486,.55,u);
    record.ball={x:mix(aim.x+.049*sin(p.face),release.x,finish),
      y:mix(aim.y+.108,release.y,finish),z:mix(aim.z-.049*cos(p.face),release.z,finish)};
  }
  record.hand=grip([
    target(handPoint(p,-.416,.743,.196-.443*toss),k,[-.734,-1,.162],{clavicle:-.169*toss}),
    target(aim,k,[1,-.47,.06],{clavicle:.364*toss,arc:[.041,.072,0]})
  ]);
}

export function pairPose(state,t,players){
  const pair=players.map(p=>({pose:{...p},hand:null}));
  if(!state||state.start==null||t<state.start||state.end!=null&&t>=state.end)return pair;
  const {kind,start,release,end,lead}=state,age=t-start;
  const progress=min(t,release??t)-start;
  const weight=(kind==='snow'?0:ease(0,contact[kind],progress))*(release==null?1:1-ease(release,end,t));
  for(const [i,record] of pair.entries()){
    const p=record.pose,other=players[1-i];
    const b=p.pair={kind,weight,rider:false,lift:0};
    if(kind==='hold')record.hand=hold(p,b,other,t,(i===lead?1:-1)*(state.side||1));
    if(kind==='hug')record.hand=hug(p,b,other,t,i);
    if(kind==='five')record.hand=five(p,b,other,age,i);
    if(kind==='carry')record.hand=carry(p,b,other,t,i!==lead);
    if(kind==='snow')snow(record,state,t,i);
  }
  return pair;
}
