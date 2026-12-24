import * as T from 'three';
import {seeded,paint,tau} from '../corner/craft.js';
import {curve,sweep,snowLine,drift} from './sculpt.js';
const {sin,cos}=Math;

// One shared sheet of papery bark. Broken lenticels follow the circumference,
// not the vertical grain used for sawn timber. Stagger the marks at both seams.
export function birchMaterial(kit){
  if(kit.mats.birch)return;
  const random=seeded(1720);
  const map=paint(512,(g,n)=>{
    g.fillStyle='#f5f3ea';g.fillRect(0,0,n,n);
    function stroke(x,y,w,h,c,bend){
      g.fillStyle=c;
      const samples=Array.from({length:16},(_,j)=>[j/15,(.14+random()*.86)*sin(j/15*Math.PI)**.45]);
      for(const dx of [0,x+w>n?-n:n])for(const dy of [0,y+h*3>n?-n:n]){
        g.beginPath();
        for(const [t,v] of samples)g.lineTo(x+dx+t*w,y+dy+sin(t*3.14)*bend-h*v);
        for(const [t,v] of samples.slice().reverse())g.lineTo(x+dx+t*w,y+dy+sin(t*3.14)*bend+h*v*.77);
        g.fill();
      }
    }
    for(let i=0;i<2350;i++){
      const x=random()*n,y=random()*n;
      stroke(x,y,5+random()*93,1+random()**4*8,i%3?'#a995861c':'#ffffffa3',sin(i)*2);
    }
    for(let i=0;i<115;i++){
      const x=random()*n,y=12+random()*484,w=11+random()**3*109,h=1+random()**4*8,a=sin(i*2)*h;
      stroke(x,y+h,w+3,h,'#ffffff',a);
      stroke(x,y,w,h,i%4?'#483435':'#796359',a);
      if(i%3===0)stroke(x+12,y-3-h,w*.61,h*.57,'#463434',a*.83);
    }
    const pix=g.getImageData(0,0,n,n);
    for(let i=0;i<pix.data.length;i+=4){
      const k=(random()-.5)*15;
      for(let j=0;j<3;j++)pix.data[i+j]+=k;
    }
    g.putImageData(pix,0,0);
  });
  kit.mats.birch=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0023,roughness:.83});
}

