import * as T from 'three';
import {seeded,tau} from '../corner/craft.js';

const {abs,cos,sin,sqrt}=Math;
const white=0xfffcff,blue=0xcbdafa,leaf=0x245444;

// The town model records four green/white pairs per tree. Keep the
// original root, radius and total height, with shorter gaps near the tip.
const levels=[.15,.314,.474,.62,.752,.874,1];
export function streetLayer(m,tree,radius,index,j){
  const [x,z,h]=tree;
  const slope=.032*sin(index*7.1+j*1.73);
  const reach=radius*(1-.14*j)*(1+.056*sin(index+j*2.88));
  const rise=levels[j+1]-levels[j];
  const tilt=new T.Euler(slope,.72*index+2.395*j,.043*cos(index*1.86+j*2.6),'YXZ');
  m.makeRotationFromEuler(tilt).scale(new T.Vector3(reach,h*rise*(j===5?1:1.56),reach));
  m.setPosition(x,h*levels[j],z);
}

// The same polar coordinates drive the brass hooks and every mesh level.
export function boughTip(i,count){
  const base=i*tau/count,a=base+.044*sin(3*base)+.026*sin(5*base);
  const r=.984+.049*cos(3*a)+.048*sin(5*a+.4);
  const h=.025+.043*sin(4*a+.82)+.025*cos(3*a)+.022*sin(5*a);
  return {a,r,h};
}

