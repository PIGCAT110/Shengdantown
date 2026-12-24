import * as T from 'three';
import {pi,tau} from '../corner/craft.js';
import {cap} from '../corner/joinery.js';
import {needles,berry,holly} from '../advent/trim.js';

const gold=0xffcb76,snow=0xfffdfb,cream=0xffedcd,oak=0xbb6635,edge=0x77371f;
const {sin,cos}=Math;

// A section from the back rail down over the rounded hem and back along
// the underside. Each strip has full thickness when seen from the street.
function canvas(){
  const rows=[[.092,3.821],[.384,3.825],[.809,3.737],[1.204,3.577],
    [1.514,3.39],[1.723,3.204],[1.774,3.134],[1.793,3.064],
    [1.793,2.922,1],[1.779,2.902,1],[1.733,2.902,1],[1.72,2.922,1],
    [1.727,3.076],[1.67,3.143],[1.47,3.327],[1.169,3.506],
    [.793,3.657],[.384,3.735],[.092,3.737],[.092,3.821]];
  const p=[],uv=[],f=[],n=rows.length;
  for(let i=0;i<=16;i++){
    const a=i*pi/16,t=-cos(a);
    for(const [j,[z,y,hem]] of rows.entries()){
      p.push(t*.27,y+.022*sin(a)-(hem?.178*sin(a):0),z+.019*sin(a));
      uv.push((1+t)*.5,j*.17);
      if(i&&j){
        const k=i*n+j;
        f.push(k-n-1,k-n,k,k-n-1,k,k-1);
      }
    }
  }
  // Caps on the two free ends keep the side profile closed.
  for(let j=0;j<9;j++){
    const m=16*n+j;
    f.push(j,18-j,j+1,18-j,17-j,j+1,m,m+1,m+18-2*j,m+18-2*j,m+1,m+17-2*j);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(f);g.computeVertexNormals();
  return g;
}
const panel=canvas();
export function awning(b,wall,z,q){
  for(let i=-6;i<=6;i++){
    const v=z+i*.539;
    b.put(panel,'felt',i%2?cream:q>0?0xcc132c:0x0e6155,wall,0,v,1,1,1,0,q*pi/2);
    b.dot('snow',snow,wall+.532*q,3.861+.029*sin(1.9*i),v,.398+.123*cos(2*i),.12,.43,0,0,-.187*q);
  }
  b.put(cap,'snow',snow,wall+.397*q,3.9,z,7.27,.213,.754,0,pi/2);
  for(const s of [-1,1]){
    const v=z+s*3.229;
    b.box('post',oak,wall+.438*q,2.781,v,.198,.548,.177);
    b.stick('wood',edge,[wall+.415*q,2.568,v],[wall+1.485*q,3.299,v],.075);
    b.stick('copper',gold,[wall+.428*q,2.594,v],[wall+1.342*q,2.982,v],.021);
    b.dot('copper',gold,wall+.541*q,2.611,v,.043,.046,.046);
  }
}

export function counter(b,trim,wall,z){
  // Outer stiles line up with the three columns of each pastry bay.
  for(let j=-1;j<=1;j++){
    const v=z+1.947*j;
    for(const s of [-1,1]){
      b.cube('post',edge,wall+.647,1.825,v+.274*s,.036,2.007,.038);
      b.cube('post',oak,wall+.663,1.825,v+.274*s,.021,2.007,.016);
      b.box('wood',edge,wall+.461,2.646,v+.727*s,.173,.074,.493,-s*.81);
    }
    b.cube('wood',edge,wall+.649,2.371,v,.042,.052,1.781);
    b.box('wood',oak,wall+.616,.345,v,.091,.335,1.836);
    for(let i=-2;i<=2;i++){
      const t=v+.344*i;
      b.cube('post',edge,wall+.658,.337,t,.062,.308,.032);
      b.dot('copper',gold,wall+.688,.427,t,.016,.016,.016);
    }
  }
  b.box('wood',edge,wall+.539,.17,z,.399,.135,6.021);
  b.box('wood',oak,wall+.584,.492,z,.356,.12,6.113);
  b.put(cap,'snow',snow,wall+.588,.784,z,6.125,.142,.337,0,pi/2);
  for(let i=-9;i<=9;i++){
    const v=z+i*.311,a=.04*sin(i*1.83);
    b.dot('plain',i%2?holly:0x194b39,wall+.722,.623+a,v,.147,.145,.236,-.24);
    for(const s of [-1,1]){
      b.put(needles,'balsam',s>0?0x38784a:0x266238,wall+.801,.643+a,v,.37,.296,.21,0,pi/2,s>0?.43:2.96);
      trim.dot('plain',0x4d8546,wall+.855,.65+a,v+s*.11,.033,.115,.056,s*.862);
    }
    if(i%2===0){
      for(let j=0;j<3;j++){
        const t=j*tau/3;
        b.dot('enamel',berry,wall+.894,.641+a+.065*cos(t),v+.069*sin(t),.059,.056,.059);
      }
    }else{
      b.dot('snow',snow,wall+.791,.753+a,v,.155,.077,.243);
      if(i%4!==1)continue;
      for(let k=0;k<4;k++)for(let j=0;j<5;j++){
        const t=tau*(j+k*.5)/5,r=.064-.007*k;
        trim.dot('wood',k%2?0xa95a29:0xd78743,wall+.856+r*cos(t),.711-.048*k,v+r*sin(t),.038,.057,.038,.31*sin(t),0,-.31*cos(t));
      }
    }
  }
}

function crest(b,x,y,z,q,r,c){
  for(const i of [-1,0,1]){
    const a=i*.572;
    b.dot('copper',c,x+r*.064*sin(a),y+r*.072*cos(a),z,.034*r,(i?.096:.138)*r,.038*r,0,0,-a);
  }
  b.dot('copper',gold,x,y-.048*r,z+.01*q,.078*r,.033*r,.037*r);
  b.dot('copper',gold,x,y-.104*r,z,.03*r,.049*r,.031*r);
}

export function gable(b,trim,x,h,front,w,q,hue,station,shop){
  const rise=w*.39,y=h+rise*.312,side=station?1.312:1.097;
  const tint=station?0x963430:hue===0x45998d?0x99352d:0x175949;
  const frame=station?1.968:1.591;
  // Siding follows the actual triangle, with no projecting corners beyond
  // the old bargeboards. Cap the exposed ends of the horizontal beams.
  for(let i=0;i<12;i++){
    b.cube('wood',i%3?hue:new T.Color(hue).multiplyScalar(.882),x,h+rise*(i+.5)/12,
      front+.04*q,w*(1-(i+.5)/12),rise/12-.007,.074);
  }
  b.cube('wood',edge,x,h-.078,front+.203*q,w+.292,.274,.196);
  b.cube('wood',oak,x,h-.129,front+.301*q,w+.279,.079,.063);
  b.put(cap,'snow',snow,x,h+.09,front+.263*q,w+.375,.159,.234);
  for(const s of [-1,1]){
    const u=x+side*s;
    for(let j=-1;j<=1;j++)b.cube('post',j?tint:0x23594b,u+j*.164,y,front+.185*q,.158,frame,.122);
    for(const j of [-1,1]){
      b.cube('wood',tint,u,y+j*frame*.384,front+.258*q,.543,.131,.07);
      for(const a of [-1,1])trim.dot('copper',gold,u+.185*a,y+j*frame*.384,front+.319*q,.022,.022,.021);
    }
    b.dot('snow',snow,u,y+frame*.49,front+.209*q,.317,.108,.143);
    crest(b,u,y,front+.263*q,q,1.189,gold);
    for(const f of [.291,.488]){
      const px=x+s*w*f;
      b.box('post',oak,px,h-.077,front+.288*q,.321,.351,.372);
      b.cube('wood',0xce8145,px,h-.07,front+.462*q,.277,.293,.07);
      b.dot('copper',gold,px,h-.063,front+.511*q,.044,.044,.03);
      b.cube('post',edge,px,h-.32,front+.238*q,.193,.356,.185,q*.64);
      if(shop||station)for(let j=0;j<4;j++){
        const a=(j+.5)*pi/2;
        trim.dot('copper',gold,px+.072*cos(a),h-.06+.072*sin(a),front+.505*q,.052,.013,.009,0,0,a);
      }
    }
    const cx=x+s*w*.29;
    b.cube('post',oak,cx,h+.59,front+.211*q,.18,1.26,.162);
    b.box('wood',edge,cx,h+rise*.34,front+.329*q,.259,.191,.367);
  }
  b.put(cap,'snow',snow,x,y-frame*.5-.012,front+.342*q,station?2.161:1.786,.188,.381);
  if(station||shop||Math.hypot(x,front)<58){
    // The front of each roof blanket ends .85 m past the wall. Seat the
    // uneven lip inside that edge so its underside curls over the wood.
    const count=Math.round(w*1.46);
    for(let i=-count;i<=count;i++){
      const t=i/count*(w*.5+.559),a=Math.sign(i)*Math.atan(.78);
      const lip=h+rise-Math.abs(t)*.78+.274;
      b.dot('snow',snow,x+t,lip+.041*cos(i*1.87+x),front+q*(.759+.043*sin(4*i)),
        .361+.069*cos(i*2.41),.223+.061*sin(i*1.631),.218,0,0,-a);
    }
  }
  if(!shop)return;
  // A carved fan beneath the ridge, scaled to clear both attic shutters.
  for(let j=-7;j<=7;j++){
    const a=j*.165;
    b.box('wood',cream,x+.913*sin(a),y+.314+.939*cos(a),front+.209*q,.199,.108,.143,0,0,-a);
  }
  for(const s of [-1,1])for(let j=1;j<=3;j++){
    const a=j*.341;
    b.dot('wood',cream,x+s*.343*sin(a),y+.72+.288*cos(a),front+.211*q,.057,.151,.062,0,0,-a*s);
  }
  crest(b,x,y+.917,front+.263*q,q,.926,gold);
}

export function brickwork(b,x,z,h,rise){
  const t=rise*.503/8;
  for(let j=0;j<8;j++){
    const y=h+rise*.503+(j+.5)*t;
    b.cube('plain',0xebc495,x,y-.48*t,z,.666,.024,.726);
    b.cube('plain',j%3?0xa94a2c:0x983c29,x,y,z,.671,t-.019,.731);
    b.cube('plain',0xe5b595,x+(j%2?.139:-.125),y,z,.02,t,.739);
    b.cube('plain',0xe5b595,x,y,z+(j%2?-.129:.157),.68,t,.022);
  }
  for(const s of [-1,1]){
    b.dot('snow',snow,x+s*.319,h+rise*1.066,z+.338,.142,.102,.141);
    b.dot('snow',snow,x+s*.387,h+rise*1.071,z-.173,.129,.134,.217);
  }
}

export function stationPorch(b,x,f){
  for(const s of [-1,1]){
    const u=x+s*3.707;
    // Forest-green cast brackets and stepped collars joining post and beam.
    for(const [y,w,h,c] of [[.294,.351,.406,edge],[.534,.416,.099,oak],
      [2.858,.349,.102,oak],[3.061,.386,.246,edge],[3.193,.462,.084,oak]]){
      b.box('wood',c,u,y,f+.144,w,h,.416);
    }
    for(const y of [.42,.621,2.922]){
      b.box('copper',gold,u,y,f+.149,.364,.041,.407);
    }
    b.box('post',0x174f46,u,1.73,f+.283,.157,2.119,.056);
    for(const y of [.819,1.931,2.691])crest(b,u,y,f+.321,1,.671,gold);
    b.box('wood',0x155343,u-s*.263,3.015,f+.743,.107,.712,.147,0,0,-s*.804);
    b.put('ring','copper',gold,u-s*.219,3.111,f+.811,.149,.149,.145);
    b.dot('copper',gold,u,3.239,f+.827,.057,.068,.043);
    b.dot('snow',snow,u,3.583,f+.706,.337,.171,.259);
  }
  for(let i=-4;i<=4;i++){
    const u=x+i*.87;
    b.box('wood',oak,u,3.241,f+.784,.211,.227,.106);
    b.dot('copper',gold,u,3.24,f+.857,.036,.036,.028);
  }
  for(let i=-12;i<=12;i++){
    b.dot('snow',snow,x+i*.318,3.574+.017*sin(i*2),f+.789,
      .235+.043*cos(i),.131+.047*sin(i*3.76),.161);
  }
}
