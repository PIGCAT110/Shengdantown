import * as T from 'three';
import {buildings,fixtures,wings} from '../world.js';
import {cabin} from '../visit/layout.js';
import {dial} from '../corner/shopfront.js';
import {noel,solstice} from './enabled.js';
import {romanDial} from '../noel/lantern-tower.js';
import {turned,pi,tau,seeded} from '../corner/craft.js';
import {bow,star,needles,berry,honey,ring,sprinkles} from './trim.js';

const {sin,cos}=Math;
const snow=0xfafcff,metal=0x203d3e,gold=0xffd087,mahogany=0x83422d;

// Use the same minute source as the four tower faces, with a cream enamel
// dial, a dotted gilt chapter ring and separate hour and minute hands.
export function clockFace(ctx,w,minutes){
  ctx.save();ctx.scale(w/512,w/512);
  const glaze=ctx.createRadialGradient(193,163,33,256,256,256);
  glaze.addColorStop(0,'#fff5da');glaze.addColorStop(.8,'#ffe2a6');glaze.addColorStop(1,'#d38638');
  ctx.fillStyle=glaze;ctx.beginPath();ctx.arc(256,256,255,0,tau);ctx.fill();
  if(noel)romanDial(ctx);else dial(ctx,512);
  ctx.translate(256,256);
  for(const i of [0,1]){
    const length=i?202:128;
    ctx.save();ctx.rotate(minutes*tau/(i?60:720));ctx.fillStyle='#402520';
    ctx.shadowColor='#73331675';ctx.shadowBlur=3;ctx.shadowOffsetX=3;ctx.shadowOffsetY=4;
    ctx.beginPath();ctx.moveTo(-6,31);ctx.lineTo(-10,-length*.655);
    ctx.lineTo(0,-length);ctx.lineTo(10,-length*.655);ctx.lineTo(6,31);
    ctx.closePath();ctx.fill();
    ctx.fillStyle='#d79742';ctx.fillRect(-2,-length*.72,4,length*.472);
    ctx.restore();
  }
  for(const [r,c] of [[17,'#472521'],[12,'#cc8130'],[7,'#ffe694']]){
    ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fillStyle=c;ctx.fill();
  }
  ctx.restore();
}

function streetClock(b,detail){
  const {x,z}=fixtures.find(p=>p.kind==='clock');
  const foot=turned([[.29,0],[.308,.16],[.282,.22],[.209,.259],[.197,.695],[.23,.742],
    [.224,.868],[.19,.91],[.126,.988],[.126,1.13],[.102,1.176],[.1,2.39],[.19,2.481]],32);
  b.put(foot,'enamel',metal,x,0,z,1,1,1);
  for(const [y,w] of [[.214,.289],[.687,.215],[.857,.243],[1.121,.14],[2.292,.118],[2.437,.143]])
    b.put('pole','copper',gold,x,y,z,w,.039,w);
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    b.put('pole','copper',honey,x+.198*sin(a),.472,z+.198*cos(a),.009,.347,.009);
  }
  const casing=turned([[0,-.13],[.567,-.13],[.62,-.089],[.628,.083],[.572,.13],[0,.13]],64);
  b.put(casing,'enamel',metal,x,3,z,1,1,1,pi/2);
  const edge=new T.TorusGeometry(.588,.028,9,68);
  for(const q of [-1,1]){
    b.put(edge,'copper',gold,x,3,z+.118*q,1,1,1);
    for(let i=-4;i<=4;i++){
      const a=.218*i;
      b.ball('snow',snow,x+.599*sin(a),3+.591*cos(a),z,.128,.104-.007*Math.abs(i),.177,0,0,-a);
    }
    ring(detail,x,1.829,z+.143*q,.31,q>0?0:pi);
    b.put(star,'gilded',gold,x,1.842,z+.164*q,.116,.116,.096);
  }
  for(const s of [-1,1]){
    b.put('ring','copper',gold,x+.236*s,2.353,z,.134,.111,.154,0,0,.48*s);
    b.put('ring','enamel',metal,x+.323*s,2.508,z,.108,.113,.172,0,0,.43*s);
  }
}

