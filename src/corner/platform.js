import * as T from 'three';
import {workshop,paint,pi,tau,group,turned,seeded} from './craft.js';
import {platform,pavilion,rack} from './score.js';
import {observationCar,offset} from '../ride/coach.js';
import {railPoint} from '../world.js';
import {cap,blanket} from './joinery.js';
import {dial,stationWindows,showcase} from './shopfront.js';
import {greenery,stationDetail,locomotive} from './station-detail.js';

const gold=0xffca72,red=0xc52c27,ebony=0x272133,cream=0xffefce,white=0xfffcff;
const oak=0xb56634,edge=0x6d351c,dark=0x49261c,iron=0x3f3035;
export function eastFrame(scene,kit,build){
  const base=group(scene,platform.x,0,platform.z,-pi/2);
  const local=group(base,-rack.x,0,-rack.z);
  build(local,kit);
  return local;
}
function hangingClock(scene,kit,clocks){
  const pivot=group(scene,23.64,2.626,121.242,-Math.PI/2);
  const b=workshop(pivot,kit,false,true);
  for(const [radius,thick,z,material,c] of [[.518,.153,0,'enamel',iron],[.485,.169,.012,'copper',gold],[.453,.186,.021,'wood',edge]]){
    b.put('pole',material,c,0,0,z,radius,thick,radius,pi/2);
  }
  b.put('pole','plain',iron,0,.532,0,.053,.18,.053);
  b.put('ring','plain',iron,-.094,.679,0,.098,.094,.192);
  b.put('ring','plain',iron,-.38,.546,0,.14,.134,.211);
  b.stick('plain',iron,[-.75,.775,0],[.117,.775,0],.037);
  b.stick('plain',iron,[-.75,.264,0],[-.315,.691,0],.032);
  b.dot('copper',gold,.11,.775,0,.062,.062,.062);
  b.dot('copper',gold,0,0,.173,.041,.041,.031);
  b.finish();
  const tex=paint(512,(ctx,n)=>{
    const grad=ctx.createRadialGradient(256,256,72,256,256,256);
    grad.addColorStop(0,'#fff5da');grad.addColorStop(.83,'#ffe39d');grad.addColorStop(1,'#dd9948');
    ctx.fillStyle=grad;ctx.fillRect(0,0,n,n);dial(ctx,n);
  });
  const face=new T.Mesh(new T.CircleGeometry(.437,72),new T.MeshBasicMaterial({map:tex,color:new T.Color(1.7,1.35,1.1)}));
  pivot.add(face);face.position.z=.121;
  const hands=[.24,.342].map((h,i)=>{
    const hand=group(pivot,0,0,.138+i*.014),arm=workshop(hand,kit);
    arm.box('plain',0x341918,0,h*.41,0,.025-i*.009,h*1.22,.011);arm.finish();return hand;
  });
  function set(m){hands[0].rotation.z=-m*tau/720;hands[1].rotation.z=-m*tau/60;}
  clocks.push(set);set(995);
}
function stopRoom(scene,kit,clocks){
  const {x,z,w,d}=pavilion,h=3.67,f=z+d/2;
  const b=workshop(scene,kit,true,true);
  stationWindows(kit);
  b.box('wood',oak,x,h*.5,z,w,h,d);
  for(let i=0;i<17;i++)b.box('wood',i%2?0xc97e44:0xc0703f,x,.105+i*.217,f,w,.214,.14);
  for(const s of [-1,1]){
    const u=x+s*1.84;
    b.box('post',edge,x+s*3.71,1.88,f+.09,.246,3.73,.36);
    showcase(b,u,f,s);
    b.box('wood',edge,u,.72,f+.22,2.86,.15,.483);
    b.put(cap,'snow',white,u,.827,f+.328,2.879,.123,.387);
    b.box('wood',edge,u,2.79,f+.235,2.782,.124,.466);
    b.put(cap,'snow',white,u,2.869,f+.384,2.824,.091,.2);
    b.stick('post',edge,[x+s*3.61,2.7,f+.07],[x+s*3.61,3.58,f+.86],.113);
    b.box('post',edge,x+s*w/2,h/2,z,.143,h,d);
    const a=Math.atan(.58);
    b.box('wood',edge,x,4.12,z+s*1.47,w+.72,.321,3.54,s*a);
    b.put(blanket,'snow',white,x,4.31,z+s*1.47,w+.93,.526,3.65,s*a);
    b.put('pole','post',edge,x,3.78,z,.12,7.69,.12,0,0,pi/2);
    for(let i=0;i<13;i++){
      const y=3.53+i*.107;
      b.cube('wood',oak,x+s*w/2,y,z,.126,.12,Math.max(.08,2*(4.945-y)/.58));
    }
  }
  b.box('post',edge,x,h*.5,f+.102,.221,h,.223);
  b.box('wood',edge,x,3.36,f+.447,w+.82,.195,.698);
  b.put(cap,'snow',white,x,3.565,f+.69,w+.96,.304,.39);
  for(let k=-4;k<=4;k++)b.box('post',dark,x+k*.87,3.233,f+.373,.138,.196,.84);
  // Little amber panes between the posts.
  for(const u of [20.03,22.931,26.31]){
    const a=f+.336;
    b.box('wood',dark,u,2.39,a-.142,.122,.12,.456);
    b.put('pole','plain',iron,u,2.02,a,.181,.09,.181);
    b.box('kerosene',0xffebbd,u,2.272,a,.259,.41,.259);
    for(const p of [-1,1])for(const q of [-1,1])
      b.stick('plain',iron,[u+p*.135,2.046,a+q*.135],[u+p*.164,2.486,a+q*.164],.018);
    b.box('plain',iron,u,2.506,a,.398,.064,.398);
    b.put('cone','plain',iron,u,2.606,a,.23,.183,.23);
    b.dot('copper',gold,u,2.72,a,.046,.06,.046);
    b.put('disk','spill',0xffb454,u,.073,a+.77,4.4,1,4.83);
    const lamp=new T.Sprite(new T.SpriteMaterial({map:kit.aura??kit.radial,color:0xff9c35,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.605}));
    lamp.position.set(u-.127,2.303,a+.137);lamp.scale.setScalar(1.193);scene.add(lamp);
  }
  // Slatted bench, brass-tipped leather luggage and a row of winter berries.
  for(const s of [-1,1]){
    for(const k of [-1,1])b.box('plain',iron,23.55+s*.95,.267,121.031+k*.23,.084,.45,.085);
    b.box('plain',iron,23.55+s*.95,.8,120.866,.071,.71,.066,-.151);
    b.box('wood',edge,23.55+s*.95,.793,121.08,.11,.078,.56);
    b.box('plain',iron,23.55+s*.95,.635,121.282,.067,.309,.07);
  }
  for(let j=-1;j<=1;j++){
    b.box('wood',oak,23.55,.511,121.07+.178*j,2.43,.091,.173);
    b.box('wood',oak,23.55,.903+j*.183,120.899-j*.023,2.45,.179,.077,-.12);
  }
  b.put(cap,'snow',white,23.55,1.186,120.88,2.519,.174,.211);
  b.put(blanket,'snow',white,23.55,.579,121.057,2.474,.154,.526);
  for(const [u,y,v,k] of [[21.643,.293,121.102,1],[21.688,.703,121.062,.75]]){
    b.box('leather',0x914623,u,y,v,.858*k,.478*k,.59*k);
    b.box('leather',edge,u,y+.13*k,v,.869*k,.206*k,.613*k);
    b.box('leather',dark,u,y+.274*k,v,.245*k,.069*k,.078*k);
    b.put(cap,'snow',white,u,y+.275*k,v,.866*k,.176*k,.582*k);
    b.put('ring','copper',gold,u,y+.098*k,v+.319*k,.076*k,.045*k,.067*k);
    b.box('copper',gold,u,y+.024*k,v+.318*k,.102*k,.091*k,.022*k);
    b.dot('leather',dark,u,y+.024*k,v+.337*k,.015*k,.023*k,.01*k);
    for(const s of [-1,1]){
      b.box('leather',0x512514,u+.27*k*s,y,v,.052*k,.502*k,.617*k);
      b.box('copper',gold,u+.27*k*s,y+.059*k,v+.321*k,.082*k,.102*k,.033*k);
      for(const t of [-1,1])b.box('copper',gold,u+.388*k*s,y+t*.189*k,v+.287*k,.081*k,.082*k,.067*k);
    }
  }
  greenery(b,25.19,.967,f+.412,2.361,3323);
  greenery(b,21.176,.968,f+.41,2.277,733);
  b.finish();stationDetail(scene,kit);hangingClock(scene,kit,clocks);
}
const pipe=turned([[0,0],[.32,0],[.338,.125],[.27,.22],[.31,.683],[.407,.819],[.399,.948],[0,.948]],40);
const cylinder=new T.CylinderGeometry(1,1,1,52);
const band=new T.TorusGeometry(1,.037,10,56);
function express(scene,kit,ride){
  let coach;
  const wheels=[];
  const haze=[],rng=seeded(931);
  const engine=group(scene);
  for(let i=0;i<3;i++){
    const angle=(ride?offset:Math.asin(30.53/132))+i*8.335/132;
    const [x,z]=railPoint(angle);
    // Local +Z points along the tangent toward the arriving passengers.
    const car=group(engine,x,0,z,angle-pi/2),b=workshop(car,kit,true,i===0);
    const wheel=(x,y,z,r,h,material,c)=>b.put(cylinder,material,c,x,y,z,r,h,r,0,0,pi/2);
    const drum=(x,y,z,r,h,material,c)=>b.put(cylinder,material,c,x,y,z,r,h,r,pi/2);
    b.box('plain',ebony,0,.955,0,2.466,.371,8.13);
    b.box('enamel',red,0,1.19,0,2.655,.19,8.181);
    for(const s of [-1,1]){
      b.box('copper',gold,s*1.333,1.203,0,.043,.054,8.13);
      for(let j=0;j<4;j++){
        const u=-2.86+j*1.892,r=i?.445:j===3?.39:.655,y=r+.244;
        wheel(.781*s,y,u,r,.211,'plain',ebony);
        wheel(.904*s,y,u,r*.889,.061,'enamel',red);
        wheel(.945*s,y,u,r*.72,.046,'plain',ebony);
        if(ride){
          const axle=group(car,.971*s,y,u),rim=workshop(axle,kit);
          for(let k=0;k<6;k++)rim.box('enamel',red,0,0,0,.057,.088,1.61*r,k*pi/6);
          rim.dot('copper',gold,.041*s,.56*r,0,.042,.046,.046);
          rim.finish();wheels.push({axle,r});
        }else for(let k=0;k<6;k++)b.box('enamel',red,.971*s,y,u,.057,.088,1.61*r,k*pi/6);
        wheel(s*1.01,y,u,.173,.08,'copper',gold);
        b.put('ring','plain',0x948690,s*.855,y,u,r*.952,r*.952,.539,0,pi/2);
      }
      if(!i)b.box('plain',0xb6a8a1,s*1.074,.873,-.985,.081,.104,4.43);
    }
    if(!i){
      locomotive(b);
      drum(0,2.253,1.08,.972,4.89,'enamel',red);
      for(const q of [-1.17,.141,1.71,3.38])drum(0,2.253,q,1.008,.089,'copper',gold);
      drum(0,2.253,3.636,.989,.365,'enamel',ebony);
      drum(0,2.253,3.868,.838,.132,'plain',0x41333b);
      b.put(band,'copper',gold,0,2.253,3.915,.828,.827,1);
      for(let n=0;n<16;n++)b.dot('copper',gold,.72*Math.sin(n*pi/8),2.253+.72*Math.cos(n*pi/8),3.949,.028,.028,.023);
      drum(0,2.45,4.017,.396,.227,'copper',gold);
      drum(0,2.45,4.158,.304,.074,'glow',0xffd987);
      drum(0,2.45,4.197,.218,.017,'glow',0xfff7dc);
      b.put(pipe,'enamel',ebony,0,3.102,2.51,1.166,1.24,1.166);
      for(const [y,r] of [[3.287,.366],[4.158,.467],[4.272,.483]])b.put(cylinder,'copper',gold,0,y,2.51,r,.072,r);
      for(const q of [.242,-.701]){
        b.put(cylinder,'copper',gold,0,3.329,q,.225,.465,.225);
        b.ball('copper',gold,0,3.565,q,.226,.137,.226);
      }
      for(const s of [-1,1]){
        b.box('plain',ebony,s*.914,1.16,4.234,.32,.32,.45);
        b.put(cap,'snow',white,s*1.039,1.327,1.289,4.9,.147,.366,0,pi/2);
        for(let n=0;n<6;n++)b.dot('copper',gold,s*(.16+.206*n),1.187,4.098,.026,.026,.028);
        b.box('enamel',red,s*.99,1.211,1.449,.143,.12,4.182);
        for(let j=0;j<6;j++)b.box('enamel',red,s*(j*.218+.065),.732,4.341,.108,1.095,.136,-.496);
        b.stick('copper',gold,[s*1.056,2.627,-1.259],[s*1.056,2.627,3.174],.036);
      }
      b.box('enamel',red,0,.25,4.608,2.845,.117,.246);
      b.box('snow',white,0,.321,4.608,2.756,.063,.171);
      const lens=new T.Sprite(new T.SpriteMaterial({map:kit.radial,color:0xffb25c,opacity:.89,depthWrite:false,blending:T.AdditiveBlending}));
      lens.position.set(0,2.45,4.27);lens.scale.setScalar(2.32);car.add(lens);
      for(let j=0;j<12;j++){
        const s=new T.Sprite(new T.SpriteMaterial({map:kit.radial,color:0xffebe1,transparent:true,depthWrite:false}));
        car.add(s);haze.push({s,dx:rng()*.38-.19});
      }
    }
    if(ride&&i===1){b.finish();coach=observationCar(car,kit);continue;}
    const c=i?0:-2.512,len=i?7.96:2.936;
    b.box('enamel',0xa52627,0,2.489,c,2.52,2.468,len);
    b.box('wood',edge,0,3.768,c,2.835,.198,len+.32);
    b.put(blanket,'snow',white,0,3.892,c,len+.502,.285,2.934,0,pi/2);
    for(const s of [-1,1]){
      for(const y of [1.557,3.557])b.box('copper',gold,s*1.266,y,c,.061,.054,len);
      for(let a=i?-3:0;a<=(i?3:0);a++){
        const u=c+a*1.058,w=i?.819:1.775;
        b.box('copper',gold,s*1.264,2.788,u,.099,1.221,w+.164);
        b.box('glass',cream,s*1.324,2.788,u,.046,1.097,w);
        b.box('wood',dark,s*1.363,2.786,u,.066,1.096,.064);
        b.box('wood',edge,s*1.363,2.955,u,.067,.052,w);
      }
      if(!i)b.box('glass',cream,s*.674,3.251,-1.021,.69,.687,.09);
    }
    b.finish();
  }
  return (view,t,low)=>{
    if(ride){
      const distance=view.cinema?.distance??0;
      engine.rotation.y=-distance/132;
      for(const {axle,r} of wheels)axle.rotation.x=distance/r;
      coach(view);
    }
    engine.visible=!!view.cinema?.distance||view.high||view.focus.distanceToSquared(engine.children[0].position)<155*155;
    for(const [i,{s,dx}] of haze.entries()){
      const a=((view.reduce?0:t*.276)+i/12)%1;
      s.visible=!low&&view.arm<60;
      s.position.set(dx+.244*Math.sin(i+1.6*a),4.274+a*2.126,2.51-a*a*1.774);
      s.scale.setScalar(.53+a*1.93);s.material.opacity=.798*(1-a);
    }
  };
}
export function station(scene,kit,clocks,ride=false){
  stopRoom(scene,kit,clocks);
  const rail=workshop(scene,kit,true,true);
  for(let j=0;j<18;j++){
    const a=(16+j*1.59)/129.56,[x,z]=railPoint(a,129.56);
    if(ride&&Math.abs(a-Math.asin(21.9/132))<.018)continue;
    rail.box('post',edge,x,.566,z,.141,1.114,.145,0,a);
    rail.ball('snow',white,x,1.133,z,.116,.098,.114,0,a);
    for(const y of [.362,.892,.957])rail.box(y>.94?'snow':'wood',y>.94?white:oak,
      x+.793*Math.cos(a),y,z-.793*Math.sin(a),1.64,y>.94?.055:.105,.102,0,a+.006);
  }
  rail.finish();
  return express(scene,kit,ride);
}
