import {bendWeights,loft} from '../corner/rig.js';
import {studio,cream,ivory,red,gold,ink,sides} from './face-studio.js';

const {sin,cos,PI}=Math;
const navy=0x193250,boot=0x72351e,honey=0xffab21,rose=0xff8eae,teal=0x168474;
// Coat, scarf, mittens, trousers, boot upper. The shape of each pattern is
// independent of the dye so the silhouettes also read from the rear.
const patterns={
  station:[0x234f85,red,0x17365e,navy,0x492d31],
  baker:[0xb54127,teal,0x178066,0x733624,0x75301c],
  post:[0x088467,honey,0x864125,0x253958,0x864629],
  gift:[0xd91c42,ivory,0xaf1433,cream,0x8f2533],
  child:[0xffaa19,0xdf2436,0xe51e3b,0x953923,0x9d4524],
  pippin:[0x05969c,0xff5439,0x0e7378,0x165173,0x1c4354],
  skate:[0x8263d5,rose,0xff9fbd,0xfbeaff,0xfff5fa],
  keeper:[0x236258,0xe12a22,0x822d1b,0x542c27,0x603320],
  bridge:[0xc76629,teal,0x743821,0x23615e,0x633720],
  lantern:[0x2588c8,red,0xb92e2d,navy,0xb23a27]
};
export function palette(role){
  const [coat,scarf,glove,pants,shoe]=patterns[role];
  return {role,coat,scarf,glove,pants,shoe};
}
function trim(b,c,y,w,d,r,n){
  for(let j=0;j<n;j++){
    const a=j*2*PI/n;
    b.bead(c,w*sin(a),y+.003*cos(3*a),d*cos(a),r*1.14,r,r,0,a);
  }
}
function band(t,node,c,y,w,d,h){
  t.add(node,loft([[y-h*.51,.001,.001],[y-h/2,w*.89,d*.89],[y-h*.36,w,d],
    [y+h*.36,w,d],[y+h/2,w*.89,d*.89],[y+h*.51,.001,.001]],22,2),'clay',c);
}
function buttons(b,col,rows,double=false){
  for(const [y,z] of rows)for(const s of double?sides:[0]){
    b.bead(col,s*.071,y,z-(s?.008:0),.023,.023,.014,0,.27*s);
    b.bead(cream,s*.071-.004,y+.007,z+(s?.002:.012),.007,.005,.003);
  }
}
function pocket(b,c,s,y,z){
  b.block(c,s*.138,y,z,.108,.089,.037,0,s*.53,-s*.11);
  b.block(c,s*.138,y+.042,z+.009,.122,.027,.044,0,s*.53,-s*.11);
  b.bead(gold,s*.145,y+.026,z+.029,.013,.013,.011);
}
function bow(b,c,x,y,z,scale){
  for(const s of sides){
    b.egg(c,x+s*.045*scale,y,z,.051*scale,.041*scale,.021*scale,0,s*.16,s*.42);
    b.block(c,x+.036*s*scale,y-.042*scale,z,.033*scale,.078*scale,.021*scale,0,0,s*.53);
  }
  b.egg(gold,x,y,z,.027*scale,.027*scale,.025*scale);
}
function apron(t,chest,b){
  b.block(ivory,0,.146,.158,.313,.341,.074);
  for(const s of sides){
    b.thread(ivory,[[s*.113,.246,.181],[s*.162,.323,.125],[s*.121,.39,.057]],.025);
    b.thread(ivory,[[s*.112,.335,-.117],[0,.258,-.177],[-s*.16,.135,-.114]],.021);
  }
  band(t,chest,cream,.139,.247,.19,.051);
  trim(b,cream,-.046,.239,.201,.027,27);
  b.block(0xffcca0,0,.052,.205,.167,.104,.035);
  b.block(red,0,.094,.213,.167,.022,.024);
  for(const s of sides)for(let i=0;i<3;i++)
    b.bead(0xd27227,s*.016,.024+.019*i,.225,.009,.019,.008,0,0,s*.781);
  b.bead(0xd27227,0,.078,.225,.01,.018,.009);
  bow(b,ivory,0,.137,-.204,.98);
}
function skirt(t,chest,{role,coat}){
  const dance=role==='skate';
  const low=dance?-.069:-.139,w=dance?.324:.281,d=dance?.269:.237;
  const flutes=dance?12:20;
  const flare=(p,a,h)=>{
    const q=(dance?.057:.031)*cos(a*flutes)*(1-h);
    p.x*=1+q;p.z*=1+q;p.y+=q*.28;
  };
  t.add(chest,loft([[low,.063,.049],[low+.009,w,d],[low+.037,w,d],
    [.063,.222,.186],[.17,.201,.156]],flutes*4,3,flare),'clay',dance?0xffbad6:0x961630);
  t.add(chest,loft([[low+.028,w*.81,d*.81],[low+.041,w*.993,d*.999],[low+.068,w*.98,d*.997],
    [.131,.203,.174],[.227,.19,.153]],flutes*4,3,flare),'clay',coat);
}
function uniform(t,chest,b,{role,coat}){
  const keeper=role==='keeper',rail=role==='station';
  if(rail){
    for(const s of sides){
      b.block(gold,s*.159,.369,0,.119,.035,.233,0,0,-s*.21);
      b.block(navy,s*.159,.39,0,.09,.026,.196,0,0,-s*.21);
      b.thread(navy,[[s*.146,.354,.111],[s*.074,.285,.17],[s*.019,.184,.198]],.037);
    }
    b.thread(gold,[[.054,.159,.192],[.125,.086,.171],[.183,.128,.137]],.007);
    b.star(gold,-.139,.235,.14,.037,.19,-.43);
    buttons(b,gold,[[.202,.192],[.107,.198],[.012,.211]],true);
  }else{
    band(t,chest,boot,.073,.248,.211,.065);
    b.block(gold,0,.074,.209,.082,.067,.018);
    b.block(boot,0,.074,.218,.052,.036,.013);
    if(keeper){
      b.block(cream,0,.222,.177,.041,.256,.049);
      for(let i=0;i<2;i++){
        b.thread(0xffce80,[[-.079,.161+i*.091,.175],[0,.161+i*.091,.215],[.079,.161+i*.091,.175]],.012);
        b.bead(boot,.058,.161+i*.091,.204,.017,.036,.017,0,0,.176);
      }
    }else{
      band(t,chest,navy,.316,.25,.203,.11);
      b.star(gold,.121,.27,.182,.05,-.18,.42);
      buttons(b,gold,[[.18,.199]],true);
    }
    for(const s of sides)pocket(b,coat,s,.001,.157);
  }
}
function fasten(t,chest,b,colors){
  const {role,coat,scarf}=colors;
  if(role==='station'||role==='keeper'||role==='lantern')uniform(t,chest,b,colors);
  if(role==='baker')apron(t,chest,b);
  if(role==='post'){
    buttons(b,gold,[[.054,.204],[.145,.197],[.245,.187]]);
    for(const s of sides)pocket(b,coat,s,.019,.157);
    band(t,chest,0x006556,-.046,.255,.215,.044);
  }
  if(role==='gift'||role==='skate'){
    skirt(t,chest,colors);
    band(t,chest,scarf,.148,.22,.181,.053);
    if(role==='gift'){
      trim(b,ivory,-.086,.278,.239,.034,28);
      bow(b,ivory,0,.156,-.208,1.39);
      buttons(b,gold,[[.236,.173],[.316,.169]]);
    }else{
      for(const s of sides)b.thread(rose,[[s*.158,.351,.088],[s*.078,.294,.161],[0,.235,.185]],.026);
      for(let i=0;i<12;i++){
        const a=i*PI/6;
        b.star(cream,.311*sin(a),.021,.264*cos(a),.031,0,a,6);
      }
      bow(b,rose,0,.159,.191,.74);
    }
  }
  if(role==='child'){
    for(const s of sides)pocket(b,0xf4771a,s,.038,.169);
    for(let i=0;i<3;i++){
      const y=.113+.072*i;
      b.egg(cream,0,y,.194,.072,.015,.014);
      b.egg(boot,.037,y,.206,.016,.031,.013,0,0,.316);
    }
    trim(b,ivory,-.069,.249,.201,.027,28);
    b.egg(0xf27a13,0,.289,-.163,.193,.159,.093);
    b.egg(coat,0,.329,-.199,.179,.111,.087);
  }
  if(role==='pippin'){
    for(let j=0;j<3;j++)b.egg(j===1?0x03a4ac:coat,0,.021+.115*j,0,.254-.005*j,.117,.216-.006*j);
    b.thread(cream,[[0,-.039,.197],[0,.078,.218],[0,.256,.202],[0,.332,.177]],.011);
    b.block(gold,0,.279,.219,.032,.052,.018);
    for(const s of sides)b.bead(0x8c4626,.12+.039*s,.254,.168,.024,.025,.017,0,.453);
    b.egg(0xa45226,.121,.225,.183,.058,.049,.024,0,.553);
    b.bead(cream,.13,.211,.199,.028,.016,.021);
    b.bead(ink,.14,.218,.22,.01,.008,.008);
    for(const s of sides)b.bead(ink,.13+s*.018,.236,.203-s*.01,.007,.008,.007);
  }
  if(role==='bridge'){
    for(const s of sides)pocket(b,boot,s,.022,.149);
    t.add(chest,loft([[.142,.207,.153],[.161,.277,.225],[.234,.265,.216],[.341,.239,.187],
      [.4,.17,.138]],40,3,(p,a,h)=>{p.y-=.069*(1-h)*cos(a)**6;}),'clay',teal);
    for(let i=0;i<28;i++){
      const a=i*PI/14;
      b.bead(i%2?ivory:0x0d625b,.265*sin(a),.149-.061*cos(a)**6,.212*cos(a),.015,.033,.015,0,a);
    }
    for(const s of sides)b.thread(0xffc34b,[[s*.231,.23,.118],[s*.111,.19,.205],[0,.141,.225]],.009);
    b.egg(gold,0,.276,.214,.045,.043,.016);b.bead(teal,0,.276,.231,.027,.027,.011);
  }
}

