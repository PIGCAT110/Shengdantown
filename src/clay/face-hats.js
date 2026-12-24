import {studio,ivory,cream,red,gold,ink,sides} from './face-studio.js';

const {sin,cos,PI}=Math;
const navy=0x233e63,plum=0xab1738,maple=0xe68626,lagoon=0x129794;
function rim(b,c,y,w,d,h){
  const v=y+h;
  b.crown(c,[[y,w-.034,d-.034],[y+.006,w-.009,d-.009],[y+.015,w,d],
    [v-.015,w,d],[v-.005,w-.008,d-.008],[v,w-.035,d-.035]]);
}
function beanie(b,c){
  b.crown(c,[[.068,.251,.251],[.126,.285,.265],[.189,.274,.257],
    [.242,.244,.233],[.308,.149,.139],[.335,.056,.056],[.338,.001,.001]]);
}
function ribbed(b,c,n=16){
  for(let i=0;i<n;i++){
    const a=i*2*PI/n;
    b.block(c,.254*sin(a),.137,.248*cos(a),1.91/n,.119,.086,-.027,a);
  }
}
function uniform(b,station){
  const c=station?navy:0x19765a;
  b.crown(c,station?[[.076,.219,.23],[.1,.246,.254],[.174,.273,.26],[.23,.297,.283],
    [.267,.271,.258],[.29,.177,.19],[.292,.002,.002]]:
    [[.076,.219,.23],[.1,.253,.254],[.164,.274,.26],[.198,.261,.252,-.01],
      [.238,.213,.2,-.025],[.253,.149,.14,-.03],[.264,.002,.002,-.033]]);
  rim(b,station?0x9a2431:0x174b3f,.091,.27,.262,.075);
  rim(b,gold,.154,.277,.27,.021);
  b.egg(station?0x192639:c,0,.107,.161,station?.243:.214,.028,station?.166:.142,-.051);
  for(const s of sides)b.egg(gold,s*.218,.133,.159,.023,.023,.022,0,s*.777);
  if(station){
    for(const s of sides)for(let i=0;i<3;i++){
      b.block(gold,s*(.084-.008*i),.224-.019*i,.269,.076-.018*i,.017,.026,0,s*.3,s*.185);
    }
    b.egg(gold,0,.206,.277,.054,.054,.021);
    b.egg(navy,0,.206,.294,.038,.038,.009);
    b.star(gold,0,.206,.304,.033,.14,0,6);
  }else{
    b.egg(gold,-.033,.26,0,.036,.015,.036);
    b.block(gold,0,.188,.258,.148,.088,.025,.31);
    b.block(cream,0,.188,.272,.127,.073,.012,.31);
    for(const s of sides)b.thread(0x995228,[[s*.061,.214,.273],[0,.175,.287]],.004,4);
    b.egg(red,0,.178,.287,.016,.016,.008);
  }
}
function chef(b){
  b.crown(cream,[[.093,.211,.216],[.111,.258,.251],[.181,.257,.246],[.216,.27,.255],
    [.312,.23,.211],[.383,.004,.004]]);
  b.egg(cream,0,.309,-.01,.244,.125,.226);
  for(let i=0;i<9;i++){
    const a=i*2*PI/9;
    b.egg(i%2?ivory:cream,.202*sin(a),.27+.015*cos(3*a),.196*cos(a),.102,.112,.101);
  }
  rim(b,0xc54828,.113,.272,.266,.061);
  for(let i=0;i<5;i++){
    b.egg(gold,.027+i*.025,.149-i*.004,.269-i*.005,.018,.01,.008,
      0,i*.097,i%2?.56:-.56);
  }
}
function beret(b){
  b.crown(plum,[[.079,.22,.23],[.103,.275,.269],[.172,.318,.281,.011],[.221,.309,.275,.02],
    [.292,.215,.204,.035],[.316,.104,.123,.038],[.319,.001,.001,.038]]);
  rim(b,0x821b39,.086,.276,.263,.051);
  b.egg(0xf97698,.046,.327,0,.04,.025,.038);
  for(const s of sides){
    b.block(ivory,.146+s*.051,.184+s*.017,.245-s*.029,.093,.089,.069,.15,.412,s*.216);
    b.egg(0xffc974,.146+s*.028,.184+s*.008,.282-s*.024,.021,.008,.009,0,.413,.212);
  }
  b.block(gold,.147,.184,.274,.042,.056,.052,0,.421);
}
function citrus(b){
  beanie(b,0xff9841);rim(b,0xfab239,.086,.291,.275,.078);
  for(let i=0;i<12;i++){
    const a=2*PI*i/12;
    b.egg(i%2?cream:red,.291*sin(a),.124,.275*cos(a),.022,.017,.009,0,a);
  }
  b.egg(maple,0,.334,0,.099,.084,.094);
  b.egg(0x536833,.003,.411,0,.015,.044,.015,0,0,.25);
  b.egg(0x699331,.074,.414,.012,.078,.029,.035,.1,0,.387);
  b.bead(cream,-.046,.361,.074,.015,.009,.007,0,-.64);
}
function teddy(b){
  beanie(b,lagoon);rim(b,0x43c6b8,.076,.289,.272,.061);
  for(const s of sides){
    b.egg(0x097b7f,s*.206,.274,-.01,.097,.095,.083);
    b.egg(ivory,s*.211,.278,.043,.066,.066,.042);
    b.egg(lagoon,s*.235,.046,.016,.067,.111,.084,0,0,s*.112);
    b.egg(ink,s*.069,.223,.236,.015,.019,.011);
  }
  b.egg(cream,0,.195,.267,.054,.04,.023);
  b.egg(0x593428,0,.207,.286,.023,.017,.01);
}
function tiara(b){
  b.thread(0xf085b2,[[-.247,.001,0],[-.218,.183,.023],[0,.262,.031],[.213,.189,.024],[.248,0,0]],.019,20);
  for(const s of sides){
    b.egg(0xfa8bb4,s*.245,0,.003,.068,.101,.093);
    b.egg(0xffbdd2,s*.29,0,.003,.032,.078,.072);
    b.star(cream,s*.321,0,.003,.047,0,s*PI*.5,6);
  }
  for(let i=-2;i<=2;i++){
    const a=i*.27,h=.083-.014*Math.abs(i);
    b.block(0xa1dbf9,.216*sin(a),.194-.006*i*i,.185*cos(a),h,h,.039,.18,a,PI*.25);
    b.egg(cream,.216*sin(a),.218+h*.51-.006*i*i,.18*cos(a),.013,.013,.013);
  }
  b.star(0xfffbf4,0,.201,.213,.043,0,0,6);
}
function trapper(b){
  beanie(b,0xcd303a);
  for(const s of sides){
    b.egg(0xb62f32,s*.231,.033,-.017,.069,.156,.109,0,0,s*.104);
    b.egg(ivory,s*.267,.026,.012,.046,.127,.102);
  }
  b.block(cream,0,.164,.219,.386,.105,.094);
  for(let i=-4;i<=4;i++)b.egg(ivory,.043*i,.161,.229-.003*i*i,.059,.066,.049);
  for(let i=0;i<3;i++)b.egg(0x255e49,0,.147+i*.018,.28,.044-.009*i,.014,.008);
  b.bead(gold,0,.202,.28,.009,.009,.008);
}
function fisherman(b){
  beanie(b,0x246b68);ribbed(b,0x31867d);
  rim(b,0xffb340,.169,.289,.283,.024);
  b.block(0x9d4e24,.099,.128,.288,.088,.076,.017,0,.39);
  b.egg(gold,.098,.135,.297,.016,.021,.011,0,.39,-.61);
  b.thread(ivory,[[.07,.121,.309],[.098,.115,.306],[.118,.111,.297]],.0046,6);
}
function nightcap(t,b,cap){
  b.crown(0x28658f,[[.064,.23,.22],[.113,.281,.256],[.193,.259,.233],
    [.254,.196,.193,-.026],[.319,.139,.146,-.059],[.363,.094,.089,-.119],
    [.385,.059,.055,-.163],[.398,0,0,-.18]]);
  rim(b,0x3c93b4,.103,.285,.275,.078);
  rim(b,gold,.109,.288,.278,.022);
  const tip=t.joint('Tassel',cap,-.169,.369,-.033),k=studio(t,tip);
  k.egg(red,-.055,-.008,0,.07,.069,.071);
  k.egg(gold,-.07,-.066,.01,.024,.022,.022);
  b.star(gold,.074,.176,.256,.061,.212,.35,5);
  b.star(cream,-.076,.211,.234,.026,.13,-.27,4);
  b.star(cream,-.048,.274,.187,.016,.13,-.25,4);
  return tip;
}
export function headdress(t,f){
  const cap=t.joint('Hat',f.head),b=studio(t,cap);
  const {role}=f;
  let angle=0,tip;
  cap.rotation.x=-.16;
  switch(role){
    case 'station':uniform(b,true);break;
    case 'post':uniform(b,false);angle=.064;cap.position.y=.014;break;
    case 'baker':chef(b);angle=-.056;break;
    case 'gift':beret(b);angle=.124;break;
    case 'child':citrus(b);angle=-.058;break;
    case 'pippin':teddy(b);angle=.066;break;
    case 'skate':tiara(b);cap.rotation.x=0;break;
    case 'keeper':trapper(b);break;
    case 'bridge':fisherman(b);angle=-.069;break;
    case 'lantern':tip=nightcap(t,b,cap);angle=.052;cap.rotation.x=-.218;break;
  }
  return {cap,tip,angle};
}
