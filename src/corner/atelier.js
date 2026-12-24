import * as T from 'three';
import {workshop,group,v,tau,pi} from './craft.js';

const {sin,cos,abs,exp}=Math;
const unit=[0,0,0,1,1,1],pearl=new T.SphereGeometry(1,32,22);

// Tapered locks and embroidery follow a space curve, with a transported
// cross section so the last stitch can narrow without a flat cut face.
export function strand(points,radius,segments=18,sides=8,closed=false){
  const path=new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:v(...p)),closed);
  const tube=new T.TubeGeometry(path,segments,typeof radius==='number'?radius:1,sides,closed);
  if(typeof radius==='number')return tube;
  const {position:p}=tube.attributes,pt=v(),center=v();
  for(let i=0;i<=segments;i++){
    const u=i/segments,r=radius(u);
    path.getPointAt(u,center);
    for(let j=0;j<=sides;j++){
      const k=i*(sides+1)+j;
      pt.fromBufferAttribute(p,k).sub(center).multiplyScalar(r).add(center);
      p.setXYZ(k,pt.x,pt.y,pt.z);
    }
  }
  tube.computeVertexNormals();
  const n=tube.attributes.normal,q=v();
  for(let i=0;i<=segments;i++){
    const j=i*(sides+1);pt.fromBufferAttribute(n,j).add(q.fromBufferAttribute(n,j+sides)).normalize();
    for(const k of [j,j+sides])n.setXYZ(k,pt.x,pt.y,pt.z);
  }
  return tube;
}
export function eyes(parent,kit,cat=false){
  const set=[];
  const axis=cat?.063:.086;
  for(const s of [-1,1]){
    const pivot=group(parent,s*axis,cat?.009:-.012,cat?-.124:-.224,-s*(cat?.205:.25));
    const eyelid=group(pivot),iris=group(eyelid),b=workshop(iris,kit);
    const rx=cat?.029:.022,ry=cat?.032:.029;
    b.put(pearl,'enamel',cat?0x482216:0x301410,0,0,0,rx*1.07,ry*1.05,.014);
    b.put(pearl,'enamel',cat?0xd29638:0x73381e,0,-.001,-.004,rx,ry*.945,.013);
    b.put(pearl,'enamel',cat?0x211514:0x200d0a,0,.003,-.011,rx*(cat?.689:.831),ry*(cat?.797:.84),.011);
    // Honey-coloured iris fibres are visible under the dark pupil. They
    // belong to the blinking lid so they disappear cleanly on closure.
    const n=cat?51:26;
    for(let j=0;j<n;j++){
      const angle=(j+.26)*tau/n;
      const a=cat?.741:.816,h=.053+.069*(.5+.5*sin(4.43*j));
      const edge=r=>v(rx*r*sin(angle),-.001-ry*.945*r*cos(angle),-.004-.013*Math.sqrt(1-r*r)-.00015);
      const light=.39+.58*Math.max(0,cos(angle));
      b.put(strand([edge(a),edge(a+h*.5),edge(a+h)],.00036,2,4),'plain',
        new T.Color(cat?0xffba54:0xe28437).multiplyScalar(light),...unit);
    }
    const glint=cat?.226:.256;
    b.put(pearl,'glow',0xfff5e4,.005,ry*.355,-.021,rx*glint,rx*(glint+.018),.0038);
    b.put(pearl,'glow',0xffebbb,-rx*.407,-ry*.27,-.019,rx*.089,rx*.106,.002);
    b.put(strand([[-rx*.82,ry*.37,-.007],[-rx*.53,ry*.853,-.006],[0,ry,-.003],[rx*.73,ry*.729,-.004],[rx*1.02,ry*.342,-.002]],
      t=>.001+.0026*sin(pi*t),14),'felt',0x452219,...unit);
    b.finish();
    // The upper lid shades the honey-coloured iris. Do not dim the
    // independently lit corneal catchlights when the lids close.
    for(const m of iris.children){
      if(m.name!=='enamel'&&m.name!=='plain')continue;
      const {position:p,color:c}=m.geometry.attributes;
      for(let i=0;i<p.count;i++){
        const y=p.getY(i)/ry,x=p.getX(i)/rx;
        const k=1.16-.63*T.MathUtils.smoothstep(y,-.51,.94)
          -.16*T.MathUtils.smoothstep(x*x+y*y,.69,1.02);
        c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k);
      }
    }
    const line=group(pivot),a=workshop(line,kit);
    a.put(strand([[-rx*1.07,0,-.007],[0,ry*.158,-.009],[rx*1.07,0,-.007]],t=>.0005+.0037*sin(pi*t),14),
      'felt',0x412016,...unit);a.finish();
    set.push({eyelid,iris,line,s});
  }
  return (t,reduce,dx=0,dy=0)=>{
    const phase=(t+(cat?2.32:.4))%6.71;
    const blink=(u,w)=>exp(-((abs(phase-u)/w)**3));
    const a=reduce?0:Math.max(blink(2.35,cat?.14:.085),blink(6.03,cat?.205:.096));
    for(const {eyelid,iris,line,s} of set){
      eyelid.scale.y=Math.max(.02,1-.99*a);
      iris.position.set(dx-s*(cat?.004:.002),dy,0);line.visible=a>.61;eyelid.visible=!line.visible;
    }
  };
}

