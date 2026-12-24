import * as T from 'three';
import {group} from '../corner/craft.js';
import {cavity} from '../corner/cavity.js';
import {loft,bendWeights,shade} from '../corner/rig.js';
import {hipY,halfStance} from '../corner/locomotion.js';
import {maker,materials,red,pine,ivory,cream,gold,ginger,leather,chocolate,flake} from './toy-clay.js';

const {PI,sin,cos}=Math;
const tan=0xfba03c;
function scallops(b,x,y,z,w,d,size,n){
  for(let i=0;i<n;i++){
    const a=i*PI*2/n;
    b.egg(cream,x+w*sin(a),y+.003*sin(3*a),z+d*cos(a),size,size*.806,size*.78,0,a);
  }
}
function muffler(b,boy){
  const color=boy?pine:red;
  for(const [y,angle] of [[.867,-.07],[.928,.086]]){
    b.put(loft([[-.053,.164,.148],[-.048,.225,.205],[-.027,.254,.233],
      [.012,.255,.237],[.04,.245,.213],[.059,.17,.17],[.06,.002,.002]],52,3),
      color,0,y,-.006,1,1,1,0,0,angle);
  }
  if(!boy){
    for(const s of [-1,1])flake(b,s*.072,.90,-.246,.058,s*.15);
    for(let i=-2;i<=2;i++)b.block(cream,0,.901+i*.024,-.247,.024,.024,.012,0,0,PI*.25);
  }
}
function scarfTail(b,boy){
  const d=boy?-.161:-.114,color=boy?pine:red;
  b.block(color,d,.75,-.243,.143,.242,.061,.027,.09,-.184);
  if(!boy){
    for(const y of [.654,.794])for(let i=-3;i<=3;i++){
      b.block(cream,d+i*.018+(y-.75)*.18,y-i*.0032,-.273,.025,.025,.015,0,.09,PI*.195);
    }
    flake(b,d-.008,.723,-.278,.051);
  }
  for(let i=0;i<4;i++)b.block(color,d-.086+.036*i,.599-.006*i,-.249,.039,.095,.059,.061,0,-.19);
}
export function toyCoat(chest,kit,index){
  const b=maker(chest,kit),boy=!!index,coat=boy?ginger:ivory;
  const hem=boy?.277:.32;
  b.put(loft([[.379,.01],[.381,hem-.016,.209],[.395,hem,.227],[.445,hem-.006,.226],
    [.64,.254,.203],[.768,.236,.194],[.862,.238,.181],[.91,.19,.142],[.942,.05,.05]],54,3),coat);
  b.block(boy?0xd86a1d:0xf5d5a7,0,.62,-.207,.017,.47,.021,.103);
  if(!boy){
    b.put(loft([[.31,.003,.003],[.316,.277,.204],[.334,.301,.215],[.418,.283,.207]],
      100,3,(p,a)=>{p.x+=.008*sin(a)*sin(a*20);p.z+=.008*cos(a)*sin(a*20);}),0xb91828);
    for(let i=0;i<20;i++){
      const a=PI*i*.1;
      b.block(red,.289*sin(a),.36,.213*cos(a),.056,.088,.019,0,a);
    }
    scallops(b,0,.408,0,.292,.217,.044,26);
    b.curl(leather,[[-.209,.914,-.048],[-.124,.827,-.186],[.02,.707,-.221],[.179,.565,-.216],[.226,.549,-.182]],.016);
    b.curl(leather,[[-.209,.914,-.048],[-.178,.884,.139],[.018,.693,.219],[.237,.562,.143],[.276,.536,0]],.017);
  }else{
    b.put(loft([[.382,.241,.195],[.391,.282,.238],[.415,.287,.24],[.434,.278,.231],[.44,.268,.218]],48,3),ginger);
    for(const s of [-1,1]){
      b.block(0xbb5e27,s*.182,.538,-.172,.137,.133,.052,.12,-s*.586);
      b.block(ginger,s*.182,.548,-.179,.128,.13,.047,.12,-s*.586);
      b.block(tan,s*.184,.586,-.2,.134,.067,.039,.12,-s*.586);
      b.egg(gold,s*.193,.575,-.224,.018,.018,.014);
      b.curl(0x844324,[[s*.194,.623,-.147],[s*.206,.794,-.138],
        [s*.176,.897,-.045],[s*.17,.834,.129],[s*.152,.731,.211]],.028);
      b.block(gold,s*.205,.733,-.167,.062,.044,.027,0,-s*.375);
      b.block(0x81421e,s*.209,.741,-.179,.044,.022,.017,0,-s*.375);
    }
    for(const s of [-1,1])for(let i=0;i<4;i++){
      b.egg(cream,s*(.183+i*.029),.857+i*.008,-.173+.031*i,.042,.047,.043);
    }
  }
  for(let i=0;i<3;i++){
    const y=.493+i*.12,z=-.229+i*.013;
    for(const s of [-1,1])b.egg(boy?0xf9c080:chocolate,s*.059,y,z,.025,.026,.013);
    for(const s of [-1,1])b.curl(boy?cream:0x723822,[[-.052,y+s*.008,z-.015],[0,y+.006+s*.007,z-.02],[.052,y+s*.008,z-.015]],.0065,7);
    b.egg(chocolate,.025,y,z-.03,.019,.039,.02,0,0,-.63);
  }
  muffler(b,boy);
  b.done();cavity(chest,78,1.58);
  const tail=group(chest),yarn=maker(tail,kit);
  scarfTail(yarn,boy);
  yarn.done();cavity(tail,52,1.22);
  return tail;
}

