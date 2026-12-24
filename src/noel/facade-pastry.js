import * as T from 'three';
import {pi,tau,turned} from '../corner/craft.js';
import {bow,needles} from '../advent/trim.js';

const cream=0xfff3d6,oak=0xb56837,edge=0x733522,gold=0xffc665;
const red=0xda1733,green=0x135645;
const {cos,sin}=Math;

// Each roll has seven overlapping, tapered folds. The outside tips curl
// downwards and a lighter lip sits proud of each baked edge.
const fold=turned([[0,-1],[.53,-.99],[.84,-.82],[.95,-.47],[1,.39],[.95,.78],[.86,.93],[.53,1],[0,1]],18);
const seam=new T.TorusGeometry(1,.071,6,18).rotateX(pi/2);
const bell=turned([[0,-.108],[.113,-.108],[.114,-.084],[.087,-.061],[.072,.049],[.054,.081],[0,.087]],18);
function croissant(b,x,y,z,k,yaw,sign=false){
  const mat=sign?'enamel':'plain';
  for(let i=-3;i<=3;i++){
    const a=i*.324,r=k*(.186-.012*Math.abs(i)-.0084*i*i);
    const dx=k*.407*sin(a),h=y+k*(.454*cos(a)-.452),u=x+dx*cos(yaw),v=z-dx*sin(yaw);
    const turn=pi*.5-a;
    b.put(fold,mat,i%2?0xf29427:0xffae38,u,h,v,r,k*(.105-.011*Math.abs(i)),r,0,yaw,turn);
    if(i){
      const lip=.046*k*Math.sign(i);
      b.put(seam,sign?'copper':'plain',sign?gold:0xffda80,u+lip*cos(a)*cos(yaw),
        h-lip*sin(a),v-lip*cos(a)*sin(yaw),.948*r,.56*r,.948*r,0,yaw,turn);
    }
  }
}

export function bakerDoor(b,x,z){
  const wood=0x126052;
  const disk=(m,c,y,d,r,t)=>b.put('pole',m,c,x,y,z+d,r,t,r,pi/2);
  for(const [c,r,d] of [[edge,.866,.15],[oak,.802,.235],[green,.732,.266]]){
    b.cube('post',c,x,1.056,z+d,r*2,2.112,.155);
    disk('post',c,2.1,d,r,.153);
  }
  for(const s of [-1,1]){
    b.box('post',oak,x+.829*s,1.124,z+.283,.148,2.086,.161);
    b.box('wood',edge,x+.832*s,.224,z+.271,.216,.358,.27);
    b.dot('copper',gold,x+.827*s,.343,z+.421,.032,.032,.02);
  }
  for(let j=-3;j<=3;j++){
    b.cube('post',j%2?green:wood,x+.173*j,.662,z+.353,.161,.852,.037);
  }
  for(const y of [.236,1.103])b.box('wood',wood,x,y,z+.358,1.41,.156,.093);
  // Upper glass, radial fanlight, red bow and two drooping bells.
  disk('parlour',0xffe9bd,2.051,.35,.555,.045);
  b.cube('parlour',0xffe9bd,x,1.626,z+.35,1.108,.856,.041);
  for(const i of [-1,0,1]){
    const a=.702*i;
    b.stick('post',green,[x,2.044,z+.394],[x+.566*sin(a),2.044+.566*cos(a),z+.394],.024);
    b.cube('post',wood,x+i*.279,1.63,z+.389,.043,.897,.058);
  }
  b.cube('wood',wood,x,2.064,z+.39,1.253,.061,.077);
  b.dot('copper',gold,x+.579,1.149,z+.42,.116,.116,.055);
  b.dot('copper',gold,x+.579,1.149,z+.484,.077,.079,.086);
  for(let i=-7;i<=7;i++){
    const a=i*.176;
    b.dot('snow',0xfffefd,x+.842*sin(a),2.103+.842*cos(a),z+.243,.156,.118+.017*cos(i*3),.187,0,0,-a);
  }
  b.put('ring','plain',0x15462e,x,1.89,z+.452,.388,.394,.71);
  for(let i=0;i<32;i++){
    const a=tau*i/32,u=x+.389*cos(a),v=1.89+.396*sin(a);
    b.dot('plain',i%2?0x22583c:0x387448,u,v,z+.463,.131,.096,.102,0,0,a+.93);
    b.put(needles,'balsam',i%3?0x2c7042:0x468740,u,v,z+.524,.228,.214,.198,0,0,a+1.04);
    if(i%3===0)for(let j=0;j<3;j++){
      b.dot('enamel',i%2?red:gold,u+.046*cos(2.1*j),v+.046*sin(2.1*j),z+.602,.034,.039,.034);
    }
  }
  bow(b,x,2.172,z+.644,.284);
  for(const s of [-1,1]){
    b.stick('copper',gold,[x,2.152,z+.69],[x+s*.099,1.885,z+.69],.01);
    b.put(bell,'copper',gold,x+s*.125,1.826,z+.692,1,1,1,0,0,s*.359);
    b.dot('copper',gold,x+s*.164,1.706,z+.691,.039,.042,.039);
  }
}

