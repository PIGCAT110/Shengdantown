import * as T from 'three';
import {Chain,loft} from '../corner/rig.js';
import {groom,furMaterial} from '../corner/fur.js';
import {Toy,blink,footAt,ivory,brass,ink,berry} from './tailor.js';
import {clay} from './enabled.js';
import {clayDog} from '../clay/animal-dog.js';

const {sin,cos,PI}=Math;
const white=0xfff5dd;
// Fibres are scattered on the coat once, then bound to the same joint as
// their source triangle. Leave the nose, eye glints and mouth unobscured.
function brush(rig,spaniel,husky){
  const g=rig.meshes.find(m=>m.name==='felt').geometry;
  const source=g.attributes.skinIndex,locks=[];
  const weights=rig.bones.map(b=>[b,1]);
  const pelt=groom(g,husky?34600:spaniel?32800:28200,husky?1861:spaniel?3318:422,
    husky?.0147:spaniel?.0139:.0092,.00096,(dir,p,n,index)=>{
    const id=source.getX(index);
    const part=rig.bones[id].name;
    if(part.startsWith('Eye')||part==='Tongue'||part==='Knot'||p.y<.025)return 0;
    locks.push(id);
    if(part.startsWith('Pinna')){
      dir.set(p.x*.73,spaniel?-1:1,-.18);return spaniel?1.49:.926;
    }
    if(part==='Head'){
      dir.set(p.x*4,p.y>.5?.62:-.34,-.371);
      return p.z>.331?.39:1.12;
    }
    if(part.startsWith('Tail')){dir.set(.11,.05,-1);return 1.52;}
    dir.set(p.x*.69,-.43,-.61);
    return p.y<.115?.431:p.z>.12?1.054:.938;
  });
  const fuzz=rig.skin(rig.root,pelt,furMaterial(),'冬毛',(x,y,z,i)=>weights[locks[Math.floor(i/5)]]);
  fuzz.castShadow=false;return fuzz;
}
export const chaseStride=.48;
// The same muzzle frame drives the joint and the snowball, even in a
// late-joining seat where the dog's skinned mesh has not been drawn yet.
export function fetchMouth(role,dip,walk,distance){
  const base=role==='husky'?.314:role==='spaniel'?.304:.265;
  const hips=base+(.251-base)*dip+walk*(.007*cos(distance*25)-.029);
  const chest=.009-.067*dip;
  const pitch=-.075+.555*dip+.05*walk*sin(distance*13);
  return {hips,chest,pitch,y:hips+chest+.103-.072*cos(pitch)-.268*sin(pitch),
    z:.217-.072*sin(pitch)+.268*cos(pitch)};
}
export const pawStep=(phase,s,front,stride)=>footAt(phase+(s===1?.5:0)+(front?0:.549),stride,.048);
export function puppy(kit,spaniel=false,role,clayMode=clay){
  const husky=role==='husky';
  if(clayMode)return animateDog(clayDog(kit,spaniel,husky),spaniel,husky,role);
  const rig=new Toy(kit,husky?'小霜':spaniel?'可可':'小栗');
  const body=rig.base,chest=rig.joint('Chest',body,0,.009,.107);
  const head=rig.joint('Head',chest,0,.103,.11);
  const coat=husky?0x778395:spaniel?0x9f4e29:0xe18a36;
  const ear=husky?0x344058:spaniel?0x632e22:0xce742d;
  const cinnamon=husky?0x556480:spaniel?0x632f23:0xc76623;
  const scarf=husky?0xd82a3c:spaniel?0x16766b:berry;
  const feet=[],eyes=[],ears=[],tail=[];
  const base=husky?.314:.265+(spaniel?.039:0);
  body.position.y=base;
  // A broad ribcage, lower tucked waist and sloping hindquarters.
  rig.add(body,loft([[-.273,.02,.034,0,-.006],[-.221,.108,.117],[-.149,.133,.135],
    [-.06,.117,.12],[.051,.121,.128],[.137,.142,.158],[.208,.109,.119],[.239,.038,.054]],24,3),
    'felt',coat,0,0,0,1,1,1,PI/2);
  rig.ball(body,'felt',white,0,-.078,.036,.105,.064,.153);
  rig.ball(chest,'felt',white,0,-.016,.081,.126,.16,.11,.29);
  if(spaniel)rig.ball(body,'felt',0x623327,0,.068,-.078,.116,.079,.161);
  if(husky){
    rig.ball(body,'felt',ear,0,.073,-.027,.117,.072,.205);
    for(const s of [-1,1])for(let i=0;i<4;i++)
      rig.dot(chest,'felt',i%2?ivory:white,s*(.091+.012*i),.003-.022*i,.096,
        .034,.073,.05,-.37,0,s*.46);
  }
  for(let i=0;i<7;i++){
    const a=i*.61;
    rig.dot(chest,'felt',i%2?ivory:white,(i-3)*.024,-.076-.008*sin(a),.15,.026,.061,.031,-.24,0,.11*(i-3));
  }
  // Knitted neckerchief and a slit in the little brass jingle bell.
  rig.ball(chest,'knit',scarf,0,.065,.075,.158,.08,.17,.264);
  for(const s of [-1,1])rig.ring(chest,'knit',husky?brass:ivory,0,.069+s*.027,.071,.152,.167,.071,PI/2+.264);
  rig.dot(chest,'copper',brass,0,-.015,.236,.037,.039,.038);
  rig.line(chest,'felt',ink,[-.015,-.024,.27],[.015,-.024,.27],.0031);
  rig.dot(chest,'felt',ink,0,-.024,.273,.005,.005,.002);
  rig.ball(chest,'knit',scarf,-.116,.063,.186,.044,.049,.039);
  const knot=rig.joint('Knot',chest,-.121,.039,.188);
  for(let i=0;i<2;i++){
    rig.box(knot,'knit',scarf,-.029-i*.029,-.066,i*.018,.056,.152-i*.022,.026,.152,0,-.39-i*.37);
    rig.box(knot,'felt',ivory,-.047-i*.045,-.109+i*.019,i*.019,.053,.014,.027,.152,0,-.39-i*.37);
  }
  // Deliberately asymmetrical chocolate patches and a soft blaze.
  rig.ball(head,'felt',coat,0,.049,0,.177,.166,.163);
  if(husky){
    // Silver guard hairs around a dark cap, twin white brows and ice-blue eyes.
    rig.ball(head,'felt',ear,0,.139,.002,.139,.082,.128);
    for(const s of [-1,1]){
      rig.ball(head,'felt',white,s*.077,.051,.086,.081,.082,.071,.22,s*.32,s*.19);
      rig.ball(head,'felt',ear,s*.054,.144,.095,.057,.027,.027,0,s*.41,s*.28);
    }
  }
  rig.ball(head,'felt',white,0,.074,.112,spaniel?.062:.043,.133,.055,-.131);
  rig.ball(head,'felt',white,0,-.029,.093,.143,.078,.101);
  rig.ball(head,'felt',ink,0,-.041,.174,.066,.049,.045);
  rig.ball(head,'felt',ivory,0,-.067,.154,.077,.036,.055);
  const tongue=rig.joint('Tongue',head,0,-.046,.2);
  rig.ball(tongue,'felt',0xfa8b86,0,-.029,.015,.034,.052,.017,.193);
  rig.line(tongue,'felt',0xc45155,[0,-.031,.032],[0,-.004,.036],.002);
  for(const s of [-1,1]){
    rig.ball(head,'felt',white,s*.046,-.005,.161,.07,.053,.067,0,s*.17);
    for(let i=0;i<3;i++)rig.dot(head,'felt',0xae7958,s*(.054+i*.014),-.004-.009*(i%2),.225-i*.003,.003,.003,.003);
    if(spaniel&&s>0)rig.ball(head,'felt',0x723619,s*.096,.068,.094,.072,.097,.057,0,.51);
    const eye=rig.joint('Eye'+s,head,s*.082,.076,.143);
    eyes.push(eye);
    if(husky){
      rig.ball(eye,'felt',ink,0,0,0,.03,.031,.019);
      rig.ball(eye,'enamel',0x76c5f0,0,-.001,.009,.026,.027,.014);
      rig.ball(eye,'felt',0x152537,-s*.003,.003,.017,.018,.022,.009);
    }else rig.ball(eye,'felt',0x392023,0,0,0,.025,.029,.019);
    rig.dot(eye,'glow',0xfff5d9,-.007,.011,husky?.026:.015,.0068,.007,.004);
    rig.dot(eye,'enamel',0xf8ae78,.006,-.013,husky?.023:.015,.004,.004,.003);
    rig.dot(head,'felt',husky?white:spaniel?0xefb574:0xffdd94,s*.088,.125,.123,.032,.011,.012,0,.37*s,-s*.25);
    const flap=rig.joint('Pinna'+s,head,s*.117,.147,-.012);
    ears.push(flap);
    if(spaniel){
      rig.ball(flap,'felt',ear,s*.068,-.083,.031,.073,.153,.085,.321,0,s*.32);
      for(let i=0;i<5;i++)rig.dot(flap,'felt',i%2?cinnamon:ear,s*(.069+.022*cos(i*1.2)),-.187+.023*cos(i),.015+.04*sin(i),.042,.06,.038);
    }else{
      const profile=loft([[-.047,.051,.036],[.007,.083,.054],[.052,.073,.046],[.135,.033,.027],[.154,.013,.014],[.158,.002,.002]],20,2);
      const angle=(husky?-.21:-.428)*s;
      rig.add(flap,profile,'felt',ear,0,0,0,husky?.85:1,husky?.86:1,1,-.041,.22*s,angle);
      rig.add(flap,profile,'felt',0xefaa91,s*.006,.015,.028,husky?.56:.697,husky?.59:.742,.674,-.045,.22*s,angle);
      for(let i=0;i<3;i++)rig.dot(flap,'felt',ivory,s*(.003+.024*i),.001,.043,.017,.021,.014,0,0,-s*.34);
    }
    for(let j=0;j<3;j++){
      rig.dot(head,'felt',white,s*(.125+.01*j),-.004+.015*j,.061,.047,.018,.044,0,0,s*(.77-.205*j));
    }
    for(const front of [true,false]){
      const parent=front?chest:body,z=front?.054:-.151,offset=front?.009:0;
      const len=(base+offset-.031)/2+.016;
      const leg=new Chain(rig,(front?'Fore':'Hind')+s,parent,s*.081,0,z,len,len);
      const upper=leg.base,lower=leg.hinge,paw=leg.tip;
      rig.ball(upper,'felt',front?coat:cinnamon,0,-len*.41,0,.057+(front?0:.011),len*.83,front?.053:.074);
      rig.ball(lower,'felt',white,0,-len*.416,0,.045,len*.71,.042);
      rig.ball(paw,'felt',white,0,0,.019,.053,.036,.069);
      for(let j=-1;j<=1;j++)rig.dot(paw,'felt',ivory,.023*j,-.006,.066,.018,.025,.021);
      rig.dot(paw,'felt',0xd37b69,0,-.032,.015,.023,.007,.024);
      for(let i=-1;i<=1;i++)rig.dot(paw,'felt',0xf3a099,.021*i,-.03,.047,.008,.005,.009);
      feet.push({leg,s,front,z:z+(front?.107:0),bend:new T.Vector3(s*.1,0,front?-1:1)});
    }
  }
  rig.ball(head,'enamel',0x34222a,0,.031,.222,.047,.031,.028);
  rig.dot(head,'felt',0x211822,0,.016,.227,.024,.018,.02);
  rig.dot(head,'glow',0xdebcb1,-.014,.048,.237,.008,.003,.006);
  if(husky)for(let i=0;i<4;i++)
    rig.dot(head,'felt',0xf6fbff,.005+.008*i,.059-.003*i,.227+.005*sin(i),.006,.006,.008);
  for(let i=0;i<5;i++){
    const link=rig.joint('Tail'+i,tail.at(-1)??body,0,i?0:.046,i?-.047:-.193);
    const width=(.037+.021*sin((i+.13)*PI/5))*(husky?1.21:spaniel?.79:1);
    rig.ball(link,'felt',i<3?coat:ivory,0,0,-.037,width,width,.071);
    tail.push(link);
  }
  let fibres;
  rig.finish(()=>{fibres=brush(rig,spaniel,husky);});
  return animateDog({rig,body,chest,head,base,feet,ears,eyes,tail,knot,tongue,fibres},spaniel,husky,role);
}