export function wardrobe(t,chest,colors){
  const {role,coat,scarf}=colors,b=studio(t,chest);
  const dress=role==='gift'||role==='skate',long=role==='station'||role==='keeper';
  const low=long?-.124:-.069,w=dress?.206:role==='child'?.258:.243;
  t.add(chest,loft([[low-.006,w*.76,w*.634],[low+.016,w,w*.835],[.028,w,w*.834],
    [.147,dress?.205:.223,dress?.151:.185],[.278,.218,.177],[.361,.196,.145],[.415,.087,.084]],32,3),'clay',coat);
  if(long)band(t,chest,role==='station'?navy:0x164636,low+.027,.253,.214,.046);
  fasten(t,chest,b,colors);
  if(role==='keeper')trim(b,cream,.344,.229,.193,.06,16);
  b.egg(scarf,0,.457,0,.161,.065,.156);
  b.egg(scarf,0,.392,.001,.234,.082,.213);
  b.egg(scarf,0,.424,-.004,.224,.058,.204,.031,0,.135);
  if(role==='station'||role==='baker'||role==='gift'||role==='skate'||role==='keeper')return;
  const side=role==='post'||role==='lantern'||role==='pippin'?-1:1;
  const tail=t.joint('Muffler',chest,side*.139,.398,.17);
  const c=studio(t,tail),len=role==='pippin'||role==='bridge'?.11:.196;
  c.block(scarf,0,-len/2,0,.101,len,.052);
  for(const f of [.69,.845])c.block(ivory,0,-len*f,.002,.103,.014,.054);
  for(let i=-2;i<=2;i++)c.bead(scarf,.019*i,-len,0,.013,.032,.022);
  return {tail,side};
}

