import {Animal,eyes,beat,cream,white,gold,pine,red,chocolate} from './animal.js';

const {PI,sin,cos}=Math;
const milk=0xfff9f3,lavender=0xdde4fa;

function hare(t){
  const body=t.base;
  body.position.y=.184;
  const head=t.joint('Skull',body,0,.222,.143),ears=[],front=[],back=[];
  const tail=t.joint('Puff',body,0,.057,-.206);
  t.egg(body,lavender,0,.012,-.036,.178,.184,.215);
  t.egg(body,milk,0,.015,.078,.153,.176,.153);
  t.egg(tail,white,0,0,-.041,.092,.093,.086);
  t.egg(body,0x207678,0,.107,.108,.185,.057,.155);
  t.egg(body,0x35a6a1,0,.139,.107,.193,.055,.159);
  const tie=t.joint('Tie',body,-.152,.129,.189);
  t.egg(tie,0x239494,-.046,-.058,0,.04,.092,.026,.21,0,-.51);
  for(let j=0;j<3;j++)t.bead(tie,cream,-.067-.017*j,-.144+.012*j,-.018,.012,.024,.015,0,0,-.51);
  // A tiny clay carrot brooch and three broad leaves.
  t.egg(body,0xff8224,.039,.082,.258,.027,.061,.027,.02,0,-.31);
  for(let j=-1;j<=1;j++)t.bead(body,pine,.053+.013*j,.146,.255,.009,.029,.012,0,0,-.36-j*.57);
  t.egg(head,milk,0,.011,0,.225,.19,.186);
  t.egg(head,white,0,-.044,.055,.206,.127,.136);
  const face=eyes(t,head,{x:.094,y:.022,z:.168,r:.048,iris:0x924933,brow:0xa9583e,seed:.35});
  const mouth=t.joint('Smile',head,0,-.059,.186);
  t.egg(mouth,chocolate,0,-.014,0,.043,.034,.019);
  t.egg(mouth,0xff8483,0,-.028,.016,.025,.015,.007);
  const nose=t.joint('Nose',head,0,-.032,.207);
  t.egg(nose,0xea7371,0,0,.012,.027,.019,.014);
  t.glint(nose,-.009,.007,.024,.004);
  for(const s of [-1,1]){
    t.egg(head,white,s*.036,-.044,.179,.054,.032,.033,0,0,s*.191);
    for(let j=-1;j<=1;j++)t.cord(head,0xd5977a,[[s*.111,-.067+.01*j,.151],
      [s*.174,-.061+.019*j,.139],[s*.236,-.067+.034*j,.108]],.0021);
    const ear=t.joint('Ear'+s,head,.081*s,.142,-.025);
    ears.push(ear);
    t.egg(ear,milk,0,.128,0,.068,.197,.06);
    t.egg(ear,0xf69c9a,0,.132,.027,.046,.157,.042);
    t.egg(ear,0xffc8ae,-.007,.164,.059,.02,.099,.013);
    if(s<0)t.holly(ear,0,.057,.074,.043);
    const paw=t.joint('Paw'+s+'true',body,s*.106,.061,.131);
    front.push(paw);
    t.egg(paw,milk,0,-.084,.028,.057,.109,.061,-.368);
    t.egg(paw,white,0,-.141,.069,.062,.07,.066);
    t.bead(paw,0xfaaba5,0,-.186,.085,.039,.021,.037);
    const heel=t.joint('Paw'+s+'false',body,s*.14,-.044,-.068);
    back.push(heel);
    t.egg(heel,lavender,0,-.012,-.029,.089,.13,.129);
    t.egg(heel,white,0,-.096,.038,.085,.047,.145);
    for(let j=-1;j<=1;j++)t.bead(heel,milk,j*.031,-.099,.143,.034,.039,.048);
  }
  for(let i=-1;i<=1;i++)t.egg(head,white,i*.03,.176,.052,.035,.054,.047,-.26,0,.34+.63*i);
  t.finish();
  return (u,phase,walk,look,near,tap)=>{
    const air=sin(2*PI*phase),perk=beat(u+.3,1.44)**7;
    const wash=beat(u+1.421,.774)**12*(1-walk)*(1-tap);
    body.rotation.x=-.251*air;
    head.rotation.set(.047*sin(3.5*u)-.113*near+.174*wash,look,.217*tap+.096*perk);
    nose.position.y=-.032+.005*sin(u*16.73);
    mouth.scale.y=.56+.32*tap+.17*near+.082*sin(8*u);
    tail.rotation.x=.418*sin(u*8.01)+.29*walk;
    tie.rotation.z=.223*walk+.163*sin(2.81*u);
    face(u,look,Math.max(tap,wash),Math.max(near,walk));
    for(let i=0;i<2;i++){
      const s=i?1:-1;
      ears[i].rotation.set(-.175+.059*sin(u*3.14+i)-.72*walk+.27*tap,.173*s,
        -s*(.27+.17*i+.114*sin(2.21*u+i)+.24*tap+.59*perk*i));
      front[i].rotation.set(-.41*air-(1.08+.16*sin(9*u+i))*tap-.93*wash,0,
        s*(.058+.138*sin(u*7.52+i)*tap-.28*wash));
      back[i].rotation.x=.58*air;
    }
  };
}

