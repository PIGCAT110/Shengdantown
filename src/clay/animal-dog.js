import {Vector3} from 'three';
import {Chain,loft} from '../corner/rig.js';
import {Animal,eyes,beat,white,cream,pine,red,gold,chocolate,dark} from './animal.js';

const {sin,cos,PI}=Math;
const caramel=0xee9339,coffee=0x713021,navy=0x34425d;

function ears(t,head,spaniel,husky,coat){
  const flaps=[];
  for(const s of [-1,1]){
    const b=t.joint('Pinna'+s,head,s*(spaniel?.177:.14),spaniel?.176:.21,-.038);
    flaps.push(b);
    if(spaniel){
      t.egg(b,coffee,s*.059,-.097,.021,.092,.183,.105,.192,0,s*.203);
      for(let i=-1;i<=1;i++)
        t.egg(b,i?coffee:0x853920,s*(.068+i*.046),-.204+.019*i*i,.045-.039*i,.061,.083,.069);
      if(s<0){
        // A little ribbon follows this ear, even in the air.
        for(const k of [-1,1])t.egg(b,0xeb3442,-.065+.043*k,.012+.023*k,.116,.052,.044,.034,0,0,k*.44);
        t.bead(b,gold,-.065,.013,.134,.028,.028,.021);
      }
      continue;
    }
    const tilt=husky?-.206:-.483;
    const shape=loft([[-.063,.076,.04],[.014,.094,.062],[.071,.082,.048],
      [.157,.037,.028],[.179,.02,.019],[.186,.003,.003]],20,3);
    for(const inside of [false,true]){
      const k=inside?.715:1;
      t.add(b,shape,'clay',inside?0xffac94:coat,0,inside?.013:0,inside?.032:0,
        k*(husky?.901:1.05),k*(husky?.83:1),k,-.075,s*.213,tilt*s);
    }
    for(let i=0;i<3;i++)t.bead(b,cream,s*(.013+.023*i),.016+.007*i,.062,.018,.04,.017,0,0,-s*(.12+.4*i));
  }
  return flaps;
}

function outfit(t,chest,head,spaniel,husky){
  const scarf=spaniel?0x19846b:husky?red:0xb31129;
  for(const k of [-1,1])t.egg(chest,k===1?scarf:spaniel?pine:red,0,.036+k*.032,.072,.18,.056,.196,.256);
  const knot=t.joint('Knot',chest,-.139,.021,.153);
  for(let j=0;j<2;j++){
    const x=-.021-j*.046;
    t.egg(knot,scarf,x,-.057,j*.021,.034,.092-j*.012,.026,0,0,-.279-j*.467);
    t.bead(knot,cream,x-.018-j*.029,-.109+.018*j,.018+j*.022,.031,.011,.012,0,0,-.279-j*.467);
  }
  if(spaniel){
    for(const s of [-1,1])t.egg(chest,0x22957c,.069*s,-.025,.227,.074,.067,.045,0,0,s*.14);
    t.egg(chest,gold,0,-.027,.266,.041,.041,.031);
  }else if(husky){
    t.star(chest,0,-.036,.265,.062);
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const a=.45+i*.36;
      t.bead(chest,cream,s*.173*sin(a),-.006,.079+.184*cos(a),.011,.017,.012,0,a*s,.49*s);
    }
  }else{
    // The little brass railway cap and a whistle below the red collar.
    t.egg(head,pine,0,.269,-.018,.14,.074,.124,.143,0,-.081);
    t.egg(head,0x204936,0,.245,.041,.144,.025,.148,.184,0,-.081);
    t.egg(head,gold,0,.258,.008,.141,.011,.126,.181,0,-.081);
    t.star(head,.003,.281,.103,.035);
    t.egg(chest,gold,0,-.042,.254,.043,.048,.042);
    t.cord(chest,chocolate,[[-.021,-.056,.289],[0,-.061,.294],[.021,-.056,.289]],.004);
  }
  return knot;
}