// Toy normally attaches each part to one joint. The long pieces of cloth
// need the same round elbow and knee folds as the travellers. Paint just
// their vertices after merging, keeping one draw per material.
function drape(t,chain,rows,color){
  const from=t.groups.get('clay').vertices,piece=loft(rows,24,3);
  const weights=bendWeights(chain.clothing(),0,.095);
  t.add(chain.base,piece,'clay',color);
  return ({skinIndex,skinWeight})=>{
    const {position}=piece.attributes;
    for(let j=0;j<position.count;j++){
      const [upper,a,middle,b,lower,c]=weights(0,position.getY(j));
      skinIndex.setXYZW(from+j,upper.slot,middle.slot,lower?.slot??0,0);
      skinWeight.setXYZW(from+j,a,b,c??0,0);
    }
  };
}

export function sleeves(t,arm,s,{role,coat,glove}){
  const upper=studio(t,arm.base),fore=studio(t,arm.hinge),hand=studio(t,arm.tip);
  const winter=['keeper','gift','skate','child'].includes(role);
  const dress=drape(t,arm,[[-.368,0],[-.35,.065],[-.324,.083],[-.279,.087],
    [-.217,.081],[-.158,.089],[-.046,.094],[.01,.088],[.054,.052],[.069,0]],coat);
  if(role==='station'||role==='lantern'){
    for(const y of [-.109,-.071])band(t,arm.hinge,gold,y,.092,.092,.021);
  }else if(role==='pippin'){
    band(t,arm.base,ivory,-.114,.097,.098,.058);
    band(t,arm.base,red,-.103,.099,.102,.028);
  }else if(role==='bridge')upper.egg(teal,0,-.048,0,.104,.119,.111);
  if(winter)trim(fore,cream,-.124,.067,.069,.029,10);
  else band(t,arm.hinge,role==='station'?navy:role==='baker'||role==='pippin'?ivory:glove,-.131,.089,.092,.067);
  hand.egg(glove,0,-.009,.004,.075,.083,.074);
  hand.bead(glove,-.051*s,.006,.048,.031,.048,.031,.38);
  if(role==='child'||role==='skate')hand.star(cream,0,-.016,.075,.031,.13,0,6);
  return dress;
}

