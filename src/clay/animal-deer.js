import {Animal,eyes,beat,cream,white,red,gold,pine,dark,chocolate} from './animal.js';
import {deer} from '../advent/turn.js';

const {sin,cos}=Math;
const caramel=0xcf743c,chestnut=0x9e4625,velvet=0x81432b;
function crown(t,face,s){
  function tine(path,r){
    t.cord(face,velvet,path.map(([x,y,z])=>[s*x,y,z]),r,14);
  }
  tine([[.164,.148,-.046],[.228,.346,-.093],[.397,.385,-.12],[.477,.487,-.14],[.471,.568,-.167]],.052);
  tine([[.217,.312,-.078],[.181,.426,-.083],[.19,.512,-.098]],.04);
  tine([[.338,.381,-.107],[.32,.457,-.119],[.331,.521,-.133]],.037);
  tine([[.445,.431,-.138],[.544,.447,-.143],[.607,.516,-.147]],.039);
  t.egg(face,0xb56531,s*.189,.221,-.045,.082,.032,.079,0,0,-s*.33);
}
function collar(t,neck){
  t.egg(neck,pine,0,.192,.041,.28,.102,.26,.155);
  t.egg(neck,0x24795a,0,.241,.043,.28,.094,.253,.13);
  const ornaments=[];
  for(let i=-2;i<=2;i++){
    const a=i*.638,x=.273*sin(a),z=.047+.259*cos(a);
    t.bead(neck,gold,x,.194,z,.033,.032,.032);
    const b=t.joint('Bell'+i,neck,x,.172,z);
    const r=i?.046:.075;
    t.egg(b,gold,0,-r,0,r,r,r);
    t.egg(b,0xff9c19,0,-1.18*r,0,1.04*r,.23*r,1.04*r);
    t.bead(b,chocolate,r*.89*sin(a),-1.45*r,r*.89*cos(a),r*.146,r*.161,r*.148);
    t.glint(b,-.36*r,-.66*r,r*.835,r*.147);
    ornaments.push(b);
  }
  return ornaments;
}

