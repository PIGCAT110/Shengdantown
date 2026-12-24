import * as T from 'three';
import {paint,pi,seeded,tau,turned} from '../corner/craft.js';
import {needles,holly,berry,honey,bow,star} from './trim.js';
import {peppermint} from './parcels.js';

const {sin,cos}=Math;
const icing=0xffefce,red=0xbd1727;

// The same table, cutter, tray and reach targets remain clear. All accents
// on the board stay outside the pan and beneath the player's hand.
export function adventBakehouse(w,kit,tray){
  const r=seeded(2395),{put,cube,stick,box,dot,ball}=w;
  const arch=-2.068;
  for(let i=0;i<=30;i++){
    const a=(i-15)*.104,x=arch+1.015*sin(a),y=1.338+.987*cos(a);
    put(needles,'balsam',i%3?holly:0x114530,x,y,-2.737,.228,.201,.21,0,.19,1.07-a+.713*(i%2));
    if(i%3===0){
      dot(i%2?'enamel':'copper',i%2?berry:honey,x,y,-2.683,.058,.058,.059);
      dot('enamel',berry,x+.061,y+.045,-2.689,.041,.041,.041);
    }else if(i%2===0)dot('glow',honey,x,y,-2.658,.029,.036,.027);
  }
  bow(w,arch,2.326,-2.627,.309,0,-.044);
  // A pair of small knitted stockings, each attached to a peg beside the fire.
  for(const s of [-1,1]){
    const x=arch+s*.924,z=-2.667,c=s<0?red:0x256149;
    stick('copper',honey,[x,1.313,-2.822],[x,1.313,z],.016);
    put('ring','knit',c,x,1.264,z,.034,.061,.08,0,0,-.163*s);
    box('knit',c,x,.996,z,.174,.432,.097,0,0,-.099*s);
    ball('knit',c,x+.056*s,.817,z,.159,.106,.055,0,0,-.26*s);
    ball('felt',icing,x+.173*s,.79,z,.069,.081,.059,0,0,-.27*s);
    box('felt',icing,x,1.166,z,.239,.118,.131,0,0,-.099*s);
    for(let j=-3;j<=3;j++)dot('felt',icing,x+j*.031,1.117-j*.003*s,z+.031,.028,.029,.035);
    put(star,'ribbon',honey,x,.998,z+.05,.067,.067,.025,0,0,-.08*s);
  }
  for(let i=0;i<=26;i++){
    const u=i/26,x=-.87+3.926*u,y=2.78-.201*sin(u*pi*2)**2;
    put(needles,'balsam',i%2?0x216443:0x194733,x,y,-3.83,.233,.221,.22,0,.29,1.136-.443*cos(tau*u));
    if(i%2===0)dot('glow',honey,x,y-.05,-3.739,.029,.033,.029);
    if(i%4!==1)continue;
    const d=i%3?.161:.271;
    stick('copper',honey,[x,y,-3.819],[x,y-d,-3.819],.0038);
    put(star,'ribbon',honey,x,y-d,-3.818,.102,.102,.067,0,0,.23*sin(i));
  }
  for(const [x,y] of [[-.825,2.76],[1.075,2.78],[3.05,2.777]])bow(w,x,y,-3.734,.152);
  // One small gingham napkin and a cup of cocoa, away from the whisk.
  const map=paint(256,g=>{
    g.fillStyle='#fff1d6';g.fillRect(0,0,256,256);
    g.fillStyle='#b3222e9f';
    for(let i=0;i<8;i++){
      g.fillRect(i*32,0,16,256);g.fillRect(0,i*32,256,16);
    }
    g.fillStyle='#9416226b';
    for(let i=0;i<8;i++){
      g.fillRect(i*32+20,0,2,256);g.fillRect(0,i*32+20,256,2);
    }
  });
  kit.mats.gingham=new T.MeshStandardMaterial({map,roughness:.91});
  cube('gingham',0xffffff,-.919,.852,-.692,.586,.006,.498,0,.172);
  const cup=turned([[0,0],[.068,0],[.09,.013],[.106,.044],[.112,.173],[.11,.182],
    [.102,.183],[.096,.163],[.089,.054],[.062,.03],[0,.03]],48);
  const u=-.937,v=-.719;
  put('disk','shadow',0x421d15,u,.858,v,.433,1,.377);
  put(cup,'enamel',0xb4142b,u,.857,v,1,1,1);
  put('ring','enamel',red,u-.117,.949,v,.067,.058,.132);
  const rim=new T.TorusGeometry(.107,.0063,8,36);
  put(rim,'enamel',icing,u,1.036,v,1,1,1,pi/2);
  put('pole','enamel',0x602917,u,1.019,v,.1,.005,.1);
  for(let i=-1;i<=1;i++){
    const x=u+.051*i;
    box('felt',icing,x,1.033,v+.021*sin(i+1),.049,.039,.047,.24,.72*i,.18*i);
    for(let j=0;j<7;j++)dot('felt',0x935129,x+.038*(r()-.5),1.054,v+.021*sin(i+1)+.038*(r()-.5),.0017,.0016,.0018);
  }
  put(peppermint,'sugar',0xffffff,u+.058,1.094,v-.064,.309,.346,.324,-.154,pi,-.169);
  for(let i=-2;i<=2;i++){
    const a=i*tau/8;
    put(star,'ribbon',icing,u+.11*sin(a),.946,v+.11*cos(a),.029,.029,.009,0,a,.04);
  }
  // Biscuit cheeks, bow ties, anise and a scattering of powdered sugar.
  for(const x of [-.326,0,.326])for(const z of [tray.cutter,tray.center+.161]){
    if(x===0&&z===tray.cutter)continue;
    for(const s of [-1,1]){
      dot('enamel',0xe96552,x+s*.032,.934,z-.092,.007,.0027,.005);
      dot('enamel',icing,x+s*.019-.0013,.94,z-.106,.0022,.0016,.0023);
      dot('enamel',x===0?red:holly,x+s*.011,.935,z-.058,.013,.004,.009,0,s*.41);
    }
    dot('enamel',honey,x,.938,z-.058,.007,.004,.006);
  }
  const crumb=new T.IcosahedronGeometry(1,0);
  for(let i=0;i<238;i++){
    const a=r()*tau,d=r()**1.8;
    const x=.677+.117*cos(a)*d,z=-.691+.422*sin(a)*d;
    const size=.0017+.005*r();
    put(crumb,'felt',icing,x,.85,z,size,.002,size);
  }
  for(const x of [-.638,-.727]){
    const z=-.408+r()*.082;
    for(let j=0;j<8;j++){
      const a=j*pi*.25;
      dot('wood',0x90441e,x+.019*cos(a),.856,z+.019*sin(a),.016,.008,.0067,0,-a);
      dot('enamel',0x60290e,x+.022*cos(a),.863,z+.022*sin(a),.007,.003,.003,0,-a);
    }
  }
  // Falling snow is on the far side of the window. Freeze the shader's
  // local clock with reduced motion. No outdoor particle enters the room.
  const t={value:0};
  for(const mat of [kit.mats.coolPane,kit.mats.bakeWindow]){
    mat.onBeforeCompile=s=>{
      s.uniforms.driftTime=t;
      s.fragmentShader=`
        uniform float driftTime;
        float outside(vec2 p){
          vec2 ij=floor(p);
          vec2 seed=fract(sin(vec2(dot(ij,vec2(9.156,73.17)),dot(ij,vec2(42.75,9.173))))*4118.);
          vec2 v=fract(p)-.5-(seed-.5)*.692;
          float w=max(.036,.53*length(fwidth(p)));
          float h=.033+.051*seed.y;
          return (1.-smoothstep(h-w,h+w,length(v)))*min(1.,h/w)*(.15+.81*seed.x);
        }
      `+s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 uvSnow=vMapUv+vec2(-.051*driftTime+.016*sin(driftTime),.176*driftTime);
        float f=outside(10.*uvSnow)+outside(17.*uvSnow+vec2(0.,driftTime*.93))*.66;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.36,1.44,1.5),min(f,.96));
      `);
    };
  }
  return (time,freeze)=>{if(!freeze)t.value=time;};
}
