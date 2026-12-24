import * as T from 'three';

// One piece per roof pitch. Keep both ends of the eave full width instead
// of pinching the front and back edges to a point over the last rafter.
export function roofDrift(far=false){
  const xCount=far?8:22,zCount=far?10:30;
  const points=[],uv=[],indices=[],rim=[];
  const {sin,cos}=Math;
  function vertex(x,z,roll,level){
    const swell=.077*cos(9*x+3*z)+.056*sin(7*z-1.4*x)+.034*cos(15*z+5*x);
    const skirt=.085*sin(23*x+3*z)+.072*cos(27*z+6*x)+.044*sin(17*x-37*z);
    const lip=(.056+skirt)*roll;
    const u=x*(.449+roll*(.051+.024*skirt));
    const v=z*(.464+roll*(.036+.027*skirt));
    const i=points.length/3;
    points.push(u,level+swell-lip,v);
    uv.push(u+.5,v+.5);
    return i;
  }
  for(let j=0;j<=zCount;j++)for(let i=0;i<=xCount;i++){
    const id=vertex(2*i/xCount-1,2*j/zCount-1,0,.532);
    if(i&&j)indices.push(id-xCount-2,id-1,id,id-xCount-2,id,id-xCount-1);
  }
  // Walk the perimeter once, keeping a common index at each corner.
  const row=xCount+1;
  for(let i=0;i<xCount;i++)rim.push(i);
  for(let j=0;j<zCount;j++)rim.push(j*row+xCount);
  for(let i=xCount;i>0;i--)rim.push(zCount*row+i);
  for(let j=zCount;j>0;j--)rim.push(j*row);
  const profile=far?[[.85,.37],[1,.02],[.68,-.303]]:
    [[.52,.482],[.857,.363],[1,.157],[.995,-.061],[.873,-.206],[.612,-.29],[.273,-.317]];
  let previous=rim;
  for(const [roll,level] of profile){
    const band=rim.map(id=>vertex(2*(id%row)/xCount-1,2*Math.floor(id/row)/zCount-1,roll,level));
    for(let i=0;i<rim.length;i++){
      const j=(i+1)%rim.length;
      indices.push(previous[i],previous[j],band[j],previous[i],band[j],band[i]);
    }
    previous=band;
  }
  const middle=vertex(0,0,0,-.33);
  for(let i=0;i<rim.length;i++)indices.push(previous[i],previous[(i+1)%rim.length],middle);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();g.type='DriftGeometry';
  return g;
}

// The gable already has a scalloped border. On the long side, make the
// overhang irregular enough to break its silhouette, with a few ice tips.
export function eaveSnow(b,detail,x,z,y,depth,side){
  const n=Math.ceil(depth*1.76);
  for(let i=0;i<n;i++){
    const v=z+depth*((i+.5)/n-.5),phase=3.56*i+x+z;
    const k=.5+.5*Math.cos(phase),u=x+side*(.154+.068*k);
    const top=y+.278-.049*k;
    b.dot('snow',0xfffbfe,u,top,v,.29+.034*k,.174+.101*k,.407+.116*Math.sin(phase*1.4),0,0,-side*.36);
    if(k<.68)continue;
    const h=.194+.219*Math.cos(phase*1.81)**2;
    detail.put('cone','snow',0xcadff8,u+side*.102,top-.132-h*.5,v,.038,h,.038,Math.PI);
  }
}
