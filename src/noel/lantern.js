import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {paint,pi,tau,seeded,turned} from '../corner/craft.js';
import {cap,bellSnow} from '../corner/joinery.js';
import {bow} from '../advent/trim.js';
import {solstice} from '../advent/enabled.js';

const {sin,cos}=Math;
const pine=0x164440,bronze=0xffc767,cream=0xffe7ba,snow=0xfffcfb;
const sweep=(points,r,n=12)=>new T.TubeGeometry(
  new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),n,r,6);

// Bake each rigid casting once. The near/far swaps are done by distanceDetails,
// never on the lens or the pool whose instance colours change during the relay.
function cast(parts){
  const g=mergeGeometries(parts.every(p=>p.index)?parts:parts.map(p=>p.index?p.toNonIndexed():p));
  g.type='CastGeometry';
  return g;
}
function moulding(profile,sides=12){
  return turned(profile,sides).rotateY(pi/6);
}
function body(fine){
  const base=moulding(fine?[[.19,.013],[.192,.194],[.18,.227],[.148,.248],[.122,.736],
    [.134,.788],[.136,.861],[.108,.891],[.106,1.02],[.153,1.081],[.146,1.14],
    [.104,1.165],[.078,1.276],[.076,2.61],[.101,2.684],[.103,2.781],
    [.082,2.805],[.114,2.87],[.19,2.941],[.165,2.974],[0,2.974]]:
    [[.19,0],[.19,.22],[.14,.248],[.124,.784],[.112,1.1],[.079,1.228],
      [.078,2.721],[.16,2.956]],fine?12:8);
  if(!fine)return base;
  const parts=[base];
  for(let i=0;i<6;i++){
    const a=i*pi/3+pi/6;
    parts.push(new T.CylinderGeometry(.013,.019,.511,6).rotateX(-.051)
      .translate(0,.492,.134).rotateY(a));
    parts.push(new T.CylinderGeometry(.011,.013,1.348,6)
      .translate(0,1.94,.076).rotateY(a));
  }
  return cast(parts);
}
function rings(fine){
  const rings=[];
  for(const [y,r] of [[.203,.194],[.774,.148],[1.105,.158],[1.317,.107],[2.674,.13],[2.835,.109]]){
    rings.push(moulding(fine?[[r*.71,y-.042],[r*.97,y-.026],[r,y-.014],[r,y+.009],
      [r*.935,y+.026],[r*.87,y+.028],[r*.79,y+.041],[r*.67,y+.041]]:
      [[r*.71,y-.032],[r,y-.01],[r,y+.023],[r*.7,y+.034]],fine?16:8));
  }
  if(fine)for(let i=0;i<6;i++){
    const a=i*pi/3;
    rings.push(sweep([[0,2.837,.086],[0,2.914,.143],[0,2.925,.178],
      [0,2.89,.193],[0,2.881,.168]],.013).rotateY(a));
  }
  return cast(rings);
}
function cage(fine){
  const rim=moulding([[0,-.281],[.186,-.281],[.215,-.26],[.215,-.221],[.17,-.218]],6);
  const roof=moulding([[.232,.209],[.321,.209],[.338,.245],[.333,.27],
    [.163,.368],[.117,.409],[.084,.422],[.082,.479],[0,.479]],6);
  const parts=[roof,rim];
  for(let i=0;i<6;i++){
    parts.push(new T.CylinderGeometry(.021,.016,.478,fine?8:4).rotateX(.174)
      .translate(0,0,.227).rotateY((i+.5)*pi/3));
  }
  return cast(parts);
}
function ferrules(fine){
  const parts=[moulding([[.18,-.287],[.222,-.271],[.224,-.25],[.21,-.245]],6),
    moulding([[.297,.224],[.339,.23],[.343,.247],[.33,.26]],6),
    moulding([[.07,.451],[.109,.46],[.109,.478],[.083,.489],[.042,.512],
      [.064,.538],[.071,.574],[.052,.609],[0,.626]],fine?18:8)];
  if(fine)for(let i=0;i<6;i++){
    parts.push(new T.SphereGeometry(.016,7,4).translate(0,.219,.306).rotateY((i+.5)*pi/3));
  }
  return cast(parts);
}
function snowHood(fine){
  const g=turned([[.032,.484],[.098,.474],[.131,.402],[.186,.34],[.297,.286],
    [.322,.29],[.344,.311],[.334,.347],[.305,.369],[.215,.415],[.127,.457],
    [.087,.508],[.047,.528],[0,.536]],fine?36:12);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z);
    const k=Math.hypot(x,z)/.337;
    p.setY(i,y+k*k*(.017*sin(6*a+.34)+.012*cos(9*a-.26)+.011*sin(15*a)));
  }
  g.computeVertexNormals();
  return cast([g,new T.SphereGeometry(.062,fine?12:7,fine?7:4).scale(1,.64,1).translate(0,.612,0)]);
}
// One face of etched glass. The upper six-point ice flower is frosted even
// in daylight. The lower flame and its reflection share the street cue.
export function frostGlass(g,n){
  const rng=seeded(3468);
  g.save();g.scale(n/256,n/256);
  const wash=g.createRadialGradient(128,185,4,128,175,186);
  for(const [u,c] of [[0,'#fffad3'],[.18,'#ffd27e'],[.47,'#e2823c'],[.8,'#9c502a'],[1,'#573339']])wash.addColorStop(u,c);
  g.fillStyle=wash;g.fillRect(0,0,256,256);
  for(let i=0;i<2400;i++){
    const x=256*rng(),y=256*rng(),r=.45+2.6*rng()**4;
    g.fillStyle=rng()<.38?'#672f262e':'#ffffeb70';
    if(Math.abs(x-128)+rng()*112>114||y<30)g.fillRect(x,y,r*1.3,r);
  }
  g.fillStyle='#ffe9c733';
  g.beginPath();g.moveTo(0,12);g.lineTo(213,0);g.lineTo(0,157);g.fill();
  g.save();g.translate(128,72);g.scale(1,.586);g.lineCap='round';
  g.strokeStyle='#ffeed5';g.lineWidth=5;
  for(let i=0;i<6;i++){
    g.rotate(pi/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,86);
    for(const s of [-1,1]){
      for(const h of [31,61]){g.moveTo(0,h);g.lineTo(22*s,h+19);}
      g.moveTo(29*s,4);g.lineTo(29*s,17);
    }
    g.stroke();g.fillStyle='#fffbd6';g.beginPath();g.arc(0,95,5,0,tau);g.fill();
  }
  g.restore();
  g.fillStyle='#fffee5';g.beginPath();g.moveTo(128,132);
  g.bezierCurveTo(126,155,77,177,114,192);
  g.bezierCurveTo(150,204,172,174,128,132);g.fill();
  g.fillStyle='#643123';g.fillRect(111,193,34,11);g.fillRect(101,203,54,42);
  g.fillStyle='#ffd75a';g.fillRect(98,202,60,4);
  g.restore();
}

