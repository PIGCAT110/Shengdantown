import * as T from 'three';
import {materials} from '../pair/toy-clay.js';
import {Chain} from '../corner/rig.js';
import {Toy,footAt,step} from '../advent/tailor.js';
import {clayFace} from './face.js';
import {sides} from './face-studio.js';
import {palette,wardrobe,boots,sleeves} from './person-wear.js';
import {accessories} from './person-props.js';

const {sin,cos,PI,min,max,sqrt}=Math;
const gestures={
  station:['whistle',9.1,'surprise'],baker:['offer',7.4,'happy'],
  post:['strap',6.9,'soft'],gift:['curtsy',6.31,'wink'],
  child:['clap',4.47,'laugh'],pippin:['warm',5.19,'surprise'],
  skate:['flourish',7.28,'laugh'],keeper:['beard',10.7,'soft'],
  bridge:['snowflake',8.27,'surprise'],lantern:['inspect',8.99,'happy']
};

// Each role has an ordinary working motion, interrupted by a reply. No
// decisions here depend on how long the avatar has been visible locally.
function cue(time,period){
  const u=time-period*Math.floor(time/period);
  return step(.54,1.37,u)*(1-step(2.31,3.06,u));
}
function hands(role,s,anchor,idle,time,walk,a,beat,alternate){
  if(role==='skate'){
    anchor.set(s*(.495-.086*idle),.274+s*.117*alternate+.188*idle,
      .044+.073*s*idle+.03*beat);
  }else if(s>0&&['lantern','keeper','bridge'].includes(role)){
    const lift=role==='lantern'?.257:role==='keeper'?.13:.065;
    anchor.set(.349-.046*idle,.172+lift*idle+.015*beat,.204+.045*a+.041*idle);
  }else{
    anchor.set(s*(.28+.018*walk+(role==='post'&&s>0?.039:0)),
      .015+.045*walk+.011*beat,.065+.117*s*a);
    if(!idle)return;
    // Aim in the coat's frame. An elbow stays outside the coat even
    // when a mitten touches the collar, mouth or the mailbag strap.
    let x,y,z;
    if(role==='station'&&s>0)[x,y,z]=[.051,.439,.236];
    else if(role==='post'&&s<0)[x,y,z]=[-.126,.281,.198];
    else if(role==='keeper'&&s<0)[x,y,z]=[-.061,.362+.029*sin(time*6),.25];
    else if(role==='bridge'&&s<0)[x,y,z]=[-.32,.332,.302];
    else if(role==='lantern'&&s<0)[x,y,z]=[-.341,.562,.166];
    else if(role==='child')[x,y,z]=[s*(.125+.059*sin(time*12)),.218,.264];
    else if(role==='pippin')[x,y,z]=[s*.065,.293+s*.033*cos(time*10),.259];
    else return;
    anchor.x+=(x-anchor.x)*idle;anchor.y+=(y-anchor.y)*idle;anchor.z+=(z-anchor.z)*idle;
  }
}

