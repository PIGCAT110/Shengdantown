import * as T from 'three';
import {seeded,tau} from '../corner/craft.js';
import {solstice} from '../advent/enabled.js';
import {boughTip,snowBoughs} from '../solstice/bough.js';

const {sin,cos,abs,sqrt}=Math;
export const arms=11;
// The cable, ornament hooks and leaf tips share this polar profile. It
// repeats over a full turn so the last light span has no seam.
export function tipAt(i){
  if(solstice)return boughTip(i,arms);
  const base=i*tau/arms,a=base+.036*sin(3*base)+.017*sin(5*base);
  const r=.985+.044*cos(3*a)+.034*sin(5*a+.4);
  const h=.035+.026*sin(4*a+.82)+.017*cos(3*a);
  return {a,r,h};
}

// One indexed mesh per detail level, shared by the plaza, street, piste
// and platform. Local Y is scaled by the height of each individual tier.
export function spruce(lod,distant=false){
  if(solstice)return snowBoughs(lod,distant,arms);
  const fine=lod===2,rng=seeded(5513),p=[],c=[],f=[],tint=new T.Color();
  const add=(x,y,z,hex,k)=>{
    p.push(x,y,z);tint.set(hex).multiplyScalar(k);c.push(tint.r,tint.g,tint.b);
  };
  function sweep(rows,steps,draw){
    const start=p.length/3;
    for(let j=0;j<rows.length;j++)for(let i=0;i<steps;i++){
      draw(rows[j],tau*i/steps);
      if(!j)continue;
      const a=start+(j-1)*steps+i,b=start+(j-1)*steps+(i+1)%steps;
      f.push(a,b,b+steps,a,b+steps,a+steps);
    }
  }
  // A recessed green underside, then a billowing ridge. In the distance
  // its scallops take over the silhouette of the individual snow pillows.
  for(const white of [false,true]){
    const section=white?[[.44,.058],[.84,.057],[.94,.081],[.93,.13],[.76,.226],
      [.51,.369],[.31,.539],[.155,.79],[.092,.939],[.042,.987],[0,1]]:
      [[0,.115],[.42,.05],[.84,-.014],[1,.021],[.93,.103],[.37,.301],[.03,.61]];
    const rows=distant?(white?[section[0],section[2],section[4],section[6],section[8],section[10]]:
      [section[0],section[3],section[4],section[6]]):section;
    sweep(rows,arms*(distant?2:fine?12:4),([r,y],a)=>{
      const phase=arms*(a-.036*sin(3*a)-.017*sin(5*a));
      const lobe=.5+.5*cos(phase),edge=r*r;
      const bulge=(lod?.69:.82)+.175*lobe+.044*cos(3*a)+.036*sin(5*a+.4);
      const radius=r*(1+(bulge-1)*r)*(1+.057*sin(5*a+y*4)+.038*cos(7*a));
      const height=y+edge*(.044*(1-lobe)+.035*sin(4*a+.82)+.015*cos(3*a));
      const ao=white?(.71+.29*T.MathUtils.smoothstep(y,.068,.192))*(1-.21*(1-lobe)*edge):.48+.4*lobe;
      add(radius*sin(a),height,radius*cos(a),white?0xf6f9ff:0x225547,ao);
    });
  }
  const contour=fine?[0,.104,.244,.433,.59,.712,.814,.89,.944,.978,.994,1]:[0,.41,.77,.934,1];
  for(let i=0;lod&&i<arms;i++){
    const {a,r,h}=tipAt(i),sn=sin(a),cs=cos(a);
    const local=(x,y,z,hex,k)=>add(sn*x+cs*z,y,cs*x-sn*z,hex,k);
    // The central branch forks part way out. Unequal fingers curl down
    // under their load, with a thinner layer of powder on the outer tips.
    for(const side of fine?[0,-1,1,-2,2]:[0]){
      const outer=abs(side),start=outer?.51:.228,end=r*(1-.048*outer**1.36+.03*(rng()-.5));
      const spread=[.163,.116,.093][outer],dy=(rng()-.5)*.058;
      for(const white of [true,false]){
        if(outer===2&&!white)continue;
        const w=spread*(white?1:1.071),depth=(white?.065:.052)*(1-.135*outer);
        sweep(contour,fine?(outer?10:16):8,(t,u)=>{
          const section=sqrt(1-(2*t-1)**2)*(.68+.79*t);
          const ripple=1+.076*sin(4*u+6*t+i)+.054*sin(3*u-7*t);
          const x=(start+(end-start)*t)*(white?.963:1);
          const z=side*(.044+.082*t+.031*sin(3*t))-w*section*sin(u)*ripple;
          const droop=(outer?.185:.466)*(1-t)**1.37;
          const y=h+dy+droop+(white?.063:-.021)+depth*section*cos(u)*ripple
            +.014*sin(i+side*3+6*t)-.033*t**5;
          const light=white?.86+.15*cos(u):.74+.19*t+.12*cos(u);
          local(x,y,z,white?0xfdfbff:0x285945,light);
        });
      }
    }
    // A central rib and a folded, rounded blade on either side of it.
    // The tips have a brighter waxy edge, the roots stay in deep shade.
    const sprays=fine?18:5;
    for(let j=0;j<sprays;j++){
      const bias=(j+rng()*.7)/sprays-.5;
      const reach=r*(1.015-.227*abs(bias)+.085*rng());
      const top=h+.071+.058*abs(bias)-.083*rng();
      const tone=[0x327257,0x286452,0x2c6450,0x236251,0x3c7959][Math.floor(5*rng())];
      const n=fine?16:5;
      for(let k=0;k<n;k++){
        const s=k%2?1:-1,t=(k+rng()*.42)/n;
        const x=reach-.261+.185*t,y=top-.145*t+.026*rng(),z=bias*(.31+.217*t);
        const length=.066+.059*rng(),dz=length*(s*(.69-.25*t)+bias);
        const dy=length*(.29+.35*rng()),w=(fine?.0105:.031)*(1.29-.57*t);
        const m=p.length/3,l=.95+.32*rng();
        local(x,y,z,tone,.5);
        local(x+.5*length,y-.5*dy,z+.5*dz-w,tone,.81*l);
        local(x+.67*length,y-.67*dy+w,z+.67*dz,tone,l);
        local(x+.5*length,y-.5*dy,z+.5*dz+w,tone,.82*l);
        local(x+length,y-dy,z+dz,tone,1.43*l);
        local(x+.67*length,y-.67*dy-w,z+.67*dz,tone,.65*l);
        f.push(m,m+1,m+2,m,m+2,m+3,m+1,m+4,m+2,m+2,m+4,m+3,
          m,m+5,m+1,m,m+3,m+5,m+1,m+5,m+4,m+5,m+3,m+4);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setIndex(f);g.computeVertexNormals();g.computeBoundingSphere();
  return g;
}