const birds={
  'robin-station':{coat:0x654437,wing:0x433341,rust:0xe25721,offset:1,rate:2.15},
  'robin-bakery':{coat:0xb36632,wing:0x893f24,rust:0xff7836,offset:2,rate:3.18},
  'robin-lake':{coat:0x495977,wing:0x354369,rust:0xdc4534,offset:3,rate:1.61},
  'robin-plaza':{coat:0x854128,wing:0x512b33,rust:0xea4527,offset:4,rate:2.86}
};
function crest(t,head,role){
  const trim=t.joint('Crest',head,0,.09,-.009);
  if(role==='robin-station'){
    t.egg(trim,0x234667,0,.03,0,.099,.049,.096);
    t.egg(trim,0x172f45,0,.01,.047,.108,.017,.097,.142);
    t.star(trim,0,.039,.092,.023);
  }else if(role==='robin-bakery'){
    t.egg(trim,cream,0,.027,0,.089,.048,.087);
    for(let j=-1;j<=1;j++)
      t.egg(trim,white,j*.051,.081-.022*j*j,0,.057,.056,.083);
    t.egg(trim,0xffb13d,0,.023,0,.089,.012,.089);
  }else if(role==='robin-lake'){
    t.cord(trim,0x433d9e,[[-.138,-.086,0],[-.116,.014,.002],[0,.061,0],[.116,.014,.002],[.138,-.086,0]],.019,16);
    for(const s of [-1,1]){
      t.egg(trim,0x8b80ed,s*.137,-.076,-.017,.041,.06,.062);
      t.egg(trim,0xe6c6ff,s*.154,-.076,.012,.027,.047,.044);
    }
  }else{
    t.egg(trim,red,.021,.038,0,.1,.079,.099,0,0,-.274);
    t.egg(trim,red,.079,.071,-.015,.074,.035,.067,0,0,-.453);
    t.egg(trim,white,0,.008,0,.121,.036,.119);
    t.egg(trim,white,.138,.03,-.038,.039,.04,.04);
    t.holly(trim,-.055,.031,.108,.024);
  }
  return trim;
}

function robin(t,role){
  const {coat,wing,rust,offset,rate}=birds[role];
  const body=t.base,wings=[],feet=[];
  body.position.y=.145;
  const head=t.joint('Head',body,0,.122,.059);
  const tail=t.joint('Fan',body,0,.005,-.132);
  t.egg(body,coat,0,.001,-.021,.131,.121,.166,-.214);
  t.egg(body,cream,0,-.027,.043,.117,.105,.127);
  t.egg(body,rust,0,.014,.089,.106,.104,.099);
  t.egg(head,coat,0,.013,-.006,.138,.124,.128);
  t.egg(head,rust,0,-.02,.042,.131,.096,.102);
  const trim=crest(t,head,role);
  const face=eyes(t,head,{x:.061,y:.005,z:.122,r:.0295,angle:.494,brow:cream,cheek:0xffa572,
    seed:offset*.71,blush:.364});
  const bill=t.joint('Lower bill',head,0,-.03,.137);
  t.egg(head,0xffb51b,0,-.024,.16,.033,.017,.046,.153);
  t.egg(bill,0x8c3432,0,-.003,.025,.025,.009,.035,.126);
  t.egg(bill,0xff8e17,0,-.009,.021,.029,.012,.04,.193);
  for(let i=-1;i<=1;i++){
    t.egg(tail,i?wing:coat,.029*i,.014,-.077,.033,.024,.11,.20,-.194*i);
    t.bead(body,0xffad68,.031*i,-.03+.009*i*i,.172,.011,.019,.011,.582,0,i*.476);
  }
  for(const s of [-1,1]){
    const foot=t.joint('Toe'+s,null,s*.047,.007,.014);
    feet.push(foot);
    t.cord(foot,0xaa572e,[[0,0,0],[0,.046,-.003],[0,.068,-.021]],.008);
    for(const j of [-1,1])t.cord(foot,0xe88928,[[0,0,0],[j*.012,0,.024],[j*.018,0,.043]],.006);
    const flap=t.joint('Wing'+s,body,s*.105,.061,.008);
    wings.push(flap);
    t.egg(flap,wing,s*.031,-.051,-.052,.045,.082,.134,.516);
    for(let j=0;j<3;j++){
      t.egg(flap,j===1?coat:wing,s*(.047+j*.008),-.092+.029*j,-.094,.026,.035,.113,.24+j*.173);
      t.bead(flap,cream,s*(.071+j*.008),-.081+.022*j,-.034,.012,.014,.023,.323);
    }
  }
  t.finish();
  return (u,phase,walk,look,near,tap)=>{
    const song=beat(u,rate*.52)**9,peck=beat(u+offset,rate)**10*(1-walk)*(1-tap);
    const chirp=Math.max(tap,song)*(.3+.7*beat(u,15+offset*1.84));
    const listen=beat(u+offset,rate*.7)**4;
    body.rotation.x=-.228*walk+.028*sin(4.38*u)+.324*peck;
    body.position.y=.145+.007*sin(4.38*u)+.021*chirp;
    bill.rotation.x=chirp*.812;
    head.rotation.set(.274*peck-.207*chirp,look+.144*sin(3.92*u),.104*listen+(offset%2?1:-1)*.306*tap);
    tail.rotation.x=.231*sin(6.82*u)+.38*peck;
    trim.rotation.z=.065*sin(3.4*u+offset)+.067*chirp;
    face(u,look,tap*(.69+.31*sin(u*6.12)),Math.max(near,chirp),chirp>.71?'sing':null);
    for(let i=0;i<2;i++){
      const s=i?1:-1,fly=Math.max(walk,tap*.8,song*.34);
      wings[i].rotation.set(.216*fly,-s*fly*1.17,s*fly*(.538+.94*sin(u*(29+offset))));
      feet[i].position.y=.007+walk*.051;feet[i].rotation.x=.751*walk;
    }
  };
}

export function clayCritter(kit,r){
  const t=new Animal(kit,r.name);
  const pose=r.role==='hare'?hare(t):robin(t,r.role);
  return {root:t.root,rig:t,feet:[],pose,stride:1,get expression(){return t.expression;}};
}
