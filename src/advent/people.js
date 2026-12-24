import * as T from 'three';
import {Chain,loft} from '../corner/rig.js';
import {Toy,blink,footAt,brass,ivory,ink,berry,umber} from './tailor.js';
import {clay} from './enabled.js';
import {clayResident} from '../clay/person.js';

const {sin,cos,PI}=Math;
const fir=0x166c5a,sea=0x238c84,navy=0x254969,ginger=0xd2834a;
const styles={
  station:[navy,berry,0x87726b,0xf6bb8b,0x1c3148],
  baker:[0xb24229,fir,0x7e391d,0xfbc197,0x71331e],
  post:[fir,0xffb346,0x392431,0xebb385,0x754129],
  gift:[berry,ivory,0x5d251d,0xffcaa0,0x5e2a26],
  child:[0xf4b139,0xc22842,0x351c25,0xb86b46,0x652d3a],
  pippin:[0x168e91,0xec4738,0x753722,0xffc79a,0x493145],
  skate:[0x7869b4,0xf2aac3,0x804b39,0xffcaa9,0xf8eee2],
  keeper:[0x345c62,0xd4402b,0xdccabb,0xe8a173,0x593524],
  bridge:[0xa85b27,0x2b8180,0x432121,0xedb588,0x614124],
  lantern:[0x3688a7,berry,0x562b28,0xe3a378,0xb4422a]
};
function hat(t,head,role,color,band){
  const crown=t.joint('Hat',head,0,.132,0);
  if(role==='station'||role==='post'){
    t.add(crown,loft([[-.04,.211,.196],[-.024,.256,.237],[.038,.259,.24],[.064,.282,.26],
      [.134,.278,.256],[.16,.195,.179],[.165,.018,.017]],32,3),'felt',color);
    t.ball(crown,'leather',ink,0,-.027,.133,.25,.028,.194,.091);
    t.pole(crown,'felt',role==='station'?0x202a43:0x195044,0,.009,0,.251,.069);
    for(const s of [-1,1]){
      t.ring(crown,'copper',brass,0,.003+s*.027,0,.255,.251,.073);
      t.dot(crown,'copper',brass,s*.188,.003,.182,.017,.018,.013,0,s*.6);
    }
    t.dot(crown,'copper',brass,0,.052,.247,.048,.05,.019);
    t.dot(crown,'felt',color,0,.052,.264,.038,.04,.008);
    for(let i=0;i<4;i++){
      const a=i*PI*.5;
      t.dot(crown,'copper',brass,.014*sin(a),.052+.014*cos(a),.271,.006,.016,.004,0,0,-a);
    }
  }else if(role==='baker'){
    t.pole(crown,'felt',ivory,0,.044,0,.25,.127);
    t.ring(crown,'felt',0xe6cdb0,0,.018,0,.249,.25,.08);
    t.ball(crown,'felt',0xfffbed,0,.168,0,.26,.15,.26);
    for(let i=0;i<10;i++){
      const a=2*PI*i/10;
      t.ball(crown,'felt',i%2?0xfff6e4:ivory,.177*sin(a),.16+.017*sin(a*5.4),.176*cos(a),.112,.143,.112);
    }
  }else if(role==='skate'){
    t.tube(head,'felt',ink,[[-.24,0,0],[-.26,.155,0],[0,.3,0],[.26,.155,0],[.24,0,0]],.022,24);
    for(const s of [-1,1]){
      t.ball(head,'knit',band,s*.258,.003,.011,.077,.119,.11);
      t.ball(head,'felt',ivory,s*.303,.003,.011,.043,.088,.081);
      for(let i=0;i<10;i++)t.dot(head,'felt',ivory,s*.313,.08*cos(i*.628),.011+.08*sin(i*.628),.022,.026,.026);
    }
  }else{
    const cap=role==='keeper'?0xa72928:role==='gift'?berry:color;
    const trim=role==='keeper'?ivory:band;
    t.add(crown,loft([[-.053,.233,.209],[-.01,.269,.254],[.079,.261,.244,.005],
      [.16,.203,.186,.024],[.218,.116,.102,.063],[.255,.034,.026,.119]],36,4,
      (v,a)=>{const k=1+.008*sin(30*a);v.x*=k;v.z*=k;}),'knit',cap);
    t.ring(crown,'knit',trim,0,-.002,0,.256,.237,.425);
    for(let i=0;i<24;i++){
      const a=2*PI*i/24;
      for(const s of [-1,1])t.dot(crown,'felt',ivory,.262*sin(a)+.01*s*cos(a)+.005,.078,
        .244*cos(a)-.01*s*sin(a),.008,.021,.008,0,a,-.61*s);
    }
    if(role==='pippin'){
      for(const s of [-1,1]){
        t.ball(crown,'knit',cap,.198*s,.172,0,.095,.098,.069);
        t.ball(crown,'felt',ivory,.198*s,.172,.042,.066,.069,.037);
        t.ball(crown,'knit',trim,s*.238,-.086,0,.061,.125,.096);
      }
      t.ball(crown,'felt',ivory,0,.139,.177,.068,.047,.024);
      t.dot(crown,'felt',ink,0,.154,.202,.023,.017,.012);
      for(const s of [-1,1])t.dot(crown,'felt',ink,.082*s,.163,.17,.013,.015,.011);
    }else{
      t.ball(crown,'knit',trim,.129,.261,.004,.083,.083,.079);
      for(let i=0;i<11;i++){
        const a=i*2.4;
        t.dot(crown,'felt',i%2?ivory:trim,.129+.053*cos(a),.261+.045*sin(a*3.6),.054*sin(a),.037,.035,.038);
      }
    }
    if(role==='keeper'||role==='lantern'||role==='bridge'){
      for(const s of [-1,1])t.ball(crown,'knit',trim,s*.235,-.092,0,.056,.148,.091);
    }
  }
  return crown;
}

