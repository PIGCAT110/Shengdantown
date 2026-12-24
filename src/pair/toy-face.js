import * as T from 'three';
import {group} from '../corner/craft.js';
import {cavity} from '../corner/cavity.js';
import {maker,materials} from './toy-clay.js';
import {tresses,bonnet} from './toy-hair.js';

const {sin,cos,PI,exp,sqrt,abs}=Math;
const brown=0x542720,iris=0x51271f,peach=0xffbf91;
const front=(x,y)=>-.018-.226*sqrt(Math.max(0,1-(x/.248)**2-(y/.216)**2));
const point=(x,y,d=.005)=>[x,y,front(x,y)-d];
const smooth=T.MathUtils.smoothstep;
function cheeks(head,kit){
  const shape=new T.SphereGeometry(1,96,72);
  shape.scale(.248,.216,.226);shape.translate(0,0,-.018);
  const p=shape.attributes.position,a=new Float32Array(p.count*3);
  const skin=new T.Color(peach),rose=new T.Color(0xff705b),c=new T.Color();
  for(let i=0;i<p.count;i++){
    const x=abs(p.getX(i)),y=p.getY(i);
    const blush=exp(-(((x-.145)/.046)**2+((y+.062)/.037)**2));
    const under=exp(-(((x-.101)/.057)**2+((y-.019)/.066)**2));
    c.copy(skin).lerp(rose,.94*blush).multiplyScalar(1-.21*under-.23*smooth(y,.066,.162)-.11*smooth(-y,.161,.216));
    c.toArray(a,i*3);
  }
  shape.setAttribute('color',new T.BufferAttribute(a,3));
  const face=new T.Mesh(shape,materials(kit).coloured.clay);
  face.name='蜜桃脸颊';face.castShadow=true;head.add(face);
}
function eyes(head,kit,boy){
  return [-1,1].map(s=>{
    const base=group(head,s*.098,-.01,front(.098,-.01),-s*.366);
    const open=group(base),closed=group(base),brow=group(head);
    const a=maker(open,kit),b=maker(closed,kit),c=maker(brow,kit);
    a.egg(0x55261a,0,.008,-.001,.048,.054,.016);
    a.egg(0xfff6e8,0,0,-.004,.046,.055,.017);
    a.egg(iris,-s*.007,-.003,-.014,.036,.049,.014);
    a.gloss(.011-s*.007,.015,-.027,.0105,.0125,.005);
    a.gloss(-.012-s*.007,-.023,-.026,.003,.003,.001);
    if(!boy)for(let i=0;i<2;i++){
      const h=.016+i*.016;
      a.curl(brown,[[s*.035,h,-.01],[s*.049,h+.003,-.009],[s*.063,h+.014,-.006]],
        u=>.0056*(1-u*u)+.0005,8);
    }
    b.curl(brown,[[-.043,-.004,-.002],[-.021,.017,-.009],[.005,.022,-.01],[.04,-.003,-.004]],
      u=>.003+.004*sin(u*PI),14);
    c.curl(boy?0x522821:0xac5027,[point(s*.052,boy?.057:.075,.016),point(s*.085,.078,.014),point(s*.122,.078,.014)],
      u=>(boy?.012:.005)+.007*sin(u*PI)-.003*u,16);
    a.done();b.done();c.done();
    open.name='黑糖眼睛';closed.name='弯眼笑';
    return {open,closed,brow,s};
  });
}
// Drape the mouth and tongue over the cheek surface, including their
// interior vertices so the chin never hides the smile at a steep angle.
function lip(b,c,width,top,bottom,z,curve){
  const positions=[],faces=[],uv=[];
  for(let j=0;j<=6;j++)for(let i=0;i<=24;i++){
    const u=i/12-1,f=sqrt(1-u*u),v=j/6;
    const y=curve(u)+(top*(1-v)-bottom*v)*f;
    positions.push(...point(width*u,y,z));
    uv.push(i/24,v);
    if(i<24&&j<6){
      const k=j*25+i;faces.push(k,k+1,k+25,k+1,k+26,k+25);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(faces);g.computeVertexNormals();b.put(g,c);
}
function mouth(head,kit,boy){
  const parts={};
  for(const type of ['smile','happy','soft','surprise']){
    const node=parts[type]=group(head),b=maker(node,kit);
    node.name='嘴形 '+type;
    if(type==='soft'){
      b.curl(0x87362a,[point(-.047,-.079),point(0,-.096),point(.047,-.079)],
        u=>.0015+.004*sin(PI*u),17);
    }else if(type==='surprise'){
      lip(b,0x78232b,.021,.02,.027,.004,()=>-.089);
    }else{
      const happy=type==='happy',r=happy?.066:.054;
      lip(b,0x701123,r,happy?.021:.009,happy?.052:.029,.004,u=>(happy?-.10:-.092)+.011*u*u);
      lip(b,0xff546c,r*.66,happy?.018:.009,happy?.012:.007,.007,u=>(happy?-.137:-.112)+.006*u*u);
      if(boy&&happy)lip(b,0xfff2dd,.046,.005,.008,.009,u=>-.086+.004*u*u);
    }
    b.done();
  }
  return parts;
}
export function toyFace(chest,kit,index){
  const head=group(chest),mould=group(head,0,.066,0),lint=group(head),b=maker(mould,kit);
  const boy=!!index;
  b.egg(0xffac7a,0,-.049,-.238,.017,.012,.013);
  for(const s of [-1,1]){
    b.egg(peach,s*.235,-.065,-.042,.052,.064,.047);
    b.egg(0xff9267,s*.25,-.062,-.071,.024,.034,.018);
    if(!boy)for(const [x,y] of [[.13,-.064],[.155,-.054],[.154,-.081],[.175,-.069]]){
      b.bead(0xe5593e,...point(s*x,y,.002),.0065,.0065,.005);
    }
  }
  b.done();
  cheeks(mould,kit);
  const sight=eyes(mould,kit,boy),lips=mouth(mould,kit,boy);
  const braids=tresses(mould,kit,boy);
  bonnet(mould,kit,boy);
  cavity(mould,79,1.37);
  function animate(t,g,reduce,low,expression){
    const laugh=expression==='laugh',shock=expression==='surprise',soft=expression==='soft';
    const mode=shock?'surprise':soft?'soft':laugh||expression==='happy'?'happy':'smile';
    for(const key in lips)lips[key].visible=key===mode;
    const cycle=(t+index*.98)%4.73;
    const blink=expression==='blink'||laugh||soft?1:reduce?0:1-smooth(abs(cycle-3.6),.039,.128);
    for(const {s,open,closed,brow} of sight){
      open.visible=blink<.94;closed.visible=!open.visible;
      open.scale.y=Math.max(.02,1-blink)*(shock?1.07:1);
      brow.position.y=shock?.012:soft?-.006:0;
      brow.rotation.z=reduce?0:.023*sin(2.5*t);
    }
    for(const braid of braids){
      const sway=reduce?0:.067*g.strike+.042*sin(t*2.4);
      braid.rotation.z=braid.userData.side*.051+sway;
      braid.rotation.x=-.08-(reduce?0:.052*cos(3*t));
    }
  }
  animate(0,{strike:0},true,false);
  return {head,lint,animate};
}