export function birch([base,wood,snow],variant=0,coarse=false){
  const random=seeded(278+variant*197);
  const stem=curve([[0,-.09,0],[-.053,.43,.022],[.048,1.26,-.028],[-.025,1.83,.01],
    [.085,2.52,-.026],[.012,3.25,0],[.135,3.75,.04],[.108,4.16,0],[.023,4.55,-.015],[.086,4.83,0]]);
  const girth=t=>.142*(1-t**1.48)+.097*Math.exp(-t*24)+.012;
  sweep(base,'birch',0xfffefa,stem,girth,coarse?16:46,coarse?9:19,.10,.58);
  // The older bark is fissured and grey where the trunk flares into the roots.
  for(let i=0;i<7;i++){
    const a=tau*i/7+.15*random(),dx=sin(a),dz=cos(a);
    const root=curve([[-.026+dx*.083,.64+random()*.26,.012+dz*.084],
      [-.029+dx*.125,.32,.018+dz*.128],[dx*.224,.096,dz*.209],[dx*.425,-.05,dz*.42]]);
    sweep(base,'birch',i%2?0xb7a7a0:0x998b85,root,t=>.008+.069*sin(t*3.06),6,6,.24,1);
  }
  drift(base,0,.026,0,.599,.133,.514,1);
  drift(base,-.236,.084,-.052,.388,.15,.327,2);
  drift(base,.178,.077,.16,.238,.095,.214,3);

  // A few dark, triangular scars below the forks, embedded into the trunk.
  for(const [t,a,r] of [[.103,.33,.032],[.173,1.04,.026],[.218,-.9,.043],[.297,-.24,.041],[.366,2.33,.03],[.448,.91,.034],[.532,-.62,.033]]){
    const p=stem(t),d=girth(t)*.986;
    for(const [c,k,offset] of [[0x97847a,1.37,-.007],[0x38292c,1,-.002],[0x785649,.53,.001]]){
      const x=p.x+(d+offset)*sin(a),z=p.z+(d+offset)*cos(a);
      base.dot('felt',c,x,p.y,z,r*1.55*k,r*.66*k,.012,0,a,.13);
    }
    for(const s of [-1,1]){
      const path=u=>{
        const q=stem(t+u*r*.6),b=a+s*u*.81;
        return q.add(new T.Vector3(sin(b),0,cos(b)).multiplyScalar(d-.002));
      };
      sweep(base,'felt',0x453435,path,u=>r*.34*(1-u)+.001,5,5);
    }
  }

  const rows=[
    [.285,.10,1.21,.91],[.333,3.29,1.12,1.04],[.394,1.88,1.08,.98],
    [.439,4.78,.99,1.09],[.491,2.65,1.20,1.25],[.543,.41,1.14,1.10],
    [.59,3.88,.96,1.06],[.647,5.54,.89,1.12],[.684,2.16,.83,.976],
    [.709,3.06,.86,.925],[.752,.31,.67,.647],[.802,4.55,.57,.534],[.854,2.21,.455,.393]
  ];
  for(const [i,[offset,angle,reach,rise]] of rows.entries()){
    const a=angle+variant*.74+(random()-.5)*.21,side=i%2===0?1:-1;
    const dx=cos(a)*reach*1.054,dz=sin(a)*reach*.814;
    const pos=stem(offset),s=.118*side;
    const point=(x,y,c)=>[pos.x+dx*x-dz*c,pos.y+rise*y,pos.z+dz*x+dx*c];
    const limb=curve([point(0,0,0),point(.23,.22,s*.3),point(.44,.42,s),point(.71,.57,s*.76),
      point(.91,.772,s*.12),point(1,.844,-s*.54)]);
    const r=.042+.041*reach-.019*offset;
    sweep(wood,'birch',0xe4dcd3,limb,t=>r*(1-.98*t)**1.27,coarse?7:16,coarse?6:9,.13,1.29);
    const dust=(path,begin,end,w,h)=>{
      const arc=t=>path(begin+(end-begin)*t).add(new T.Vector3(0,h*.65,0));
      snowLine(snow,arc,w,h,i*2.64,coarse?8:19,coarse?6:10);
    };
    dust(limb,.18,.948,.149*reach,.104*reach);
    const fork=(start,span,lift,f,bend,drop)=>{
      const center=limb(start),aa=a+f;
      const local=(u,y,k)=>[center.x+span*(u*cos(aa)-k*sin(aa)),center.y+lift*y,center.z+.85*span*(u*sin(aa)+k*cos(aa))];
      const branch=curve([center.toArray(),local(.31,.46,bend),local(.66,.842,bend*.82),local(.86,.86,bend*.15),local(1,drop,-bend*.35)]);
      sweep(wood,'post',0x75605b,branch,t=>.003+.029*(1-t)**1.32,coarse?5:9,coarse?4:6,.076);
      if(!coarse&&span>.28)dust(branch,.16,.938,.101*reach,.073*reach);
      else if(!coarse)dust(branch,.27,.873,.049,.041);
      if(coarse)return;
      for(let j=0;j<3;j++){
        const k=j*.173+.358,p=branch(k),q=aa+(j%2?-.92:.89),len=.074+random()*.142;
        const u=cos(q)*len,v=sin(q)*len;
        const shoot=curve([p.toArray(),[p.x+u*.42,p.y+.066,p.z+v*.49],[p.x+u,p.y+.164*drop+.013,p.z+v]]);
        sweep(wood,'post',0x654539,shoot,t=>.011-.008*t,4,4);
        const bud=shoot(1);
        snow.dot('snow',0xfffafa,bud.x,bud.y,bud.z,.019,.032,.02,0,0,-.45*cos(q));
      }
    };
    fork(.315,.521*reach,.645*rise,side*.96,-.16,.94);
    fork(.58,.483*reach,.42*rise,-side*.83,.23,.65);
    if(!coarse)fork(.759,.333*reach,.166,side*.631,-.12,.16);
    if(!coarse){
      const end=limb(.916);
      const twin=curve([end.toArray(),[end.x+dx*.09,end.y+.063,end.z+dz*.12],
        [end.x+dx*.163,end.y+.157,end.z+dz*.173]]);
      sweep(wood,'post',0x624039,twin,t=>.014-.012*t,4,5);
      if(i%2===0){
        const p=limb(.86);
        for(const s of [-1,1]){
          const cord=curve([p.toArray(),[p.x+.031*s,p.y-.094,p.z],[p.x+.046*s,p.y-.182-.025*s,p.z+.031]]);
          sweep(wood,'felt',0x90613d,cord,t=>.004+.017*sin(t*3.12)**.6,6,5);
        }
      }
    }
  }
  snowLine(snow,t=>stem(.888+.111*t).add(new T.Vector3(.034,.017,.025)),.071,.057,4);
}