function portrait(t,head,role,hair,skin){
  const eyes=[],senior=role==='station'||role==='keeper';
  t.ball(head,'felt',hair,0,.018,-.045,.255,.248,.217);
  t.ball(head,'felt',skin,0,-.004,.006,.244,.234,.228);
  if(role==='keeper'){
    t.ball(head,'felt',hair,0,-.159,.101,.234,.147,.142);
    for(let i=-3;i<=3;i++)t.ball(head,'felt',ivory,i*.057,-.186+.008*i*i,.167-.005*i*i,.057,.12,.068,0,0,i*.137);
  }
  t.ball(head,'felt',0xef9063,0,-.032,.23,.037,.029,.038);
  const smile=t.joint('Smile',head,0,-.085,0);
  t.tube(smile,'felt',0x873f33,[[-.049,0,.217],[0,-.023,.212],[.049,0,.217]],.006);
  for(const s of [-1,1]){
    t.ball(head,'felt',skin,s*.233,-.019,.006,.039,.055,.043);
    t.ball(head,'felt',0xf08065,s*.152,-.051,.175,.052,.024,.01,0,s*.737);
    for(let i=0;i<3;i++)t.dot(head,'felt',0xb64a3c,s*(.146+.013*i),-.05+.011*(i%2),.191-.012*i,.0036,.0036,.0036);
    t.dot(head,'felt',hair,s*.092,.073,.21,.043,.009,.01,0,s*.373,-.116*s);
    const eye=t.joint('Eye'+s,head,s*.094,.013,.216);
    eyes.push(eye);
    t.ball(eye,'felt',0x321b22,0,0,0,.022,.03,.016);
    t.dot(eye,'glow',ivory,-.006,.011,.014,.0065,.0067,.003);
    t.dot(eye,'felt',0xdb8859,.006,-.011,.015,.004,.003,.003);
    if(senior){
      t.ring(head,'copper',brass,s*.094,.016,.244,.069,.068,.061,0,s*.183);
      t.line(head,'felt',umber,[s*.157,.023,.233],[s*.241,.022,.031],.005);
      t.ball(head,'felt',role==='station'?0xb7a091:ivory,.048*s,-.063,.234,.068,.027,.025,.083,0,-.22*s);
    }
    for(let i=0;i<4;i++){
      t.ball(head,'felt',hair,s*(.18+.019*i),.081-.028*i,.117-.045*i,.049,.077,.058,-.24,0,s*.09);
    }
    if(role==='post'||role==='skate'||role==='child'){
      const braid=t.joint('Plait'+s,head,s*.201,-.062,-.058);
      for(let i=0;i<5;i++)t.dot(braid,'felt',hair,.01*(i%2?1:-1),-.041*i,0,.052-i*.004,.05,.05);
      t.ball(braid,'knit',role==='skate'?0xf589a2:berry,0,-.174,0,.046,.022,.042);
      t.dot(braid,'felt',hair,0,-.222,-.003,.04,.051,.039);
      braid.rotation.z=.346*s;
    }
  }
  if(senior)t.line(head,'copper',brass,[-.029,.021,.25],[.029,.021,.25],.006);
  for(let i=-3;i<=3;i++){
    const a=i*.321;
    t.ball(head,'felt',hair,.206*sin(a),.142+.009*sin(i*3.61),.189*cos(a),.062,.052,.046,-.09,a,-.45);
  }
  if(role==='skate')t.ball(head,'felt',hair,0,.152,-.219,.122,.119,.126);
  return {eyes,smile};
}

