import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {group,workshop,v,pi,tau,turned} from './craft.js';
import {ankleY,hipY,halfStance,groomed,surface} from './locomotion.js';
import {blend,loft,shade,bendWeights} from './rig.js';
import {groom} from './fur.js';
import {cavity} from './cavity.js';
import {toyBoot} from '../pair/toy-wear.js';

const unit=[0,0,0,1,1,1],gold=0xf1b761;
const sphere=new T.SphereGeometry(1,28,19);
const rounded=new RoundedBoxGeometry(1,1,1,3,.19);
const curve=(points,r,n=16,m=8)=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>v(...p))),n,r,m);
const {cos,sin,exp}=Math;
const shadow=(v,c,w)=>exp(-(((v-c)/w)**2));
const knitted=(p,a,amount,n)=>{
  const d=amount*(.5+.5*cos(n*a+.75*p.y))**2;
  p.x+=sin(a)*d;p.z+=cos(a)*d;
};

export function sleeve(rig,node,kit,chain,s,col){
  const form=loft([
    [-.437,0],[-.426,.065],[-.407,.082],[-.39,.094],[-.379,.098],[-.362,.1],[-.357,.099],[-.351,.094],[-.345,.096],
    [-.316,.098],[-.276,.092],[-.255,.099],[-.234,.095],[-.206,.101],
    [-.158,.096],[-.115,.098],[-.044,.102],[0,.101],[.043,.088],[.073,.059],[.083,.025],[.085,0]
  ],88,4,(p,a)=>{
    const lobe=sin(4*a+p.y*10)*.0025+sin(7*a-p.y*12)*.0018;
    const seam=shadow(sin(a-.98*s+.26*p.y),0,.079)*shadow(p.y,-.177,.209);
    const roll=shadow(p.y,-.236,.089)*.0031*cos(111*p.y+2.09*sin(a));
    const contour=lobe+roll-.0027*seam;
    p.x+=sin(a)*contour;p.z+=cos(a)*contour;
    p.y+=(.013*sin(2*a+3*p.y)+.003*sin(3*a))*shadow(p.y,-.234,.116);
  });
  shade(form,col,(x,y,z,ny)=>1-.274*shadow(y,-.405,.043)-.131*shadow(y,-.233,.026)
    -.178*shadow(y,-.351,.009)-.19*shadow(x,-s*.105,.05)+.122*ny
    -.218*shadow(sin(Math.atan2(x,z)-.98*s+.26*y),0,.08)*shadow(y,-.177,.21));
  form.translate(s*.221,.874,-.012);
  const weights=bendWeights(chain.clothing(),.874,.117);
  rig.skin(node,form,kit.coloured.felt,'coat-sleeve',weights);
  const pile=groom(form,3850,713+s,.0046,.00046,(dir,p,n)=>{
    dir.set(.18*n.x,-1,.11);return p.y<.484?0:1;
  });
  rig.skin(node,pile,kit.mats.pile,'wool-pile',weights);
}
export function leggings(rig,node,kit,leg,s,index){
  const sock=loft([
    [-.417,0],[-.403,.065],[-.377,.073],[-.34,.079],[-.314,.079],[-.266,.072],
    [-.239,.078],[-.205,.079],[-.148,.088],[-.066,.093],[.011,.092],[.059,.083],[.075,0]
  ],84,3,(p,a)=>knitted(p,a,.00165,21));
  shade(sock,index?0x704936:0xfff4d9,(x,y)=>.989-.32*shadow(y,-.096,.086)-.24*shadow(y,-.347,.036));
  sock.translate(s*halfStance,hipY,0);
  rig.skin(node,sock,kit.coloured.knit,'ribbed-tights',bendWeights(leg.clothing(),hipY,.101));
  if(index){
    const cords=loft([
      [-.343,.068],[-.336,.093],[-.321,.102],[-.303,.102],[-.299,.093],[-.284,.1],
      [-.268,.089],[-.249,.09],[-.218,.103],[-.173,.103],[-.132,.108],[.036,.107],[.07,0]
    ],72,3,(p,a)=>{
      knitted(p,a,.0017,18);p.y+=.009*cos(2*a-5*p.y)*shadow(p.y,-.289,.074);
    });
    shade(cords,0x805342,(x,y,z,ny)=>1+.15*ny-.2*shadow(y,-.141,.079));
    cords.translate(s*halfStance,hipY,0);
    rig.skin(node,cords,kit.coloured.felt,'corduroy',bendWeights(leg,hipY,.101));
  }
}
const sole=(y,w)=>loft([[y,0,0,0,-.032],[y+.001,.088,.141,0,-.034],[y+.006,w,.153,0,-.036],
  [y+.022,w,.157,0,-.038],[y+.031,w-.004,.151,0,-.036],[y+.032,.086,.135,0,-.036]],56,2);
