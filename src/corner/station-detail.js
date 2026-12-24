import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {workshop,group,seeded,v,tau,pi,turned} from './craft.js';
import {cap} from './joinery.js';
import {strand} from './atelier.js';
import {loft} from './rig.js';
import {noel} from '../advent/enabled.js';
import {stationPorch} from '../noel/facade.js';
import {pavilion} from './score.js';

const {sin,cos}=Math;
const white=0xfffcff,oak=0xa45629,honey=0xe2984a,edge=0x663018,brass=0xffc975,iron=0x45323a;
const leaf=loft([[-.067,0],[-.044,.026,.008],[-.011,.037,.009],[.012,.036,.008],[.049,.019,.006],[.077,0]],
  16,2,(p,a,t)=>{p.z+=.022*t*t+.004*cos(3*a);});
const bead=new T.SphereGeometry(1,21,14);
const button=new T.CylinderGeometry(1,1,1,24);
const tie=new T.TorusGeometry(1,.074,10,38);
const edgeRail=new RoundedBoxGeometry(2.42,.029,.024,3,.009);
const seal=new RoundedBoxGeometry(.09,.066,.023,3,.009);
const disc=new T.CircleGeometry(1,24);
const unit=[0,0,0,1,1,1];

// Raised winter boxwood leaves, branching red currants and little clumps
// of snow. Positions follow the sill so nothing floats past the window.
export function greenery(b,x,y,z,width,seed){
  const rand=seeded(seed);
  b.box('wood',0x74311c,x,y-.14,z-.08,width+.051,.179,.27);
  b.box('wood',0x9b4e2d,x,y-.058,z-.08,width+.081,.038,.298);
  for(const s of [-1,1]){
    b.box('post',edge,x+s*width*.373,y-.206,z-.097,.092,.201,.191);
    b.put(button,'copper',brass,x+s*width*.373,y-.198,z+.074,.015,.024,.015,pi/2);
  }
  const qty=Math.round(width/.089);
  for(let i=0;i<qty;i++){
    const u=(i+.5)/qty,x0=x+width*(u-.5),y0=y+.027*sin(3.5*i)-.031*rand(),z0=z+.014*cos(1.79*i);
    for(let k=0;k<7;k++){
      const angle=tau*(k/7+.216*rand()),size=.72+.67*rand();
      const a=x0+.048*cos(angle),h=y0+.078*sin(angle),d=z0+.057+rand()*.044;
      b.put(leaf,'felt',[0x356335,0x729348,0x365d30,0x224d32][(i+k)%4],a,h,d,size,size*1.17,size,
        -.37-rand()*.54,angle*.37,angle-pi/2);
    }
    if(rand()<.65)for(let j=0;j<4;j++){
      const a=x0+.049*cos(j*2.65),h=y0+.027+.039*sin(j*2.65),d=z0+.129+(j%2)*.028;
      const r=.025+.014*rand();
      b.put(bead,'enamel',j%2?0xa51218:0xe53728,a,h,d,r,r*.98,r);
      b.put(button,'leather',0x7c321f,a,h+.003,d+r,.004,.009,.004,pi/2);
    }
    if(rand()>.28){
      b.put(bead,'snow',white,x0,y0+.101,z0+.075,.083+.053*rand(),.048+rand()*.039,.097);
      b.put(bead,'snow',white,x0+.035,y0+.074,z0+.133,.038,.044,.051);
    }
  }
}