export function lanternWorks(kit){
  const glass=paint(256,frostGlass);glass.repeat.set(6,1);
  kit.mats.frostGlass=new T.MeshBasicMaterial({map:glass,color:new T.Color(3.32,2.43,1.65)});
  if(solstice){
    // Keep the etched glass legible against the bright snow when its
    // filament is off. Only the instance colour can switch the flame on.
    const mat=kit.mats.frostGlass;
    mat.userData.etched=true;
    mat.color.setRGB(2.76,2.16,1.71);
    mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
        vec3 pane=diffuseColor.rgb;
        #include <color_fragment>
        #ifdef USE_COLOR
          float glow=smoothstep(.031,1.03,vColor.r);
          float frost=smoothstep(.46,1.71,pane.b);
          float edge=abs(fract(vMapUv.x)-.5);
          float skylight=.191+.19*vMapUv.y+.069*cos(14.*edge);
          vec3 etched=vec3(.75,.86,.98)*skylight+frost*vec3(.41,.375,.33);
          vec3 glass=diffuseColor.rgb*vec3(.885,.918,.805)+.17*etched;
          diffuseColor.rgb=mix(etched,glass,glow);
        #endif
      `);
    };
  }
  const lens=new T.CylinderGeometry(.268,.187,.449,6,1,true).rotateY(pi/6);
  const pairs=new Map();
  for(const fn of [body,rings,cage,ferrules,snowHood])pairs.set(fn,[fn(true),fn(false)]);
  const stamp=(b,fn,mat,c,x,y,z,k=1)=>b.put(pairs.get(fn)[0],mat,c,x,y,z,k,k,k);
  return {
    post(b,x,z){
      stamp(b,body,'enamel',pine,x,0,z);
      stamp(b,rings,'copper',bronze,x,0,z);
      for(const [y,r] of [[.239,.195],[.813,.15],[1.151,.148],[2.71,.116]])
        b.dot('snow',snow,x,y,z,r,.04,r);
    },
    light(b,x,y,z,k){
      b.put(lens,'frostGlass',0xfffbeb,x,y,z,k,k,k);
      stamp(b,cage,'enamel',0x193e39,x,y,z,k);
      stamp(b,ferrules,'copper',bronze,x,y,z,k);
      stamp(b,snowHood,'snow',snow,x,y,z,k);
    },
    bind(root){
      for(const m of root.children){
        if(m.geometry===lens)m.name='kerosene';
        for(const [source,distant] of pairs.values()){
          if(m.geometry===source)Object.assign(m.userData,{distant,range:19});
        }
      }
    }
  };
}

// Pressed winterberry leaves with a central fold, offset from the ribbon.
function foldedLeaf(){
  const p=[],f=[];
  for(const [i,w] of [0,.28,.21,.39,.18,.295,.115,.0].entries()){
    for(const s of [-1,0,1])p.push(w*s,i/7,(s?0:w*.4)+.08*sin(i*.64));
    if(!i)continue;
    for(const j of [0,1]){
      const k=i*3+j;f.push(k-3,k-2,k,k,k-2,k+1);
    }
  }
  const g=new T.BufferGeometry();g.setIndex(f);g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.computeVertexNormals();return g;
}
function fleur(){
  const stems=[sweep([[0,0,0],[0,.178,0],[0,.359,0]],.009,5)];
  for(const s of [-1,1]){
    for(const h of [.035,.143]){
      stems.push(sweep([[0,h,0],[s*.024,h+.062,0],[s*.069,h+.088,0],
        [s*.074,h+.063,.004],[s*.054,h+.059,.004]],.009,9));
    }
    stems.push(sweep([[0,.203,0],[s*.038,.304,0],[0,.362,0]],.011,7));
  }
  return cast(stems);
}
export function dressPosts(b,detail,lamps){
  const leaf=foldedLeaf(),gilt=fleur();
  for(const {x,z} of lamps){
    const yaw=x>0?-.674:.674;
    for(const a of [yaw,yaw+pi]){
      const at=(u,y,v)=>[x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a)];
      bow(b,...at(-.032,2.439,.118),.282,a,.104);
      for(let j=0;j<4;j++){
        const tilt=-.49-j*.674;
        detail.put(leaf,'enamel',j%2?0x317342:0x215436,...at(.123,2.418,.14),
          .221,.247,.203,-.094,a,tilt);
      }
      for(const [u,y] of [[.193,2.46],[.162,2.39],[.244,2.391]]){
        detail.dot('enamel',0xc71628,...at(u,y,.201),.049,.048,.05);
        detail.dot('snow',snow,...at(u-.011,y+.029,.235),.011,.009,.009);
      }
    }
    for(let j=0;j<6;j++){
      const a=j*pi/3;
      detail.put(gilt,'copper',bronze,x+.145*sin(a),.322,z+.145*cos(a),.802,1,1,-.053,a);
    }
  }
}

function carving(){
  const parts=[];
  for(let j=0;j<6;j++){
    const a=j*pi/3;
    parts.push(new T.CylinderGeometry(.038,.058,1,6).translate(0,.5,0).rotateZ(a));
    for(const s of [-1,1])for(const h of [.353,.642]){
      parts.push(new T.SphereGeometry(1,6,4).scale(.067,.186,.051)
        .rotateZ(-s*.748).translate(.109*s,h+.093,0).rotateZ(a));
    }
  }
  return cast(parts);
}
export function benchMaker(){
  const arm=sweep([[0,.766,-.302],[0,.781,-.094],[0,.84,.187],[0,.795,.301],
    [0,.716,.265],[0,.724,.191],[0,.76,.225]],.051,26);
  const line=sweep([[0,.81,-.302],[0,.829,-.094],[0,.888,.187],[0,.821,.341],
    [0,.685,.296],[0,.689,.175],[0,.76,.186]],.011,22);
  const leg=sweep([[0,.06,-.316],[0,.39,-.212],[0,.437,0],[0,.39,.213],[0,.06,.313]],.063,21);
  const ice=carving();
  return (b,x,z)=>{
    for(const j of [-1,0,1]){
      b.box('wood',j?0xba6939:0xd18751,x,.482,z+j*.212,2.43,.106,.204);
      b.box('wood',j?0xb7653a:0xcf854e,x,.92+j*.195,z-.291-j*.025,2.43,j===1?.231:.169,.113,-.124);
    }
    for(const s of [-1,1]){
      const u=x+s*1.028;
      b.put(arm,'enamel',pine,u,0,z,1,1,1);
      b.put(line,'copper',bronze,u,0,z,1,1,1);
      b.put(leg,'enamel',pine,u,0,z,1,1,1);
      b.stick('enamel',pine,[u,.41,z+.211],[u,.771,z+.107],.046);
      b.stick('enamel',pine,[u,.403,z-.281],[u,1.228,z-.365],.061);
      for(let i=0;i<3;i++)b.dot('copper',bronze,u,.724+i*.195,z-.199-i*.025,.026,.026,.013);
      b.put(cap,'snow',snow,u,.875,z+.062,.501,.091,.132,0,pi/2,-.125);
      for(let j=1;j<=3;j++){
        const r=j===3?.064:.038;
        b.put(ice,'wood',cream,x+s*(.193*j+.062),1.106,z-.249,r,r,r,-.124);
      }
    }
    b.put(ice,'wood',cream,x,1.115,z-.248,.129,.129,.129,-.124);
    b.put(cap,'snow',snow,x,1.25,z-.326,2.503,.146,.184);
    b.put(bellSnow,'snow',snow,x,.566,z-.041,2.458,.136,.68);
  };
}