function parcel(t,chest){
  const prop=t.joint('Parcel',chest,0,.203,.313);
  t.box(prop,'felt',fir,0,0,0,.335,.213,.263);
  t.box(prop,'felt',0x288068,0,.088,0,.353,.06,.277);
  t.box(prop,'copper',brass,0,0,0,.041,.244,.286);
  t.box(prop,'copper',brass,0,.013,0,.359,.223,.047);
  for(const s of [-1,1]){
    t.ring(prop,'knit',berry,s*.047,.149,0,.056,.022,.086,0,s*.25,s*.41);
    t.line(prop,'knit',berry,[0,.135,0],[s*.079,.02,.143],.009);
  }
  t.dot(prop,'copper',brass,0,.138,.013,.022,.021,.019);
}

function gingerbread(t,chest){
  const tray=t.joint('Tray',chest,0,.188,.327);
  t.box(tray,'leather',umber,0,0,0,.43,.031,.293);
  t.box(tray,'copper',brass,0,.011,0,.424,.016,.287);
  for(let i=-1;i<=1;i++){
    const bun=t.joint('Bun'+i,tray,.121*i,.027,.043);
    t.ball(bun,'felt',ginger,0,.063,0,.057,.053,.02);
    t.ball(bun,'felt',ginger,0,-.015,0,.037,.052,.017);
    for(const s of [-1,1]){
      t.dot(bun,'felt',ink,.022*s,.068,.019,.005,.005,.004);
      t.dot(bun,'felt',ginger,.037*s,.009,0,.032,.016,.016,0,0,.36*s);
      t.dot(bun,'felt',ginger,.021*s,-.059,0,.017,.034,.017,0,0,.42*s);
    }
    for(let j=0;j<2;j++)t.dot(bun,'felt',ivory,0,-.023*j,.018,.005,.005,.004);
    bun.rotation.x=-.893;bun.rotation.z=-.184*i;bun.position.y=.078;
  }
}

function postbag(t,chest){
  t.tube(chest,'leather',umber,[[-.16,.396,0],[-.133,.338,.123],[.01,.226,.181],[.153,.114,.132],[.209,.043,.061]],.021);
  t.tube(chest,'leather',umber,[[-.16,.396,0],[-.133,.338,-.123],[.01,.226,-.181],[.153,.114,-.132],[.209,.043,.061]],.021);
  const bag=t.joint('Satchel',chest,.206,.048,.146);
  bag.rotation.y=.593;
  t.box(bag,'leather',0x7c361b,0,0,0,.205,.186,.11);
  t.box(bag,'leather',0xb7652a,0,.043,.031,.215,.113,.073);
  t.box(bag,'copper',brass,0,-.002,.068,.04,.042,.012);
  t.box(bag,'felt',ivory,0,.111,.015,.166,.107,.013,.05,0,.249);
  t.dot(bag,'enamel',berry,0,.118,.026,.017,.017,.005);
}

function lantern(t,hand){
  const lamp=t.joint('Lamp',hand,0,-.097,.009);
  t.ring(lamp,'copper',brass,0,.039,0,.062,.069,.091,0);
  t.pole(lamp,'glow',0xffb54a,0,-.095,0,.068,.177);
  for(const s of [-1,1]){
    t.pole(lamp,'leather',umber,0,-.095+s*.091,0,.092,.023);
    t.ring(lamp,'copper',brass,0,-.095+s*.086,0,.088,.088,.1);
    for(const k of [-1,1])t.pole(lamp,'copper',brass,s*.052,-.095,k*.052,.006,.189);
  }
  t.ball(lamp,'leather',umber,0,.011,0,.084,.034,.084);
  return lamp;
}

