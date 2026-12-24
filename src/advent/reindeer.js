import * as T from 'three';
import {groom,furMaterial} from '../corner/fur.js';
import {Toy,blink,brass,ivory,ink} from './tailor.js';
import {deer} from './turn.js';
import {clay} from './enabled.js';
import {clayReindeer} from '../clay/animal-deer.js';

const {cos,sin,PI}=Math;
const chestnut=0xa65b37,caramel=0xce8049,cream=0xffeccb,white=0xfff7ea;
const hoof=0x40242a,velvet=0x69321c,pine=0x115849,red=0xbd202a;

function antlers(t,head,s){
  // Broad velvet beams taper into rounded tines. Keep clear of the ear pivots.
  const fork=(points,r,shade)=>{
    const path=points.map(([x,y,z])=>[s*x,y,z]);
    t.tube(head,'leather',shade,path,r,18);
    t.ball(head,'leather',shade,...path.at(-1),r*1.01,r*1.01,r*1.01);
  };
  fork([[.138,.141,-.037],[.197,.285,-.07],[.365,.323,-.136],
    [.446,.425,-.167],[.433,.534,-.195]],.039,velvet);
  fork([[.178,.234,-.051],[.145,.354,-.062],[.169,.469,-.088]],.027,0x73391f);
  fork([[.324,.309,-.117],[.305,.398,-.117],[.334,.483,-.144]],.029,velvet);
  fork([[.412,.378,-.145],[.513,.404,-.148],[.576,.472,-.192]],.031,velvet);
  for(let i=0;i<3;i++){
    t.dot(head,'leather',0x87492b,.164*s,.181+i*.022,-.05,.056,.014,.057,0,0,-.36*s);
  }
}
function belledCollar(t,neck){
  for(const [dy,r,col] of [[-.062,.222,brass],[0,.224,pine],[.061,.221,brass]]){
    t.ring(neck,dy?'leather':'knit',col,0,.238+dy,0,r,r*.99,dy?.104:.689);
  }
  const pendants=[];
  for(let i=-2;i<=2;i++){
    const a=i*.712,x=.233*sin(a),z=.233*cos(a);
    t.dot(neck,'copper',brass,x,.24,z,.021,.022,.022);
    const clapper=t.joint('Bell'+i,neck,x,.203,z);
    const size=i===0?.059:.041;
    t.ring(clapper,'copper',brass,0,-.017,0,.022,.028,.048,0,a);
    t.ball(clapper,'copper',0xffc35d,0,-.029-size,0,size,size,size);
    t.ring(clapper,'copper',brass,0,-.036-size,0,size,size,.173);
    t.dot(clapper,'leather',ink,size*.95*sin(a),-.021-size,size*.95*cos(a),size*.178,size*.178,size*.176,0,a);
    pendants.push(clapper);
  }
  return pendants;
}
function brush(t){
  const geo=t.meshes.find(m=>m.name==='felt').geometry,index=geo.attributes.skinIndex;
  const bones=t.bones.map(b=>[b,1]),locks=[];
  const pelt=groom(geo,32800,7221,.013,.00147,(dir,p,n,i)=>{
    const id=index.getX(i),name=t.bones[id].name;
    if(name.startsWith('Eye')||p.y<.126)return 0;
    locks.push(id);
    if(name.startsWith('Ear')){dir.set(p.x*2,.7,-.3);return .817;}
    if(name==='Face'){dir.set(2*p.x,p.y>1.27?.9:-.14,-.23);return p.z>.548?.368:.83;}
    if(name==='Bib'){dir.set(.4*p.x,-.7,.13);return 1.51;}
    dir.set(.3*p.x,-.5,-.56);
    return p.y<.48?.552:1;
  });
  const coat=t.skin(t.root,pelt,furMaterial(),'鹿绒',(x,y,z,i)=>bones[locks[Math.floor(i/5)]]);
  coat.castShadow=false;return coat;
}
export function reindeer(kit,clayMode=clay){
  if(clayMode)return clayReindeer(kit);
  const t=new Toy(kit,deer.name),base=t.base,feet=[],ears=[],eyes=[];
  const back=t.joint('Back',base,0,.634,0);
  const tail=t.joint('Tail',back,0,.089,-.409);
  t.ball(back,'felt',chestnut,0,0,-.054,.238,.248,.461);
  t.ball(back,'felt',cream,0,-.107,-.044,.208,.165,.391);
  t.ball(back,'felt',caramel,0,.047,-.191,.243,.231,.317);
  t.ball(tail,'felt',white,0,.063,-.098,.081,.08,.155,.59);
  t.ball(tail,'felt',chestnut,0,.105,-.08,.071,.052,.132,.59);
  const neck=t.joint('Bib',back,0,.049,.233);
  t.ball(neck,'felt',caramel,0,.157,0,.218,.346,.219);
  t.ball(neck,'felt',cream,0,.096,.076,.199,.346,.203);
  for(const s of [-1,1]){
    t.dot(neck,'felt',ivory,.127*s,.01,.134,.068,.123,.111,.246,.31*s,-.19*s);
    for(const front of [false,true]){
      // The bent hock and planted two-toed hoof stay still during a bow.
      const x=s*.145,z=(front?.225:-.283)+s*(front?.026:-.051);
      const leg=t.joint('Hoof'+s+front,base,x,0,z);
      const hock=front?-.021:-.099;
      t.ball(leg,'felt',front?caramel:chestnut,0,.475,0,.093,.223,front?.097:.133,front?.064:.246);
      t.line(leg,'felt',chestnut,[0,.495,0],[0,.29,hock],.067);
      t.ball(leg,'felt',chestnut,0,.289,hock,.068,.077,.066);
      t.line(leg,'felt',cream,[0,.299,hock],[0,.117,0],.059);
      t.ball(leg,'felt',cream,0,.127,0,.07,.063,.07);
      for(const side of [-1,1])t.ball(leg,'leather',hoof,.034*side,.063,.016,.046,.063,.102,-.113,side*.074);
      feet.push(leg);
    }
    for(const [z,y,sx] of [[-.311,.117,.194],[-.229,.081,.234],[-.162,.122,.224],[-.297,.041,.225],[-.099,.065,.235]]){
      t.dot(back,'felt',cream,sx*s,y,z,.018,.025,.029);
    }
  }
  const bells=belledCollar(t,neck);
  const head=t.joint('Face',neck,0,.456,.041);
  t.ball(head,'felt',caramel,0,0,0,.268,.233,.229);
  t.ball(head,'felt',0xde9053,0,-.046,.09,.257,.191,.186);
  t.ball(head,'felt',cream,0,-.116,.19,.182,.128,.175,.057);
  t.ball(head,'enamel',0x38212a,0,-.073,.338,.089,.059,.046,.21);
  t.dot(head,'enamel',0xfacba1,-.033,-.049,.376,.014,.006,.004);
  t.line(head,'leather',hoof,[0,-.122,.363],[0,-.152,.352],.003);
  for(const s of [-1,1]){
    antlers(t,head,s);
    const ear=t.joint('Ear'+s,head,s*.195,.074,-.022);
    t.ball(ear,'felt',chestnut,.124*s,.012,0,.16,.084,.065);
    t.ball(ear,'felt',cream,.138*s,.012,.023,.127,.062,.054);
    t.ball(ear,'felt',0xe09876,.151*s,.014,.054,.092,.043,.029);
    ears.push(ear);
    t.tube(head,'leather',hoof,[[0,-.15,.354],[.039*s,-.161,.349],[.072*s,-.139,.345]],.0031);
    const eye=t.joint('Eye'+s,head,.147*s,.008,.219);
    t.ball(eye,'enamel',ink,0,0,0,.048,.055,.036,-.065,.39*s);
    t.dot(eye,'glow',white,-.009,.017,.031,.012,.013,.008);
    t.dot(eye,'plain',0xffd29e,.013,-.021,.032,.006,.006,.006);
    eyes.push(eye);
    t.ball(head,'felt',0xffedcf,.139*s,.093,.18,.046,.019,.018,0,s*.48,-.277*s);
    t.dot(head,'felt',0xed8670,.192*s,-.061,.192,.044,.021,.014,0,s*.762);
    for(let j=0;j<2;j++){
      t.dot(head,'felt',cream,s*(.083+j*.056),.16-j*.02,.147,.017,.024,.019,-.18,.4*s);
    }
  }
  // A sprig tucked below the left antler.
  for(let i=0;i<3;i++){
    const a=(i-1)*.67;
    t.ball(head,'knit',0x236648,-.19-.064*cos(a),.172+.062*sin(a),.034,.068,.033,.019,0,0,-a);
    t.dot(head,'enamel',red,-.168+.033*sin(i*2.1),.169+.024*cos(i*2.1),.065,.024,.024,.023);
  }
  for(let i=-1;i<=1;i++)t.ball(head,'felt',chestnut,i*.039,.197,.066,.055,.069,.053,.16,0,.4+i*.25);
  let fibres;
  t.finish(()=>{fibres=brush(t);});
  function pose(u,phase,walk,look,near,reply,still){
    const a=still?0:sin(2.2*u),b=still?0:sin(3.48*u);
    const sniff=still?0:(.5+.5*sin(.876*u))**5*(1-near);
    back.position.y=.634+.004*a;
    neck.rotation.x=.157+.023*a+.379*sniff+.252*reply;
    head.rotation.set(-.135-.056*near+.033*b+.248*sniff+.068*reply,
      look+.098*a*(1-near),.039*a+.191*reply,'YXZ');
    tail.rotation.y=.156*b+.429*b*near;
    for(let i=0;i<2;i++){
      const s=i?1:-1;
      eyes[i].scale.y=still?1:blink(u+.36);
      const flick=still?0:(.5+.5*cos(3.538*u+i*1.2))**15;
      ears[i].rotation.set(.012,.19*s+flick*.34*s,s*(.246+.106*b+.252*reply-.263*flick));
    }
    for(let i=0;i<bells.length;i++){
      const ring=still?0:sin(16*u+.52*i)*reply;
      bells[i].rotation.set(-.02+.185*ring-.31*sniff,0,.05*b+.46*ring);
    }
  }
  return {root:t.root,rig:t,feet,pose,fibres,stride:1,head};
}
