import * as T from 'three';
import {studio,sides,cream,ink} from './face-studio.js';
import {dressHair} from './face-hair.js';
import {headdress} from './face-hats.js';

const {sin,cos,abs,exp,sqrt,max,min,PI}=Math;
const smooth=T.MathUtils.smoothstep;
// Radii of the cheeks, jaw taper, then eye spacing, height and shape.
// Hair colours also apply to the eyebrows, beard and the rear silhouette.
const faces={
  station:[0xfbc299,0x928280,0xbba198,.247,.21,-.08,.094,.007,.04,.044,0x57311f],
  baker:[0xffbd8a,0x823716,0xb15921,.254,.214,-.11,.096,-.006,.041,.05,0x703314],
  post:[0xecab79,0x352031,0x583039,.234,.221,.106,.089,-.003,.043,.049,0x422025],
  gift:[0xffc7a0,0x752133,0x992941,.237,.219,.08,.096,-.008,.045,.054,0x632033],
  child:[0xc9784e,0x381d23,0x582728,.251,.216,-.046,.105,-.018,.049,.055,0x421b18],
  pippin:[0xffbf86,0xa74518,0xd36a22,.246,.22,.028,.097,-.015,.047,.058,0x612812],
  skate:[0xffc7a3,0x40243e,0x633c65,.231,.216,.142,.093,-.005,.044,.05,0x4c2750],
  keeper:[0xe49b70,0xe8d8c9,0xffefe0,.252,.225,-.043,.101,.011,.043,.042,0x4e2a24],
  bridge:[0xdc8b5a,0x692b1b,0x993f1e,.243,.225,-.086,.091,.006,.04,.05,0x562220],
  lantern:[0xf3ae79,0x42212a,0x673036,.238,.222,.09,.097,-.002,.043,.053,0x663214]
};
function portrait(t,skull,role){
  const [skin,hair,light,rx,ry,jaw,span,level,wx,wy,iris]=faces[role];
  const seed=Object.keys(faces).indexOf(role)+1;
  const head=t.joint('Cheeks',skull,0,.021,.012);
  const g=new T.SphereGeometry(1,48,32);
  const p=g.attributes.position;
  const radius=y=>rx*(1-jaw*smooth(-y,.02,ry));
  const front=(x,y)=>.223*sqrt(max(.01,1-(x/radius(y))**2-(y/ry)**2));
  for(let i=0;i<p.count;i++){
    const y=p.getY(i)*ry;
    p.setXYZ(i,p.getX(i)*radius(y),y,.223*p.getZ(i));
  }
  g.computeVertexNormals();
  const offset=t.groups.get('clay')?.vertices??0;
  t.add(head,g,'clay',skin);
  // The paint is baked once, after the indexed skin has been assembled.
  // There are no transparent cheek disks to clip when the head turns.
  function trim(){
    const attrs=t.meshes.find(m=>m.name==='clay').geometry.attributes;
    const a=attrs.color;
    // The hair, cap rolls and pins have no texture maps. A little baked
    // shading on their underside preserves the layered shapes at dusk.
    for(let i=offset+p.count;i<a.count;i++){
      const joint=t.bones[attrs.skinIndex.getX(i)];
      if(joint!==head&&joint.parent!==head)continue;
      const k=.944+.162*attrs.normal.getY(i);
      a.setXYZ(i,k*a.getX(i),k*a.getY(i),k*a.getZ(i));
    }
    const face=new T.Color(skin),blush=new T.Color(role==='child'?0xf14f38:0xff715e),c=new T.Color();
    for(let i=0;i<p.count;i++){
      const x=abs(p.getX(i)),y=p.getY(i),z=p.getZ(i);
      const rose=exp(-(((x-span-.044)/.048)**2+((y-level+.061)/.034)**2));
      const socket=exp(-(((x-span)/.052)**2+((y-level-.02)/.06)**2));
      const k=.986-.22*smooth(y,.067,.162)-.15*smooth(-y,.145,.214)-.18*socket;
      c.copy(face).lerp(blush,z>0?.92*rose:0).multiplyScalar(k);
      a.setXYZ(offset+i,c.r,c.g,c.b);
    }
    a.needsUpdate=true;
  }
  const b=studio(t,head);
  const senior=role==='station'||role==='keeper';
  const kid=role==='child'||role==='pippin';
  const lashes=['gift','skate','baker','child'].includes(role);
  const dots=['post','baker','pippin','child'].includes(role);
  const nose=senior?.035:role==='bridge'?.026:kid?.014:.018;
  b.egg(senior?0xf48360:0xff9d68,0,level-.041,.22,nose,nose*.708,nose*.82);
  for(const s of sides){
    b.egg(skin,s*rx*.963,-.059,-.012,.051,.062,.052);
    b.egg(0xe67c57,s*rx*1.028,-.057,.021,.029,.036,.019,0,s*.41);
    if(dots){
      const n=role==='post'?2:role==='baker'?5:3;
      for(let i=0;i<n;i++){
        const x=s*(span+.024+i*.012),y=level-.06+.009*cos(i*3.75);
        b.bead(role==='child'?0xffbd77:0xcb4e28,x,y,front(x,y)+.002,.005,.0055,.005);
      }
    }
    if(role==='skate'||role==='gift'){
      b.egg(role==='gift'?0xffb52f:0xe4faff,s*rx,-.115,.017,.016,.021,.016);
    }
  }
  if(role==='gift')b.bead(0x873135,.119,-.056,front(.119,-.056),.006,.006,.006);
  return {role,skin,hair,light,seed,head,b,iris,span,level,wx,wy,rx,front,trim,kid,senior,lashes};
}
function eyePair(t,f){
  const {role,head,span,level,wx,wy,iris,front,hair,senior,lashes}=f;
  return sides.map(s=>{
    const base=t.joint('Eye'+s,head,s*span,level,front(span,level));
    base.rotation.y=s*.363;
    const open=t.joint('Lid'+s,base),pupil=t.joint('Pupil'+s,open);
    const closed=t.joint('Laugh'+s,base);
    const brow=t.joint('Brow'+s,head,s*span,level+.072,front(span,level+.072)+.007);
    brow.rotation.y=s*.38;
    const a=studio(t,open),b=studio(t,pupil),c=studio(t,brow);
    a.egg(ink,0,.007,.001,wx+.002,wy,.016);
    a.egg(cream,0,0,.004,wx,wy,.017);
    if(lashes)for(let i=0;i<2;i++){
      const h=.013+i*.014;
      a.thread(ink,[[s*(wx-.013),h,.012],[s*(wx+.002),h+.004,.011],
        [s*(wx+.013),h+.016,.008]],u=>.001+.005*(1-u*u),7,6);
    }
    b.egg(iris,-s*.006,-.002,.014,wx*.796,wy*.917,.014);
    b.shine(-.011-s*.006,.014,.028,.01,.012,.0045);
    b.shine(.011-s*.006,-.019,.026,.003,.003,.002);
    studio(t,closed).thread(ink,[[-wx,0,.004],[-.014,.017,.009],[.009,.018,.009],[wx,0,.004]],
      u=>.002+.0058*sin(u*PI),11);
    const thick=senior?.015:role==='bridge'||role==='lantern'?.01:.005;
    c.thread(hair,[[-s*.036,-.006,.012],[0,.009,.002],[s*.033,.002,-.002]],
      u=>thick*(1-.3*u)+.005*sin(u*PI),10);
    return {s,open,pupil,closed,brow};
  });
}
function lips(t,f){
  const y=f.level-(f.senior?.119:.091),z=f.front(0,y);
  const mouth=t.joint('Smile',f.head,0,y,z+.004);
  mouth.rotation.x=f.senior?.54:.422;
  // A curved tongue sits just above the lip. The two surfaces stay
  // together as the same joint changes from a grin to a round vowel.
  function layer(width,top,bottom,mid,depth,color){
    const coords=[],indices=[];
    for(let j=0;j<=4;j++)for(let i=0;i<=16;i++){
      const u=i/8-1,v=j/4,r=sqrt(1-u*u),x=width*u;
      const y=mid+r*(top*v-bottom*(1-v))+.015*u*u;
      coords.push(x,y,depth-1.64*(x*x+y*y));
      if(j<4&&i<16){
        const k=j*17+i;
        indices.push(k,k+1,k+17,k+1,k+18,k+17);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    g.setIndex(indices);g.computeVertexNormals();
    t.add(mouth,g,'clay',color);
  }
  layer(.063,.016,.046,0,.008,0x6c1225);
  layer(.044,.015,.01,-.034,.012,0xff5774);
  if(['bridge','lantern','pippin','station'].includes(f.role))layer(.04,.004,.006,.011,.012,cream);
  return mouth;
}

export function clayFace(t,head,role){
  const f=portrait(t,head,role),eyes=eyePair(t,f),mouth=lips(t,f);
  const {cap,tip,angle}=headdress(t,f),swing=dressHair(t,f);
  const {seed}=f;
  function animate(time,action,walk=0,near=0,reply=0,still=false){
    const emotion=action?.expression;
    const speak=action?.talk||0,greet=max(action?.wave||0,reply);
    const laugh=emotion==='laugh',surprise=emotion==='surprise',soft=emotion==='soft';
    const smile=emotion==='happy'||laugh;
    const t=time+.473*seed;
    const cycle=3.07+.126*seed;
    const phase=t-cycle*Math.floor(t/cycle);
    const blink=emotion==='wink'?0:1-smooth(abs(phase-.704),.036,.142);
    const wink=emotion==='wink'?1:greet*(seed%3===1?.96:0)*smooth(sin(2.5*t),.827,.977);
    // Pauses, rounded vowels and emphasis are functions of room time.
    // Neither the viewer's frame rate nor the order of pose calls matters.
    const vowel=smooth(sin(t*7.43+seed),-.28,.89);
    const syllable=still?.62:smooth(.61+.29*sin(14.5*t)+.19*sin(21.3*t),.19,.97);
    const stress=speak*syllable;
    const focus=still?0:.0032*sin(1.7*t)*(1-.68*near);
    for(const {s,open,pupil,closed,brow} of eyes){
      const shut=laugh||soft||emotion==='blink'?1:max(blink,s===1?wink:0);
      if(shut>.83)open.scale.setScalar(.0001);
      else open.scale.set(1,.009+(1-shut)*(surprise?1.09:.989),1);
      closed.scale.setScalar(shut>.83?1:.0001);
      closed.rotation.z=soft?PI:0;
      pupil.position.x=focus;
      brow.position.y=f.level+.072+(surprise?.014:soft?-.006:.009*stress+s*.003*wink);
      brow.rotation.z=s*(surprise?-.11:soft?-.16:.09+.061*speak+.075*wink);
    }
    const resting=.39+.32*Number(smile)+.17*greet;
    const height=surprise?.84:soft?.17:laugh?1.14:resting*(1-speak)+.2*speak+.97*stress;
    mouth.scale.set(surprise?.402:.82+.15*Number(smile)+.067*near-.34*stress*vowel,min(1.2,height),1);
    const drift=still?0:.015*sin(2.1*t)+.031*walk*sin(5.9*t)+.043*greet*cos(6*t);
    cap.rotation.z=angle+drift;
    if(tip)tip.rotation.z=2.2*drift;
    for(const m of swing)m.rotation.x=still?0:.043*sin(2.1*t)+.116*walk*cos(5.9*t);
  }
  return {animate,trim:f.trim,cap};
}
