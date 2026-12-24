import * as T from 'three';
import {paint,pi,tau,seeded} from '../corner/craft.js';

// Back wall seen through the real shelves. Keep the far stock dim and small
// enough to separate it from the three-dimensional cakes in front.
export function pantry(g,n){
  const rng=seeded(15512);
  g.fillStyle='#64260797';g.fillRect(0,0,n,n);
  for(let i=0;i<12;i++){
    g.fillStyle=i%2?'#ffd57c23':'#5a311a37';
    g.fillRect(i*n/12,0,n/12-1,n);
  }
  for(const y of [72,140,207,253]){
    for(let i=0;i<11;i++){
      const x=14+i*23,h=12+rng()*19,r=6+rng()*3;
      const c=g.createLinearGradient(x-r,y,x+r,y);
      c.addColorStop(0,'#81381f');c.addColorStop(.37,'#ffb664');c.addColorStop(1,'#a55220');
      g.fillStyle=c;
      if(rng()<.5){
        g.beginPath();g.ellipse(x,y-4,r*1.31,r*.72,0,pi,tau);g.fill();
        g.fillRect(x-r*1.29,y-4,r*2.58,4);
      }else{
        g.fillRect(x-r,y-h,2*r,h);
        g.fillStyle='#ffcf79';g.fillRect(x-r,y-h-1,2*r,3);
        g.fillStyle='#f0b775';g.fillRect(x-r,y-.69*h,r*2,h*.35);
      }
    }
    g.fillStyle='#713316';g.fillRect(0,y,n,7);
    g.fillStyle='#ffb758';g.fillRect(0,y,n,1.64);
  }
  const warm=g.createRadialGradient(128,45,6,128,55,123);
  warm.addColorStop(0,'#fffaccf2');warm.addColorStop(.26,'#ffe090af');warm.addColorStop(1,'#ffad3300');
  g.fillStyle=warm;g.fillRect(0,0,n,n);
  g.fillStyle='#422b1e';g.fillRect(126,0,4,29);
  g.beginPath();g.arc(128,43,19,pi,tau);g.fill();
  g.fillStyle='#f5ac46';g.fillRect(106,41,44,3);
  g.fillStyle='#fffbea';g.beginPath();g.arc(128,45,6,0,tau);g.fill();
}

export function caseGlass(){
  const map=paint(256,(g,n)=>{
    const rng=seeded(174);
    g.clearRect(0,0,n,n);
    const sky=g.createLinearGradient(0,0,0,n);
    sky.addColorStop(0,'#b3d8ff51');sky.addColorStop(.49,'#e4f7ff11');sky.addColorStop(1,'#c2e0ff0c');
    g.fillStyle=sky;g.fillRect(0,0,n,n);
    for(let i=0;i<4;i++){
      g.save();g.translate(n/2,n/2);g.rotate(pi*.5*i);g.translate(-n/2,-n/2);
      for(let j=0;j<192;j++){
        const x=n*rng(),y=rng()**3*(5+23*Math.abs(2*x/n-1)**5);
        g.fillStyle=j%2?'#dbefff84':'#fffbfb42';
        g.beginPath();g.arc(x,y,.29+rng()*1.56,0,tau);g.fill();
      }
      g.restore();
    }
    g.rotate(.48);g.fillStyle='#ebf8ff14';g.fillRect(93,-127,23,385);g.fillRect(122,-127,5,385);
  });
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.69});
}
