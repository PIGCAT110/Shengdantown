import * as T from 'three';
import {pi,tau,turned,seeded} from '../corner/craft.js';
import {curve,cord,snowLine,drift,surface} from './sculpt.js';
import {sprig,leaf} from './botanical.js';
const pine=0x133e36,red=0xc1222b,wine=0x891a24,brass=0xffbb56,cream=0xffe3a9,wood=0x703524,snow=0xfffcfa;
const {sin,cos}=Math,sides=[-1,1];
export function bow(b,x,y,z,s){
  for(const side of sides){
    b.ball('knit',red,x+side*.124*s,y+.034*s,z,.141*s,.091*s,.062*s,0,0,side*.32);
    b.dot('felt',wine,x+side*.147*s,y+.027*s,z+.051*s,.088*s,.045*s,.019*s,0,0,side*.28);
    cord(b,'knit',red,[[x,y,z],[x+side*.065*s,y-.092*s,z+.04*s],[x+side*.121*s,y-.226*s,z+.028*s]],.042*s,7,7);
  }
  b.dot('knit',wine,x,y,z+.051*s,.071*s,.084*s,.063*s);
  b.dot('copper',brass,x,y,z+.105*s,.045*s,.046*s,.032*s);
}
const foot=turned([[0,0],[.251,0],[.258,.066],[.235,.095],[.215,.108],[.202,.25],[.181,.265],
  [.166,.296],[.137,.327],[.123,.411],[.123,.439],[.083,.452],[.081,.474],[0,.475]]);
const head=turned([[0,-.302],[.19,-.301],[.263,-.272],[.275,-.231],[.215,-.217],[0,-.217]]);
const dome=turned([[0,.231],[.328,.231],[.357,.264],[.333,.292],[.269,.307],[.192,.342],
  [.124,.399],[.081,.448],[.052,.454],[0,.454]]);
