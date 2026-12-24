import * as T from 'three';
import {seeded,tau} from '../corner/craft.js';
import {fixtures} from '../world.js';
import {solstice} from '../advent/enabled.js';

// A folded, scalloped leaf with a raised vein. Built once for the roadside
// shrubs. Each blade curls up slightly from the stem along its local +Z.
function blade(){
  const points=[],indices=[],tints=[];
  const widths=[.014,.19,.36,.24,.27,.4,.23,.31,.18,.146,.012];
  const section=[[-1,0,.62],[-.18,.09,.84],[0,.155,1.34],[.15,.068,.91],[1,0,.72],[0,-.047,.53]];
  for(const [i,w] of widths.entries()){
    const z=i/(widths.length-1);
    for(const [j,[x,h,k]] of section.entries()){
      points.push(w*x,h*w*2.2+.18*z*z-.07*z+.06*x*z,z);
      tints.push(k,k,k*.94);
      const a=i*6+j,b=i*6+(j+1)%6;
      if(i)indices.push(a-6,a,b,b,b-6,a-6);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}
export function lowHolly(b){
  const leaf=blade(),rng=seeded(2512);
  function cluster(x,z,r){
    b.dot('snow',0xf7f7ff,x,.021,z,.89*r,.47*r,1.04*r);
    for(let j=0;j<11;j++){
      const a=tau*j/11+.13*rng(),k=(.61+.43*rng())*r;
      b.put(leaf,'balsam',[0x195344,0x26754c,0x2a694a][j%3],x,.29*r,z,k,k,k,-.14-.53*rng(),a,rng()-.57);
    }
    const a=rng()*tau;
    for(let j=0;j<5;j++){
      const u=x+r*.36*Math.sin(a+j*.62),v=z+r*.36*Math.cos(a+j*.62);
      const k=(.094+rng()*.055)*r,y=((solstice?.683:.578)+.113*(j%2))*r;
      b.dot('enamel',j%2?0xac1022:0xd1202d,u,y,v,k,k,k);
      if(j%2)b.dot('snow',0xfffafa,u,y+.75*k,v,k*.81,k*.38,k*.74);
    }
    b.dot('snow',0xfefcfb,x-.11*r,.682*r,z-.08*r,.514*r,.186*r,.451*r,.08,-a);
    b.dot('snow',0xfdfafb,x+.22*r,.627*r,z-.19*r,.318*r,.16*r,.37*r);
    if(solstice)for(let j=0;j<4;j++){
      const phi=a+2.55+j*.72;
      b.dot('snow',0xf6f6ff,x+.424*r*Math.sin(phi),(.633+.048*Math.sin(j))*r,
        z+.421*r*Math.cos(phi),.241*r,.149*r,.267*r,.14,phi);
    }
  }
  // Restrict foliage to the edges of existing footprints. Nothing new
  // intersects the centre lines of the sleigh, train or visitors' paths.
  for(const {kind,x,z} of fixtures){
    if(kind==='bench'){
      for(const s of [-1,1])cluster(x+s*1.21,z-.15,.38);
    }else if(kind==='lamp'&&[106,95,80,44,30,18,-17,-34].includes(z)){
      cluster(x+Math.sign(x)*.215,z+.173,solstice?.451:.388);
      if(z===18||z===106)cluster(x+.136,z+.251,solstice?.362:.241);
    }
  }
}
