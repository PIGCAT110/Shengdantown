import * as T from 'three';
import {workshop,group,paint,pi,shape} from '../corner/craft.js';
import {pedestal,lantern,pinetree,bow,finishTrim} from './trim.js';
import {birch,birchMaterial} from './birch.js';
import {decoration} from './decoration.js';
import {fairModel} from '../fair/craft.js';
import {hearth} from '../advent/enabled.js';
import {types} from './sites.js';

const snow=0xfff9fa,red=0xa32826,walnut=0x703924,toast=0xbf6b35,oak=0x91492c,green=0x235444,brass=0xe5a650;
const {sin,cos}=Math;
function sign(node,name,y,z,w,eyes){
  const texture=paint(512,g=>{
    g.fillStyle='#67301a';g.fillRect(0,0,512,512);
    for(const [colour,offset] of [['#ffcd70',9],['#391f15',17],['#1e4937',22]]){
      g.fillStyle=colour;g.beginPath();g.roundRect(offset,offset*3,512-2*offset,512-6*offset,80);g.fill();
    }
    g.save();g.scale(1,3.85);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff1b6';
    g.font='bold 80px Microsoft YaHei, sans-serif';g.fillText(name,eyes?307:256,68,eyes?289:361);
    if(eyes){
      g.beginPath();g.arc(102,67,45,0,2*pi);g.fillStyle='#b95421';g.fill();
      g.strokeStyle='#ffd27e';g.lineWidth=5;g.stroke();
      g.fillStyle=g.strokeStyle='#fff6cf';g.lineWidth=4;g.lineCap='round';
      for(const [i,e] of eyes.entries()){
        const x=i?119:85;
        if(e===2){g.font='bold 24px sans-serif';g.fillText('★',x,60);}
        else if(e===1){g.beginPath();g.moveTo(x-8,62);g.quadraticCurveTo(x,51,x+8,62);g.stroke();}
        else{g.beginPath();g.arc(x,58,6,0,2*pi);g.fill();}
      }
      g.beginPath();g.moveTo(88,79);g.quadraticCurveTo(102,93,116,79);g.stroke();
    }
    for(const x of [46,466]){
      g.beginPath();g.moveTo(x,47);g.lineTo(x+9,67);g.lineTo(x,87);g.lineTo(x-9,67);g.fill();
    }
    g.restore();
  });
  const label=new T.Mesh(new T.PlaneGeometry(w,w*.26),new T.MeshBasicMaterial({map:texture}));
  label.position.set(0,y,z);node.add(label);
}
function wreath(b,x,y,z,r){
  for(let i=0;i<16;i++){
    const a=i*pi/8,xx=x+r*cos(a),yy=y+r*sin(a);
    b.dot('felt',i%2?0x315337:0x456841,xx,yy,z,.09,.09,.065);
    if(i%3===0)b.dot('enamel',red,xx,yy,z+.059,.043,.043,.043);
  }
  for(const s of [-1,1])b.box('felt',red,x+s*.071,y+r,z+.09,.139,.116,.065,0,0,s*.31);
}
function awning(b,w,y,z,col){
  const n=2*Math.floor(w*1.39)+1;
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*w/n,c=i%2?0xffe3a4:col;
    b.box('felt',c,x,y,z,w/n+.013,.096,1.025,.39);
    b.dot('felt',c,x,y-.24,z+.46,w/n*.5,.147,.077);
    if(i%2===0)b.box('snow',snow,x,y+.092,z-.268,w/n+.032,.085,.34,.34);
  }
}
function house(layers,shop,title,eyes){
  const [base,wall,top,lit,board]=layers;
  const w=shop?6.84:5.04,d=shop?4.5:3.73,half=w/2,end=d/2,roof=shop?3.51:3.09,rise=shop?2.05:2.19;
  base.box('wood',walnut,0,.13,0,w+.29,.35,d+.15);
  base.box('wood',toast,0,.115,end+.21,1.89,.21,.76);
  base.box('snow',snow,0,.074,end+.49,1.98,.122,.32);
  wall.cube('post',oak,0,roof*.5,0,w,roof,d);
  for(let i=0;i<12;i++){
    const y=.32+(i+.5)*(roof-.3)/12;
    wall.box('wood',i%3===2?0xa2532a:0xb96532,0,y,0,w+.078,(roof-.3)/12,d+.075);
  }
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      wall.box('post',walnut,s*half,roof*.5,k*end,.252,roof+.05,.245);
      wall.box('wood',walnut,s*half,roof-.12,k*(end-.68),.18,.17,1.79,-k*.56);
    }
    const xx=s*w*.297,ww=shop?1.87:1.18;
    wall.box('wood',walnut,xx,1.6,end+.06,ww+.31,1.84,.13);
    lit.cube('glass',0xffe8ba,xx,1.62,end+.146,ww,1.58,.062);
    for(const offset of [-.5,-.166,.166,.5])wall.box('post',toast,xx+offset*ww,1.6,end+.203,.069,1.74,.082);
    for(const yy of [.85,1.65,2.013,2.39])wall.box('wood',walnut,xx,yy,end+.214,ww+.14,.075,.076);
    wall.box('wood',walnut,xx,.74,end+.17,ww+.41,.193,.42);
    for(let j=0;j<8;j++){
      const x=xx+(j-3.5)*ww/8;
      wall.dot('felt',j%2?0x335535:0x4b6634,x,.861,end+.324,.194,.103,.12);
      wall.dot('snow',snow,x,.956,end+.322,.14,.04,.092);
      wall.dot('enamel',red,x,.889,end+.436,.045,.045,.042);
      if(shop&&j%2){
        wall.dot('plain',0xe68d39,x-.095,1.088,end+.234,.151,.128,.08);
        wall.dot('snow',0xffefc5,x-.095,1.15,end+.246,.117,.082,.082);
      }
    }
    for(const j of [-1,1]){
      const x=s*(half+.093),z=j*d*.247;
      wall.box('wood',walnut,x,1.65,z,.13,1.69,1.29);
      lit.cube('glass',0xffebb0,x+s*.08,1.65,z,.035,1.44,1.09);
      wall.cube('post',oak,x+s*.122,1.65,z,.077,1.56,.07);
      wall.cube('wood',oak,x+s*.134,1.65,z,.075,.073,1.13);
      wall.box('snow',snow,x+s*.102,.831,z,.231,.092,1.36);
    }
    wall.box('post',walnut,s*.76,1.34,end+.11,.161,2.65,.15);
  }
  wall.box('wood',walnut,0,1.42,end+.09,1.48,2.51,.13);
  if(eyes){
    wall.box('plain',0x351c1b,0,1.38,end+.16,1.35,2.24,.08);
    for(const s of [-1,1])wall.box('post',green,s*.61,1.37,end+.39,.083,2.25,.46);
    baker(wall,end+.42);
  }else{
    for(let i=-3;i<=3;i++)wall.box('post',shop?green:0x843826,i*.186,1.41,end+.16,.185,2.25,.075);
    wall.dot('copper',brass,.45,1.11,end+.259,.074,.074,.075);
    wreath(wall,0,1.856,end+.264,.281);
  }
  if(shop)awning(wall,6.58,2.791,end+.304,red);
  for(let i=0;i<12;i++){
    const y=roof+(i+.5)*rise/12;
    top.cube('wood',i%2?oak:toast,0,y,0,w*(1-i/12),rise/12+.015,d);
  }
  const angle=Math.atan(rise/half),length=Math.hypot(half,rise)+.51;
  for(const s of [-1,1]){
    const x=s*(half*.5+.132),y=roof+rise*.5-.09;
    top.box('wood',walnut,x,y,0,length,.331,d+1,0,0,-s*angle);
    top.box('snow',snow,x,y+.257,0,length+.044,.32,d+1.06,0,0,-s*angle);
    top.box('wood',shop?red:green,x,y,end+.498,length,.172,.124,0,0,-s*angle);
    const n=shop?17:13;
    for(let j=0;j<n;j++){
      const u=(j+.4)/n,xx=s*(half+.331)*u,yy=roof+rise*(1-u)-.16*u;
      top.dot('snow',snow,xx,yy+.298+.046*cos(5*j),end+.489,.236,.156,.166);
      if(j%2===0)lit.dot('glow',0xffab3c,xx,yy-.106,end+.589,.055,.059,.055);
    }
    for(let j=0;j<12;j++)top.dot('snow',snow,s*(half+.4),roof+.01,(j-5.5)*(d+.65)/12,.152,.147,.32);
  }
  top.box('snow',snow,0,roof+rise+.27,0,.53,.32,d+1);
  const u=-half*.46,v=-.934,cap=roof+rise+.65;
  top.box('wood',0x883e27,u,roof+rise-.361,v,.66,1.69,.74);
  top.box('wood',walnut,u,roof+rise+.5,v,.837,.233,.85);
  top.box('snow',snow,u,cap,v,.843,.152,.912);
  if(hearth)top.root.parent.userData.flue={u,v,y:cap+.076};
  const pane=roof+rise*.51;
  top.put('ring','wood',walnut,0,pane,end+.12,.41,.41,.59);
  lit.dot('glass',0xffc670,0,pane,end+.1,.38,.38,.045);
  for(const a of [0,pi/2])top.cube('wood',oak,0,pane,end+.179,.067,.76,.052,0,0,a);
  if(shop){
    board.box('wood',walnut,0,3.46,end+.322,2.69,.83,.156);
    sign(board.root,title,3.46,end+.412,2.53,eyes);
    for(const s of [-1,1])board.stick('copper',brass,[s,3.74,end+.34],[s,4.145,end+.182],.026);
  }
}
function baker(b,z){
  b.ball('felt',0xf5dfad,0,.881,z,.261,.432,.193);
  b.box('knit',green,0,.853,z+.156,.39,.46,.097);
  b.ball('felt',0xe39c71,0,1.447,z,.311,.302,.281);
  b.put('pole','knit',snow,0,1.671,z,.31,.151,.298);
  for(let i=-1;i<=1;i++)b.ball('felt',snow,i*.162,1.79-.06*Math.abs(i),z,.201,.164,.289);
  for(const s of [-1,1]){
    b.ball('leather',walnut,s*.135,.437,z+.024,.111,.141,.158);
    b.ball('plain',0x301b1a,s*.101,1.456,z+.269,.027,.034,.021);
    b.ball('felt',0xe87855,s*.168,1.393,z+.231,.051,.027,.015);
    b.stick('knit',snow,[s*.177,1.051,z],[s*.334,1.03+s*.16,z+.074],.09);
    b.ball('knit',red,s*.36,1.05+s*.206,z+.146,.101,.123,.093);
    b.ball('felt',snow,s*.064,1.347,z+.256,.08,.033,.029,0,0,s*.15);
  }
  b.ball('plain',0xf19c72,0,1.396,z+.274,.058,.049,.061);
}
function furnishing(layers,kind,coarse){
  const [b,m,t,l]=layers;
  if(kind==='lamp'){
    pedestal(b,0,0);
    m.put('pole','enamel',green,0,1.23,0,.072,2.09,.072);
    for(const h of [.49,1.88,2.08])m.put('pole','copper',brass,0,h,0,.113,.072,.113);
    lantern(t,l,0,2.324,0,.94);
    bow(m,0,1.963,.102,.899);
    l.put('disk','spill',0xffb444,0,.043,0,4.37,1,4.37);
  }else if(kind==='fir'){
    pinetree(layers,false,coarse);
  }else if(kind==='bench'){
    for(let i=-1;i<=1;i++)m.box('wood',green,0,.51,i*.23,2.35,.113,.215);
    for(const y of [.77,1.02])t.box('wood',green,0,y,-.345,2.361,.191,.106,-.19);
    for(const x of [-.91,.91]){
      for(const z of [-.28,.28])b.box('enamel',walnut,x,.273,z,.118,.55,.124);
      b.box('enamel',walnut,x,.727,-.376,.109,.836,.113,-.19);
      for(const y of [.77,1.012])t.dot('copper',brass,x,y,-.28,.027,.027,.022);
    }
    m.box('knit',red,.695,.589,.054,.51,.081,.598);
    m.box('knit',red,.695,.41,.344,.51,.368,.065);
    for(const x of [.54,.85])m.box('knit',0xffe9c6,x,.426,.383,.042,.369,.031);
  }else if(kind==='stand'){
    b.box('wood',walnut,0,.49,0,3.14,.98,1.73);
    m.box('wood',toast,0,1,0,3.33,.17,1.98);
    for(const x of [-1.43,1.43])m.box('post',oak,x,1.76,.1,.143,1.63,.149);
    for(let i=-4;i<=4;i++){
      b.box('post',green,i*.332,.54,.876,.313,.813,.095);
      l.dot('glow',0xffb944,i*.355,2.073,.821,.067,.083,.068);
      if(i%2){
        m.put('pole','enamel',i>0?red:green,i*.24,1.22,.41,.107,.266,.107);
        m.dot('plain',0xf3d0a2,i*.24,1.37,.41,.099,.07,.099);
      }
    }
    t.box('wood',walnut,0,2.58,0,3.43,.204,2.143);
    t.box('snow',snow,0,2.749,0,3.46,.189,2.18);
    awning(t,3.435,2.437,.693,green);
    wreath(b,0,.51,.986,.237);
  }else if(kind==='den'){
    b.box('wood',oak,0,.361,0,1.224,.738,1.08);
    m.dot('plain',0x341a18,0,.32,.544,.325,.393,.043);
    m.dot('knit',red,0,.093,.538,.332,.09,.189);
    for(const s of [-1,1]){
      t.box('wood',red,s*.344,.828,0,.825,.137,1.24,0,0,-s*.449);
      t.box('snow',snow,s*.344,.924,0,.832,.103,1.26,0,0,-s*.449);
    }
  }else{
    for(const [x,z,y,w,c] of [[.28,0,.69,.694,red],[-.38,.14,.46,.5,green],[-.29,-.24,.88,.361,brass]]){
      m.box('felt',c,x,y/2,z,w,y,w);
      m.box('knit',0xffd183,x,y/2,z,.096,y+.014,w+.018);
      m.box('knit',0xffd183,x,y/2,z,w+.015,y+.012,.107);
      for(const s of [-1,1])m.dot('felt',0xffca58,x+s*.079,y+.058,z,.089,.064,.069);
    }
  }
}
export function pattern(kit,o){
  const node=new T.Group(),t=types[o.kind];
  const layers=['base','walls','roof','warm','sign'].map(name=>{
    const root=group(node);root.name=name;
    return {...workshop(root,kit),root};
  });
  if(o.kind==='shop'||o.kind==='cabin')house(layers,o.kind==='shop',o.sign,o.eyes);
  else if(o.kind==='birch'){birchMaterial(kit);birch(layers,o.variant,o.coarse);}
  else if(t.decor)decoration(layers,o.kind,o.coarse);
  else if(t.fair)fairModel(layers,o,kit,sign,wreath);
  else furnishing(layers,o.kind,o.coarse);
  finishTrim(layers,o.kind);
  layers[0].put('disk','shadow',0x50252b,0,.032,0,t.w*1.74,1,t.d*1.73);
  if(o.kind==='shop'||o.kind==='cabin')layers[3].put('disk','spill',0xffbb74,0,.044,t.d*.45,t.w,1,3.9);
  for(const l of layers)l.finish();
  return node;
}
