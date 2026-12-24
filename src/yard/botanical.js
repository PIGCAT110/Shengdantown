import * as T from 'three';
import {pi,tau,seeded} from '../corner/craft.js';
import {cord,surface,drift,snowLine} from './sculpt.js';
const {sin,cos}=Math;
const snow=0xfffcf9,pine=0x15493a,brass=0xf2ac49;
const greens=[0x245740,0x317356,0x1a483d,0x487e4b,0x266444];
const blade=surface(8,6,(u,v)=>{
  const h=sin(pi*v)**.85,a=u*tau,x=sin(a);
  return [h*x,v,h*(.17*cos(a)-.49*Math.abs(x))+.97*v*v];
});
const serrated=surface(10,12,(u,v,j)=>{
  const h=sin(pi*v)**.72,a=u*tau,x=sin(a);
  return [h*x*(j%3===2?1.23:.85),v,h*(.22*cos(a)-.37*Math.abs(x))+.58*v*v];
});
const petal=surface(10,7,(u,t)=>{
  const a=tau*u,h=sin(t*pi)**.39*(.49+.65*t),x=h*sin(a);
  return [x,.94*t-.17*x*x+.049*sin(6*x)*t*t,.12*t+.39*sin(t*2.4)+.287*t**5-.52*x*x+.15*h*cos(a)];
});
const bell=surface(16,7,(u,t)=>{
  const a=u*tau,k=sin(a*5+.4);
  const r=[.02,.65,1,.82,.894,.734,.52,.01][Math.round(t*7)];
  const y=[.37,.328,-.035,.199,.485,.797,.956,1][Math.round(t*7)];
  return [sin(a)*r,y+.106*k*(1-Math.min(1,Math.abs(t-.29)*6)),cos(a)*r];
});
const tilt=new T.Vector3(0,1,0);
export function leaf(b,x,y,z,angle,length,width,lift,shade,spiky=false){
  b.put(spiky?serrated:blade,'felt',shade,x,y,z,width,length,width,lift,angle,0);
}
export function sprig(b,x,y,z,s=1){
  for(const side of [-1,1])for(let j=0;j<3;j++)
    leaf(b,x,y,z,side*(1.05+.17*j),.159*s,.065*s,.77+j*.52,greens[j],true);
  for(const [dx,dy] of [[-.06,.015],[.05,.027],[0,-.055]]){
    b.dot('enamel',0xc21926,x+dx*s,y+dy*s,z+.06*s,.059*s,.061*s,.061*s);
    b.dot('plain',0xffdac6,x+(dx-.018)*s,y+(dy+.02)*s,z+.115*s,.011*s,.011*s,.009*s);
  }
}
function bloom(t,x,y,z,s,tiltX,yaw,palette,small){
  const normal=new T.Vector3(sin(yaw)*sin(tiltX),cos(tiltX),cos(yaw)*sin(tiltX));
  const spin=new T.Quaternion().setFromUnitVectors(tilt,normal);
  const rows=small?[5,3]:[6,5,4,3];
  for(const [k,n] of rows.entries())for(let j=0;j<n;j++){
    const a=tau*j/n+k*1.72,r=s*(.31-k*.082);
    const pose=spin.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(.505-.29*k+.067*sin(j),a,.27,'YXZ')));
    const p=new T.Vector3(r*sin(a),s*(.019+k*.083),r*cos(a)).applyQuaternion(spin);
    t.put(petal,'felt',palette[k%3],x+p.x,y+p.y,z+p.z,s*(.678-k*.122),s*(.783-k*.071),s*(.65-k*.093),pose);
  }
  const c=normal.multiplyScalar(.595*s);
  t.dot('felt',palette[2],x+c.x,y+c.y,z+c.z,.186*s,.159*s,.172*s);
}
export function garden([b,m,t],kind,coarse){
  const bed=kind==='planter',lily=kind==='snowdrop',holly=kind==='holly',h=bed?.48:.036;
  const rand=seeded(244);
  if(bed){
    b.box('wood',0x844929,0,.235,0,2.29,.47,.783);
    for(const s of [-1,1]){
      for(let i=-6;i<=6;i++)b.box('post',i%2?pine:0x235941,i*.17,.275,s*.391,.161,.393,.064);
      for(const x of [-1.073,1.073]){
        b.box('enamel',0x7b4832,x,.27,s*.413,.133,.416,.074);
        for(const y of [.151,.388])b.dot('copper',brass,x,y,s*.451,.031,.032,.017);
      }
      b.box('copper',brass,0,.428,s*.429,2.314,.022,.021);
      snowLine(b,u=>new T.Vector3(2.37*(u-.5),.535,s*.4),.078,.044,s,30);
    }
    for(const y of [.081,.467])b.box('wood',0x793e26,0,y,0,2.394,.068,.91);
    b.box('snow',snow,0,.499,0,2.34,.048,.842);
    sprig(b,0,.263,.463,.97);
  }else drift(b,0,.041,0,lily?.71:.96,.112,lily?.49:.68,.52);
  const positions=bed?Array.from({length:9},(_,j)=>[(j-4)*.238,(j%2?.134:-.13)]):
    [[-.58,.23],[-.28,.398],[.062,.345],[.491,.281],[.67,-.069],[.29,-.28],[-.142,-.369],[-.516,-.235],[-.12,.028],[.225,.054]];
  for(const [j,[u,v]] of positions.entries()){
    const x=u*(lily?.71:1),z=v*(lily?.655:1),f=rand();
    const y=h+(lily?.312:holly?.521:bed?.215:.43)+f*(bed?.12:.168)-.125*z;
    const dx=x*.8,dz=z*.75;
    if(!lily)m.dot('felt',greens[j%5],dx,h+(bed?.073:.185),dz,bed?.159:.218,bed?.094:.186,bed?.153:.174);
    cord(m,'post',holly?0x6d452d:pine,[[dx,h-.03,dz],[dx+.033,(h+y)/2,dz],[x,y,z]],holly?.031:.018,5,6);
    if(coarse){
      m.dot('felt',greens[j%5],x,y-(bed?.066:.11),z,bed?.129:.163,.154,.149);
      if(holly){
        t.dot('enamel',0xde2028,x,y,z+.129,.083,.092,.079);
        t.dot('snow',snow,x,y+.099,z,.182,.082,.176);
      }else if(lily){
        t.dot('felt',snow,x,y+.11,z,.084,.12,.077);
      }else{
        const r=bed?.138:.186;
        t.dot('felt',bed?(j%2?0xff9473:0xffdfa3):0xcb1838,x,y+.048,z,r,r*.83,r);
        t.dot('felt',bed?0xffab78:0xf14557,x,y+.088,z+r*.68,r*.72,r*.6,r*.41);
      }
      continue;
    }
    for(let k=0;k<(holly?14:9);k++){
      const a=2.4*k+j*1.62,frac=k/(holly?14:9),base=h+(y-h)*frac*.87;
      const size=bed?.173:lily?.18:holly?.257:.245;
      const len=size*(.72+.63*rand());
      const w=len*(lily?.185:.435);
      const px=dx+(x-dx)*frac,pz=dz+(z-dz)*frac;
      const angle=lily?.32+rand()*.57:1.36+rand()*.55-frac*.546;
      leaf(m,px,base,pz,a,len,w,angle,greens[(j+k)%5],holly);
      if(k%4===2&&!lily){
        const reach=.79*len*sin(angle);
        m.stick('felt',0x82a55b,[px,base,pz],[px+reach*sin(a),base+len*cos(angle)*.79+.037,pz+reach*cos(a)],.006);
      }
    }
    if(holly){
      sprig(t,x,y-.005,z,1.078);
      drift(t,x,y+.108,z-.033,.185,.084,.178,j,12);
    }else if(lily){
      const dir=j*2.4,ax=sin(dir),az=cos(dir);
      const p=curveBell(x,y,z,ax,az);
      cord(m,'felt',0x467448,p,.012,9,5);
      for(let k=0;k<4;k++){
        const [cx,cy,cz]=p[3+k%2],s=k%2?1:-1;
        const bx=cx+az*s*.053,by=cy-k*.024,bz=cz-ax*s*.053;
        t.put(bell,'felt',0xfffee9,bx,by-.109,bz,.062,.113,.062,.25,dir,s*.32);
        t.dot('felt',0x85a548,bx,by,bz,.031,.031,.031);
        t.dot('enamel',brass,bx,by-.094,bz,.024,.032,.024);
      }
    }else{
      const palette=bed?(j%2?[0xffc1a2,0xff957e,0xe55a52]:[0xfff4ca,0xffd48a,0xd88940]):
        (j%3?[0xff5961,0xe31b37,0x8d1129]:[0xe92247,0xb40932,0x740e28]);
      bloom(t,x,y-.043,z,bed?.153:.176+.035*rand(),.55+.67*rand(),Math.atan2(x,z)*.72, palette,bed);
      if(!bed&&j%2)drift(m,x+.116,y-.129,z+.052,.095,.047,.124,j,10);
    }
  }
}
function curveBell(x,y,z,dx,dz){
  return [[x,y-.11,z],[x,y+.061,z],[x+dx*.034,y+.162,z+dz*.034],
    [x+dx*.101,y+.186,z+dz*.101],[x+dx*.18,y+.134,z+dz*.18]];
}