const pane=turned([[.15,-.225],[.177,-.184],[.195,.134],[.208,.239]],8);
const lampSnow=surface(26,6,(u,v)=>{
  const a=u*tau,r=(.333+.018*cos(7*a)+.011*sin(4*a))*(1-v)**.88;
  return [r*sin(a),.283+.223*(v**1.36)+(.021*sin(7*a)-.038*Math.max(0,sin(5*a))**4)*(1-v),r*cos(a)];
});
export function pedestal(b,x,z,s=1){
  b.put(foot,'enamel',pine,x,0,z,s,s,s);
  for(const [r,y] of [[.234,.091],[.203,.235],[.134,.371],[.123,.428]])
    b.put('ring','copper',brass,x,y*s,z,r*s,r*s,.101*s,pi/2);
  for(let j=0;j<8;j++){
    const a=j*tau/8;
    b.dot('copper',brass,x+.202*s*sin(a),.164*s,z+.202*s*cos(a),.018*s,.025*s,.018*s);
  }
  drift(b,x-.091*s,.019,z,.358*s,.094*s,.292*s,x);
}
export function lantern(b,l,x,y,z,s=1){
  b.put(head,'enamel',pine,x,y,z,s,s,s);
  b.put(dome,'enamel',pine,x,y,z,s,s,s);
  b.put(lampSnow,'snow',snow,x,y,z,s,s,s);
  l.put(pane,'glass',0xffedbe,x,y,z,s,s,s,0,pi/8);
  for(let j=0;j<8;j++){
    const a=(j+.5)*tau/8,dx=sin(a)*s,dz=cos(a)*s;
    const p=(r,u)=>[x+dx*r,y+u*s,z+dz*r];
    b.stick('enamel',pine,p(.158,-.239),p(.213,.237),.017*s);
    b.dot('copper',brass,...p(.203,.14),.026*s,.03*s,.026*s);
    b.dot('copper',brass,...p(.255,-.262),.017*s,.02*s,.017*s);
  }
  for(const [r,h] of [[.239,-.277],[.189,-.175],[.213,.146],[.343,.248]])
    b.put('ring','copper',brass,x,y+s*h,z,r*s,r*s,.107*s,pi/2);
  b.dot('copper',brass,x,y+.505*s,z,.068*s,.097*s,.068*s);
  for(const side of sides)l.put('disk','spill',0xffb348,x,y,z+.235*side*s,1.14*s,1,1.24*s,side*pi/2);
}
export function pinetree([b,m,t,l],lit,coarse){
  const rand=seeded(lit?397:210);
  const height=lit?3.61:4.83;
  b.put('pole','post',wood,0,.51,0,.181,1.02,.174);
  drift(b,0,.053,0,.59,.151,.548,3);
  for(let j=0;j<6;j++){
    const y=.55+j*(height-.82)/6,r=1.14-j*.155,gap=(height-.48-y)*.356+.13;
    const n=13-Math.floor(j*1.38);
    // Underside and upper snow skirt follow the same valleys between branches.
    for(const frost of [0,1]){
      const g=surface(n*(coarse?3:5),coarse?3:6,(u,v)=>{
        const a=u*tau,tip=(.5+.5*cos(n*a+j*1.618))**.54;
        const rr=r*(.804+.196*tip-.089*frost)*(1-v)**1.14;
        return [rr*sin(a),y+gap*v+(.198*(1-tip)+.063*sin(a*4)+.123*frost)*(1-v),rr*cos(a)];
      });
      (frost?t:m).put(g,frost?'snow':'felt',frost?snow:pine,0,0,0,1,1,1);
    }
    for(let k=0;k<n;k++){
      const a=(k*tau-j*1.618)/n,dx=sin(a),dz=cos(a);
      const h=y+.053*sin(4*a),r0=r*(.925+.144*rand());
      if(!coarse){
        const start=new T.Vector3(dx*r0*.404,h+gap*.44,dz*r0*.404);
        const end=new T.Vector3(dx*r0,h+.018,dz*r0);
        const twig=curve([start.toArray(),[dx*r0*.74,h+gap*.148,dz*r0*.74],end.toArray()]);
        cord(m,'felt',j%2?0x19402e:pine,[start.toArray(),end.toArray()],v=>.121*(1-v)+.028,4,6);
        for(const s of sides){
          for(let q=0;q<2;q++){
            const p=twig(.49+q*.316);
            leaf(m,p.x,p.y,p.z,a+s*.733,.141+.077*r,.081,1.96, q%2?0x265644:0x347552);
          }
        }
        snowLine(t,u=>twig(u*.946).add(new T.Vector3(0,.115-.026*u,0)),.109*r+.051,.065+.039*r,a,10,7);
      }
      if(lit){
        const x=dx*r0,z=dz*r0;
        m.put('pole','copper',brass,x,h-.012,z,.03,.073,.03);
        const c=(k+j)%3;
        if(c===0)m.dot('enamel',red,x,h-.108,z,.089,.099,.089);
        else l.dot('glow',c===1?0xffbc49:0xffe79e,x,h-.082,z,.051,.064,.051);
      }
    }
  }
  t.put('cone','snow',snow,0,height-.373,0,.238,.758,.238);
}