// Three plaited locks. The crossing order alternates every half-turn;
// lighter strands follow the large ones and curl into the ribbon.
export function plait(parent,kit,hat){
  const node=group(parent,0,-.065,.244);
  const b=workshop(node,kit);
  const colors=[0x824323,0x5e2c18,0x6c361f];
  for(let i=0;i<3;i++){
    const path=[];
    // Sine in depth separates the two locks at each projected crossing.
    // Bury both ends inside the hairline and the tied ribbon.
    for(let j=0;j<=88;j++){
      const u=j/88,g=u*pi*2.69+i*tau/3;
      const taper=(1-.378*u)*(1-.54*T.MathUtils.smoothstep(u,.854,1));
      path.push([.044*sin(g)*taper-.036*u,.027-.27*u,
        .03*sin(2*g)*taper+.071*sin(u*1.78)-.056*exp(-u*15)]);
    }
    const braid=strand(path,t=>(.0306-.011*t)*(1-.31*T.MathUtils.smoothstep(t,.87,1)),112,28);
    b.put(braid,'lock',colors[i],...unit);
    // Transport highlights along the actual curl. Indexing the skin rings
    // prevents the finer strands from piercing the plait at crossings.
    const q=braid.attributes.position;
    for(let k=0;k<14;k++){
      const hair=[];
      for(let j=1;j<112;j++){
        const a=j*29+2*k,point=v().fromBufferAttribute(q,a);
        hair.push(point);
      }
      b.put(strand(hair,t=>.00037+.00075*sin(pi*t),92,5),'lock',
        [0x884626,0x96582e,0x572515,0x75341c][(k+i)%4],...unit);
    }
  }
  for(let i=0;i<5;i++){
    const k=i-2;
    b.put(strand([[-.036,-.224,.061],[-.036+k*.007,-.254,.065],[-.046+k*.014,-.289,.069],
      [-.056+k*.017,-.314+.004*k,.049]],t=>.014*sin(t*pi)**.54+.001,21,14),'lock',colors[i%3],...unit);
  }
  for(const s of [-1,1]){
    b.put(pearl,'felt',hat,-.036+s*.041,-.239,.093,.046,.032,.017,0,s*.09,s*.34);
    b.put(strand([[-.036+s*.006,-.239,.108],[-.036+s*.04,-.235,.112],[-.036+s*.066,-.222,.107]],.002,10),
      'felt',0xa21016,...unit);
    b.put(strand([[-.035,-.233,.082],[-.032+s*.021,-.257,.081],[-.034+s*.044,-.281,.078]],
      t=>.005+.006*sin(pi*t),12),'felt',hat,...unit);
  }
  b.put(pearl,'felt',0xe74038,-.036,-.239,.109,.02,.021,.013);
  b.finish();return node;
}

