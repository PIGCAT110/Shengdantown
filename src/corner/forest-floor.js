import * as T from 'three';
import {paint,pi,seeded,tau,turned} from './craft.js';
import {pines} from '../world.js';

const {sin,cos,exp}=Math;
const frost=0xf6faff;
function bark(){
  const rng=seeded(334);
  const map=paint(768,(g,n)=>{
    g.fillStyle='#cea383';g.fillRect(0,0,n,n);
    const contour=(x,y,seed)=>x+7*sin(x*.03+6*y+seed)+4*sin(19*y+seed)+3*sin(32*y+x*.093);
    for(let i=0;i<98;i++){
      const x=i/98*n,seed=tau*rng(),l=4+13*rng();
      for(const d of [-n,0,n]){
        if(x+d<-20||x+d>n+20)continue;
        for(const size of [l,l*.47,l*.236]){
          const hue=rng();
          g.strokeStyle=size===l?(hue<.46?'#57281963':'#ebb88355'):
            size<l*.38?'#5b231c86':hue<.67?'#98482264':'#ffe1a975';
          g.beginPath();g.lineWidth=size;
          for(let j=0;j<=112;j++)g.lineTo(d+contour(x,j/112,seed)+(rng()-.5)*2.5,j/112*n);
          g.stroke();
        }
      }
    }
    for(let i=0;i<980;i++){
      const x=rng()*n,y=n*rng(),h=6+37*rng(),w=1+8*rng();
      g.fillStyle=i%3?'#fedcb932':'#3c170e39';
      g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo(x+w*.64,y-h*.5,x+w*.39,y-h);g.lineTo(x+w,y-h*.87);
      g.quadraticCurveTo(x+w,y-h*.41,x,y);g.fill();
    }
    for(const [x,y] of [[223,390],[543,632],[575,73],[73,564]]){
      for(let j=14;j>=0;j--){
        const r=2+j*1.18;
        g.beginPath();g.ellipse(x+sin(.94*j),y+.318*j,r,r*1.829,-.09,0,tau);
        g.strokeStyle=j%2?'#76331c99':'#f6bf875f';g.lineWidth=j<4?2.6:1.5;g.stroke();
      }
    }
  });
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.00264,roughness:.886});
}
function bole(){
  const g=turned(Array.from({length:59},(_,i)=>[1,i/58]),144);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z);
    const base=exp(-y*14);
    const roots=.5+.5*sin(8*a+.33*sin(5*a)+1.2*y);
    const ridge=.014*sin(31*a+1.4*cos(17*y+6*a))+.012*sin(19*a+1.2*cos(9*y+4*a));
    const r=1.078+.029*sin(4*a+7*y)+ridge+(.103+.79*roots**3)*base+.032*sin(7*a+5*y)*(1-y);
    p.setXYZ(i,x*r,y,z*r);
  }
  g.computeVertexNormals();return g;
}

const whorl=new T.SphereGeometry(1,36,24);
const log=turned([[0,-.5],[.97,-.5],[1,-.49],[1,.48],[.997,.491],[.946,.5],[0,.5]],58);
const edge=new T.TorusGeometry(1,.014,9,64);

export function barkAndBanks(b,kit){
  const rng=seeded(805);
  kit.mats.bark=bark();
  const trunk=bole();
  for(const [x,z,h] of [...pines.slice(0,24),[0,0,18]]){
    const r=h*.031;
    b.put(trunk,'bark',0xb87951,x,0,z,r,h*.431,r,0,rng()*tau);
    b.put(whorl,'snow',frost,x,.043,z,2.49*r,.778*r,2.202*r);
    b.put('disk','shadow',0x38283b,x,.058,z,r*8,1,r*7.9);
    if(z>-80)continue;
    for(let i=0;i<9;i++){
      const a=i*tau/9+cos(i+x)*.19,r0=r*(1.35+rng()*.87);
      b.put(whorl,'snow',frost,x+r0*sin(a),.022,z+r0*cos(a),
        r*(.51+.61*rng()),r*(.298+.35*rng()),r*(.95+rng()),0,a);
      if(i%3===0){
        const sx=x+r*1.85*sin(a),sz=z+r*1.85*cos(a);
        for(let k=-2;k<=2;k++){
          const d=a+k*.47,h=.26+rng()*.246;
          b.stick('bark',0x63361b,[sx,.097,sz],[sx+.167*sin(d),h,sz+.167*cos(d)],.008);
          b.dot('plain',0x85372b,sx+.167*sin(d),h,sz+.167*cos(d),.018,.019,.018);
          for(const v of [-1,1]){
            const l=d+.38*v;
            b.dot('plain',0x285f43,sx+.172*sin(l),h-.057,sz+.172*cos(l),.036,.011,.076,-.449,l);
          }
        }
      }
    }
  }
}

// A broken log with fresh end grain. The needles and the small hare are
// separate objects, so the light can travel between them and the snow.
export function fallenTree(b){
  const yaw=-.83,x=-10.33,z=-99.84;
  const rng=seeded(237);
  b.put(log,'bark',0xb8754e,x,.375,z,.36,2.601,.36,pi/2,yaw);
  for(const s of [-1,1]){
    const u=x+sin(yaw)*1.301*s,v=z+cos(yaw)*1.301*s;
    b.put(log,'wood',0xe5a961,u,.375,v,.308,.006,.308,pi/2,yaw);
    for(let k=0;k<8;k++){
      const r=(k+.39)*.039;
      b.put(edge,'wood',k<3?0x914f27:0xab6134,u+.006*sin(yaw)*s,.363,v+.006*cos(yaw)*s,r,r*.959,.243,0,yaw);
    }
    const bx=x+sin(yaw)*.81*s,bz=z+cos(yaw)*.81*s;
    b.stick('bark',0x935633,[bx,.459,bz],[bx+.311,.78,bz+.331],.07);
    b.put(whorl,'snow',frost,bx+.31,.817,bz+.336,.077,.059,.09);
  }
  b.put(whorl,'snow',frost,x,.66,z,.383,.277,1.375,0,yaw);
  for(let i=0;i<17;i++){
    const u=(i-8)*.138,s=i%2?1:-1;
    b.put(whorl,'snow',frost,x+sin(yaw)*u+.143*s,.645+rng()*.041,z+cos(yaw)*u+.156*s,.143,.086+rng()*.106,.225,0,yaw);
  }
}
