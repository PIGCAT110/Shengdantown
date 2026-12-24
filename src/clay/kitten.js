import * as T from 'three';
import {maker,materials} from '../pair/toy-clay.js';
import {loft} from '../corner/rig.js';
import {group} from '../corner/craft.js';
const {sin,cos,max}=Math;
const orange=0xff9232,apricot=0xffaf4a,spice=0xd95620,milk=0xfff0d6,ink=0x422124,
  pink=0xfe8474,cherry=0xd61c3d,leaf=0x087454;
const ease=(a,b,u)=>T.MathUtils.smoothstep(u,a,b);
const pulse=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));

// The station cat looks along local -Z. The painted markings follow the
// clay volume. Eyes and mouth change on the face, independently of the head.
export function kitten(rig,skull,kit){
  const b=maker(skull,kit);
  const head=loft([[-.145,0],[-.132,.087,.071],[-.105,.151,.108],
    [-.066,.192,.144],[-.021,.204,.16],[.029,.194,.164],[.076,.174,.148],
    [.122,.134,.107],[.15,.075,.068],[.159,0]],60,4);
  b.put(head,orange);
  const ears=[],lids=[],open=group(skull),arched=group(skull),eyes=maker(open,kit),smile=maker(arched,kit);
  for(const s of [-1,1]){
    const tip=rig.joint((s<0?'L.':'R.')+'Pinna',skull,s*.122,.078,.004),e=maker(tip,kit);
    const cone=loft([[-.027,.077,.05],[.01,.083,.056],[.075,.056,.037],
      [.132,.025,.019,.004*s],[.143,.014,.01,.005*s],[.146,0]],26,3);
    tip.rotation.z=-s*.28;
    e.put(cone,orange);e.put(cone,0xff9684,0,.008,-.027,.67,.76,.73);
    e.egg(apricot,s*.043,.088,-.006,.016,.024,.011,0,0,-s*.28);
    e.done();ears.push(tip);
    b.egg(milk,.061*s,-.061,-.135,.076,.053,.032,0,s*-.35);
    b.egg(milk,.032*s,-.043,-.155,.043,.032,.022);
    b.egg(0xf87765,s*.129,-.036,-.119,.031,.018,.011,.03,-s*.717,.05*s);
    for(const y of [0,1]){
      b.curl(0x9d431f,[[s*.115,-.044-y*.018,-.146],[s*.173,-.044-y*.022,-.128],[s*(.214-y*.006),-.036-y*.031,-.108]],.0039,9,7);
      b.egg(spice,s*.186,.025-y*.033,-.048,.017,.013,.056,0,-s*.368,s*.14);
    }
    const eye=group(open,s*.082,.007,-.148),a=maker(eye,kit);lids.push(eye);
    eye.rotation.y=-s*.369;
    a.egg(0x7c371e,0,-.003,0,.041,.05,.019);
    a.egg(ink,0,.001,-.002,.0385,.046,.02);
    a.egg(0xc07939,0,-.028,-.014,.019,.006,.005);
    a.gloss(.012,.018,-.021,.011,.013,.006);a.gloss(-.012,-.012,-.022,.005,.005,.003);
    a.done();
    const bridge=.083*s;
    smile.curl(ink,[[bridge-.033,.003,-.157-.011*s],[bridge,.021,-.159],[bridge+.033,.003,-.157+.011*s]],.007,13,9);
    const brow=group(skull,.086*s,.073,-.129),line=maker(brow,kit);
    line.egg(0x913115,0,0,0,.020,.007,.007,0,-.4*s,-s*.13);line.done();
    eyes.egg(milk,s*.115,-.033,-.136,.005,.006,.005);
    b.curl(ink,[[0,-.044,-.177],[s*.014,-.056,-.178],[s*.028,-.053,-.177],[s*.037,-.045,-.176]],.0039,9,8);
  }
  for(const i of [-1,0,1]){
    const side=i*.055;
    b.curl(spice,[[side*1.04,.119,.102],[side,.152,.032],[side,.148,-.051],
      [side*.92,.119,-.108],[side*.82,.082+Math.abs(i)*.02,-.148+Math.abs(i)*.026]],u=>.016*(1-u**3)+.002,17,10);
  }
  b.egg(0xa33e32,0,-.031,-.175,.018,.011,.009);
  b.egg(0xf57161,0,-.027,-.178,.017,.009,.008);
  b.gloss(.004,-.023,-.186,.004,.002,.002);
  b.curl(ink,[[0,-.037,-.176],[0,-.045,-.177]],.0036,4,7);
  const mouth=group(skull,0,-.052,-.17),m=maker(mouth,kit);
  m.egg(ink,0,-.011,0,.028,.024,.008);
  m.egg(0xff8180,0,-.02,-.004,.019,.012,.006);
  b.done();m.done();eyes.done();smile.done();
  let expression='watch';
  function animate(t,age,play,seat){
    const chirp=pulse(age,.07,.24,.54,.79)+pulse(age,7.65,7.89,8.18,8.51);
    const happy=max(chirp,.8*pulse(age,3.21,3.47,3.93,4.26));
    const wink=(t+.31)%3.75;
    const close=max(pulse(wink,.04,.12,.14,.24),.75*pulse(wink,.34,.391,.416,.51),happy);
    open.visible=happy<.6;arched.visible=!open.visible;
    for(const n of lids)n.scale.y=max(.072,1-close*.94);
    mouth.scale.y=max(.01,happy);mouth.visible=happy>.03;
    expression=happy>.6?'grin':close>.52?'blink':play>.1?'prance':'watch';
    for(const [i,e] of ears.entries()){
      const tick=sin(t*(1.91+i*.27)+i)**19;
      e.rotation.x=.16*tick+.124*chirp;e.rotation.z=(i?-1:1)*(.291+.216*chirp+.08*tick);
    }
    skull.rotation.z+=.215*chirp+.042*sin(3*t)*seat;
    skull.rotation.x+=.08*chirp*sin(16*age)+.043*play*sin(9*t);
    return chirp;
  }
  return {animate,get expression(){return expression;},ears,coat:materials(kit).coloured.clay};
}

export function neckerchief(neck,kit){
  const b=maker(neck,kit);
  b.egg(cherry,0,.004,.021,.146,.074,.134,.26);
  b.egg(0xff4138,0,-.028,.014,.14,.052,.14,.26);
  for(const s of [-1,1]){
    b.egg(leaf,.113+s*.029,-.008,-.062,.051,.031,.026,.08,0,.61*s);
    b.egg(cherry,.108+s*.015,-.018,-.088,.015,.015,.015);
  }
  b.put('ring',0xd58915,0,-.067,-.116,.018,.022,.019);
  b.egg(0xffbd23,0,-.094,-.116,.031,.031,.031);
  b.egg(0xa85216,0,-.104,-.145,.006,.005,.004);
  b.gloss(.01,-.083,-.142,.005,.005,.003);
  b.done();
}

const patch=new T.Color(spice),bibColour=new T.Color(milk);
export function coatPaint(c,x,y,z){
  const stripe=ease(.04,.087,y-.235)*ease(.58,.85,cos(39*z+.32*sin(21*y)));
  const bib=max(1-ease(.222,.246,y),ease(.077,.175,-z)*ease(.065,.097,.155-Math.abs(x)));
  c.set(orange).lerp(patch,stripe).lerp(bibColour,bib);
}
