import {curve,cord,drift,snowLine} from './sculpt.js';
import {pedestal,lantern,pinetree,bow} from './trim.js';
import {garden,sprig} from './botanical.js';
import {pi,tau,turned} from '../corner/craft.js';
const snow=0xfffafa,ice=0xd5f1ff,pine=0x154b3c,red=0xc52b22,wine=0x8c2332,
  ink=0x302634,wood=0x854327,bark=0x542f22,gold=0xf6b13a,cream=0xffe3a5;
const sides=[-1,1],{sin,cos}=Math;
const scarf=turned([[.263,-.098],[.322,-.116],[.396,-.105],[.421,-.069],[.411,-.011],[.423,.034],[.411,.081],[.388,.109],[.328,.106],[.284,.08]]);
const hat=turned([[0,-.003],[.412,-.008],[.437,.008],[.451,.032],[.438,.064],[.307,.069],[.289,.103],[.312,.315],[.297,.341],[0,.338]],42);
const baubles=[0xff4125,0xffc53c,0x2cd3b8,0xff6686,0x73a9ff];
function pole(b,x,y,z,h,r,c=wood,mat='post'){b.put('pole',mat,c,x,y,z,r,h,r);}
function star(b,x,y,z,r,c=gold){
  for(let j=0;j<5;j++){
    const a=tau*j/5;
    b.put('cone','glow',c,x+sin(a)*r*.42,y+cos(a)*r*.42,z,r*.36,r*1.18,r*.25,0,0,-a);
  }
}
function lamps([b,m,t,l],kind,coarse){
  if(kind==='avenue'||kind==='lantern'){
    const tall=kind==='avenue';
    pedestal(b,0,0,tall?1:.86);
    if(tall){
      pole(m,0,1.49,0,2.72,.079,pine,'enamel');
      for(const y of [.32,.62,1.82,2.29,2.92])pole(m,0,y,0,.09,.139,gold,'copper');
      m.dot('copper',gold,0,3,0,.146,.167,.146);
      for(const s of sides){
        cord(m,'enamel',pine,[[0,1.723,0],[s*.154,2.009,0],[s*.501,2.13,0],[s*.606,2.27,0]],.043);
        cord(m,'copper',gold,[[s*.11,2.061,0],[s*.206,2.147,0],[s*.259,2.097,0],[s*.228,2.083,0]],.016);
        m.box('enamel',pine,s*.34,2.26,0,.78,.11,.11);
        lantern(t,l,s*.636,2.609,0);
        snowLine(t,curve([[s*.035,2.325,0],[s*.22,2.358,0],[s*.445,2.337,0]]),.081,.061,s);
        if(s>0){bow(m,0,1.85,.124,1.28);sprig(t,0,1.91,.218,.754);}
      }
    }else{
      lantern(t,l,0,.584,0);
      m.put('ring','copper',gold,0,1.028,0,.2,.19,.16);
    }
    l.put('disk','spill',0xffa431,0,.06,0,tall?6.3:3.4,1,tall?5:3.4);
    return;
  }
  if(kind==='starTree'){
    pinetree([b,m,t,l],true,coarse);
    star(l,0,3.786,0,.34);l.put('disk','spill',gold,0,.05,0,4.9,1,4.9);
    return;
  }
  for(const x of [-2,2]){
    pedestal(b,x,0,.846);
    pole(m,x,1.61,0,3,.068);
    for(const y of [.4,2.79,3.03])pole(m,x,y,0,.081,.114,gold,'copper');
    t.dot('snow',snow,x,3.157,0,.141,.106,.141);
    bow(m,x,2.774,.078,.832);
    sprig(t,x,2.816,.141,.581);
    for(let j=0;j<3;j++){
      const y=1.418+j*.133;
      cord(m,'knit',j===1?cream:red,[[x-.062,y,0],[x,y+.067,.069],[x+.062,y+.133,0],[x,y+.201,-.065],[x-.064,y+.258,0]],.023,14);
    }
    l.put('disk','spill',gold,x*.65,.057,0,3.4,1,2.75);
  }
  const spot=j=>[-2+j/3,2.54+.46*((j-6)/6)**2,0];
  for(let j=1;j<=12;j++){
    const [x,y,z]=spot(j);
    m.stick('enamel',pine,spot(j-1),spot(j),.023);
    if(j===12)continue;
    const c=kind==='rainbow'?baubles[j%5]:gold;
    m.stick('copper',bark,[x,y,z],[x,y-.121,z],.023);
    if(kind==='festoon'&&j%3===0)star(l,x,y-.208,z,.178);
    else{
      m.put('pole','copper',gold,x,y-.113,z,.053,.065,.053);
      l.ball('glow',c,x,y-.222,z,.087,.091,.087);
      t.dot('plain',snow,x-.038,y-.186,z+.065,.015,.023,.013);
      l.put('disk','spill',c,x,y-.226,z+.091,.578,1,.578,pi/2);
    }
  }
}
function winter([b,m,t,l],kind){
  if(kind==='snowman'){
    b.ball('snow',snow,0,.493,0,.645,.562,.61);
    m.ball('snow',snow,0,1.105,0,.488,.465,.463);
    for(const [y,z] of [[.412,.606],[.677,.579],[.91,.423]]){
      m.put('pole','post',ink,0,y,z,.055,.033,.055,pi/2);
      m.put('ring','enamel',bark,0,y,z+.018,.045,.045,.054);
      for(const s of sides)m.dot('felt',cream,s*.014,y,z+.019,.006,.011,.007);
    }
    drift(b,-.282,.062,.184,.438,.088,.399,1);
    t.ball('snow',snow,0,1.71,0,.403,.414,.398);
    t.put(scarf,'knit',red,0,1.414,0,1,1,1);
    for(const s of sides){
      t.put('ring','knit',cream,0,1.414+s*.068,0,.415,.415,.078,pi/2,0,0);
      t.dot('enamel',ink,.145*s,1.76,.368,.038,.047,.033);
      t.dot('plain',snow,.145*s-.008,1.779,.397,.01,.012,.008);
      t.dot('felt',0xff997a,.222*s,1.666,.327,.058,.032,.025);
      const p=[[s*.34,1.11,0],[s*.636,1.209,.04],[s*.79,1.361,.022],[s*.974,1.458,.035]];
      cord(m,'post',bark,p,v=>.054-.033*v);
      cord(m,'post',wood,[p[1],[s*.727,1.386,.04],[s*.704,1.537,.021]],v=>.038-.021*v);
      cord(m,'post',wood,[p[2],[s*.892,1.318,.028],[s*.961,1.352,.056]],v=>.028-.017*v);
      snowLine(t,curve([p[1],[s*.814,1.39,.028],[s*.938,1.464,.033]]),.043,.028,s,10);
    }
    t.ball('knit',wine,.266,1.361,.301,.131,.116,.146);
    t.box('knit',red,.336,1.105,.391,.216,.472,.099,-.136,.288,.195);
    for(const y of [.914,.954])t.box('knit',cream,.381,y,.458,.205,.021,.018,-.146,.292,.197);
    for(let i=0;i<8;i++){
      const x=.287+.028*i;
      cord(t,'knit',i%4?red:cream,[[x,.907,.444-.008*i],[x+.021,.829,.454-.008*i],[x+.017,.78+.009*(i%3),.451-.008*i]],.012,5,5);
    }
    for(let j=-2;j<=2;j++)t.dot('plain',ink,j*.041,1.562+.009*j*j,.368,.016,.016,.014);
    t.put('cone','enamel',0xf97516,0,1.679,.488,.064,.298,.064,pi/2);
    for(let j=0;j<4;j++)t.put('ring','felt',0xdb5711,0,1.678,.429+j*.046,.048-j*.01,.048-j*.01,.034);
    t.put(hat,'felt',wine,0,1.966,0,1,1,1,0,0,.065);
    t.put('pole','knit',pine,-.01,2.082,0,.306,.081,.306,0,0,.065);
    for(const y of [2.041,2.123])t.put('ring','copper',gold,-.01,y,0,.309,.309,.045,pi/2,-.065);
    drift(t,-.019,2.312,.008,.323,.074,.299,1.33);
    drift(t,-.298,2.017,.123,.114,.046,.104,2);
    sprig(t,-.162,2.087,.269,.72);
  }else if(kind==='bunny'){
    b.ball('snow',snow,0,.297,0,.45,.357,.429);
    m.ball('snow',snow,0,.676,.135,.328,.279,.303);
    for(const s of sides){
      t.ball('snow',snow,s*.156,1.011,.116,.099,.271,.102,-.13,0,-s*.34);
      t.dot('felt',0xfba195,s*.161,1.036,.209,.048,.167,.051,-.13,0,-s*.34);
      m.dot('enamel',ink,s*.131,.697,.414,.029,.042,.038);
      m.dot('plain',snow,s*.131-.008,.713,.447,.008,.011,.009);
      m.dot('felt',0xff9787,s*.19,.634,.378,.045,.024,.028);
      m.dot('snow',snow,s*.054,.616,.436,.067,.047,.045);
      for(let i=0;i<3;i++)t.dot('felt',0xf7aba4,s*.285+(i-1)*.059,.136,.461,.019,.024,.013);
      m.ball('snow',snow,s*.187,.345,.374,.087,.112,.095,.22,0,-s*.38);
      b.dot('snow',snow,s*.29,.127,.282,.181,.127,.195);
    }
    m.dot('felt',red,0,.659,.468,.049,.027,.028);
    m.put(scarf,'knit',pine,0,.485,.073,.811,.712,.822);
    bow(m,.135,.471,.389,.408);
    b.ball('snow',snow,0,.249,-.41,.157,.153,.145);
  }else if(kind==='sled'){
    for(const s of sides){
      const z=.489*s;
      b.box('enamel',wine,0,.093,z,2.13,.102,.105);
      cord(b,'enamel',wine,[[.91,.093,z],[1.127,.121,z],[1.207,.267,z],[1.17,.421,z],[1.012,.489,z]],.053,16,9);
      b.box('copper',gold,0,.052,z,2.117,.018,.114);
      m.box('wood',wood,0,.388,z,1.921,.092,.091);
      for(const x of [-.82,.77])for(const y of [.167,.391,.476])b.dot('copper',gold,x,y,z+s*.081,.033,.033,.024);
      cord(b,'wood',bark,[[.793,.198,z],[.563,.367,z],[.227,.399,z]],.032);
      cord(b,'wood',bark,[[-.827,.211,z],[-.565,.364,z],[-.24,.399,z]],.032);
      for(const x of [-.82,.77])b.box('wood',wood,x,.292,z,.11,.37,.111);
      m.box('enamel',red,-.969,.65,z,.105,.626,.099);
    }
    for(let j=-2;j<=2;j++)m.box('wood',j%2?0xdf9942:0xbf6b35,0,.473,j*.252,2.112,.123,.225);
    t.box('wood',red,-.956,.855,0,.147,.227,1.21);
    snowLine(t,curve([[-.956,.979,-.639],[-.956,.991,0],[-.956,.979,.639]]),.096,.064,2);
    for(const s of sides){
      m.box('wood',wood,s*.789,.412,0,.125,.102,1.215);
      for(let j=-2;j<=2;j++)m.dot('copper',gold,s*.785,.536,j*.252,.026,.014,.027);
    }
    cord(t,'knit',cream,[[1.16,.36,-.485],[1.207,.269,-.327],[1.227,.204,0],[1.207,.269,.327],[1.16,.36,.485]],.027,15);
    sprig(t,-.957,.822,.612,.854);
  }else{
    for(let j=0;j<5;j++){
      const y=.187+j*.342,r=1.312*Math.sqrt(1-(y/1.83)**2),n=18-j*2;
      for(let k=0;k<n;k++){
        const a=(k+(j%2)*.5)*tau/n;
        m.box('snow',(k+j)%3?ice:snow,r*sin(a),y,r*cos(a),r*tau/n,.348,.337,0,a);
      }
    }
    drift(t,0,1.699,0,.822,.212,.808,1,28);
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      drift(b,1.33*cos(a),.054,1.33*sin(a),.323,.097+.052*cos(i*4),.286,i,10);
    }
    b.ball('felt',0x21395d,0,.142,1.437,.488,.797,.082);
    b.ball('glass',0xffdfb4,0,.139,1.487,.372,.616,.051);
    for(const x of [-.125,.125])t.box('wood',wood,x,.321,1.544,.029,.701,.033);
    t.box('wood',wood,0,.411,1.544,.678,.035,.035);
    for(let j=0;j<9;j++){
      const a=j*pi/8;t.box('snow',snow,.59*cos(a),.142+.86*sin(a),1.475,.32,.27,.34,0,0,a);
    }
    sprig(t,0,1.001,1.653,.971);
    l.put('disk','spill',gold,0,.045,1.5,1.6,1,1.26);
  }
}
function street([b,m,t],kind){
  if(kind==='fence'){
    for(const y of [.28,.755])b.box('wood',0xebc99b,0,y,-.071,2.46,.125,.125);
    for(let i=-3;i<=3;i++){
      const x=i*.368,h=i%3?.895:1.046;
      m.box('wood',0xfff2d2,x,h*.51,0,.211,h,.116);
      t.box('wood',bark,x,h,.003,.245,.072,.145);
      drift(t,x,h+.051,0,.143,.077,.109,i,13);
      drift(b,x,.047,-.019,.218,.095,.147,i,10);
      for(const y of [.28,.755])t.dot('copper',wood,x,y,.061,.027,.027,.02);
    }
    const line=curve([[-1.108,.962,.079],[-.551,.731,.108],[0,.958,.08],[.551,.731,.108],[1.108,.962,.079]]);
    cord(t,'knit',pine,[[-1.108,.962,.079],[-.551,.731,.108],[0,.958,.08],[.551,.731,.108],[1.108,.962,.079]],.031,22);
    for(let j=0;j<=10;j++){
      const pos=line(j/10);
      t.dot('enamel',j%3?red:gold,pos.x,pos.y-.037,pos.z+.028,.039,.043,.041);
    }
    sprig(t,0,.909,.122,.737);
    return;
  }
  pedestal(b,0,0,.877);pole(b,0,.827,0,1.447,.092);
  if(kind==='mailbox'){
    pole(m,0,.904,0,1.34,.408,red,'enamel');
    const bottom=turned([[0,.021],[.462,.021],[.471,.102],[.428,.137],[.414,.203]]);
    b.put(bottom,'enamel',pine,0,0,0,1,1,1);
    for(const y of [.141,.286,1.463,1.571])m.put('ring','copper',gold,0,y,0,.418,.418,.104,pi/2);
    for(const side of sides){
      const x=.224*side;
      m.put('pole','copper',gold,x,.904,.341,.014,.976,.014);
      for(const y of [.434,1.186])m.dot('copper',gold,x,y,.349,.03,.031,.028);
    }
    for(const y of [.423,1.198])t.put('ring','enamel',wine,0,y,0,.409,.408,.102,pi/2);
    t.put('ring','copper',gold,0,.603,.412,.059,.059,.126);
    sprig(t,0,1.51,.428,.79);
    for(const y of [.236,1.538])pole(t,0,y,0,.104,.451,wine,'enamel');
    drift(t,0,1.613,0,.468,.188,.464,4,30);
    t.box('plain',bark,0,1.287,.396,.479,.106,.053);
    t.box('copper',gold,0,1.395,.403,.527,.064,.156);
    t.box('plain',cream,0,.859,.406,.361,.211,.039);
    for(const s of sides)t.stick('post',red,[0,.846,.431],[s*.159,.938,.431],.015);
  }else if(kind==='signpost'){
    pole(m,0,1.85,0,.87,.094);
    for(const y of [.489,1.17,1.334,2.22])pole(m,0,y,0,.044,.118,gold,'copper');
    sprig(t,0,1.238,.102,.927);
    t.dot('snow',snow,0,2.295,0,.141,.098,.152);
    for(const s of sides){
      const y=1.69+.269*s,c=s>0?pine:red;
      m.box('wood',c,s*.14,y,.104,1.31,.381,.115);
      m.box('wood',c,s*.774,y,.104,.289,.289,.118,0,0,pi/4);
      snowLine(m,curve([[s*-.533,y+.207,.107],[s*.19,y+.216,.107],[s*.785,y+.202,.107]]),.081,.058,y,24);
      for(const j of sides){
        m.box('copper',gold,s*.121,y+j*.144,.166,1.159,.011,.009);
        m.dot('copper',gold,-s*.429,y+j*.084,.167,.019,.019,.012);
      }
      m.box('plain',cream,s*.181,y,.173,.612,.048,.021);
      for(const k of sides)m.stick('plain',cream,[s*.63,y,.176],[s*.462,y+k*.107,.176],.025);
    }
  }else{
    m.box('wood',wood,0,1.316,0,1.16,.123,.831);
    m.box('wood',0xd58c43,0,1.564,0,.774,.612,.591);
    t.dot('plain',ink,0,1.658,.294,.131,.129,.024);
    m.stick('post',wood,[0,1.462,.231],[0,1.462,.457],.043);
    for(const s of sides){
      t.box('wood',red,s*.228,1.98,0,.636,.132,.792,0,0,-s*.54);
      t.box('snow',snow,s*.228,2.055,0,.643,.11,.8,0,0,-s*.54);
      snowLine(t,curve([[0,2.189,.389],[s*.284,2.031,.382],[s*.514,1.906,.385]]),.072,.066,s,11);
      m.stick('wood',wood,[0,.897,0],[.446*s,1.259,0],.042);
      m.box('copper',gold,s*.413,1.337,.423,.137,.067,.039);
    }
  }
}
export function decoration(layers,kind,coarse){
  if(['avenue','festoon','rainbow','lantern','starTree'].includes(kind))lamps(layers,kind,coarse);
  else if(['roses','snowdrop','planter','holly'].includes(kind))garden(layers,kind,coarse);
  else if(['snowman','bunny','sled','igloo'].includes(kind))winter(layers,kind);
  else street(layers,kind);
}