function suitcase(b,x,y,z,k){
  const part=(shape,m,c,u,h,d,w,r,l,rx=0,ry=0,rz=0)=>b.put(shape,m,c,x+u*k,y+h*k,z+d*k,w*k,r*k,l*k,rx,ry,rz);
  for(const s of [-1,1]){
    // A rolled seam on the lid, tonally varied leather, and actual metal
    // corners on all three visible sides of each trunk.
    part('pillow','leather',0x6f341c,0,.045,.305*s,.836,.017,.022);
    part('pillow','leather',0x9f542f,s*.432,.045,0,.021,.019,.542);
    part('pillow','leather',0x74341b,s*.434,-.024,0,.014,.359,.431);
    for(let j=-5;j<=5;j++){
      part(bead,'plain',0xeab17b,s*.286,j*.038,.314,.0023,.0092,.0025);
      part(bead,'plain',0xde9a5e,s*.445,j*.035,.172,.002,.008,.0022);
      part(bead,'plain',0xda9d65,s*.445,j*.035,-.172,.002,.008,.0022);
    }
    for(const t of [-1,1]){
      part('pillow','copper',0xe1964c,s*.418,t*.19,.249,.042,.082,.114);
      part('pillow','copper',0xe9aa53,s*.418,t*.19,-.249,.042,.082,.114);
      part('pillow','copper',0xd5954d,s*.39,t*.19,-.292,.092,.083,.031);
      for(const d of [-1,1]){
        part(bead,'copper',0xffd28b,s*.442,t*.188,d*.231,.006,.012,.012);
        part(bead,'copper',0xaa6738,s*(.368+.033*(d+1)/2),t*.19,.321,.007,.008,.006);
      }
      part(bead,'copper',brass,s*.291,t*.098,.323,.007,.007,.006);
    }
    part(seal,'leather',0x4d2519,s*.27,.057,.335,1,1,1);
    part('pillow','copper',0xf5b963,s*.27,.051,.353,.012,.052,.014);
    part('pillow','leather',edge,s*.27,-.028,.324,.053,.1,.022);
    part(bead,'copper',brass,s*.27,-.045,.336,.008,.009,.008);
    part('pillow','copper',brass,s*.44,.018,0,.019,.034,.225);
    part('pillow','leather',0x643119,s*.464,.015,0,.036,.043,.172);
  }
  part('pillow','leather',0xaf6c40,-.15,-.067,.304,.111,.136,.013,0,0,-.21);
  part('pillow','plain',0xf5dc9f,-.15,-.066,.312,.093,.112,.007,0,0,-.21);
  part(disc,'plain',0x8b3c28,-.152,-.05,.317,.026,.026,.026,0,0,-.21);
  for(let i=0;i<2;i++)part('pillow','leather',0xba8a54,-.141,-.092-i*.012,.318,.059,.003,.002,0,0,-.21);
  for(let i=-3;i<=3;i++){
    const y0=.226+.012*sin(i*6.3);
    part(bead,'snow',white,.112*i,y0,.245,.107,.042+.019*cos(i*2.62),.073);
  }
}
export function stationDetail(scene,kit){
  const b=workshop(scene,kit,true),seed=seeded(843);
  if(noel)stationPorch(b,pavilion.x,pavilion.z+pavilion.d/2);
  for(const [u,y,v,k] of [[21.643,.293,121.102,1],[21.688,.703,121.062,.75]])suitcase(b,u,y,v,k);
  for(const [x,z,w,d] of [[21.64,121.03,1.94,1.56],[23.546,121.039,3.99,1.56],
    [24.15,122.024,.72,.72],[24.15,125.327,.73,.73]]){
    b.put('disk','shadow',0x402d38,x,.064,z,w,1,d);
  }
  for(const s of [-1,1]){
    const x=23.55+s*.952;
    b.put(cap,'snow',white,x,.851,121.066,.618,.102,.143,0,pi/2);
    b.box('wood',0x71311a,x,.423,121.076,.108,.094,.618);
    b.box('wood',0x783e25,x,.408,121.276,.154,.156,.126);
    for(const d of [-1,1]){
      const z=121.031+.23*d;
      b.put(button,'copper',0xa57649,x,.087,z,.071,.088,.071);
      b.put(bead,'snow',white,x,.075,z,.134,.075,.13);
      b.put('disk','shadow',0x342036,x,.065,z,.578,1,.49);
    }
    for(const h of [.73,.914,1.092]){
      b.put(button,'leather',0x72301b,x,h,120.949,.02,.023,.02,pi/2);
      b.put(button,'copper',0xe3a859,x,h,120.963,.011,.017,.011,pi/2);
    }
    for(const y of [.411,.783])b.put(bead,'copper',brass,x,y,121.346,.023,.023,.016);
    b.put(button,'copper',0x9f6134,x,.646,121.281,.05,.062,.05);
  }
  for(const y of [.431,.502])b.put(edgeRail,'wood',y<.48?edge:honey,23.55,y,121.314,1,1,1);
  for(let i=-10;i<=10;i++){
    const h=.028+seed()*.048;
    b.put(bead,'snow',white,23.55+i*.108,.559-h*.16,121.275,.066+.062*seed(),h,.048+.036*seed());
  }
  for(const [x,y,z] of [[20.03,2.271,120.966],[22.931,2.271,120.966],[26.31,2.271,120.966]]){
    for(const h of [-.238,-.184,.199,.243]){
      b.box('copper',h<0?0xb88046:0xdb9a54,x,y+h,z,.324,.019,.331);
    }
    b.put(bead,'plain',iron,x,y-.299,z,.061,.068,.06);
    b.put(bead,'copper',brass,x,y-.35,z,.033,.047,.033);
    b.put(bead,'snow',white,x,y+.311,z,.206,.074,.18);
    for(const s of [-1,1])b.stick('plain',iron,[x+s*.128,y-.176,z+.126],[x-s*.134,y+.18,z+.127],.0062);
    b.put(tie,'copper',brass,x,y+.529,z,.088,.106,.132,0,pi/2);
    b.stick('plain',iron,[x,y+.524,z],[x,y+.978,z],.013);
  }
  for(let j=0;j<46;j++){
    const x=19.54+7.41*seed(),z=120.567+seed()*.146;
    b.put(bead,'snow',white,x,.072,z,.109+.28*seed(),.056+.13*seed(),.072+.119*seed());
  }
  b.finish();
}