export function clayResident(kit,role,onIce=false){
  const t=new Toy(materials(kit),role),colors=palette(role);
  const skate=onIce||role==='skate',kid=role==='child'||role==='pippin';
  const [trait,period,feeling]=gestures[role];
  const lift=skate?.034:0,stride=skate?2.97:.63;
  const hips=t.base,base=.414+lift;
  hips.position.y=base;
  const chest=t.joint('Chest',hips,0,.046,0);
  const scarf=wardrobe(t,chest,colors);
  const head=t.joint('Head',chest,0,.656,.011);
  const face=clayFace(t,head,role);
  const feet=[],arms=[],seams=[];
  for(const s of sides){
    const leg=new Chain(t,'Leg'+s,hips,s*.097,0,0,.195,.199);
    seams.push(boots(t,leg,onIce?{...colors,role:'skate'}:colors));
    feet.push({leg,s,bend:new T.Vector3(s*.087,0,1),goal:new T.Vector3(),sole:new T.Quaternion()});
    const arm=new Chain(t,'Arm'+s,chest,s*(kid?.163:.179),.333,0,.207,.185);
    seams.push(sleeves(t,arm,s,colors));
    arms.push({arm,s,anchor:new T.Vector3(),pole:new T.Vector3(s*.613,-.533,-.56)});
  }
  const props=onIce?{}:accessories(t,chest,arms[1].arm.tip,role);
  const {prop,lamp,keys,bag,pipe,spark}=props;
  const point=new T.Vector3(),pole=new T.Vector3(),flat=new T.Quaternion(),rotation=new T.Euler();
  t.finish(()=>{
    face.trim();
    const cloth=t.meshes.find(o=>o.name==='clay').geometry.attributes;
    for(const sew of seams)sew(cloth);
  });
  let expression='smile',gesture='idle';
  function pose(time,phase,walk,look=0,near=0,reply=0,_reduce=false,action){
    const a=phase*2*PI,stepS=walk*sin(a),stepC=walk*cos(a),alternate=skate?sin(a):0;
    const beat=sin(2.28*time),attention=action?0:near;
    const requested=action?.hands;
    const freedom=requested?1-max(requested[0]?.[3]??1,requested[1]?.[3]??1):1;
    const accent=action?.talk||0,talk=accent*(.5+.32*sin(time*16)+.18*cos(time*26));
    const greet=action?(action.wave||0)*freedom:max(reply,attention*cue(time,5.63));
    const nod=action?.nod||0,lean=action?.lean||0,jump=action?.jump||0;
    const idle=cue(time,period)*freedom*(1-max(greet,accent,nod,reply));
    const offered=prop?min(1,idle+.79*greet+.43*accent):0;
    const curious=role==='bridge'||role==='lantern',curtsy=role==='gift'?offered:0;
    const answer=action?reply*(.084+.073*cos(time*7.6)):0;
    const chuckle=jump>.025||kid&&accent>.56&&!!requested;
    const flinch=kid&&(action?.crouch||0)>.39&&Math.abs(lean)>.4;
    gesture=requested?'snow':accent>.1?'talk':greet>.12?'wave':nod>.18?'nod':
      idle>.18?trait:walk>.2?skate?'glide':'walk':'idle';
    expression=action?.expression||(flinch?'surprise':chuckle?'laugh':accent>.08?'happy':
      greet>.24||reply>.21?'happy':idle>.67?feeling:nod>.57?'soft':attention>.24?'happy':'smile');
    const bow=(prop?.092:.057)*greet+(action?.bow||0)+.076*nod*freedom+.122*curtsy+
      (role==='keeper'?.088:role==='baker'?.054*offered:0);
    const sway=(skate?.129*alternate:.013*stepS)+freedom*.017*sin(time*2.1);
    hips.rotation.set(skate?.071:.018,skate?-.131*stepC:.091*stepS,sway);
    hips.position.set(.011*stepS*freedom,base+.006*beat+walk*(skate?.012:.009)*cos(2*a)
      -.015*greet-.198*(action?.crouch||0)+jump-.063*curtsy,0);
    // Keep both soles on their targets through the weight transfer. A
    // long skate stroke can lower the hip slightly, never stretch a shin.
    for(const {s,goal,sole} of feet){
      const q=footAt(phase+(s<0?.5:0),stride,.081),glide=skate?max(0,s*alternate):0;
      goal.set(s*(.102+glide*.119),.071+lift+(skate?.057*glide:q.lift)*walk+jump,
        skate?.071*cos(a)*s:q.reach*walk);
      sole.setFromEuler(rotation.set(skate?0:-.179*q.lift*walk,s*(skate?.106*alternate:.056),0));
      point.set(.097*s,0,0).applyQuaternion(hips.quaternion);
      const d=(goal.x-point.x-hips.position.x)**2+(goal.z-point.z)**2;
      hips.position.y=min(hips.position.y,goal.y-point.y+sqrt(max(.002,.3936**2-d)));
    }
    chest.rotation.set(bow+.014*beat,-.152*stepS+.042*talk*freedom,
      .119*lean-.034*stepS+.042*idle*sin(time*2.31));
    const glance=curious?(role==='bridge'?-.403:.414)*idle:0;
    head.rotation.set(-.04+.027*beat+.116*greet*cos(6.6*time)+.206*nod+.059*talk+
      answer+(action?.pitch||0)+(curious?.161*idle:0)-.107*curtsy,
      (action?.look??look)+glance+freedom*.047*sin(time*1.34),
      .024*beat-.121*greet+.104*lean+.094*idle*cos(time*2.12));
    face.animate(time,{expression,talk:accent,wave:greet},walk,attention,reply,false);
    if(scarf){
      const wind=.054*sin(time*3.7)+.162*stepS;
      scarf.tail.rotation.set(-.113-.209*walk,wind,.09*scarf.side+.36*wind);
    }
    if(bag)bag.rotation.z=-.116+.137*stepS+.027*beat;
    if(keys)keys.rotation.z=.124*sin(time*2.11)-.174*idle;
    if(lamp){
      lamp.rotation.set(.179*stepS+.056*beat,.098*sin(1.64*time),.069*sin(time*2.8));
      spark.scale.y=.86+.101*sin(13*time)+.132*sin(8.3*time);
    }
    if(pipe)pipe.rotation.x=-.377+.528*idle;
    if(prop){
      const [x,y,z]=props.center;
      prop.position.set(x,y+offered*.056,z+.019*offered);
      prop.rotation.set(-bow-.014*beat+.119*offered,.068*offered*sin(time*3.11),
        .024*beat-.094*lean);
    }
    t.start();
    for(const {leg,goal,bend,sole} of feet)leg.solve(goal,bend,sole);
    const support=prop||chest;
    support.updateWorldMatrix(true,false);
    for(const [i,{arm,s,anchor,pole:bend}] of arms.entries()){
      const wave=s<0&&!prop?greet:0;
      if(prop){
        const [x,y,z]=props.grip;
        anchor.set(x*s,y,z);
      }else{
        hands(role,s,anchor,idle,time,walk,stepC,beat,alternate);
        if(s<0){
          const offer=(1-wave)*talk;
          anchor.lerp(point.set(-.375+.073*sin(10.6*time),.506+.027*cos(time*7.38),.165),wave);
          anchor.lerp(point.set(-.314,.255,.297),offer);
        }
      }
      point.copy(anchor).applyMatrix4(support.matrixWorld).applyMatrix4(t.inv);
      if(requested?.[i])point.lerp(anchor.fromArray(requested[i]),requested[i][3]??1);
      pole.copy(bend);
      if(wave)pole.y-=.5*wave;
      flat.setFromEuler(rotation.set(-2.72*wave,0,s*.19*wave));
      arm.solve(point,pole,flat);
    }
  }
  return {root:t.root,rig:t,pose,feet,arms,stride,get expression(){return expression;},get gesture(){return gesture;}};
}