function peaCoat(t,chest,role,color,band){
  const baker=role==='baker';
  t.add(chest,loft([[-.081,.139,.119],[-.066,.222,.18],[.008,.222,.18],
    [.107,.211,.168],[.215,.202,.161],[.311,.21,.16],[.386,.177,.138],[.425,.064,.069]],32,3),
    'felt',color);
  t.ring(chest,'knit',role==='station'?0x223455:ivory,0,-.041,0,.213,.171,.207);
  for(let i=0;i<4;i++){
    const y=.026+i*.078;
    for(const s of [-1,1])t.dot(chest,'copper',brass,s*.062,y,.17-.014*sin(PI*i/4),.017,.016,.012);
  }
  if(baker){
    t.box(chest,'felt',ivory,0,.188,.145,.235,.343,.052);
    t.ring(chest,'felt',ivory,0,.141,0,.209,.165,.146);
    for(const s of [-1,1])t.line(chest,'felt',ivory,[s*.085,.27,.153],[s*.132,.386,.054],.017);
    t.box(chest,'felt',0xf1dcbb,0,.092,.174,.175,.105,.032);
  }
  if(role==='post')postbag(t,chest);
  if(role==='gift')parcel(t,chest);
  if(baker)gingerbread(t,chest);
  // A rolled scarf with a knitted welt and fringed tail.
  t.ball(chest,'knit',band,0,.418,0,.227,.081,.202);
  t.ring(chest,'knit',band,0,.408,0,.216,.196,.262,PI/2+.087,0,.23);
  t.ring(chest,'knit',band===ivory?fir:ivory,0,.428,0,.221,.202,.063,PI/2+.066,0,-.062);
  const tail=t.joint('Muffler',chest,-.139,.408,.132);
  t.box(tail,'knit',band,0,-.126,.012,.092,.246,.051,.048);
  for(let i=0;i<2;i++)t.box(tail,'knit',band===ivory?berry:ivory,0,-.187-.03*i,.009,.094,.013,.053);
  for(let i=-2;i<=2;i++)t.dot(tail,'knit',band,i*.017,-.257,.009,.008,.029,.01);
  return tail;
}