export function locomotive(b){
  const gold=0xffc877;
  for(const s of [-1,1]){
    for(let i=0;i<24;i++){
      const z=-3.84+i*.326;
      b.put(bead,'copper',gold,s*1.341,1.191,z,.018,.025,.025);
    }
    for(let j=0;j<3;j++){
      const z=-2.86+j*1.892;
      b.put(tie,'copper',0xe2a251,s*.974,.899,z,.585,.585,.712,0,pi/2);
      b.put(tie,'enamel',0xcc4b2d,s*1.034,.899,z,.192,.192,.304,0,pi/2);
      for(let i=0;i<8;i++){
        const a=i*tau/8;
        b.put(bead,'copper',gold,s*1.051,.899+.222*sin(a),z+.222*cos(a),.014,.024,.024);
      }
      b.put(button,'copper',0xf7bf73,s*1.119,.872,z,.087,.062,.087,0,0,pi/2);
      b.put(button,'plain',iron,s*1.155,.872,z,.052,.022,.052,0,0,pi/2);
    }
    b.stick('copper',brass,[s*.587,1.417,3.887],[s*1.151,1.329,4.153],.046);
    b.put(button,'copper',brass,s*.934,1.172,4.441,.136,.153,.136,pi/2);
    b.put(button,'enamel',0x323344,s*.934,1.172,4.546,.124,.084,.124,pi/2);
    b.put(tie,'copper',brass,s*.934,1.172,4.592,.114,.114,.112);
    for(let j=0;j<6;j++)b.put(bead,'copper',0xd99140,s*(j*.218+.065),1.194,4.169,.032,.032,.029);
    b.stick('copper',brass,[s*1.08,1.74,-1.151],[s*1.08,1.74,3.391],.041);
    for(let i=0;i<8;i++)b.stick('enamel',0x853629,[s*1.055,1.54,-1.13+i*.626],[s*1.055,1.981,-1.13+i*.626],.039);
  }
  b.put(tie,'copper',0xffd078,0,2.45,4.202,.316,.315,.373);
  b.put(tie,'copper',0xe4a342,0,2.253,3.937,.717,.717,.432);
  for(let i=0;i<4;i++){
    const y=.364+.178*i;
    b.box('enamel',0x842321,0,y,4.558-.092*i,2.453,.036,.045);
  }
}