const vamp=loft([
  [.026,0,0,0,-.037],[.031,.094,.145,0,-.035],[.043,.105,.153,0,-.038],
  [.059,.105,.151,0,-.04],[.086,.102,.143,0,-.035],[.101,.097,.128,0,-.023],
  [.115,.096,.113,0,-.015],[.137,.092,.097],[.168,.092,.094],[.186,.096,.097],[.204,.091,.091],[.211,.071,.076]
],60,3);
const welt=loft([[.03,.094,.148,0,-.036],[.032,.105,.156,0,-.037],
  [.04,.107,.155,0,-.037],[.045,.105,.153,0,-.037],[.046,.099,.149,0,-.035]],60,2);
const sheep=loft([[.176,.088],[.178,.097],[.187,.105],[.208,.108],[.221,.102],[.227,.091],[.226,.075]],64,3,(p,a)=>{
  const f=.0017*sin(a*15-46*p.y)+.0022*cos(a*13+127*p.y);
  p.x+=f*sin(a);p.z+=f*cos(a);p.y+=f;
});
const rubber=sole(.005,.104);
const stripe=turned([[.097,.159],[.098,.166],[.096,.17]],48);

function leatherBoot(upper,kit,index,s){
  const b=workshop(upper,kit);
  upper.scale.set(.836,.766,.885);
  const leather=index?0x894329:0xa55021,trim=index?0xae7341:0xcd8248;
  b.put(vamp,'leather',leather,...unit);
  b.put(welt,'leather',trim,...unit);
  b.put(rubber,'leather',0x40211c,...unit);
  b.put(sheep,'felt',index?0xf5d3a7:0xffe8c8,...unit);
  b.put(stripe,'leather',0x74361e,...unit);
  for(let i=0;i<6;i++)for(const k of [-1,1]){
    const d=Math.abs(i-2.53);
    b.box('leather',0x623321,k*(.046-.002*d),.0065,.066-i*.042,.085-.005*d,.013,.022,0,k*.25);
  }
  for(let j=0;j<28;j++){
    const a=tau*j/28;
    b.put(sphere,'plain',0xe7a975,.105*sin(a),.04,.155*cos(a)-.037,.006,.0017,.002,0,a);
  }
  for(let j=0;j<3;j++){
    const h=.105+j*.026,d=[-.144,-.104,-.096][j];
    for(const side of [-1,1]){
      b.put(sphere,'copper',gold,.041*side,h,d,.009,.009,.007);
      b.put(curve([[-.041,h+.009*side,d-.003],[.003,h,d-.014],[.041,h-.009*side,d-.003]],.0038,8),
        'felt',0xe8bd79,...unit);
    }
  }
  for(const k of [-1,1]){
    b.put(curve([[0,.161,-.107],[.032*k,.178,-.103],[.062*k,.158,-.092],[.04*k,.15,-.101],[.007*k,.16,-.108]],.004,14),
      'felt',0xf1d299,...unit);
    b.put(curve([[.006*k,.157,-.112],[.019*k,.13,-.116],[.035*k,.103,-.158]],.0035,7),'felt',0xf9ce8b,...unit);
    b.put(curve([[.015*k,.05,.114],[.016*k,.104,.097],[.013*k,.159,.096]],.0022,7),'leather',trim,...unit);
  }
  b.put(rounded,'leather',trim,0,.12,.094,.027,.128,.013);
  b.put(curve([[0,.169,.099],[0,.231,.114],[0,.241,.095],[0,.19,.089]],.008,14),'leather',leather,...unit);
  b.put(sphere,'copper',gold,.098*s,.146,.004,.006,.012,.012);
  b.finish();cavity(upper,58,1.04);
}
export function shoes(parent,kit,index,s,cartoon=false){
  const foot=group(parent,0,-ankleY),upper=group(foot);
  if(cartoon)toyBoot(upper,kit,index);
  else leatherBoot(upper,kit,index,s);
  const blade=group(foot),metal=workshop(blade,kit);
  metal.put(rounded,'copper',0xbddefa,0,-.044,-.021,.013,.018,.319);
  metal.put(curve([[0,-.044,-.162],[0,-.038,-.18],[0,-.023,-.196],[0,.003,-.202]],.008,13),'copper',0xdaf0ff,...unit);
  for(const t of [-1,1]){
    metal.put(rounded,'copper',0x93b6cd,0,-.019,.092*t-.026,.024,.041,.035);
    metal.put(rounded,'copper',0xe1efff,0,-.006,.092*t-.026,.081,.02,.074);
  }
  metal.finish();
  const ski=group(foot),board=workshop(ski,kit);ski.name='piste-board';
  const tint=index?0x276355:0xb92c2a;
  for(const [color,h,k] of [[0x29313b,-.04,1],[tint,-.035,.995],[0xffdfa5,-.033,.76],[tint,-.031,.6]]){
    board.put(runner,'enamel',color,0,h,0,k,1,1);
  }
  for(const i of [-1,1]){
    board.put(rounded,'leather',0x48302b,0,-.012,i*.147-.04,.133,.026,.086);
    board.put(rounded,'copper',0xabbbca,0,.019,i*.16-.04,.098,.047,.037);
    board.put(rounded,'enamel',0xffe2aa,0,-.012,i*.47,.074,.007,.071,0,pi*.25);
    board.put(rounded,'enamel',tint,0,-.007,i*.47,.044,.005,.041,0,pi*.25);
  }
  board.finish();
  return {foot,blade,ski};
}