function face(t,head,spaniel,husky,coat){
  t.egg(head,coat,0,.078,.003,.234,.204,.188);
  // The captain has a cream blaze, the spaniel has a single cocoa patch,
  // and the husky's two snowy brows frame its dark cap.
  t.egg(head,white,0,.119,.132,husky?.096:spaniel?.076:.059,.14,.059,-.193);
  for(const s of [-1,1]){
    if(husky){
      t.egg(head,white,s*.116,.092,.112,.096,.098,.059,0,s*.434);
      t.egg(head,navy,s*.094,.213,.084,.085,.035,.04,0,s*.539,s*.238);
    }
    if(spaniel&&s>0)t.egg(head,coffee,s*.115,.119,.112,.094,.109,.066,0,s*.44,-.21);
    for(let j=0;j<2;j++)
      t.egg(head,white,s*(.112+.035*j),-.011+.017*j,.073,.077,.041,.064,.05,s*.486,s*(.182+.22*j));
  }
  if(spaniel||husky)for(let i=-1;i<=1;i++)
    t.egg(head,husky?navy:i?coat:0xca692f,.041*i,.244+.013*cos(i),.072,.053,.061-.012*i*i,.044,-.21,0,.514+i*.38);
  const animate=eyes(t,head,{x:.104,y:.099,z:.172,r:.049,angle:.396,
    iris:husky?0x58a3ca:0x864121,brow:husky?navy:coffee,seed:husky?1.83:spaniel?.67:2.6});
  const smile=t.joint('Grin',head,0,-.013,.162);
  t.egg(smile,0x661a26,0,-.025,0,.08,.069,.046);
  t.egg(smile,white,0,-.016,-.022,.101,.081,.041);
  const tongue=t.joint('Tongue',smile,0,-.044,.037);
  t.egg(tongue,0xff7582,0,-.017,.004,.046,.042,.024,.254);
  t.cord(tongue,0xda4251,[[0,-.022,.026],[0,-.005,.027],[0,.009,.023]],.0021);
  for(const s of [-1,1]){
    t.egg(head,white,s*.054,.017,.158,.08,.051,.067,0,.245*s,s*.193);
    for(let i=0;i<3;i++)
      t.bead(head,0xc98361,s*(.064+i*.012),.007+.012*(i%2),.223-.005*i,.004,.004,.003);
  }
  t.egg(head,dark,0,.05,.214,.058,.038,.033,.14);
  t.bead(head,dark,0,.034,.221,.033,.033,.023);
  t.glint(head,-.017,.066,.242,.008);
  if(husky)for(let j=0;j<3;j++)t.bead(head,white,.012+j*.008,.076-.003*j,.238,.007,.008,.008);
  return {tongue,animate,smile};
}

export function clayDog(kit,spaniel,husky){
  const t=new Animal(kit,husky?'小霜':spaniel?'可可':'小栗'),body=t.base;
  const base=body.position.y=husky?.314:spaniel?.304:.265;
  const chest=t.joint('Chest',body,0,.009,.107),head=t.joint('Head',chest,0,.103,.11);
  const coat=husky?0x7d92ae:spaniel?0xb95629:caramel;
  const saddle=husky?navy:spaniel?coffee:0xd97024;
  t.egg(body,coat,0,0,-.032,.166,.157,.277);
  t.egg(body,white,0,-.058,.018,.153,.123,.233);
  t.egg(body,saddle,0,.087,-.097,.144,.082,.196);
  t.egg(chest,white,0,-.029,.084,.144,.166,.128);
  for(let j=-2;j<=2;j++)t.bead(chest,cream,j*.041,-.109+.011*j*j,.144,.052,.062,.047,-.114,0,j*.183);
  const knot=outfit(t,chest,head,spaniel,husky);
  const flaps=ears(t,head,spaniel,husky,husky?navy:0xe8812c);
  const {animate,smile,tongue}=face(t,head,spaniel,husky,coat);
  const feet=[],tail=[];
  for(const s of [-1,1])for(const front of [true,false]){
    const z=front?.054:-.151,len=(base+(front?.009:0)-.031)/2+.016;
    const leg=new Chain(t,(front?'Fore':'Hind')+s,front?chest:body,s*.081,0,z,len,len);
    t.egg(leg.base,front?coat:saddle,0,-len*.45,0,front?.067:.078,len*.874,front?.065:.081);
    t.egg(leg.hinge,white,0,-len*.423,0,.054,len*.777,.053);
    t.egg(leg.tip,white,0,.008,.021,.063,.045,.075);
    for(let j=-1;j<=1;j++){
      t.bead(leg.tip,cream,.028*j,-.002,.074-.009*j*j,.024,.03,.027);
      t.bead(leg.tip,0xfea69a,.026*j,-.031,.052-.008*j*j,.012,.006,.014);
    }
    t.egg(leg.tip,0xe6746a,0,-.038,.012,.028,.008,.026);
    feet.push({leg,s,front,z:z+(front?.107:0),bend:new Vector3(s*.1,0,front?-1:1)});
  }
  for(let i=0;i<5;i++){
    const joint=t.joint('Tail'+i,tail.at(-1)??body,0,i?0:.069,i?(husky?-.056:spaniel?-.045:-.028):-.218);
    const r=(.048+.019*sin(PI*i/5))*(husky?1.14:spaniel?.78:1);
    t.egg(joint,i<3?saddle:white,0,0,-.032,r,r,.074);
    tail.push(joint);
  }
  t.finish();
  function react(u,walk,near,reply,a){
    const carry=a?.carrying,proud=a?.proud||0;
    const happy=Math.max(reply,a?.nuzzle||0,proud);
    const alert=Math.max(near,a?.watch||0,walk,a?.tilt?Math.abs(a.tilt):0);
    animate(u,a?.glance||0,happy,alert,carry?'carry':a?.dip>.58?'sniff':null);
    smile.scale.y=carry?.33:.76+.168*happy+.087*walk+.037*sin(13*u);
    tongue.scale.y=carry?.02:Math.max(.15,walk,near,reply,a?.bow||0,spaniel?.91:.37);
    if(!a?.fetch){
      const listen=beat(u+1.3,.91)**10*(1-walk);
      head.rotation.z+=(husky?-.236:.193)*listen;
      head.rotation.x+=.071*listen-.038*reply;
      flaps[husky?1:0].rotation.z+=(spaniel?-.24:.27)*listen;
    }
    knot.rotation.z+=.132*sin(7*u)*walk;
  }
  return {rig:t,body,chest,head,base,feet,ears:flaps,tail,knot,tongue,react};
}