function animateDog({rig,body,chest,head,base,feet,ears,eyes,tail,knot,tongue,fibres,react},spaniel,husky,role){
  const target=new T.Vector3(),flat=new T.Quaternion(),across=new T.Vector3(1,0,0);
  const stride=husky||role==='spaniel'?chaseStride:.382;
  function pose(t,phase,walk,look,near,reply,still,action){
    if(react)still=false;
    const {bow:play=0,tilt=0,glance=0,bank=0,nuzzle=0,pads}=action??{};
    // The shared chase, bows and offered paw remain legible with reduced motion.
    const amount=still?.46:1,jump=(action?.jump??0)*amount,spin=(action?.spin??0)*amount;
    const pitch=(action?.pitch??0)*amount;
    const air=jump+spin,rise=.195*jump+.116*spin;
    const u=phase*2*PI,tap=still&&!role?0:reply*(1-play)*(1-air);
    const wag=still?0:sin((near>.3?12.8:7.88)*t)*(.36+.263*near+.26*play+.15*air);
    const bow=(still?0:near*(.35+.34*cos(t*2.15))*(1-play))+.49*tap;
    const bob=still?0:.004*cos(t*3.6)+.007*walk*cos(2*u);
    // Leave the haunches up in the invitation bow. The pads stay on the
    // same patch of snow even when the pups lean in to touch noses.
    body.position.y=base+bob+rise-.041*play-(stride===chaseStride?.029*walk:0);
    body.position.z=.039*nuzzle-.031*play;
    body.rotation.set(.039*walk*cos(u)+.222*play+pitch,.045*walk*sin(u),.025*walk*sin(u)-.095*bank);
    chest.position.y=.009-.047*bow-.041*play;chest.rotation.x=.164*bow+.137*play;
    head.rotation.set((still?0:-.081-.178*near-.197*tap+.114*sin(2*t)+.07*walk*sin(2*u))-.344*play-.19*spin,
      look+glance+(husky?-.18:.18)*nuzzle,(still?0:.098*sin(t*1.4)+near*.161+tap*.208)+.368*tilt);
    for(let i=0;i<2;i++){
      if(eyes)eyes[i].scale.y=still?1:blink(t+.437);
      ears[i].rotation.z=(i?1:-1)*(spaniel?walk*.22*cos(2*u)-tap*.411-.615*air:.149*near+.076*wag-.175*air);
      ears[i].rotation.x=still?0:.106*cos(t*2.3+i*.6)+.19*walk*sin(2*u)-.38*air;
    }
    tongue.scale.y=spaniel?1:.085+.915*Math.min(1,near*2.75+tap+walk+air+play);
    if(action?.fetch){
      const {dip,distance,carrying,watch,proud}=action;
      const mouth=fetchMouth(role,dip,walk,distance);
      body.rotation.set(0,0,0);body.position.set(0,mouth.hips,0);
      chest.position.y=mouth.chest;chest.rotation.x=0;
      head.rotation.set(mouth.pitch-.31*watch-.16*proud,glance,.23*proud);
      if(carrying||dip>.2)tongue.scale.y=.04;
    }
    tongue.rotation.x=still?0:.159*cos(10*t);
    knot.rotation.z=-.106-.115*walk*cos(u)-.53*air;
    react?.(t,walk,near,reply,action);
    for(let i=0;i<tail.length;i++){
      tail[i].rotation.y=(action?.fetch&&!still?.65*sin(13*t):wag)*(i?.39:.92);
      tail[i].rotation.x=i?(husky?.415:.216):(husky?.82:.398)+.38*near+.402*play;
    }
    rig.start();
    for(let i=0;i<feet.length;i++){
      const f=feet[i],q=pawStep(phase,f.s,f.front,stride);
      const wave=f.front&&f.s===-1&&!action?.fetch?tap*(1-walk):0;
      const planted=walk*(1-air);
      target.set(f.s*(.083+.04*wave+(f.front?.029*play:0))+(pads?.[i].x??0)*planted,
        .035+walk*q.lift+.14*wave+rise+.046*air,
        f.z+(pads?.[i].z??q.reach)*planted+(f.front?.044*bow+.116*play+.071*jump+.08*(action?.dip??0):-.05*jump)+.105*wave);
      if(wave+air>.001)flat.setFromAxisAngle(across,-wave*.791+air*(f.front?.34:.53));
      else flat.identity();
      f.leg.solve(target,f.bend,flat);
    }
  }
  return {root:rig.root,rig,feet,pose,fibres,stride,get expression(){return rig.expression;}};
}