export function boots(t,leg,{role,pants,shoe}){
  const foot=studio(t,leg.tip),dancer=role==='skate';
  const wide=['pippin','station','keeper','bridge'].includes(role);
  const w=wide?.093:.078;
  const dress=drape(t,leg,[[-.355,0],[-.326,w*.85],[-.247,w*.9],[-.19,w*.91],
    [-.098,w],[.016,w],[.057,.045],[.067,0]],pants);
  t.add(leg.hinge,loft([[-.233,0],[-.216,.066],[-.186,.085],
    [-.124,.085],[-.099,.081],[-.092,0]],22,2),'clay',shoe);
  t.add(leg.tip,loft([[-.071,.009,.009,0,.023],[-.07,.089,.134,0,.034],
    [-.04,.092,.137,0,.034],[-.024,.088,.131,0,.034]],24,2),'clay',dancer?0xc59080:0x552322);
  foot.egg(shoe,0,.005,.036,.094,.069,.138);
  if(dancer||role==='gift'||role==='child')trim(studio(t,leg.hinge),dancer?rose:cream,-.108,.071,.072,.033,11);
  else band(t,leg.hinge,role==='pippin'?0xf76541:wide?0x542723:0x9c4921,-.108,.098,.099,.068);
  if(wide){
    foot.block(gold,0,.074,.086,.054,.031,.014);
    foot.block(shoe,0,.074,.094,.032,.016,.009);
  }else for(const j of [0,1])foot.egg(ivory,0,.061+.021*j,.117-.026*j,.051,.008,.011,.02);
  if(dancer){
    for(const z of [-.051,.089])foot.block(0x8297bf,0,-.083,z,.026,.029,.029);
    foot.thread(0xb7dcfa,[[0,-.096,-.117],[0,-.097,.112],[0,-.09,.151],[0,-.076,.165]],.008);
  }
  return dress;
}
