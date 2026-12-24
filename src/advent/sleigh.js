import * as T from 'three';
import {group,workshop} from '../corner/craft.js';
import {sleigh} from './turn.js';
import {bow,sprinkles} from './trim.js';

const scarlet=0xb31926,red=0x7e1626,gold=0xffcd73,ivory=0xfff1d4;
const {sin,cos,PI}=Math;
function parcel(b,x,y,z,w,h,d,colour,stripe){
  const top=y+h;
  b.box('felt',colour,x,y+h*.5,z,w,h,d);
  b.box('felt',colour,x,top-.023,z,w+.021,.063,d+.02);
  b.box('knit',stripe,x,y+h*.5,z,.062,h+.014,d+.027);
  b.box('knit',stripe,x,top-.003,z,w+.024,.032,.066);
  for(const s of [-1,1])b.put('ring','knit',stripe,x+s*w*.1,top+.038,z,w*.114,.041,.112,0,0,.35*s);
  b.dot('copper',gold,x,top+.043,z,.035,.029,.029);
}
function rail(b,colour,points,r,n=20){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  b.put(new T.TubeGeometry(curve,n,r,10,false),'copper',colour,0,0,0,1,1,1);
}
export function giftSleigh(scene,kit){
  const root=group(scene,sleigh.x,.058,sleigh.z,sleigh.yaw),b=workshop(root,kit);
  root.name='驯鹿松果的雪橇';
  b.box('wood',0x883724,0,.253,0,1.475,.129,.794);
  for(let n=0;n<6;n++)b.box('wood',0xb15b36,0,.326,(n-2.5)*.124,1.434,.042,.12);
  for(const s of [-1,1]){
    const z=s*.345;
    rail(b,gold,[[-.929,.092,z],[-.773,.043,z],[.192,.04,z],[.781,.062,z],
      [.994,.14,z],[1.067,.29,z],[1.018,.38,z],[.928,.349,z],[.946,.267,z]],.032,38);
    for(const x of [-.59,-.05,.55]){
      b.stick('copper',gold,[x-.071,.044,z],[x+.021,.264,z],.027);
      b.dot('copper',gold,x,.242,z,.051,.044,.056);
    }
    b.box('enamel',scarlet,0,.382,.389*s,1.476,.274,.08);
    b.box('enamel',scarlet,-.643,.593,.39*s,.24,.533,.083,0,0,.296);
    b.ball('enamel',red,-.488,.521,.388*s,.198,.157,.04);
    b.ball('enamel',scarlet,.612,.542,.391*s,.143,.231,.044,0,0,-.37);
    rail(b,gold,[[-.74,.841,.407*s],[-.618,.836,.415*s],[-.4,.625,.415*s],
      [-.16,.52,.415*s],[.343,.513,.415*s],[.548,.568,.415*s],[.675,.755,.415*s]],.017);
    rail(b,gold,[[-.69,.287,.433*s],[0,.276,.433*s],[.7,.287,.433*s]],.014);
    for(let j=-5;j<=5;j++)b.dot('copper',gold,.125*j,.343,.432*s,.013,.013,.011);
    for(const dir of [-1,1]){
      const x=.489*dir;
      rail(b,gold,[[x,.398,.437*s],[x+.078*dir,.424,.437*s],[x+.051*dir,.471,.436*s],
        [x-.197*dir,.418,.436*s],[x-.35*dir,.411,.436*s]],.008);
      b.dot('glow',0xffce7e,x,.407,.446*s,.018,.018,.011);
    }
    sprinkles(b,-.01,.455,.436*s,.91,s<0?PI:0);
    bow(b,-.01,.472,.466*s,.152,s<0?PI:0);
  }
  b.box('enamel',red,-.651,.584,0,.122,.561,.773,0,0,.245);
  b.box('enamel',scarlet,.674,.471,0,.093,.407,.764,0,0,-.208);
  b.box('copper',gold,-.723,.856,0,.118,.038,.863);
  b.box('snow',0xfff9ed,-.728,.886,-.037,.111,.048,.742);
  // Gathered opening and seams of a small mail sack.
  b.ball('knit',scarlet,-.311,.693,-.047,.305,.366,.287,.07,-.15,.214);
  for(let i=0;i<12;i++){
    const a=Math.PI*i/6;
    b.dot('knit',i%2?0xa41b2a:0xc92231,-.381+.112*sin(a),1.03,.092*cos(a),.052,.126,.057,cos(a)*.31,0,-sin(a)*.314);
  }
  b.put('ring','copper',gold,-.381,1.011,0,.146,.123,.131,PI/2);
  bow(b,-.415,1.008,.124,.164,0,-.17);
  parcel(b,.088,.343,.11,.423,.395,.395,0x176150,gold);
  parcel(b,.436,.343,-.1,.29,.529,.477,0xeaa543,red);
  parcel(b,.062,.351,-.218,.367,.54,.278,0x8d283e,ivory);
  parcel(b,.125,.766,.117,.28,.174,.246,ivory,0xb11a2c);
  const post=.698;
  b.stick('copper',gold,[post,.641,.279],[post,1.25,.279],.018);
  b.put('pole','copper',gold,post,1.223,.279,.107,.045,.107);
  b.put('pole','glow',0xffdb90,post,1.076,.279,.077,.248,.077);
  b.put('pole','copper',gold,post,.946,.279,.105,.043,.105);
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    b.put('pole','copper',gold,post+.081*sin(a),1.071,.279+.081*cos(a),.008,.241,.008);
  }
  b.put('cone','enamel',red,post,1.312,.279,.126,.152,.126);
  b.dot('copper',gold,post,1.412,.279,.036,.036,.036);
  b.finish();
  const lantern=new T.Sprite(new T.SpriteMaterial({map:kit.aura,color:0xffad46,blending:T.AdditiveBlending,
    depthWrite:false,transparent:true,opacity:.76}));
  lantern.position.set(post,1.08,.381);lantern.scale.setScalar(1.52);root.add(lantern);
  for(const [x,y,z,k,d,a,c] of [[0,.006,0,2.762,1.704,.81,0x302448],[post,.009,.276,2.5,2.4,.67,0xff9435]]){
    const m=kit.mats[x?'spill':'shadow'].clone();m.color.set(c);m.opacity=a;
    const shade=new T.Mesh(new T.PlaneGeometry(k,d),m);
    shade.position.set(x,y,z);shade.rotation.x=-Math.PI/2;shade.renderOrder=2;root.add(shade);
  }
  return root;
}
