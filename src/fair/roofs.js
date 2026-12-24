import {group,pi} from '../corner/craft.js';
import {jumps,roofX,roofRise,limit} from './challenge.js';
import {part,red,green,gold,cream,ink,wood,sides,motif,pineTrim,sparks} from './props.js';

const snow=0xf4f7ff;
function dormer(parent,kit,index){
  const paint=[red,green,0x335575,0xa73f2c][index%4],root=group(parent);
  part(root,kit,b=>{
    // The side walls tuck into the existing street roofs. The snow cap is
    // level with the travel plane, even on the rising part of the route.
    b.box('post',paint,0,-5.22,0,2.31,9.94,2.28);
    for(const s of sides){
      b.box('wood',wood,s*1.143,-3.58,1.134,.137,6.58,.15);
      b.box('knit',0x81271f,s*1.251,-.306,0,.288,.34,2.902,0,0,s*.32);
      for(let j=0;j<2;j++){
        b.box('wood',wood,s*.51,-1.39-j*1.96,1.157,.88,1.148,.166);
        b.box('glass',0xffae56,s*.51,-1.39-j*1.96,1.25,.74,.951,.043);
        b.box('post',wood,s*.51,-1.39-j*1.96,1.286,.052,.967,.029);
        b.box('wood',wood,s*.51,-1.39-j*1.96,1.286,.769,.065,.032);
        b.box('snow',snow,s*.51,-1.99-j*1.96,1.275,1,.117,.293);
      }
    }
    b.box('wood',wood,0,-.31,0,2.615,.314,2.836);
    b.box('copper',gold,0,-.241,0,2.73,.043,2.92);
    b.box('snow',snow,0,-.114,0,2.76,.228,2.982);
    for(let j=-5;j<=5;j++){
      b.ball('snow',snow,j*.248,-.136,1.403,.226,.102+(j+index+8)%4*.042,.163);
      b.dot('snow',snow,j*.255,-.109,-1.43,.219,.136,.166);
    }
    pineTrim(b,2.56,-.574,1.427);
    b.box('leather',green,0,.012,0,1.74,.023,2.402);
    for(const s of sides){
      b.box('knit',gold,s*.82,.026,0,.029,.008,2.37);
      for(let j=-5;j<=5;j++)b.box('enamel',cream,s*.737,.028,j*.202,.076,.013,.076,0,.78);
    }
    b.put('ring','copper',gold,0,.038,0,.521,.521,.106,pi/2);
    motif(b,1,gold,0,.041,0,.393,'knit',-pi/2);
    const x=-.844;
    b.stick('wood',wood,[x,0,-1.135],[x,1.46,-1.135],.038);
    b.dot('copper',gold,x,1.48,-1.135,.075,.086,.074);
    b.box('knit',paint,x+.313,1.18,-1.131,.628,.42,.046);
    motif(b,1,cream,x+.296,1.18,-1.095,.137);
  });
  const light=part(root,kit,b=>{
    b.put('ring','glow',0xff9d18,0,.063,0,.621,.621,.197,pi/2);
    b.put('disk','spill',0xff8727,0,.09,0,2.28,1,2.28);
  });
  const star=part(root,kit,b=>{
    motif(b,1,0xffac18,0,0,0,.35,'glow');
    b.put('ring','copper',gold,0,0,0,.447,.447,.174);
  });
  return {root,light,star};
}
export function roofs(root,kit){
  root.position.set(-37.5,9.47,82.83);
  const parts=Array.from({length:10},(_,j)=>dormer(root,kit,j)),fx=sparks(root,kit);
  const dots=Array.from({length:15},()=>part(root,kit,b=>b.dot('glow',gold,0,0,0,.046,.051,.049)));
  const flag=part(root,kit,b=>{
    for(let j=0;j<3;j++)for(const s of sides)b.box('glow',cream,.26*j,.092*s,0,.272,.055,.066,0,0,-.771*s);
  });
  let count,track,vertical,landed;
  return {enter(state,r){
    count=jumps(r);track=roofX(r,r.step);vertical=roofRise[r.step];landed=true;
    parts.forEach(({root},j)=>{
      root.visible=j<=count;if(root.visible)root.position.set(roofX(r,j),roofRise[j],0);
    });
  },draw(r,f,t,mode,api){
    const age=f.age,flight=age<1.06&&!api.reduce;
    const index=r.step-Number(flight&&!r.fallen),next=Math.min(index+1,count);
    const x=roofX(r,index),y=roofRise[index],rise=roofRise[next]-y;
    const u=flight?limit(age/.82):0,fall=r.fallen&&flight;
    const jumpD=r.outdoor?r.attempt:3+r.attempt;
    const height=4*u*(1-u)*(1.62+rise*.21);
    const offset=fall?1-limit((age-.81)/.228):1;
    const settle=limit((age-.71)/.34);
    const landing=jumpD+(roofX(r,next)-x-jumpD)*settle*settle*(3-2*settle);
    const px=x+(flight?(fall?jumpD:landing)*u*offset:0),py=y+(height+rise*u-(fall?limit((age-.55)/.3)**2*2.74:0))*offset;
    const target=roofX(r,next);
    const focus=index>=count?x:x+(target-x)*.45;
    const aim=fall?focus:focus+(px-x)*.84;
    track+=(aim-track)*(api.reduce?1:1-Math.exp(-api.dt*6.7));
    if(flight&&age<.78)landed=false;
    if(!landed&&(!flight||age>=.78)){landed=true;fx.burst(t,px,py+.11,.22);}
    fx.draw(t,api.reduce);
    parts.forEach(({star,light},j)=>{
      const on=j===next;
      star.visible=light.visible=on;
      if(on){
        star.position.set(flight?0:f.plan.star,1.275+(api.reduce?0:.087*Math.sin(4*t)),0);
        star.scale.setScalar(!flight&&f.plan.star?1.17:1);
        star.rotation.y=api.reduce?0:.41*Math.sin(t*3);
      }
    });
    flag.visible=!flight&&!!f.plan.wind&&index<count;
    flag.position.set((x+target)/2-.26,y+1.73,-.53);flag.scale.x=Math.sign(f.plan.wind)||1;
    for(const [j,dot] of dots.entries()){
      dot.visible=!flight&&index<count&&f.holding;
      const w=(j+1)/dots.length;
      if(dot.visible)dot.position.set(x+f.plan.distance*w,y+rise*w+4*w*(1-w)*(1.62+rise*.21)+.15,.117);
    }
    const captain=flight?r.last:r.turn;
    const squat=f.holding?.07+.068*f.plan.value:flight&&age>.8?.12*Math.sin(pi*limit((age-.8)/.26)):0;
    const poses=sides.map((s,i)=>{
      const lean=f.holding?.23:flight?.091:0;
      const p=api.person(i,r.solo?px:px-.472*s,py+.045,r.solo?0:s*.243,1.694,lean);
      p.pair.weight=.89;p.pair.dip=squat;
      if(height>.01)p.pair.feet=sides.map(d=>({weight:limit(height),pole:[d*.19,-.08,-1],at:[d*.122,d>0?.254:.147,d>0?-.19:.157],rot:[d>0?-.24:.49,0,0]}));
      p.pair.twist=s*.106;
      p.pair.bow=lean;p.pair.pitch=flight?-.13:.06;
      return p;
    });
    const hands=sides.map((s,i)=>flight||i===captain?
      api.hand(i,px-(r.solo?0:.472*s)+.347,py+.94+height*.204-squat,s*(r.solo?.244:.487)):null);
    vertical+=(roofRise[r.step]-vertical)*(api.reduce?1:1-Math.exp(-api.dt*3.6));
    const wide=mode===1,low=mode===2;
    const shot=api.shot([track+(wide?-3.92:low?2.18:-1.59),vertical+(wide?7.97:low?2.82:4.67),wide?8.75:low?8.1:8.48],
      [track,vertical+.68,0],wide?45:42,Math.max(9.1,target-x+3.73));
    return {poses,hands,shot};
  }};
}