export function hangingPastry(b,x,z){
  const dark=0x442923;
  b.box('post',oak,x,3.547,z+.241,.354,.711,.249);
  b.box('copper',gold,x,3.537,z+.369,.237,.604,.046);
  b.stick('plain',dark,[x,3.673,z+.358],[x,3.673,z+1.454],.052);
  b.stick('plain',dark,[x,3.267,z+.385],[x,3.666,z+.961],.033);
  for(const [v,h,r] of [[.553,3.556,.085],[1.286,3.676,.136]]){
    b.put('ring','copper',gold,x,h,z+v,r,r,r,0,pi/2);
  }
  b.dot('copper',gold,x,3.671,z+1.447,.074,.077,.079);
  b.dot('snow',0xfffffe,x,3.765,z+.821,.099,.075,.556);
  b.put('ring','copper',gold,x,3.47,z+1.24,.079,.091,.15,0,.991);
  croissant(b,x,3.162,z+1.24,1.393,.991,true);
}

const liner=turned([[0,0],[.117,0],[.159,.162],[.151,.179],[0,.179]],20);
const swirl=new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:51},(_,i)=>{
  const t=i/50,a=t*tau*2.63;
  return new T.Vector3((1-t)*.136*cos(a),.169*t+.045*t**9,(1-t)*.136*sin(a));
})),54,.045,7);
const spiral=new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:46},(_,i)=>{
  const t=i/45,a=t*tau*2.46;
  return new T.Vector3(.118*Math.sqrt(1-.82*t*t),.191*t*cos(a),.191*t*sin(a));
})),48,.015,6);

function cupcake(b,u,h,v,berry){
  b.put(liner,'plain',0xb85c23,u,h,v,1,1,1);
  for(let i=-3;i<=3;i++){
    const a=i*.426;
    b.stick('plain',0xffb95b,[u+.119*cos(a),h+.009,v+.119*sin(a)],[u+.16*cos(a),h+.157,v+.16*sin(a)],.008);
  }
  b.dot('plain',0xca6725,u,h+.165,v,.173,.077,.17);
  b.put(swirl,'plain',berry?0xffc3bc:cream,u,h+.219,v,1,1,1);
  b.dot('enamel',red,u,h+.431,v,.055,.062,.055);
  for(let i=0;i<6;i++)b.dot('plain',i%2?gold:red,u+.151*cos(i*.57-1.4),h+.235+.059*sin(i*4),v+.141*sin(i*.57-1.4),.012,.01,.013);
}

function biscuitHouse(b,u,h,v,k){
  const part=(c,y,z,w,t,d,tilt=0)=>b.box('plain',c,u,h+y*k,v+z*k,w*k,t*k,d*k,tilt);
  part(0xbf6125,.174,0,.296,.338,.371);
  part(0xb95a24,.335,0,.293,.263,.263,pi*.25);
  const nose=u+.156*k;
  for(const s of [-1,1]){
    part(0x8e4321,.433,s*.113,.364,.072,.333,s*pi*.25);
    part(cream,.46,s*.114,.375,.037,.351,s*pi*.25);
    b.box('plain',cream,nose,h+.183*k,v+s*.171*k,.026*k,.34*k,.023*k);
    b.box('plain',cream,nose,h+.199*k,v+s*.102*k,.028*k,.093*k,.074*k);
    b.box('plain',0xff9f32,nose+.012*k,h+.201*k,v+s*.103*k,.017*k,.059*k,.041*k);
    for(let j=0;j<4;j++)b.dot('plain',cream,u+.182*k,h+(.568-j*.063)*k,v+s*j*.063*k,.021*k,.032*k,.035*k);
  }
  b.box('plain',edge,nose,h+.086*k,v,.026*k,.166*k,.084*k);
  b.put('ring','plain',cream,nose,h+.36*k,v,.049*k,.049*k,.1*k,0,pi/2);
  b.dot('enamel',red,nose,h+.359*k,v,.025*k,.026*k,.027*k);
}

export function pastryBay(b,x,z,j){
  for(let i=-1;i<=1;i++){
    const v=z+.546*i;
    for(const y of [.869,1.722]){
      b.dot('plain',cream,x,y,v,.164,.022,.249);
      b.dot('plain',gold,x,y-.011,v,.171,.012,.256);
    }
    if(j<0)biscuitHouse(b,x,.888,v,i===0?1.089:.866);
    else if(j===0){
      b.ball('plain',0xb95920,x,1.101,v,.111,.219,.219);
      b.put(spiral,'plain',0xffdb91,x,1.101,v,1,1,1,.48*i);
    }else croissant(b,x,1.061,v,.625,pi/2);
    if(j===1)croissant(b,x,1.916,v,.642,pi/2);
    else cupcake(b,x,1.735,v,i===0&&j===0);
  }
}