export function clayReindeer(kit){
  const t=new Animal(kit,deer.name),feet=[],ears=[];
  const back=t.joint('Back',t.base,0,.634,0);
  const tail=t.joint('Tail',back,0,.081,-.421);
  t.egg(back,chestnut,0,.006,-.038,.264,.261,.488);
  t.egg(back,cream,0,-.091,-.053,.227,.192,.445);
  t.egg(back,caramel,0,.051,-.204,.261,.241,.331);
  t.egg(tail,cream,0,.06,-.106,.092,.101,.16,.692);
  const neck=t.joint('Bib',back,0,.049,.231);
  t.egg(neck,caramel,0,.164,.011,.228,.353,.226);
  t.egg(neck,cream,0,.077,.103,.232,.318,.204);
  for(let j=-2;j<=2;j++)
    t.egg(neck,cream,j*.071,-.049+.013*j*j,.208-.019*j*j,.078,.123,.072,-.06,0,j*.183);
  for(const s of [-1,1]){
    for(const front of [false,true]){
      const leg=t.joint('Hoof'+s+front,t.base,s*.145,0,(front?.225:-.283)+s*(front?.026:-.051));
      t.egg(leg,front?caramel:chestnut,0,.46,-.017,.113,.255,.119,front?.075:.114);
      t.egg(leg,cream,0,.23,-.016,.087,.169,.094,-.104);
      t.egg(leg,red,0,.189,-.007,.093,.047,.104);
      t.egg(leg,cream,0,.139,.004,.104,.056,.118);
      for(const part of [-1,1])t.egg(leg,chocolate,.039*part,.078,.025,.062,.078,.117,0,part*.106);
      feet.push(leg);
    }
    for(const [z,y,x] of [[-.321,.145,.218],[-.237,.12,.253],[-.172,.148,.236],[-.323,.058,.242],[-.228,.013,.259]])
      t.bead(back,cream,s*x,y,z,.02,.034,.032);
  }
  const bells=collar(t,neck);
  const head=t.joint('Face',neck,0,.464,.036);
  t.egg(head,caramel,0,.021,.021,.352,.297,.274);
  t.egg(head,caramel,0,-.039,.094,.337,.238,.204);
  const smile=t.joint('Grin',head,0,-.147,.286);
  t.egg(smile,0x6b1d23,0,-.033,0,.084,.067,.046);
  t.egg(smile,0xff747d,0,-.059,.036,.055,.033,.018);
  t.egg(head,cream,0,-.119,.224,.19,.132,.094);
  for(const s of [-1,1]){
    t.egg(head,white,s*.072,-.107,.27,.111,.064,.073,0,0,s*.164);
    crown(t,head,s);
    const ear=t.joint('Ear'+s,head,s*.284,.095,-.032);
    t.egg(ear,chestnut,.116*s,0,0,.168,.104,.079);
    t.egg(ear,cream,.128*s,.004,.044,.133,.076,.049);
    t.egg(ear,0xf69077,.129*s,.007,.072,.109,.055,.036);
    ears.push(ear);
  }
  const nose=t.joint('Nose',head,0,-.053,.324);
  t.egg(nose,red,0,0,0,.106,.077,.076);
  t.egg(nose,0xf3383c,-.006,.021,.021,.093,.059,.058);
  t.glint(nose,-.033,.036,.071,.015);
  const face=eyes(t,head,{x:.16,y:.025,z:.264,r:.073,brow:chocolate,angle:.38,seed:.41});
  for(let i=-1;i<=1;i++)
    t.egg(head,chestnut,i*.059,.252+.009*cos(i),.096,.079,.09,.067,.37,0,.531+i*.26);
  for(let i=0;i<3;i++)t.bead(head,cream,(i-1)*.049,.154-.026*(i%2),.25+.018*(i%2),.018,.026,.017);
  t.holly(head,-.209,.227,.138,.108);
  const charm=t.joint('Star',head,.511,.452,-.088);
  t.cord(charm,gold,[[0,.016,0],[0,-.041,.012],[0,-.087,.016]],.008);
  t.star(charm,0,-.106,.024,.056);
  t.finish();
  function pose(u,phase,walk,look,near,reply){
    const breath=sin(u*2.16),listen=beat(u,.79)**6,sniff=beat(u+2.35,1.09)**7*(1-near);
    const dip=reply*(.892+.108*cos(9.27*u));
    back.position.y=.634+.005*breath;
    neck.rotation.x=.137+.021*breath+.354*sniff+.344*dip;
    head.rotation.set(-.128-.056*near+.03*sin(3.24*u)+.18*sniff+.12*dip,
      look+.102*sin(1.65*u)*(1-near),.125*listen+.194*reply,'YXZ');
    face(u,look,reply,Math.max(near,listen));
    nose.scale.set(1+.047*sin(13*u),1+.103*cos(13*u)*sniff,1);
    smile.scale.y=.59+.136*near+.338*reply+.047*breath;
    tail.rotation.set(.155*sin(u*2.1),(.21+.53*reply)*sin(u*6.36),0);
    charm.rotation.z=.132*sin(u*2.69)+.63*reply*sin(u*8.33);
    for(let i=0;i<2;i++){
      const s=i?1:-1,perk=beat(u+i*.54,2.23)**13;
      ears[i].rotation.set(0,.187*s+perk*.318*s,s*(.198+.077*breath+.346*reply-.227*perk));
    }
    for(let i=0;i<bells.length;i++){
      const sway=sin(14.1*u+.39*i)*reply;
      bells[i].rotation.set(-.044+.234*sway-.31*sniff,0,.049*breath+.536*sway);
    }
  }
  return {root:t.root,rig:t,feet,pose,stride:1,head,get expression(){return t.expression;}};
}