export function resident(kit,role,clayMode=clay){
  if(clayMode)return clayResident(kit,role);
  const [coat,band,hair,skin,boot]=styles[role],t=new Toy(kit,role);
  const skate=role==='skate',carrying=role==='baker'||role==='gift';
  const hips=t.base,feet=[],arms=[],flat=new T.Quaternion(),target=new T.Vector3();
  const lift=skate?.034:0, base=.414+lift;
  hips.position.y=base;
  const chest=t.joint('Chest',hips,0,.046,0);
  const scarf=peaCoat(t,chest,role,coat,band);
  const head=t.joint('Head',chest,0,.656,.011);
  const {eyes,smile}=portrait(t,head,role,hair,skin);
  const cap=hat(t,head,role,coat,band);
  for(const s of [-1,1]){
    const leg=new Chain(t,'Leg'+s,hips,s*.097,0,0,.195,.199);
    const trouser=role==='skate'?0xd5bdd9:role==='keeper'?0x5c3a27:0x34425d;
    t.ball(leg.base,'felt',trouser,0,-.098,0,.083,.158,.089);
    t.ball(leg.hinge,'felt',trouser,0,-.049,0,.075,.102,.079);
    const sole=leg.tip;
    t.ball(leg.hinge,'leather',boot,0,-.14,0,.079,.116,.082);
    t.ring(leg.hinge,'knit',ivory,0,-.087,0,.073,.072,.163);
    t.ball(sole,'leather',boot,0,.002,.033,.081,.067,.127);
    t.box(sole,'leather',ink,0,-.054,.031,.157,.033,.232);
    for(let j=0;j<3;j++)t.line(sole,'felt',ivory,[-.041,.045+j*.016,.11-j*.019],[.041,.045+j*.016,.11-j*.019],.004);
    if(skate){
      for(const z of [-.048,.098])t.box(sole,'copper',brass,0,-.08,z,.017,.038,.023);
      t.box(sole,'copper',ivory,0,-.102,.028,.013,.015,.274);
    }
    feet.push({leg,s,bend:new T.Vector3(.077*s,0,1)});
    const arm=new Chain(t,'Arm'+s,chest,s*.163,.333,0,.207,.185);
    t.ball(arm.base,'felt',coat,0,-.089,0,.083,.158,.085);
    t.ball(arm.hinge,'felt',coat,0,-.056,0,.078,.139,.08);
    t.ring(arm.hinge,'knit',ivory,0,-.125,0,.068,.066,.208);
    t.ball(arm.tip,'knit',band,0,0,.004,.068,.077,.07);
    t.dot(arm.tip,'knit',band,-s*.044,.008,.053,.029,.048,.03,.38);
    const lamp=s===1&&(role==='keeper'||role==='lantern'||role==='bridge')?lantern(t,arm.tip):null;
    arms.push({arm,s,lamp,bend:new T.Vector3(s*.518,-.493,-.564),anchor:new T.Vector3()});
  }
  t.finish();
  const stride=skate?2.97:.63;
  function pose(time,phase,walk,look,near,reply,still,action){
    const a=phase*PI*2,b=still?0:sin(time*2.28),swing=sin(a)*walk;
    const greet=action?(action.wave||0):still?0:Math.max(near*(.61+.39*cos(.945*time)),reply);
    const talk=(action?.talk||0)*(still?.4:.5+.32*sin(16*time)+.18*cos(26*time));
    const nod=action?.nod||0,lean=action?.lean||0,bendDown=action?.bow||0;
    // A shared tap gets a small nod even with both mittens busy.
    const answer=action&&reply?reply*(still?.072:.084+.073*cos(time*7.6)):0;
    const jump=(action?.jump||0)*(still?.3:1);
    const alternating=skate?sin(a):0;
    const bow=(carrying?.116:.064)*greet+bendDown+.079*nod;
    hips.position.y=base+.006*b+walk*(skate?.012:.009)*cos(2*a)-.015*greet-.198*(action?.crouch||0)+jump;
    hips.rotation.set(skate?.071:.018,walk*(skate?-.131*cos(a):.091*sin(a)),skate?.112*alternating:.014*swing);
    chest.rotation.set(bow+.014*b,-.152*swing,.119*lean-.034*swing);
    head.rotation.set(-.04+b*.027+.116*greet*cos(time*6.6)+.206*nod+.069*talk+answer+(action?.pitch||0),
      action?.look??look,.024*b-.134*greet+.104*lean);
    smile.scale.set(1-.39*talk,1+.91*talk,1);
    smile.position.y=-.085+.012*talk;
    eyes[0].scale.y=eyes[1].scale.y=still?1:blink(time);
    cap.rotation.z=role==='station'?-.062:.071+.027*b;
    scarf.rotation.z=-.092-.07*swing-.024*b;
    t.start();
    for(const {leg,s,bend} of feet){
      const q=footAt(phase+(s<0?.5:0),stride,.081);
      const gliding=skate?Math.max(0,s*alternating):0;
      target.set(s*(.102+gliding*.119),.071+lift+(skate?.057*gliding:q.lift)*walk+jump,skate?.071*cos(a)*s:q.reach*walk);
      leg.solve(target,bend,flat);
    }
    for(const {arm,s,lamp,bend,anchor} of arms){
      if(carrying){
        anchor.set(s*(role==='baker'?.18:.161),role==='baker'?.146:.144,.298);
      }else if(skate){
        anchor.set(s*.519,.241+s*.124*alternating+.118*greet,.062);
      }else if(lamp){
        anchor.set(.313,.194+.075*greet,.216+.046*swing);
        lamp.rotation.x=.158*swing+.068*b;
      }else{
        const wave=s<0?greet:0;
        const gesture=s<0?talk*(1-wave):0;
        anchor.set(s*(.265+.128*wave+.037*wave*sin(11*time)+(role==='post'&&s>0?.067:0)),
          .006+.019*cos(a)*walk+wave*.481+.17*gesture,.061+.139*s*cos(a)*walk+.137*wave+.162*gesture);
      }
      chest.updateWorldMatrix(true,false);
      target.copy(anchor).applyMatrix4(chest.matrixWorld).applyMatrix4(t.inv);
      // A snowball and the mittens use the same target, in unscaled root space.
      const hand=action?.hands?.[s<0?0:1];
      if(hand)target.lerp(anchor.fromArray(hand),hand[3]??1);
      arm.solve(target,bend,flat);
    }
  }
  return {root:t.root,rig:t,pose,feet,stride};
}