export function bindBraid(rig,skull,plait,scale){
  if(!plait)return ()=>{};
  const groupRoot=group(rig.root),joints=[];
  for(let j=0;j<3;j++){
    joints.push(rig.joint('Braid.'+j,j?joints[j-1]:skull,j?-.012:0,j?-.101:-.065,
      j===0?.244*scale:j===1?.039:.017));
  }
  rig.dress(groupRoot,plait,()=>true,(x,y)=>{
    const u=T.MathUtils.clamp((1.046-y)*9.9-.42,0,2),i=Math.min(1,Math.floor(u));
    return [joints[i],1-u+i,joints[i+1],u-i];
  });
  let epoch;
  return (visible,g,dt,id,reduced)=>{
    groupRoot.visible=visible;
    for(const [j,b] of joints.entries()){
      const k=reduced||!dt||id!==epoch?1:1-exp(-dt*(21-j*3));
      const wave=reduced?0:g.weight*sin(g.pace-.41*j);
      const pitch=j===0?-.125-.133*g.weight-.147*g.ski:-.043*wave+.019;
      const swing=(j?-.041:-.078)*g.strike+.054*g.bank-.053*wave;
      b.rotation.x+=(pitch-b.rotation.x)*k;
      b.rotation.z+=(swing-b.rotation.z)*k;
    }
    epoch=id;
  };
}

export function cables(head,kit,hat,index){
  const rows=[[.126,.272],[.18,.267],[.228,.24],[.267,.202],[.302,.145],[.325,.074]];
  const node=group(head);node.rotation.set(.21,0,index?-.137:.06,'YXZ');
  const b=workshop(node,kit);
  for(let k=0;k<12;k++)for(const s of [-1,1]){
    const path=[];
    for(let i=0;i<=24;i++){
      const u=i/24,t=u*(rows.length-1),j=Math.min(rows.length-2,Math.floor(t)),f=t-j;
      const h=rows[j][0]*(1-f)+rows[j+1][0]*f;
      const bury=.031*(1-T.MathUtils.smoothstep(u,0,.273))+.021*T.MathUtils.smoothstep(u,.89,1);
      const radius=rows[j][1]*(1-f)+rows[j+1][1]*f+.014*(1-.25*u)+s*.003*cos(u*5*pi)-bury;
      const a=k*tau/12+s*.038*sin(u*pi*5)-.024*u;
      path.push([sin(a)*radius,h,cos(a)*radius+.048*Math.pow(u,1.15)]);
    }
    b.put(strand(path,t=>.0046+.0016*sin(pi*t),47,10),'felt',s<0?hat:index?0x67905a:0xe73836,...unit);
  }
  b.finish();return node;
}

export function embroidery(b,c){
  // Back yoke, pearly toggles, gold thread and the knitted facing.
  for(const side of [-1,1]){
    const path=[];
    for(let i=0;i<=23;i++){
      const t=i/23,x=.024*side+.147*side*t;
      const y=.775-.144*t+.018*sin(pi*t);
      const depth=(.183+.016*t)*Math.sqrt(1-(x/(.244+.016*t))**2);
      path.push([x,y,depth+.0018]);
    }
    b.put(strand(path,.0041,22,6),'felt',c,...unit);
    const x=side*.067;
    b.put(pearl,'leather',0x83331c,x,.586,.216,.024,.024,.012);
    b.put(pearl,'leather',0xd7954e,x,.587,.222,.019,.019,.011);
    for(const k of [-1,1])b.put(pearl,'leather',0x74381c,x+k*.006,.587,.233,.0028,.003,.0028);
    for(let i=0;i<7;i++){
      const theta=side*(.136+.117*i);
      b.put(pearl,'plain',0xe7ba77,.29*sin(theta),.428,.225*cos(theta),.006,.00155,.0022,0,theta);
    }
  }
  b.put(strand([[-.059,.582,.228],[0,.58,.226],[.06,.584,.228]],.005,13),'leather',0x8d521f,...unit);
}