export function snowbank(distant=false){
  const g=new T.SphereGeometry(1,distant?9:19,distant?6:10),p=g.attributes.position,n=p.count,col=[];
  for(let i=0;i<n;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const a=4.2*x+3.44*z;
    if(solstice){
      // Shape the whole bank, including its contact with the road. Keeping
      // the waves wider than the coarse mesh avoids a crawling silhouette.
      const puff=.096*cos(a)+.079*sin(4.81*z-.73*x)+.051*cos(7.68*x-1.26*z);
      const toe=1+.08*cos(4.88*z+1.9*x)*(1-y*y);
      p.setXYZ(i,x*toe+.067*y,y*(1+puff)+.107*x,z*toe+.084*sin(a)*y);
      const k=T.MathUtils.smoothstep(y,.01,.834);
      col.push(.516+.484*k,.627+.368*k,.89+.11*k);
      continue;
    }
    const drift=.129*cos(a)+.116*sin(6.2*z-.8*x)+.058*sin(9*a+2*y);
    p.setXYZ(i,x+.058*y,y*(1+drift)+.135*x,z+.112*sin(a)*y);
    const k=.621+.379*T.MathUtils.smoothstep(y,0,.737);
    col.push(.981*k,k,.813+.187*k);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.computeVertexNormals();return g;
}

function banks(b,detail){
  const hull=snowbank(),random=seeded(46297);
  function drift(x,z,w,h,d,yaw){
    b.put(hull,'shore',snow,x,.032,z,w,h,d,0,yaw);
    b.put('disk','shadow',0x413552,x,.059,z,w*3.6,1,d*3.87,0,yaw);
  }
  const homes=[...buildings,...wings.map(([x,z,w,d])=>({x,z,w,d}))];
  for(const lot of homes){
    if(lot===cabin)continue;
    const {x,z,w,d}=lot;
    for(const q of [-1,1])for(const s of [-1,1]){
      const u=x+q*(w*.5-.97),v=z+s*(d*.5+.159);
      const h=.234+random()*.142;
      drift(u,v,.88+.62*random(),h,.368+.185*random(),.114*s);
      if(Math.hypot(x,z)>86&&Math.abs(x)>26)continue;
      drift(u-.94*q,v+.073*s,.57+random()*.31,h*.74,.39,-s*.212);
      drift(u+.938*q,v-.694*s,.44+random()*.235,h*.91,1.259,.036);
      for(let i=0;i<4;i++){
        const k=random()*.127+.087;
        detail.dot('snow',snow,u+(random()-.5)*2,.063,v+(.224+.359*random())*s,k*1.4,k*.47,k*1.07);
      }
    }
  }
  for(const {kind,x,z} of fixtures){
    if(!['bench','clock','gate','lamp'].includes(kind))continue;
    if(kind==='bench'){
      for(const s of [-1,1])drift(x+.891*s,z-.211,.52,.152,.43,-.16*s);
      if(solstice)for(const s of [-1,1]){
        drift(x+1.16*s,z+.132,.441,.177,.398,-.27*s);
        drift(x+1.43*s,z-.27,.476,.245,.504,.41*s);
        // Powder clings to the seat edge and the high points of the back.
        for(let i=0;i<5;i++){
          const u=s*(i+.52)*.236;
          detail.dot('snow',snow,x+u,1.259,z-.315,.239,.089+.023*cos(i*2+s),.123);
          detail.dot('snow',snow,x+u,.571,z+.245,.176,.061+.018*sin(i*2+s),.108);
        }
      }
    }else{
      const k=kind==='gate'?1.67:1;
      for(let i=0;i<4;i++){
        const a=i*pi/2+.235*random();
        drift(x+.252*k*sin(a),z+.235*k*cos(a),(.248+.24*random())*k,(.135+.116*random())*k,.347*k,a);
      }
      if(solstice&&kind==='lamp'&&[18,106,95,-17].includes(z)){
        const side=Math.sign(x);
        drift(x+side*.208,z-.053,.711,.144,.642,side*.22);
        drift(x+side*.58,z+.196,.456,.192,.39,side*.38);
        drift(x+side*.337,z+.493,.316,.127,.281,-side*.349);
        for(let j=0;j<5;j++){
          const r=.074+.069*(.5+.5*sin(j*17.2+z));
          detail.dot('snow',snow,x+side*(.656-.186*j),.063,z+.591+.109*sin(j),r*1.38,r*.54,r);
        }
      }
    }
  }
  if(solstice)for(const lot of buildings){
    if(lot.z!==98)continue;
    const s=-Math.sign(lot.x),wall=lot.x+s*lot.w*.5;
    // Leave the central display, doorway and guide lamps in the snow clear.
    for(const q of [-1,1]){
      const v=lot.z+q*(lot.d*.5-.278);
      drift(wall+.412*s,v,.51,.297,.722,.336*s*q);
      drift(wall+.679*s,v+.239*q,.364,.167,.481,-.22*s*q);
      for(let j=0;j<5;j++){
        const r=.284+.141*(.5+.5*cos(j*2.5+q));
        drift(wall+.557*s,v-q*(.51+.477*j),r*.782,r*.49,.436,.07*j);
      }
    }
  }
}

// Alpine timber framing and draped evergreens follow the measured sill,
// floor and soffit heights. Keep the four clocks and the lookout clear.
function belfry(b,detail,lights,strand){
  const {x,z,w,d}=buildings.find(p=>p.kind==='tower');
  for(let side=0;side<4;side++){
    const a=side*.5*pi,u=cos(a),v=sin(a),half=(side%2?d:w)*.5,depth=(side%2?w:d)*.5;
    const p=(r,y,k=.291)=>[x+r*u+v*(depth+k),y,z-r*v+u*(depth+k)];
    const bar=(mat,color,r,y,k,width,h,th,turn=0)=>b.box(mat,color,...p(r,y,k),width,h,th,0,a,turn);
    for(const s of [-1,1]){
      const q=s*(half-.282);
      bar('post',mahogany,q,6.146,.16,.268,12.292,.276);
      for(const y of [.327,3.141,4.053,7.718,8.74,11.817,12.358]){
        bar('wood',0x5f362b,q,y,.226,.459,.214,.373);
        bar('copper',gold,q,y+.039,.424,.376,.026,.034);
        b.dot('copper',honey,...p(q,y-.033,.43),.044,.044,.028,0,a);
      }
      for(const y of [3.869,8.52,12.183]){
        const flip=y>10?-1:1;
        b.stick('wood',mahogany,p(q-s*1.38,y,.204),p(q,y+flip*1.54,.204),.074);
        b.stick('copper',honey,p(q-s*.93,y,.23),p(q,y+flip*1.05,.23),.018);
      }
      for(const y of [4.922,6.356,9.855,11.16]){
        bar('wood',0x61332a,s*3.54,y,.119,.648,.648,.087,pi/4);
        b.put(star,'gilded',gold,...p(s*3.54,y,.179),.292,.292,.111,0,a);
      }
      if(side%2===0){
        ring(b,...p(s*3.015,1.89,.306),.452,a);
        sprinkles(detail,...p(s*3.015,1.021,.42),1.53,a);
      }
      ring(b,...p(s*(half-.43),3.264,.527),.461,a);
      strand(b,detail,lights,p(s*(half-.149),8.163,.531),p(0,8.163,.53),.513,.12,true);
      strand(b,detail,lights,p(s*(half-.15),3.485,.514),p(0,3.53,.514),.404,.12,true);
    }
    for(const [y,size] of [[3.41,.139],[8.073,.167],[12.568,.159]]){
      bar('wood',0x7d402a,0,y,.473,half*2+.985,size,.092);
      bar('copper',gold,0,y-.022,.523,half*2+.87,.03,.032);
      for(let i=-8;i<=8;i++){
        const q=i*half/8;
        const k=.078+.041*cos(i*7.1+y);
        detail.dot('snow',snow,...p(q,y+.196,.481),.431,k,.158,0,a);
      }
    }
    for(const s of [-1,0,1]){
      const m=s*1.926;
      bar('wood',mahogany,m,4.131,.235,1.48,.104,.415);
      bar('snow',snow,m,4.217,.289,1.566,.103,.427);
      const radius=.729;
      for(let j=0;j<13;j++){
        const angle=pi*(j/12-.5);
        const tint=noel?(j%2?0xffdfb0:0xf2bd85):(j%2?0x85452b:0x9d5836);
        bar('wood',tint,m+sin(angle)*radius,6.808+cos(angle)*radius,.241,.167,.232,.164,-angle);
      }
      bar('copper',gold,m,7.522,.382,.196,.227,.082,pi/4);
      if(noel){
        for(const j of [-1,1]){
          bar('post',0xffdfaf,m+j*.704,5.525,.254,.129,2.564,.16);
          bar('wood',0xf4c080,m+j*.708,6.752,.286,.255,.168,.189);
          b.stick('wood',mahogany,p(m,6.178,.285),p(m+j*.461,6.827,.281),.034);
        }
        bar('wood',mahogany,m,5.179,.291,1.121,.079,.073);
      }
    }
    bow(b,...p(0,3.43,.615),.417,a);
    bow(b,...p(0,8.172,.622),.509,a);
    const pole=turned([[.067,0],[.171,.09],[.141,.15],[.095,.34],[.152,.418],[.111,.47],[0,.49]],16);
    b.put(pole,'copper',gold,...p(half,12.808,.035),1,1,1);
  }
}

export function winterStreet(b,detail,lights,strand){
  streetClock(b,detail);banks(b,detail);belfry(b,detail,lights,strand);
  for(const s of [-1,1]){
    // Bow over the station sign and small red berries at the post tops.
    for(const z of [118.464,126.756]){
      bow(b,3.748*s,3.478,z-.108,.374,pi,s*.127);
      sprinkles(detail,3.748*s,3.558,z-.098,1.917,pi);
    }
    const ux=1+s*1.88;
    ring(b,ux,1.705,67.981,.381,0);
    for(let i=0;i<8;i++){
      const a=i*.67;
      detail.put(needles,'balsam',0x246149,ux+.341*cos(a),2.932,67.966,.27,.17,.128,0,0,a);
      detail.dot('enamel',berry,ux+.368*cos(a),2.91,68.037,.043,.045,.048);
    }
    strand(b,detail,lights,[1,3.147,67.938],[1+s*2.479,3.194,67.938],.367,-1,true);
    bow(b,ux,2.931,67.997,.219);
  }
}