export function snowBoughs(lod,distant,count){
  const fine=lod===2,p=[],c=[],f=[],tint=new T.Color();
  function vertex(x,y,z,col,light){
    p.push(x,y,z);
    tint.setHex(col).multiplyScalar(light);
    c.push(tint.r,tint.g,tint.b);
  }
  function wrap(rows,n,point,closed=false){
    let last=0,wasTip=false;
    for(let j=0;j<rows.length;j++){
      const first=p.length/3,tip=closed?(j===0||j===rows.length-1):rows[j][0]===0;
      for(let i=0;i<(tip?1:n);i++)point(rows[j],tau*i/n,i);
      if(j)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        if(!wasTip)f.push(last+i,last+k,tip?first:first+k);
        if(!tip)f.push(wasTip?last:last+i,first+k,first+i);
      }
      wasTip=tip;last=first;
    }
  }
  // Dark inner needles sit well behind the sprays. The brown leader and
  // a small snow-covered bud close the gap to the next, offset whorl.
  const core=[[.018,.19,leaf],[.56,.086,leaf],[.67,.158,leaf],[.48,.298,leaf],
    [.184,.377,leaf],[.11,.39,0x71442d],[.096,.55,0x71442d],[.209,.461,leaf],
    [.17,.589,leaf],[.151,.584,blue],[.207,.612,white],[.164,.776,white],
    [.124,.917,white],[.076,.975,white],[0,1,white]];
  const crown=lod?core:distant?[core[3],core[7],core[10],core[12],core[14]]:
    [core[3],...core.slice(6,13),core[14]];
  wrap(crown,distant?6:fine?32:10,([r,y,col],a)=>{
    const wave=(cos(5*a+.21)+.43*sin(3*a))*(y>.4?.64:1);
    const radius=r*(1+.129*wave+.077*sin(7*a+y*12));
    const dy=y>.935?0:.034*wave;
    vertex(radius*sin(a)+.03*y*y,y+dy,radius*cos(a),col,(y>.6?.95:.68)+.064*wave);
  });

  // Only the outermost forest uses a single ridge. Sample each actual
  // branch and its valley, rather than flattening their uneven heights.
  if(distant){
    const bands=[[.015,.176,leaf],[1.042,-.105,0x387761],[.92,.042,leaf],
      [.96,.14,white],[.196,.357,white]];
    wrap(bands,count*2,([w,y,col],u,i)=>{
      const {a,r,h}=boughTip(i/2,count);
      const groove=.5-.5*cos(u*count);
      const reach=w*r*(1-.102*groove);
      const height=y+w*(h+(.091+.074*cos(4*a+.6))*groove);
      vertex(reach*sin(a),height,reach*cos(a),col,(.76+.26*w)*(1-.29*groove));
    });
  }
  for(let i=0;!distant&&i<count;i++){
    const {a,r,h}=boughTip(i,count),sn=sin(a),cs=cos(a);
    const point=(x,y,z,col,k)=>vertex(sn*x+cs*z,y,cs*x-sn*z,col,k);
    const fork=seeded(4073+397*i),twig=seeded(677+329*i);
    const spread=.92+.15*fork(),bend=(fork()-.5)*.114;
    const weight=.925+.178*fork();
    if(!lod){
      // Across the street the snow and its green underlayer are still
      // separate rounded volumes. The tiny bent forks merge into these.
      for(const snow of [false,true]){
        const rows=snow?[[.055,.36,0],[.455,.26,.22],[.761,.179,.24],[.907,.108,.151],[.956,.061,0]]:
          [[.041,.238,0],[.459,.119,.237],[.784,.036,.297],[.947,-.06,.186],[1.048,-.114,0]];
        wrap(rows,snow?6:4,([x,y,w],u)=>{
          const z=bend*sin(3*x)-w*spread*sin(u);
          const dy=cos(u)*w*weight*(snow?.432:.361);
          point(r*x,h+y+dy+.047*z*sin(4*i),z,snow?white:0x296049,.767+.19*cos(u));
        },true);
      }
      continue;
    }
    // Each arm splits into a central pad, two bent side branches and
    // smaller rolls where the snow hangs beyond the living needles.
    for(const side of (fine?[0,-1,1,-2,2]:[0,-1,1])){
      const s=abs(side),sign=Math.sign(side);
      const start=[.104,.356,.547][s],end=r*(1-[0,.035,.119][s]+s*(fork()-.5)*.049);
      const lift=side?(fork()-.5)*.109:0;
      const spreadZ=sign*([0,.117,.211][s]+.033*(fork()-.5));
      const width=[.127,.093,.074][s]*spread;
      const rows=fine?(s?[0,.17,.38,.573,.72,.844,.922,.967,.994,1]:
        [0,.106,.208,.317,.423,.527,.622,.718,.80,.869,.921,.96,.984,.996,1]):
        (s?[0,.585,.89,1]:[0,.34,.637,.848,.96,1]);
      for(const snow of [false,true]){
        if(!snow&&(s===2||s&&!fine))continue;
        const col=snow?white:[0x205041,0x2c6650,0x245e51][(i+s)%3];
        const w=width*(snow?(fine?1:1.25):fine?1.12:1.68);
        const depth=(snow?.095:.062)*weight*(1-.142*s);
        wrap(rows,fine?(s?9:16):(s?5:7),(t,u)=>{
          const x=start+(end*(snow?.942:.905)-start)*t;
          const arch=sqrt(4*t*(1-t))*(.58+1.04*t);
          const ripple=1+.064*sin(4*u+7*t+i)+.054*sin(3*u-9*t+side)+.04*cos(7*u+3*t);
          const z=spreadZ*(.352+.648*t+.146*sin(2.91*t))+bend*sin(t*Math.PI)
            -sin(u)*w*arch*ripple;
          const sag=(1-t)*[.253,.156,.122][s]+[.036,.037,.029][s]*sin(t*Math.PI);
          const y=h+lift+sag+(snow?.083:-.012)+cos(u)*depth*arch*ripple
            +.017*sin(6*t+i+side*2)-.044*t**5;
          const k=snow?.764+.223*cos(u)+.067*t:.588+.278*t+.108*cos(u);
          point(x,y,z,col,k);
        },true);
      }
    }
    // A spray has a thick leading shoot and alternating pairs of short
    // needles. All eight faces of each wedge share a single indexed buffer.
    function blade(x,y,z,dx,dy,dz,w,tone,k){
      const m=p.length/3;
      point(x,y,z,tone,.48*k);
      point(x+.59*dx,y+.59*dy,z+.59*dz-w,tone,.86*k);
      point(x+.68*dx,y+.68*dy+w,z+.68*dz,tone,1.09*k);
      point(x+.59*dx,y+.59*dy,z+.59*dz+w,tone,.88*k);
      point(x+dx,y+dy,z+dz,tone,1.49*k);
      point(x+.63*dx,y+.63*dy-w,z+.63*dz,tone,.62*k);
      f.push(m,m+1,m+2,m,m+2,m+3,m+1,m+4,m+2,m+2,m+4,m+3,
        m,m+5,m+1,m,m+3,m+5,m+1,m+5,m+4,m+5,m+3,m+4);
    }
    const sprays=fine?13:8;
    for(let j=0;j<sprays;j++){
      const bias=(j+.78*twig())/sprays-.5;
      const x=r*(.765-.21*abs(bias)),y=h+.108-.074*twig(),z=bias*.37;
      // A small notch in the middle of the fork gives hanging ornaments
      // room to sit between the sprays at the end of the branch.
      const dx=r*(.18+.084*twig()+.052*abs(bias)),dy=-.112-.076*twig(),dz=bias*.24+.048*(twig()-.5);
      const col=[0x377a5c,0x306552,0x37735a,0x1e594e,0x47805c][Math.floor(5*twig())];
      blade(x,y,z,dx,dy,dz,fine?.029:.054,col,.93);
      for(let k=0;fine&&k<9;k++){
        const t=.077+.096*(k+.49*twig()),len=.075+.038*twig();
        blade(x+t*dx,y+t*dy,z+t*dz,len,-len*(.46+.41*twig()),
          len*((k%2?1:-1)*(.86-.43*t)+bias),.014+.008*twig(),col,.782+.468*twig());
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setIndex(f);g.computeVertexNormals();g.computeBoundingSphere();
  return g;
}