// Details shared by the original crate and the new range.
export function finishTrim(layers,kind){
  const [b,m,t]=layers;
  if(kind==='bench'){
    snowLine(t,curve([[-1.2,1.154,-.35],[0,1.145,-.354],[1.21,1.154,-.35]]),.119,.077,1,38);
    for(const s of sides){
      const x=s*1.066;
      cord(m,'enamel',pine,[[x,.497,-.256],[x,.757,-.247],[x,.795,-.123],[x,.779,.219],[x,.721,.263],[x,.536,.194]],.042,16,9);
      m.box('wood',0x995026,x,.809,.012,.129,.071,.485);
      t.dot('copper',brass,x,.66,.263,.039,.039,.017);
      for(const z of [-.28,.28]){
        b.put('pole','enamel',pine,s*.91,.06,z,.103,.122,.103);
        drift(b,s*.91,.036,z,.157,.062,.131,z,10);
      }
    }
    for(let i=0;i<11;i++){
      const x=.479+i*.044;
      m.stick('knit',i%3===0?cream:red,[x,.26,.345],[x+.008*sin(i),.158+.016*cos(i),.368],.014);
    }
    for(const y of [.319,.368])m.box('knit',cream,.695,y,.381,.506,.014,.012);
    sprig(t,-.911,1.024,-.24,.694);
  }else if(kind==='hearth'){
    for(const s of sides){
      m.put('pole','copper',brass,s*.469,.481,.53,.033,.535,.033);
      m.dot('copper',brass,s*.469,.761,.53,.071,.079,.071);
      sprig(t,s*.475,1.415,.566,.93);
    }
    for(let i=-3;i<=3;i++)m.stick('enamel',0x322629,[i*.133,.184,.475],[i*.133,.418,.539],.023);
    m.box('copper',brass,0,.385,.516,1.063,.049,.037);
  }else if(kind==='wreath'){
    for(let j=0;j<18;j++){
      const a=tau*j/18,x=.54*sin(a),y=1.01+.54*cos(a);
      for(const s of sides)t.dot('felt',j%2?pine:0x397548,x+.071*s*sin(a),y+.071*s*cos(a),.152,.053,.151,.063,0,0,-a+s*.91);
      if(j%3===0)t.dot('copper',brass,x,y,.203,.046,.047,.046);
    }
    bow(t,0,1.546,.243,1.02);
  }else if(kind==='lounger'){
    for(const s of sides){
      for(const u of [-1,1])m.box('knit',cream,.49*s+.35*u,.655,.227,.025,.011,1.211,.09);
      for(const x of [-.19,0,.19])m.dot('knit',s>0?wine:0xde9d70,.488*s+x,1.119,-.318,.027,.026,.021);
      m.dot('copper',brass,1.17*s,.39,.03,.023,.059,.059);
    }
  }else if(kind==='fox'){
    cord(m,'felt',0xe17432,[[-.18,.308,-.062],[-.467,.213,.029],[-.568,.166,.364],[-.434,.174,.561],[-.215,.19,.603]],t=>.04+.111*sin(t*2.84),16,10);
    m.ball('felt',cream,-.217,.19,.603,.165,.099,.104,0,-.13,.31);
    for(const s of sides){
      m.put('cone','felt',wine,s*.333,.995,.246,.11,.22,.066,0,0,-s*.26);
      m.dot('plain',snow,s*.151,.741,.578,.011,.014,.012);
    }
  }else if(kind==='gifts'){
    for(const [x,y,z] of [[.28,.69,0],[-.38,.46,.14],[-.29,.88,-.24]])
      bow(m,x,y+.112,z,.689);
  }else if(kind==='den'||kind==='birdhouse'){
    const house=kind==='birdhouse',h=house?1.658:.317,d=house?.317:.551;
    t.put('ring',house?'copper':'wood',house?brass:wood,0,h,d,house?.132:.333,house?.132:.324,.218);
    for(const s of sides){
      const x=(house?.306:.479)*s;
      m.box('wood',0xa05932,x,h-.084,d-.006,.081,house?.348:.431,.034);
      t.dot('copper',brass,x,h+.026,d+.022,.024,.028,.017);
    }
    sprig(t,0,house?1.942:.873,house?.381:.61,.773);
    if(house){
      for(let j=0;j<21;j++)m.dot('felt',j%2?cream:brass,.413*sin(j*3.84),1.393,.309+.05*cos(j*2),.024,.017,.017);
    }else m.dot('knit',wine,0,.106,.557,.306,.086,.161);
  }else if(['stage','cocoa','shop','cabin','stand'].includes(kind)){
    const end={stage:1.927,cocoa:1.927,shop:2.535,cabin:2.136,stand:1.089}[kind];
    const half={stage:2.54,cocoa:2.061,shop:3.4,cabin:2.52,stand:1.429}[kind];
    for(const s of sides){
      const x=half*s;
      drift(b,x,.046,end-.249,.358,.169,.339,x);
      if(kind==='stage'||kind==='cocoa')sprig(m,x,1.604,1.59,1.194);
      else if(kind==='stand')sprig(m,x,1.05,end,.851);
      else{
        for(const y of [.4,1.341,2.4])m.dot('copper',brass,x,y,end-.152,.044,.044,.038);
        sprig(m,s*half*.72,.823,end+.174,1.054);
      }
    }
  }
}