export function toyBag(rig,parent,kit,index){
  const pack=!!index;
  const hinge=rig.joint(pack?'Rucksack':'Satchel',parent,pack?0:.213,pack?-.093:0,pack?.226:-.174);
  const b=maker(hinge,kit);
  if(pack){
    b.curl(leather,[[-.059,.133,.023],[0,.223,.031],[.059,.133,.023]],.017);
    b.block(0x80401e,0,0,0,.331,.323,.163);
    b.block(0xa24a24,0,.082,.072,.331,.156,.081);
    b.block(0xb55a29,0,-.073,.081,.248,.122,.07);
    b.block(leather,0,-.046,.115,.255,.068,.02);
    for(const s of [-1,1]){
      b.block(chocolate,s*.098,.044,.116,.04,.123,.024);
      b.block(gold,s*.098,.031,.132,.048,.04,.016);
      b.block(leather,s*.165,-.051,.003,.073,.129,.108);
      b.block(gold,s*.201,-.028,0,.014,.038,.033);
    }
  }else{
    b.block(0x9b451f,0,0,0,.222,.154,.089);
    b.block(0xc3652d,0,.031,-.042,.218,.097,.042);
    b.egg(gold,0,.014,-.065,.024,.023,.01);
  }
  b.done();cavity(hinge,52,1.42);
  const carry=(g,epoch,dt,reduced,kneel,pair,show)=>{
    const fold=pair?.kind==='carry'&&!pair.rider?pair.weight:0;
    hinge.visible=show;
    if(pack){
      hinge.scale.z=1-.955*fold;hinge.position.z=.226-.104*fold;
      hinge.visible=show&&fold<.94;
    }else{
      const side=pair?.kind==='hug'?pair.weight:0;
      hinge.position.set(.213+.096*side,.009,-.201+.102*side);
      hinge.rotation.set(-.016+.12*kneel,-.49-.74*side,-.276+(reduced?0:.101*g.strike));
    }
  };
  carry.hinge=hinge;return carry;
}
export function toyMitten(node,kit,index,s,large){
  const hand=group(node),b=maker(hand,kit),hat=index?pine:red;
  if(large)b.egg(index?ginger:ivory,0,.358,0,.102,.285,.105);
  b.egg(hat,0,-.029,0,.08,.109,.068);
  b.egg(hat,(large?s:-s)*.062,-.008,-.043,.034,.061,.034,-.25,0,s*.48);
  if(index)b.block(tan,0,.065,0,.213,.098,.215);
  else{
    scallops(b,0,.072,0,.081,.083,.04,10);
    flake(b,0,-.031,large?.069:-.069,.043);
  }
  b.done();cavity(hand,46,1.1);
  if(large){
    group(hand).name='wool-pile';
    for(const part of hand.children)part.castShadow=part.receiveShadow=false;
  }
  return hand;
}
export function toySleeve(rig,node,kit,chain,s,index){
  const g=loft([[-.438,0],[-.419,.064],[-.393,.081],[-.32,.097],[-.235,.091],
    [-.137,.097],[-.037,.104],[.023,.097],[.069,.059],[.082,0]],36,3);
  shade(g,index?ginger:ivory,(x,y,z,ny)=>.938+ny*.1-.32*Math.exp(-(((y+.373)/.043)**2))
    -.23*Math.exp(-(((x+s*.067)/.058)**2))-.16*Math.exp(-((y/.088)**2)));
  g.translate(.221*s,.874,-.012);
  rig.skin(node,g,materials(kit).coloured.clay,'coat-sleeve',bendWeights(chain.clothing(),.874,.117));
}
export function toyLegs(rig,node,kit,chain,s,index){
  const w=index?.099:.076;
  const g=loft([[-.407,0],[-.394,w*.6],[-.331,w*.84],[-.231,w*.97],[-.092,w+.008],[0,w],[.046,0]],32,3);
  shade(g,index?0x683422:ivory,(x,y,z,ny)=>.95+ny*.1-.39*Math.exp(-(((y+.134)/.087)**2))
    -.24*Math.exp(-(((y+.338)/.042)**2)));
  g.translate(s*halfStance,hipY,0);
  // The last few centimetres tuck inside the boot even when crouching.
  const bend=bendWeights(chain.clothing(),hipY,.098);
  rig.skin(node,g,materials(kit).coloured.clay,'winter-leggings',(x,y)=>{
    const u=T.MathUtils.smoothstep(y,.127,.293);
    if(u===1)return bend(x,y);
    if(!u)return [chain.tip,1];
    const weights=bend(x,y);
    for(let i=1;i<weights.length;i+=2)weights[i]*=u;
    return [...weights,chain.tip,1-u];
  });
}
export function toyBoot(upper,kit,index){
  const b=maker(upper,kit);
  b.put(loft([[0,.002,.002],[.002,.097,.142],[.012,.105,.151],[.037,.106,.151],[.045,.097,.144]],
    42,3),0xcd7334,0,0,-.036,1,1,1);
  b.put(loft([[.036,.092,.145,0,-.036],[.058,.105,.156,0,-.036],[.091,.103,.152,0,-.036],
    [.126,.1,.121,0,-.021],[.151,.092,.098],[.203,.095,.092],[.217,.006,.006]],42,3),index?0x76371c:0x974624);
  if(index)b.put(loft([[.162,.08],[.176,.114],[.22,.114],[.232,.103],[.235,.062]],34,3),0x9d5433);
  else scallops(b,0,.19,0,.088,.09,.037,11);
  b.curl(0xdb8241,[[-.062,.115,-.126],[0,.141,-.131],[.062,.115,-.126]],.011);
  b.done();cavity(upper,42,1.16);
}