// Fit the underside of the actual sidecut to the snow, including when the
// ski is edged across the fall line. Sample the lower half of each loft
// ring once, then reuse those local coordinates for both sets of skis.
const runner=loft([[-.695,.006,.003,0,.024],[-.679,.051,.011,0,.009],[-.644,.067,.014],
  [-.53,.068,.014],[-.406,.062,.014],[-.112,.056,.014,0,.005],
  [.21,.056,.014,0,.004],[.545,.066,.014],[.68,.071,.014],
  [.768,.072,.014,0,.017],[.848,.059,.014,0,.068],[.89,.023,.013,0,.102],[.897,0,.002,0,.109]],28,4)
  .rotateX(-pi/2);
const soleSamples=[];
for(let i=0,pts=runner.attributes.position;i<pts.count;i++){
  if(i%29<7||i%29>21)continue;
  soleSamples.push(pts.getX(i),pts.getY(i)-.04,pts.getZ(i));
}
export function boardFit(f){
  const cr=cos(f.roll),sr=sin(f.roll),cp=cos(f.slope),sp=sin(f.slope),ca=cos(f.yaw),sa=sin(f.yaw);
  let y=-Infinity;
  for(let j=0;j<soleSamples.length;j+=3){
    const x=soleSamples[j],h=soleSamples[j+1],z=soleSamples[j+2];
    const right=x*cr-h*sr,rolled=x*sr+h*cr,back=z*cp+rolled*sp;
    const ground=groomed(f.wx+ca*right-sa*back,f.wz+sa*right+ca*back);
    y=Math.max(y,ground-rolled*cp+z*sp);
  }
  return y-surface(f.wx,f.wz)-f.lift;
}

export function skiPole(parent,kit,index){
  const node=group(parent),b=workshop(node,kit);
  const color=index?0x174f43:0x8a1c22;
  b.put(turned([[0,-1.035],[.005,-1.019],[.008,-.951],[.011,-.237],[.013,-.132],[0,-.068]],24),'copper',0xffd297,...unit);
  b.put(turned([[.009,-.789],[.011,-.781],[.013,-.216],[.014,-.144]],24),'enamel',color,...unit);
  b.put(turned([[.011,-.153],[.024,-.149],[.022,-.089],[.021,.061],[.028,.073],[.026,.091],[0,.096]],28),'leather',0x503225,...unit);
  for(const h of [-.193,-.169,.069,.092]){
    const r=h<0?.014:.028;
    b.put(turned([[r*.8,h-.004],[r,h-.003],[r,h+.003],[r*.79,h+.004]],32),'copper',0xf1b96a,...unit);
  }
  b.put(turned([[.025,.093],[.022,.098],[.016,.101],[0,.102]],32),'enamel',color,...unit);
  for(let k=0;k<4;k++){
    const y=.009*k+.024;
    b.put(turned([[.021,y-.004],[.0226,y],[.021,y+.003]],32),'leather',0x835431,...unit);
  }
  b.put(new T.TorusGeometry(.049,.006,8,32),'enamel',color,0,-.951,0,1,1,1,pi/2);
  for(let j=0;j<6;j++)b.stick('enamel',color,[0,-.951,0],[.048*sin(j*pi/3),-.951,.048*cos(j*pi/3)],.004);
  b.put(curve([[0,.067,0],[.043,.021,.047],[.041,-.052,.089],[.011,-.089,.016]],.005,10),'leather',0x804b34,...unit);
  b.finish();return node;
}
