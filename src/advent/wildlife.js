import {ConeGeometry} from 'three';
import {Toy,blink,ivory,ink,step} from './tailor.js';
import {angle} from './routes.js';
import {clay} from './enabled.js';
import {clayCritter} from '../clay/animal-wild.js';

const {PI,sin,cos,atan2}=Math;
const milk=0xfbfcff;
// Feet rest on the individual, uneven snow caps, never on the wooden
// rail underneath them. tests/advent.test.js measures these contact points.
export const wildlife=[
  {role:'hare',name:'雪团',start:[-8.661,-99.94],end:[-7.556,-100.723],height:.43,size:1,radius:.28,
    line:'雪团把耳朵竖得高高的。'},
  {role:'robin-station',name:'站台的红胸鸟',start:[22.828,120.88,1.266],end:[22.549,121.658,.058],height:.249,size:1.02,radius:.184,
    line:'它正好奇地歪头看着小橘。'},
  {role:'robin-bakery',name:'面包房的红胸鸟',start:[-5.194,104.697,1.299],end:[-5.575,103.809,.058],height:.249,size:1,radius:.184,
    line:'它在雪里找面包屑。'},
  {role:'robin-lake',name:'湖畔的红胸鸟',start:[55.32,-28.803,1.269],end:[56.023,-29.464,.058],height:.249,size:1,radius:.184,
    line:'翅膀抖落了一小撮新雪。'},
  {role:'robin-plaza',name:'广场的红胸鸟',start:[8.238,15.697,1.298],end:[7.272,16.714,.058],height:.249,size:1.08,radius:.184,
    line:'红胸鸟唱了短短的三声。'}
];

export function wildlifePath(r,time,still=false){
  const bunny=r.role==='hare';
  const span=bunny?6.48:9.231;
  const cycle=still?0:Math.floor(time/span),t=still?0:time-cycle*span;
  const back=cycle%2!==0;
  const from=back?r.end:r.start,to=back?r.start:r.end;
  const facing=bunny?.74:r.role==='robin-station'?-.621:r.role==='robin-plaza'?-1.33:r.role==='robin-bakery'?2.28:1.48;
  const yaw=atan2(to[0]-from[0],to[1]-from[1]);
  const u=step(span-(bunny?.958:1.236),span,t);
  const phase=bunny?u*2:u,hop=phase%1;
  const walk=bunny?4*hop*(1-hop):sin(PI*u);
  const s=bunny?(Math.floor(phase)+step(.053,.959,hop))*.5:u;
  const w=step(.12,.64,t)*(1-step(span-1.763,span-1.14,t));
  const h=bunny?.176*walk:((from[2]-.058)*(1-s)+(to[2]-.058)*s+.762*walk);
  const turning=t<.64?yaw+PI:yaw;
  const direction=still?facing:turning+angle(turning,facing)*w;
  return {x:from[0]+(to[0]-from[0])*s,z:from[1]+(to[1]-from[1])*s,
    yaw:direction,walk,lift:h,distance:phase};
}

function rabbit(t){
  const hips=t.base,eyes=[],ears=[],paws=[],white=0xfffaf3;
  hips.position.y=.192;
  const chest=t.joint('Breast',hips,0,.043,.093);
  const head=t.joint('Skull',chest,0,.171,.065);
  t.ball(hips,'felt',0xe7eff7,0,0,-.037,.168,.19,.207);
  t.ball(chest,'felt',white,0,0,.017,.133,.161,.136);
  t.ball(hips,'felt',milk,0,.012,-.221,.096,.098,.094);
  t.ball(head,'felt',milk,0,0,0,.177,.154,.161);
  t.ball(head,'felt',white,0,-.052,.076,.124,.092,.113);
  const snout=t.joint('Nose',head,0,-.031,.187);
  t.dot(snout,'felt',0xcf746c,0,0,0,.023,.016,.013);
  t.dot(snout,'felt',0xeba391,-.006,.004,.008,.01,.005,.005);
  t.line(snout,'felt',0x903e41,[0,-.007,.005],[0,-.029,-.001],.002);
  for(const s of [-1,1]){
    t.tube(head,'felt',0xa46c6e,[[0,-.06,.186],[s*.017,-.066,.184],[s*.034,-.057,.182]],.0023);
    t.dot(head,'felt',0xf7b9b0,.114*s,-.032,.118,.029,.017,.007,0,.72*s);
    const eye=t.joint('Eye'+s,head,s*.104,.019,.13);
    eyes.push(eye);
    t.ball(eye,'enamel',ink,0,0,0,.025,.029,.023);
    t.dot(eye,'glow',ivory,-.007,.012,.017,.006,.007,.005);
    for(let i=-1;i<=1;i++)t.tube(head,'felt',0xdbb2a0,[[.052*s,-.046,.167],[.124*s,-.043+i*.015,.15],[.2*s,-.046+i*.032,.135]],.0011);
    const ear=t.joint('Ear'+s,head,s*.053,.082,-.018);
    t.ball(ear,'felt',milk,0,.146,0,.058,.191,.053);
    t.ball(ear,'felt',0xecada5,0,.159,.032,.034,.137,.024);
    t.dot(ear,'felt',0xf9c9c0,0,.176,.049,.016,.093,.009);
    ears.push(ear);
    for(const fore of [false,true]){
      const leg=t.joint('Paw'+s+fore,hips,s*(fore?.081:.135),-.056,fore?.122:-.066);
      if(fore)t.ball(leg,'felt',milk,0,-.033,.008,.048,.092,.057);
      else t.ball(leg,'felt',0xe1e6f6,0,-.025,-.021,.074,.126,.118);
      t.ball(leg,'felt',white,0,-.106,.036,fore?.054:.064,.038,fore?.089:.127);
      paws.push({leg,fore});
    }
  }
  t.finish();
  return (u,phase,walk,look,near,tap,still)=>{
    const b=still?0:sin(3.41*u),air=sin(2*PI*phase);
    hips.position.y=.193+.004*b;hips.rotation.x=-.279*air;
    chest.rotation.x=.049*b-.125*tap;
    snout.position.y=-.031+.005*(still?0:sin(16.2*u));
    head.rotation.set(.094*b-.076*near,look,.194*tap);
    for(let i=0;i<2;i++){
      const s=i?1:-1;
      eyes[i].scale.y=still?1:blink(u);
      ears[i].rotation.set(-.344+.053*b-.57*walk+.37*tap,.169*s,-s*(.228+.14*b+.348*tap));
    }
    for(const {leg,fore} of paws)leg.rotation.x=air*(fore?-.493:.583);
  };
}

const beak=new ConeGeometry(1,1,9);
function redbreast(t){
  const body=t.base,head=t.joint('Head',body,0,.106,.058),eyes=[],wings=[];
  const rust=0xd4481d,back=0x774338,wing=0x503643;
  body.position.y=.146;
  t.ball(body,'felt',back,0,0,-.025,.112,.113,.151,-.234);
  t.ball(body,'felt',ivory,0,-.017,.04,.102,.104,.108);
  t.ball(body,'felt',rust,0,.023,.079,.098,.102,.089);
  t.ball(head,'felt',back,0,0,0,.109,.098,.111);
  t.ball(head,'felt',0xeb652a,0,-.021,.043,.107,.088,.092);
  // Split beak, breast feathers and cream markings above the eyes.
  const bill=t.joint('Lower bill',head,0,-.021,.124);
  t.add(head,beak,'felt',0x40272a,0,-.013,.15,.022,.059,.012,1.622);
  t.add(bill,beak,'felt',0x884127,0,-.002,.022,.019,.052,.009,1.526);
  for(let i=-2;i<=2;i++){
    const x=i*.026;
    t.dot(body,'felt',i%2?0xda4e19:0xea6320,x,-.041+.004*i*i,.138-.006*i*i,.022,.036,.013,.337,0,i*.145);
    t.dot(body,'felt',i%2?0xf28732:0xf7812e,x*.91,-.033+.004*i*i,.149-.006*i*i,.009,.014,.006,.276,0,i*.127);
  }
  for(const s of [-1,1]){
    const eye=t.joint('Eye'+s,head,s*.067,.011,.109);
    eyes.push(eye);
    t.dot(head,'felt',0xf9be78,s*.071,.034,.079,.027,.008,.012,.17,.614*s,.123*s);
    t.dot(head,'felt',0xf6964e,s*.077,-.029,.106,.021,.009,.007,.07,.69*s,-.21*s);
    t.dot(eye,'felt',0x451d28,0,.001,-.003,.019,.02,.016);
    t.dot(eye,'enamel',ink,0,0,0,.016,.018,.016);
    t.dot(eye,'glow',milk,-.005,.006,.013,.004,.004,.004);
    t.dot(body,'felt',wing,.027*s,0,-.186,.036,.021,.134,.217,.126*s);
    t.line(body,'felt',ink,[s*.047,-.091,0],[s*.047,-.142,.013],.006);
    for(const k of [-1,1])t.line(body,'felt',ink,[s*.047,-.142,.013],[s*.047+k*.017,-.141,.049],.0045);
    const w=t.joint('Wing'+s,body,s*.094,.046,.001);
    wings.push(w);
    t.ball(w,'felt',wing,s*.029,-.024,-.078,.038,.066,.149,.413);
    for(let j=0;j<4;j++){
      t.dot(w,'felt',j%2?0x513333:0x815243,s*.052,-.037+j*.02,-.107,.016,.018,.115,.247);
      t.dot(w,'felt',0xfde2bd,s*.058,-.041+j*.014,-.047,.014,.011,.03,.258);
    }
  }
  t.finish();
  return (u,phase,walk,look,near,tap,still)=>{
    const a=still?0:sin(5.7*u);
    const peck=still?0:(.5+.5*sin(3.2*u))**8;
    const dip=still?0:peck;
    body.rotation.x=-.216*walk+.042*a+.398*dip;
    bill.rotation.x=tap*(.17+.14*sin(24*u));
    head.rotation.set(.29*dip,look+.198*a,.11*a+.34*tap);
    for(let i=0;i<2;i++){
      const fly=Math.max(walk,tap);
      wings[i].rotation.set(.174*fly,(i?-1:1)*fly*1.12,(i?1:-1)*fly*(.54+sin(u*42.4)));
      eyes[i].scale.y=still?1:blink(u);
    }
  };
}

export function critter(kit,r,clayMode=clay){
  if(clayMode)return clayCritter(kit,r);
  const t=new Toy(kit,r.name);
  const pose=r.role==='hare'?rabbit(t):redbreast(t);
  return {root:t.root,rig:t,feet:[],pose,stride:1};
}
