import * as T from 'three';
import {group,workshop,v,pi,tau,turned,seeded,paint} from './craft.js';
import {satchel} from './satchel.js';
import {grasp} from './score.js';
import {clamp} from '../world.js';
import {eyes,embroidery,plait,cables,strand,bindBraid} from './atelier.js';
import {Rig,Chain,blend,loft} from './rig.js';
import {groom,furMaterial} from './fur.js';
import {cavity} from './cavity.js';
import {leggings,sleeve,shoes,skiPole,boardFit} from './outfit.js';
import {together} from '../advent/enabled.js';
import {toyFace} from '../pair/toy-face.js';
import {toyCoat,toyBag,toySleeve,toyLegs,toyMitten} from '../pair/toy-wear.js';
import {Stride,hipY,halfStance,ankleY,thigh,shin,slope,surface} from './locomotion.js';

const cream=0xffedda,brown=0x733820,hide=0xbf6e37,gold=0xffcf78,hair=0x512819,ink=0x291410;
const coats=[
  {coat:0xffefd8,hat:0xe22332,light:0xfb3a3b,hem:0xb62029},
  {coat:0xecaa61,hat:0x49784b,light:0x7fa26a,hem:0x986032}
];
const shell=new T.SphereGeometry(1,40,26);
const smoothFace=new T.SphereGeometry(1,176,116);
const arc=(points,r,n=12,m=6)=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>v(...p))),n,r,m,false);
const sin=Math.sin,cos=Math.cos;
const unit=[0,0,0,1,1,1];
// Cache stitch shading in garment space. It folds into the same vertex
// colors as the other parts, so each garment still batches by surface.
function tailor(node,kit){
  const b=workshop(node,kit,false,true),finish=b.finish,put=b.put,masks=new Map();
  b.sew=(geo,kind,...args)=>{
    if(!masks.has(kind))masks.set(kind,[]);
    masks.get(kind).push(geo.userData.fold);
    put(geo,kind,...args);
  };
  b.finish=()=>{
    const first=node.children.length;
    finish();
    for(const mesh of node.children.slice(first)){
      const list=masks.get(mesh.name);
      if(!list)continue;
      const a=mesh.geometry.attributes.color.array;
      let k=0;
      for(const fold of list){
        for(let i=0;i<fold.length;i++){
          a[k++]*=fold[i];a[k++]*=fold[i];a[k++]*=fold[i];
        }
      }
    }
  };
  return b;
}

// Round cross sections going up a garment. Each ring may have its own width,
// depth, stitch relief and center. U wraps at a whole number of stitches.
function fabric(rows,ribs=0,depth=0,twist=0,uvScale=1,weave=1,contrast=0){
  const cuts=twist>2?5:ribs>22?3:2;
  const curve=rows.map(([y,x,z=x,k=1,dx=0,dz=0])=>[y,x,z,k,dx,dz]);
  rows=[];
  for(let i=0;i<curve.length-1;i++)for(let j=0;j<cuts;j++){
    const t=j/cuts,m=curve[i],b=curve[i+1],a=curve[i-1]||m,d=curve[i+2]||b;
    rows.push(m.map((v,k)=>v+(b[k]-v)*t*t*(3-2*t)+.5*t*(1-t)*((1-t)*(b[k]-a[k])-t*(d[k]-v))));
  }
  rows.push(curve.at(-1));
  const m=rows.length,n=ribs?ribs*8:60;
  const geometry=turned(rows.map(([y,w])=>[w,y]),n);
  const {position,uv,normal}=geometry.attributes;
  const fold=new Float32Array(position.count);
  for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
    const a=i*tau/n,[y,x,z=x,k=1,dx=0,dz=0]=rows[j],f=j/(m-1);
    const round=(.5+.5*cos(ribs*a+twist*f))**.6;
    const rise=k*depth*round;
    const ix=i*m+j;
    position.setXYZ(ix,dx+sin(a)*(x+rise),y,dz+cos(a)*(z+rise));
    uv.setXY(ix,uvScale*i/n,weave*f);
    fold[ix]=1-contrast*((1-round)**1.5+.28*(1-k));
  }
  if(contrast)geometry.userData.fold=fold;
  geometry.computeVertexNormals();
  for(let j=0;j<m;j++){
    const end=m*n+j;
    const avg=v().fromBufferAttribute(normal,j).add(v().fromBufferAttribute(normal,end)).normalize();
    for(const i of [j,end])normal.setXYZ(i,avg.x,avg.y,avg.z);
  }
  return geometry;
}
const coatForm=fabric([[.396,0,0],[.397,.254,.202],[.407,.279,.214],[.434,.287,.22],
  [.50,.278,.212],[.615,.262,.2],[.748,.242,.185],[.817,.247,.184],
  [.866,.229,.173],[.905,.17,.148],[.925,0,0]]);
const coatEdge=fabric([[.403,.272,.206],[.408,.282,.22],[.425,.287,.224],[.44,.29,.225],[.452,.284,.218]],22,.0018,0,2.31,.208);
const hatForm=fabric([
  [.077,.246,.235,0],[.088,.267,.256,.4],[.145,.266,.258,1],[.181,.263,.26,1,0,.008],
  [.227,.236,.235,1,0,.019],[.267,.196,.194,1,0,.029],[.301,.146,.143,.86,0,.041],
  [.324,.074,.078,.45,0,.05],[.33,0,0,0,0,.052]],24,.016,.59,2.5,.94,.32);
const turnup=fabric([[.057,.251,.251,.2],[.064,.274,.272,.6],[.08,.284,.278],
  [.117,.287,.283],[.158,.283,.276],[.169,.277,.267,.6],[.174,.258,.249,0]],32,.012,.31,3.33,.39,.39);
const scarfForm=fabric([[0,.221,.192,0],[.01,.251,.212,.4],[.029,.269,.236],[.058,.268,.238],
  [.077,.249,.227,.65],[.086,.218,.197,0]],35,.0068,3.1,2.6,.31,.27);
const palmForm=fabric([[-.125,.002,.002,0],[-.119,.038,.026,.3],[-.103,.062,.043,.6],
  [-.079,.076,.056],[-.043,.082,.063],[.012,.085,.064],[.057,.075,.056],[.082,.065,.052,.5],[.106,.026,.026,0]
],16,.0035,.3,.68,.81,.18);
const cuff=fabric([[.061,.073,.068,0],[.064,.095,.093,.45],[.074,.102,.1],[.111,.105,.102],
  [.126,.10,.099],[.135,.095,.094,.6],[.14,.086,.085,0]],24,.003,.4,.86,.32,.11);

// This tint belongs to the mesh, so cheeks do not look like attached disks
// and cannot slide off when the head turns. Shade the brim and scarf contact.
function skin(head){
  const g=smoothFace.clone(),p=g.attributes.position,col=[],t=new T.Color();
  const faceTint=new T.Color(0xffd9b2),blush=new T.Color(0xff8c78),tip=new T.Color(0xf89570);
  const soft=(x,y)=>Math.exp(-x*x-y*y);
  // Model cheeks, orbital hollows and the button nose on the same surface.
  // Its tinted edge is continuous even when the head is seen in profile.
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const front=T.MathUtils.smoothstep(-z,.1,.64);
    const b=front*soft((Math.abs(x)-.536)*3.85,(y+.203)*4.37);
    const bridge=front*soft(x*13,(y+.089)*4.31);
    const bulb=front*Math.exp(-((x*x*98+(y+.19)**2*106)**1.74));
    const eye=front*soft((Math.abs(x)-.365)*7.3,(y+.026)*6.72);
    const lips=front*soft(x*3.59,(y+.416)*14);
    const ao=1-.578*Math.max(0,y+.04)**1.33-.275*Math.max(0,-y)**2.7-.17*Math.abs(x)**4;
    const nose=front*(.107*soft(x*17,(y+.136)*24)-.225*soft(x*12,(y+.262)*29));
    t.copy(faceTint).lerp(blush,.864*b+.207*lips).lerp(tip,Math.pow(bulb,.806)).multiplyScalar(ao*(1-.16*eye+nose));
    col.push(t.r,t.g,t.b);
    p.setXYZ(i,x*(.24+.005*b),y*.207-.002,z*(.212+.0037*b)-.025+.0033*eye-.0042*bridge-.0206*bulb);
  }
  g.computeVertexNormals();
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  const m=new T.MeshStandardMaterial({roughness:.789,vertexColors:true,emissive:0x572e20,emissiveIntensity:.415});
  m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 toward=normalize(vViewPosition);
      float edge=1.-max(0.,dot(toward,normal));
      vec3 peach=vec3(.197,.089,.062);
      outgoingLight+=peach*edge*edge*(.57+.42*min(1.,outgoingLight.r));
      #include <opaque_fragment>`);
  };
  const mesh=new T.Mesh(g,m);mesh.name='peach';mesh.castShadow=mesh.receiveShadow=true;head.add(mesh);
}
function plaid(chest){
  const g=fabric([[.341,.261,.201,.45],[.347,.285,.22],[.36,.281,.218],[.381,.264,.203,.71],
    [.4,.248,.189,.48],[.423,.241,.183,.32],[.444,.238,.18,.21]],17,.014,.2);
  const check=paint(128,(ctx,n)=>{
    ctx.fillStyle='#d53130';ctx.fillRect(0,0,n,n);
    for(let i=0;i<2;i++){
      for(const [x,w,c] of [[0,42,'#2b2b41b8'],[50,6,'#24273d95'],[85,5,'#ffbb75b3'],[112,7,'#32253d88']]){
        ctx.fillStyle=c;ctx.fillRect(x,0,w,n);
      }
      ctx.translate(n,0);ctx.rotate(pi/2);
    }
  });
  check.repeat.set(15,1.4);
  const skirt=new T.Mesh(g,new T.MeshStandardMaterial({map:check,roughness:.9,side:T.DoubleSide}));
  skirt.castShadow=skirt.receiveShadow=true;
  skirt.name='tartan';chest.add(skirt);
}
function fuzz(node,regions,c,seed){
  const data=[],col=[],rng=seeded(seed),color=new T.Color(c);
  for(const [x,y,z,rx,ry,rz,count,len] of regions){
    for(let i=0;i<count;i++){
      const a=rng()*tau,b=rng()*2-1,d=Math.sqrt(1-b*b),h=len*(.27+rng()*.73);
      const u=d*Math.sin(a),w=d*Math.cos(a);
      const p=x+rx*u,q=y+ry*b,r=z+rz*w;
      data.push(p,q,r,p+u*h+.004*(rng()-.5),q+b*h+.004*(rng()-.5),r+w*h);
      const k=rng()*.81+.44;
      for(let j=0;j<2;j++)col.push(color.r*k,color.g*k,color.b*k);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(data,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  node.add(new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.31,depthWrite:false})));
}

// Short bent fibres soften the silhouettes of the wool and fleece. Attach
// them in bind space before fitting the coat so they bend with the cloth.
function pile(parent,kit,name,number,seed,length,width,tuft=false){
  const source=parent.children.find(o=>o.isMesh&&o.name===name);
  const geometry=groom(source.geometry,number,seed,length,width,(dir,p,n)=>{
    if(tuft&&p.y<.268)return 0;
    dir.set(.24*n.x,-1,.12);
    return tuft?1:.91+.086*sin(p.y*117);
  });
  const tint=geometry.attributes.color;
  for(let i=0;i<tint.count;i++){
    const k=name==='felt'?.915:.796;
    tint.setXYZ(i,tint.getX(i)*k,tint.getY(i)*k,tint.getZ(i)*k);
  }
  const piece=new T.Mesh(geometry,kit.mats.pile??=furMaterial());
  piece.name='wool-pile';piece.receiveShadow=true;
  parent.add(piece);
  return piece;
}

// Ribbon-like curls wrap around the face. The lock and its highlights
// share the same centre path and taper, including at the temples.
function curls(b,index){
  const count=index?14:11;
  const lock=(points,radius,shade)=>{
    const geo=strand(points,radius,36,21);
    b.put(geo,'lock',shade,...unit);
    const path=new T.CatmullRomCurve3(points);
    for(const f of [-.46,.12,.54]){
      const line=[];
      for(let k=0;k<=16;k++){
        const t=.114+k*.84/16,p=path.getPointAt(t);
        const tangent=path.getTangentAt(t),normal=v(p.x,0,p.z).normalize();
        const left=v().crossVectors(tangent,normal).normalize();
        normal.crossVectors(left,tangent).normalize();
        const side=f+.083*sin(6*t),r=radius(t);
        line.push(p.addScaledVector(left,side*r).addScaledVector(normal,.997*r*Math.sqrt(1-side*side)));
      }
      b.put(strand(line,t=>.00022+.00066*sin(pi*t),24,6),'lock',f<0?0x733d25:f>.4?0x542317:0x815031,...unit);
    }
  };
  for(let j=0;j<count;j++){
    const a=(j-(count-1)/2)*(index?.161:.196),dir=index?(j%2?1:-1):(j<5?-1:1);
    const base=.075-.071*a*a+.010*sin(8*a+.81)+(index?.009:0);
    const points=[];
    for(let k=0;k<=15;k++){
      const t=k/15,swoop=sin(pi*t),twist=index?5.33:2.46;
      const theta=a+dir*(.094*sin(t*twist)-.045+.057*t*t)+.043*sin(4*a+t);
      const y=.149+(base-.149)*t+.009*swoop+(index?.018*cos(4.84*t):0);
      const r=.207+.041*t+.009*swoop+.006*cos(8*a+3.87*t);
      points.push(v(sin(theta)*r,y,-cos(theta)*r-.005));
    }
    const width=index?.026:.031;
    lock(points,t=>.002+width*(1-.99*t**3.15),[0x592613,0x69321c,hair,0x632f18][j%4]);
  }
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const points=[];
    for(let j=0;j<=17;j++){
      const t=j/17,curl=index?sin(6.75*t):sin(3.88*t);
      const a=s*(.949+.148*i+.14*t+.078*curl+.024*cos(4.51*t+i));
      const y=.097-(.164+.019*sin(i*3.24))*t+(index?.018*cos(6.22*t):0);
      const r=.224+.024*sin(2.46*t)+.004*cos(i+5*t);
      points.push(v(sin(a)*r,y,-cos(a)*r));
    }
    lock(points,t=>.0018+.033*(1-.97*t**3.73),[hair,0x6a341d,0x512415,0x73391e,0x452216][i]);
    if(index&&i<3){
      const curve=[];
      for(let j=0;j<=12;j++){
        const angle=j/12*5.1+.5,a=s*(1.03+i*.14+sin(angle)*.108);
        curve.push([.254*sin(a),.008-.031*i+cos(angle)*.028,-.249*cos(a)]);
      }
      b.put(strand(curve,t=>.0015+.011*(1-t*t),19),'felt',i%2?brown:0x63331b,...unit);
    }
  }
}
function nape(b,index){
  // Brush the locks against the skull. The centre locks meet the plait,
  // while the shorter curls on the second traveller end below the brim.
  for(let j=-10;j<=10;j++){
    const a=j*.144,curve=[];
    for(let i=0;i<=24;i++){
      const t=i/24,flow=T.MathUtils.smoothstep(t,.14,1);
      const y=.091-t*(index?.214+.019*cos(j*3.1):.248-.012*cos(a));
      const f=Math.sqrt(1-((y-.017)/.203)**2);
      const phi=a*(1-(index?.119:.627)*flow*flow)+.048*sin(4*t+.8*j);
      const r=f*(.989+.008*cos(2.51*j+4*t));
      curve.push([.248*r*sin(phi),y,.064+.213*r*cos(phi)]);
    }
    const radius=t=>(.023+.004*cos(j*2.7))*(1-(index?.98:.78)*t**(index?3.2:1.3));
    b.put(strand(curve,radius,32,17),'lock',[0x71371b,0x632e1c,0x743e22,0x68301a][(j+10)%4],...unit);
  }
}
// A continuous, lightly tufty pom-pom. Sampling the deformation on the
// sphere avoids hard stray dots on the hat and seams at either pole.
function pom(){
  const g=new T.IcosahedronGeometry(1,16),{position:p,normal:n}=g.attributes;
  const fold=g.userData.fold=new Float32Array(p.count);
  const sample=(x,y,z)=>.012*sin(18*x+3*y)*sin(18*z+8*x)*cos(21*y+3*z)+.007*cos(21*x+3*y)*sin(23*y)*sin(27*z);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=sample(x,y,z),s=.0005;
    const r=.09+h*.45;
    const normal=v(x-4*(sample(x+s,y,z)-h)/s,y-4*(sample(x,y+s,z)-h)/s,z-4*(sample(x,y,z+s)-h)/s).normalize();
    p.setXYZ(i,r*x,r*y,r*z);
    n.setXYZ(i,normal.x,normal.y,normal.z);
    fold[i]=.88+h*14;
  }
  return g;
}
const pomForm=pom();
function face(chest,kit,index){
  const {hat,light}=coats[index],head=group(chest,0,1.111,0),b=tailor(head,kit);
  const {put,dot,ball}=b;
  skin(head);
  const px=index?.049:-.018,py=.3459456,pz=.136;
  b.sew(pomForm,'felt',hat,px,py,pz,1,1,1);
  // The back half of the skull is slightly inset at the temples.
  put(shell,'felt',hair,0,.017,.064,.248,.203,.213);
  for(const s of [-1,1]){
    ball('felt',0xffc590,s*.228,-.051,-.039,.048,.056,.044);
    ball('felt',0xf7976f,s*.248,-.05,-.069,.022,.032,.015,0,-s*.36);
    put(strand([[s*.053,.042,-.225],[s*.069,.055,-.219],[s*.088,.056,-.215],[s*.114,.047,-.208]],t=>.0017+.004*sin(t*pi),17),
      'plain',0x5c2615,...unit);
    dot('plain',0x762b1b,s*.059,-.066,-.221,.006,.007,.005);
  }
  // A gently tapered stitched smile between the two dimples.
  put(strand([[-.06,-.064,-.222],[-.04,-.078,-.221],[0,-.087,-.221],[.04,-.078,-.221],[.06,-.064,-.222]],t=>.0036+.00081*Math.cos(t*2*pi),32,10),
    'plain',0x7b2817,...unit);
  curls(b,index);
  b.sew(hatForm,'knit',hat,0,0,0,1,1,1,.21,0,index?-.137:.06);
  b.sew(turnup,'knit',hat,0,.001,0,1,1,1,.241,0,index?-.075:.04);
  put(shell,'felt',hair,0,.107,0,.254,.076,.249,.21);
  nape(b,index);
  b.finish();
  const lint=group(head);
  fuzz(lint,[[px,py,pz,.089,.091,.09,1300,.012]],light,index+37);
  const brim=group(lint);
  brim.rotation.set(.241,0,index?-.075:.04,'YXZ');
  fuzz(brim,[[0,.118,0,.301,.06,.296,1000,.005]],light,index+42);
  head.scale.set(index?.94:.913,1,index?.957:.937);
  const blink=eyes(head,kit);
  const braidNode=!index&&plait(head,kit,hat);
  const threads=cables(head,kit,hat,index);
  return {head,lint,braidNode,animate(t,g,reduce,low){
    const shift=reduce?0:.00126*Math.tanh(5*sin(t*1.18+index))+.0005*sin(2*t)+g.turn*.0009;
    blink(t+index*.54,reduce,shift,.0014-(reduce?0:.0013*Math.max(0,cos(t*.94+index))));
    threads.visible=!low;
  }};
}

function strap(b,points,width,c=brown){
  // Sweep a flattened tape over the coat instead of burying a straight chord.
  const path=new T.CatmullRomCurve3(points.map(x=>v(...x)));
  const curve=new T.TubeGeometry(path,48,.01,14,false);
  const p=curve.attributes.position;
  // Follow the local coat normal over the shoulder and around the waist.
  // A fixed Z vector turns parallel to the tangent at the side seam.
  function frame(q,tangent){
    const out=v(q.x*.63,Math.max(0,q.y-.788)*1.66,q.z);
    const cross=out.cross(tangent);
    if(cross.lengthSq()<.00003)cross.set(0,1,0).cross(tangent);
    return cross.normalize();
  }
  for(let j=0;j<=48;j++){
    const t=j/48,center=path.getPointAt(t);
    const axis=frame(center,path.getTangentAt(t));
    const normal=path.getTangentAt(t).cross(axis);
    for(let k=0;k<=14;k++){
      const u=k*tau/14;
      const q=center.clone().addScaledVector(axis,width*.5*cos(u)).addScaledVector(normal,.008*sin(u));
      p.setXYZ(j*15+k,q.x,q.y,q.z);
    }
  }
  curve.computeVertexNormals();
  b.put(curve,'leather',c,...unit);
  const count=Math.ceil(path.getLength()/.012);
  function edge(t,s){
    const q=path.getPointAt(t),dir=path.getTangentAt(t);
    const cross=frame(q,dir),out=v().crossVectors(dir,cross);
    return q.addScaledVector(cross,s*width*.319).addScaledVector(out,.0064);
  }
  for(const s of [-1,1])for(let i=0;i<count;i++){
    const a=edge((i+.131)/count,s),c=edge((i+.768)/count,s);
    if(Math.abs(a.z)<.102||Math.abs(c.z)<.102)continue;
    b.put(strand([a,a.clone().lerp(c,.42),c],.00061,2,5),'plain',0xe2a769,...unit);
  }
}
function luggage(b,index){
  const {box,put}=b;
  if(!index){
    strap(b,[[-.167,.916,-.111],[-.116,.832,-.191],[-.026,.735,-.251],[.095,.624,-.241],[.19,.554,-.203],[.278,.524,-.097],[.27,.527,.019]],.036);
    strap(b,[[-.17,.915,.102],[-.12,.832,.188],[-.057,.768,.217],[.034,.723,.243],[.105,.68,.266]],.034);
    put('ring','copper',gold,.084,.688,.263,.018,.024,.021,.248,.151,.853);
    box('leather',brown,.091,.676,.263,.019,.039,.008,.178,.17,.956);
  }else for(const s of [-1,1]){
    strap(b,[[s*.121,.815,.196],[s*.177,.9,.093],[s*.181,.89,-.087],[s*.149,.793,-.156],
      [s*.158,.697,-.166],[s*.216,.669,-.137],[s*.263,.664,-.073],
      [s*.271,.667,.012],[s*.239,.677,.117],[s*.156,.684,.19]],.041);
    box('copper',gold,s*.154,.748,-.164,.052,.034,.017,0,0,-s*.18);
    box('leather',brown,s*.154,.748,-.174,.029,.016,.007,0,0,-s*.18);
  }
}
function torso(node,kit,index){
  const {coat,hat,light}=coats[index],b=tailor(node,kit);
  const {put,ball,dot,box,stick}=b;
  put(coatForm,'felt',coat,...unit);
  for(let i=0;i<2;i++){
    const y=.818+.072*i;
    b.sew(scarfForm,'knit',hat,0,y,.012,1.034,1.13,1.02,0,0,i?.094:-.05);
  }
  put(coatEdge,'knit',coat,...unit);
  ball('knit',hat,0,.922,.006,.244,.102,.22);
  if(!index)plaid(node);
  // The welt, pocket flaps and toggles follow the front taper.
  box('felt',coat,.008,.648,-.202,.035,.415,.019,.134);
  for(let i=0;i<3;i++){
    const y=.522+i*.124,z=-.215+i*.013;
    for(const s of [-1,1]){
      dot('leather',brown,s*.072,y,z,.019,.023,.013);
      dot('plain',hide,s*.072,y,z-.009,.009,.012,.008);
    }
    stick('leather',0x8e4a20,[-.068,y,z-.012],[.066,y,z-.012],.006);
    ball('leather',0xe2a048,.049,y,z-.022,.012,.029,.012,.15,0,.16);
  }
  for(const s of [-1,1]){
    box('felt',coat,s*.177,.571,-.15,.106,.126,.038,.118,-s*.61);
    box('felt',coat,s*.177,.618,-.163,.115,.041,.045,.21,-s*.61);
    dot('leather',hide,s*.177,.605,-.187,.009,.012,.011);
  }
  // A cable-knit motif down the back, and a tiny belt toggle.
  if(!index){
    box('felt',cream,0,.625,.198,.024,.348,.022,-.162);
    for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        const y=.47+i*.058,z=.204-i*.009;
        ball('felt',0xffedd1,s*.094,y,z,.019,.039,.012,0,0,s*(i%2?.45:-.45));
      }
      dot('leather',0xd39248,s*.059,.588,.212,.021,.021,.011);
    }
    embroidery(b,0xfff3d9);
  }
  luggage(b,index);
  b.finish();
  const scarf=group(node,index?.183:-.181,.913,.209),strip=tailor(scarf,kit);
  const s=index?1:-1;
  // The scarf curves away from the shoulder before the end falls back;
  // keep the knit running along the curve and carry the fringe with it.
  const tail=fabric([
    [-.401,.047,.017,.2,-s*.034,.064],[-.396,.06,.024,.55,-s*.033,.063],
    [-.345,.064,.023,1,-s*.027,.058],[-.282,.065,.025,1,-s*.016,.063],
    [-.21,.064,.027,1,-s*.012,.073],[-.145,.061,.026,1,s*.004,.072],
    [-.082,.064,.027,1,s*.015,.054],[-.04,.061,.027,1,s*.021,.025],
    [.012,.059,.03,.9,s*.006,.003],[.034,.044,.027,.72,0,0],[.048,.018,.014,.21],[.051,0,0,0]
  ],16,.003,.5,.54,1.11,.26);
  strip.sew(tail,'knit',hat,...unit);
  for(let i=-4;i<=4;i++){
    const x=i*.013-s*.033;
    strip.put(arc([[x,-.393,.062],[x+i*.003,-.425,.062],[x+i*.006-s*.014,-.486+.012*cos(i),.047]],.008,5),'knit',hat,...unit);
  }
  strip.finish();return scarf;
}
function mitten(parent,kit,index,s,large=false,cartoon=together){
  if(cartoon)return toyMitten(parent,kit,index,s,large);
  const {hat,coat}=coats[index],hand=group(parent);
  const {ball,put,box,dot,finish,sew}=tailor(hand,kit);
  if(large&&kit.aura)put(shell,'felt',coat,0,.452,0,.115,.383,.116);
  else if(large)put(shell,'felt',coat,0,.24,0,.105,.173,.106);
  sew(cuff,'knit',coat,...unit);
  sew(palmForm,'knit',hat,...unit);
  put('pole','knit',hat,0,.058,0,.078,.042,.07);
  ball('knit',hat,large?s*.079:-s*.065,-.018,large?.002:-.047,.037,.063,.036,-.16,0,s*.39);
  if(large){
    box('leather',hide,s*.082,.149,.062,.063,.018,.022,0,s*.764);
    dot('copper',gold,s*.096,.15,.054,.013,.013,.01);
  }
  finish();
  cavity(hand,large?64:52,.81);
  pile(hand,kit,'knit',large?4970:2350,822+s,.0041,.00039);
  if(large)for(const part of hand.children)part.castShadow=part.receiveShadow=false;
  return hand;
}
const lanternHand=1;
function stormLamp(parent,kit){
  // Hang from the fist in character space so gravity stays vertical as the
  // wrist turns. A single bail, two bent guards and crossed glass retainers.
  const node=group(parent),b=workshop(node,kit);
  const brass=0xffbc63,bronze=0xaa5530;
  const profile=(kind,col,rows)=>b.put(turned(rows,24),kind,col,...unit);
  profile('copper',brass,[[0,-.454],[.092,-.454],[.093,-.441],[.081,-.435],
    [.071,-.404],[.045,-.394],[.042,-.379],[.061,-.373],[.061,-.36],[0,-.358]]);
  profile('glow',0xffc574,[[.046,-.361],[.061,-.352],[.068,-.329],
    [.065,-.304],[.048,-.232],[.043,-.216]]);
  profile('copper',brass,[[0,-.226],[.06,-.226],[.066,-.212],[.048,-.204],
    [.044,-.185],[.064,-.18],[.064,-.169],[.051,-.16],[.048,-.119],
    [.035,-.113],[.048,-.103],[.048,-.096],[.012,-.09],[0,-.084]]);
  b.put(arc([[-.092,-.162,0],[-.079,-.066,0],[0,-.014,0],[.079,-.066,0],[.092,-.162,0]],.005,24),'copper',brass,...unit);
  for(const s of [-1,1]){
    b.put(arc([[.063*s,-.4,0],[.103*s,-.38,0],[.099*s,-.29,0],
      [.077*s,-.18,0],[.051*s,-.164,0]],.011,18,8),'copper',brass,...unit);
    b.dot('copper',bronze,.084*s,-.165,0,.017,.017,.017);
    b.put(arc([[-.057*s,-.34,.039],[0,-.295,.068],[.048*s,-.24,.027]],.003),'copper',bronze,...unit);
  }
  b.finish();
  const halo=new T.Sprite(new T.SpriteMaterial({map:kit.radial,color:0xff9927,blending:T.AdditiveBlending,depthWrite:false,opacity:.84}));
  halo.scale.setScalar(.68);halo.position.set(0,-.296,0);node.add(halo);
  return node;
}
// Color the folds at the collar, hairline and pocket attachment points
// where a world-space shadow map cannot resolve the seam. The colors
// are evaluated once in part-local space, independent of pose and time.
function shadeCloth(chest,head){
  for(const joint of [chest,head]){
    for(const mesh of joint.children){
      if(!mesh.isMesh||!['felt','knit','leather','lock'].includes(mesh.name))continue;
      const {color,normal,position:p}=mesh.geometry.attributes;
      const isHead=joint===head,knit=mesh.name==='knit';
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const up=normal.getY(i),side=Math.abs(normal.getX(i));
        let edge=0;
        if(isHead){
          if(knit){
            edge=.31*Math.exp(-(((y-.156+z*.213)*43)**2))
              +.13*Math.exp(-(((y-.071+z*.213)*42)**2));
          }else if(y<.25){
            edge=.42*Math.exp(-(((y-.059+z*.213)*15)**2))
              +.25*Math.exp(-(((y+.11)*16)**2));
          }
        }else if(knit){
          edge=.28*Math.exp(-(((y-.904+.04*x)*57)**2));
        }else if(mesh.name==='felt'){
          edge=.44*Math.exp(-(((y-.83)*11)**2))+.205*Math.exp(-(((Math.abs(x)-.259)*11)**2));
          if(z>.118)edge+=.26*Math.exp(-(((y-.573)*6)**2+((x-.077)*4)**2));
        }
        const gain=(1-clamp(edge,0,.58))*(1+.17*up-.078*side);
        color.setXYZ(i,color.getX(i)*gain,color.getY(i)*gain,color.getZ(i)*gain);
      }
    }
  }
}

const sides=[-1,1],tags=['L.','R.'];
const pivot=v(),zero=v(),bend=v(),offset=v(),ankle=v(),rot=new T.Euler(),orientation=new T.Quaternion();
const small=new T.Quaternion();
function dimensions(chain){
  const {start,middle,end,flex,error}=chain;
  return {a:start.toArray(),joint:middle.toArray(),end:end.toArray(),flex:flex*180/pi,error};
}
function sockPose(leg,f,sliding){
  // The actual sole rolls about the heel on arrival and about the front
  // tread at push-off. The planted point stays in world space through both.
  const {target,q}=leg;
  const pivotZ=sliding?0:f.pitch<0?-.166:.095;
  q.setFromEuler(rot.set(f.slope,f.toe,0,'YXZ'));
  pivot.set(0,0,pivotZ).applyQuaternion(q);
  q.setFromEuler(rot.set(f.slope+f.pitch,f.toe,f.roll,'YXZ'));
  target.set(0,ankleY,-pivotZ).applyQuaternion(q).add(pivot);
  target.x+=f.x;target.y+=f.y;target.z+=f.z;
}
function hemWeights(pelvis,spine,legs,x,y,z){
  const w=T.MathUtils.smoothstep(y,.564,.821);
  const skirt=(1-T.MathUtils.smoothstep(y,.355,.549))*.51;
  const side=T.MathUtils.smoothstep(x,-.126,.126);
  return [pelvis,1-w-skirt,spine,w,legs[0].chain.base,skirt*(1-side),legs[1].chain.base,skirt*side];
}
// Rotate the full-length pole about the grip. On a slope the snow behind
// the skier can be significantly higher than the snow beneath their boots.
function plantPole(pole,p,g,s,y){
  const {position:q}=pole,roll=s*.291+.062*g.bank,length=1.035;
  const c=cos(p.face),sn=sin(p.face),a=sin(roll),b=cos(roll);
  const moving=g.weight,lift=.003+moving*(.061+.052*sin(g.pace+s*.82)-.027*s*g.bank);
  let lo=0,hi=pi*.5;
  for(let i=0;i<12;i++){
    const u=(lo+hi)*.5,hor=cos(u)*length;
    const x=q.x+a*hor,z=q.z+length*sin(u);
    const h=surface(p.x+x*c-z*sn,p.z+z*c+x*sn)-y;
    if(q.y-b*hor>h+lift)hi=u;else lo=u;
  }
  pole.rotation.set(-(hi+lo)*.5,0,roll,'ZXY');
}
function beckon(p,t,reduced){
  if(!p.cat||reduced)return 0;
  const age=t-p.playAt;
  return T.MathUtils.smoothstep(age,0,.6)*(1-T.MathUtils.smoothstep(age,7.31,8.6));
}
export function traveller(scene,kit,index,local=index===0,cartoon=together){
  const root=group(scene),core=group(root),rig=new Rig(root);
  root.name=index?'阿岚':'小满';
  const pelvis=rig.joint('Pelvis',null,0,hipY,0);
  const back=rig.joint('Lumbar',pelvis,0,.109,0);
  const spine=rig.joint('Chest',back,0,.817-hipY-.109,0);
  const neck=rig.joint('Neck',spine,0,.119,0);
  const skull=rig.joint('Skull',neck,0,.175,0);
  const chest=group(spine,0,-.817,0);
  const scarf=(cartoon?toyCoat:torso)(chest,kit,index);
  const faceRig=(cartoon?toyFace:face)(chest,kit,index),{head,lint}=faceRig;
  head.position.set(0,0,0);skull.add(head);
  if(!cartoon){
    shadeCloth(chest,head);
    cavity(head,92,1.12);cavity(chest,88,1.31);
    if(faceRig.braidNode)cavity(faceRig.braidNode,62,.86);
    pile(head,kit,'knit',10500,430+index,.0054,.00043);
    pile(head,kit,'felt',20700,583+index,.0092,.00072,true);
    pile(chest,kit,'knit',6400,732+index,.0051,.00044);
    pile(chest,kit,'felt',8100,753+index,.0041,.00044);
    pile(scarf,kit,'knit',2390,835+index,.0053,.00041);
  }
  chest.scale.set(.922,.916,.936);chest.position.y+=.925*(1-.916);
  const swingBraid=bindBraid(rig,skull,faceRig.braidNode,head.scale.z);
  const carry=cartoon?toyBag(rig,index?spine:pelvis,kit,index):satchel(rig,spine,kit,index);
  const legs=sides.map((s,i)=>{
    const chain=new Chain(rig,tags[i],pelvis,s*halfStance,0,0,thigh,shin,['Hip','Knee','Ankle']);
    const boot=shoes(chain.tip,kit,index,s,cartoon);
    (cartoon?toyLegs:leggings)(rig,core,kit,chain,s,index);
    return {chain,...boot,s,target:v(),q:new T.Quaternion()};
  });
  const arms=sides.map((s,i)=>{
    const collar=rig.joint(tags[i]+'Clavicle',spine,0,.057,-.012);
    const chain=new Chain(rig,tags[i],collar,s*.221,0,0,.232,.252,['Shoulder','Elbow','Wrist']);
    const holder=group(root);
    if(cartoon)toySleeve(rig,holder,kit,chain,s,index);
    else sleeve(rig,holder,kit,chain,s,coats[index].coat);
    const palm=mitten(chain.tip,kit,index,s,false,cartoon);
    const pole=skiPole(root,kit,index);
    return {s,palm,chain,collar,holder,pole,last:v(),lastCollar:new T.Quaternion()};
  });
  const ties=[];
  const tieX=cartoon?(index?-.161:-.114):scarf.position.x;
  const tieZ=cartoon?-.243:scarf.position.z;
  for(let j=0;j<4;j++)ties.push(rig.joint('Scarf.'+j,j?ties[j-1]:spine,
    j?0:tieX*.922,j?-.107:cartoon?.054:.096,j?0:tieZ*.936));
  rig.dress(core,scarf,()=>true,(x,y)=>{
    if(cartoon){
      const u=clamp((.871-y)/.107,0,3),i=Math.min(2,Math.floor(u));
      return blend(ties[i],ties[i+1],u-i);
    }
    const f=clamp((.912-y)/.107-.45,0,3),i=Math.min(2,Math.floor(f));
    return blend(ties[i],ties[i+1],f-i);
  });
  rig.dress(core,chest,()=>true,(x,y,z)=>hemWeights(pelvis,spine,legs,x,y,z));
  if(!index&&!cartoon){
    // Two short leather tabs follow the swinging D-rings. They bridge
    // the moving satchel and the portion stitched to the winter coat.
    const anchors=group(root),pieces=tailor(anchors,kit);
    strap(pieces,[[.248,.56,.004],[.263,.561,.067],[.277,.594,.159],[.288,.646,.207]],.024);
    strap(pieces,[[.052,.653,.211],[.064,.684,.244],[.079,.707,.246],[.097,.705,.241]],.021);
    pieces.finish();
    rig.dress(core,anchors,()=>true,(x,y,z)=>{
      const w=x>.17?T.MathUtils.smoothstep(z,.035,.19):1-T.MathUtils.smoothstep(y,.653,.706);
      const f=T.MathUtils.smoothstep(y,.564,.821);
      return [carry.hinge,w,pelvis,(1-w)*(1-f),spine,(1-w)*f];
    });
  }
  rig.bind();
  const wool=[];
  root.traverse(o=>{if(o.name==='wool-pile'){wool.push(o);o.castShadow=false;}});
  const lamp=index?null:stormLamp(root,kit);
  const target=v(),gait=new Stride();
  const swingStates=[0,0,0,0];
  const lastHead=new T.Quaternion();
  let lastHip=0,lantern=0;
  function pose(p,y,t,dt,view,low,grip){
    const duet=p.pair,me=local,reach=grip&&!grip.pair?grip.weight??grasp(grip.t):0;
    const g=gait.tick(p,dt,t,view.reduce),{weight:w,run,ice,ski,bank,lean,strike,glide}=g;
    const trick=p.trick;
    root.position.set(p.x,y+(trick?.air||0),p.z);root.rotation.y=-p.face-(trick?.yaw||0);
    g.air=trick?.air||0;
    rig.start();
    const continuous=!g.fresh&&dt>0&&!view.reduce;
    const forest=Math.abs(p.x+6.82)<8&&Math.abs(p.z+97.2)<8;
    lantern=continuous?clamp(+forest,lantern-dt*3.8,lantern+dt*3.8):+forest;
    const lampWeight=lantern*lantern*(3-2*lantern);
    const show=core.visible=!me||view.showBody||!!grip&&view.arm>.12;
    chest.visible=show;
    head.visible=!me||view.showBody||!!grip&&view.arm>.38;
    const skiPitch=ski?p.downhill?p.pitch:slope(p.x,p.z,p.face):0;
    const breath=view.reduce?0:1;
    const baking=!me&&p.workshop,table=me?p.counter||0:0;
    const present=p.holding||0;
    const kneel=p.watch||0;
    const bow=lean*(duet?.stride??1)+(duet?.bow||0)+.174*reach-skiPitch*.36+(baking?.172+.016*breath*cos(2*t):0)+.048*present+.523*kneel+.149*table;
    const yaw=(ski?-.24*bank:.114*strike+.063*glide)-.027*g.turn+(index?.11:-.157)*present+(duet?.twist||0);
    pelvis.rotation.set(-bow*.26,g.hipTwist,g.hipTilt-bank*.46,'YXZ');
    pelvis.position.set(g.hipX,g.hipHeight-.186*kneel,g.hipZ-.019*reach+.121*kneel);
    if(duet){
      pelvis.position.x+=duet.shift||0;
      pelvis.position.y+=(duet.lift||0)-(duet.dip||0);
      pelvis.position.z+=duet.slide||0;
    }
    // Set the hip height from both ankle constraints before bending either leg.
    // The knee never needs a length scale, even at the end of a long step.
    for(const [i,l] of legs.entries()){
      const f=g.feet[i];sockPose(l,f,g.sliding);
      // Portrait seat, in local metres. The thighs rest on the bench,
      // the shins hang over its front edge and both soles point forwards.
      if(p.seated){l.target.set(l.s*.14,.421,-.263);l.q.identity();}
      const foot=duet?.feet?.[i];
      if(foot){
        l.target.lerp(zero.fromArray(foot.at),foot.weight);
        l.q.slerp(orientation.setFromEuler(rot.set(...foot.rot,'YXZ')),foot.weight);
      }
      if(ski&&!p.downhill)l.target.y+=boardFit(f);
      offset.set(l.s*halfStance,0,0).applyQuaternion(pelvis.quaternion);
      if(!g.sliding&&!f.contact&&!foot){
        // Pull the airborne ankle in towards the hip as it passes under
        // the body. A free heel must never pull the standing hip down.
        const dx=l.target.x-(pelvis.position.x+offset.x),dz=l.target.z-(pelvis.position.z+offset.z);
        const d=Math.hypot(dx,dz);
        const dh=g.hipHeight-.019+offset.y-l.target.y;
        const cap=Math.sqrt(Math.max(.0005,(thigh+shin-.002)**2-dh*dh));
        const ease=T.MathUtils.smoothstep(f.lift,.001,.026);
        if(d>cap){const k=(1-cap/d)*ease;l.target.x-=dx*k;l.target.z-=dz*k;}
      }
      const d=Math.hypot(pelvis.position.x+offset.x-l.target.x,pelvis.position.z+offset.z-l.target.z);
      const max=Math.sqrt(Math.max(.003,(thigh+shin-.0017)**2-d*d));
      const ceiling=l.target.y-offset.y+max;
      // Feather the last centimetre of extension instead of snapping in
      // and out of a locked knee. This never exceeds either reach limit.
      const width=!g.sliding&&!duet&&!p.seated?.014*w:0;
      const overlap=Math.max(0,width-Math.abs(pelvis.position.y-ceiling));
      pelvis.position.y=Math.min(pelvis.position.y,ceiling)-(width?overlap*overlap/(4*width):0);
    }
    pelvis.position.y=p.seated?.654:Math.max(.34,pelvis.position.y);
    if(lastHip&&dt&&!g.fresh&&!duet)
      pelvis.position.y=Math.min(pelvis.position.y,lastHip+dt*(.42+.32*run));
    lastHip=pelvis.position.y;
    back.rotation.set(-bow*.41,g.hipTwist*-.58,-.83*g.hipTilt-.36*bank);
    spine.rotation.set(-bow*.33+g.breathe*2,yaw-g.hipTwist*.42,-bank*.18,'YXZ');
    neck.rotation.set(bow*.36,-yaw*.38,bank*.27,'YXZ');
    const gaze=p.welcome?.932:p.partner?.638:p.terrace?.629:baking?-.156:0;
    skull.rotation.set(bow*.4+.192*reach+(index&&p.welcome?.142:0)-index*.155*lampWeight+.016*breath*cos(t*2)-(baking?.123+.071*breath*cos(t*1.63):0),
      -.49*yaw+index*(gaze*(1-lampWeight)-.565*lampWeight+.099*breath*sin(t*.83))-.076*g.turn,
      (index&&p.welcome?-.101:0)+bank*.15);
    if(table)skull.rotation.x-=.163*table;
    if(p.cuddle){
      back.rotation.z-=.103*p.cuddle;
      skull.rotation.z-=.095*p.cuddle;
    }
    if(p.portrait!=null){
      skull.rotation.z=(p.portrait===2?-.145:.066)*p.side;
      skull.rotation.x-=p.seated?.061:.018;
    }
    if(kneel){
      skull.rotation.x-=.226*kneel;
      skull.rotation.z-=.091*kneel;
    }
    if(present){
      skull.rotation.x-=.136*present;
      skull.rotation.y+=(me?-.235:.261)*present;
      skull.rotation.z+=(me?.078:-.073)*present;
    }
    if(duet){
      back.rotation.z+=duet.tilt||0;
      neck.rotation.x+=duet.neck||0;
      neck.rotation.z+=duet.slant||0;
      skull.rotation.x+=duet.pitch||0;
      skull.rotation.y=skull.rotation.y*(1-duet.weight)+(duet.look||0);
      skull.rotation.z+=duet.roll||0;
    }
    if(continuous)skull.quaternion.copy(lastHead.rotateTowards(skull.quaternion,dt*6.5));
    lastHead.copy(skull.quaternion);
    for(const [i,l] of legs.entries()){
      const f=g.feet[i];
      l.foot.visible=show;
      l.ski.visible=!!ski;l.blade.visible=ice>.58;
      bend.set(l.s*(.099+.181*kneel)+bank*.69,0,-1);
      const foot=duet?.feet?.[i];
      if(foot)bend.lerp(zero.fromArray(foot.pole),foot.weight);
      l.chain.solve(l.target,bend,l.q);
    }
    const wind=w+ice*.73+ski*.62;
    for(let i=0;i<ties.length;i++){
      const flow=sin(4*t-i*.54)*breath,side=index?1:-1;
      if(cartoon){
        // The collar stays sewn in. Motion travels down the short knitted
        // tail, with each successive joint trailing the one above it.
        const wanted=view.reduce?0:i?swingStates[i-1]:.086*strike-.042*g.turn+.023*flow;
        swingStates[i]+= (wanted-swingStates[i])*(continuous?1-Math.exp(-dt*(19-i*3)):1);
        ties[i].rotation.set(view.reduce?0:(i?-.012:-.061)*wind-.011*flow,0,swingStates[i]*(i?.33:.83));
        continue;
      }
      const wanted=(i===0?-.371-.418*wind+.395*kneel:.076-.041*wind+.068*kneel)+.058*flow;
      const k=1-Math.exp(-17*dt);
      swingStates[i]=!dt||view.reduce?wanted:swingStates[i]+(wanted-swingStates[i])*k;
      ties[i].rotation.set(swingStates[i],.053*flow,
        i===0?side*(1.034+.103*wind):side*(-.143+.038*flow)-.036*strike,'ZXY');
    }
    lint.visible=!low&&view.camera.position.distanceToSquared(root.position)<36;
    for(const tuft of wool)tuft.visible=lint.visible;
    faceRig.animate(t,g,view.reduce,low,p.expression);
    swingBraid(head.visible,g,dt,p.epoch,view.reduce);
    carry(g,p.epoch,dt,view.reduce,kneel,p.pair,show);
    if(grip&&!grip.pair){
      const dx=grip.x-p.x,dz=grip.z-p.z,c=cos(p.face),s=sin(p.face);
      target.set(dx*c+dz*s,grip.y-y,dz*c-dx*s+(grip.greeting?0:.036));
    }
    const walk=g.swing,effort=g.effort;
    for(const [i,{s,palm,chain,collar,holder,pole,last,lastCollar}] of arms.entries()){
      const contact=grip?.targets?.[i];
      const weight=contact?contact.weight:i===(grip?.arm??1)?reach:0;
      palm.visible=holder.visible=show||weight>.01;
      // Leading foot and opposite hand move forward together. The elbows
      // point back and clear of the jacket, opening more during the backswing.
      const free=(1-weight)*(1-ice)*(1-ski);
      collar.rotation.set(0,s*((contact?.clavicle??.278)*weight+.106*ski+(index&&p.welcome&&s<0?.087:0))+.058*strike*free,
        s*(.121*weight+.043*ice+free*(.023*walk*walk+.035*effort)));
      if(continuous&&!weight)collar.quaternion.copy(lastCollar.rotateTowards(collar.quaternion,dt*4));
      lastCollar.copy(collar.quaternion);
      rig.space(chain.base,pivot);
      const swing=-s*walk,forward=Math.max(0,-swing);
      ankle.set(s*(.352+.031*effort+.015*forward)+g.hipX*.35,
        pivot.y-.433+.046*swing*swing+.047*forward+.118*effort,
        -.056+swing*(.213+.078*effort)-.087*effort);
      bend.set(s*(.36+.12*forward),-.36,1);
      if(index&&p.welcome&&s<0){
        ankle.set(-.325,.806+.036*breath*sin(2.45*t),-.464);
        bend.set(s*.35,-1,.45);
      }
      if(lampWeight&&s>0){
        ankle.lerp(zero.set(index?.65:.596,index?.872:.737,index?-.186:-.112+.097*walk),lampWeight);
        bend.lerp(zero.set(.96,-1,.39),lampWeight);
      }
      if(present&&s>0){
        ankle.lerp(zero.set(index?.478:.384,(index?.959:1.112)+.025*breath*sin(2.23*t+index*.92),index?-.343:-.362),present);
        bend.lerp(zero.set(.77,-.87,.48),present);
      }
      if(kneel){
        const wave=beckon(p,t,view.reduce);
        if(i)ankle.lerp(zero.set(.163+.033*wave*sin(5*t),.447+.069*wave*cos(5.3*t),-.336-.018*wave),kneel);
        else ankle.lerp(zero.set(-.246,.421,-.188),kneel);
        bend.lerp(zero.set(s*.93,-.891,.261),kneel);
      }
      if(p.terrace&&(me?s>0:s<0)){
        ankle.set(index?-.324:.468,(index?.788:1.107)+.014*breath*sin(t*1.72),index?-.356:-.325);
        bend.set(s*.689,-1,.455);
      }
      if(baking){
        // Hold the tray with the left mitt. The right hand descends
        // onto the rolled lip of the cutter, then releases the pressure.
        const lift=breath*T.MathUtils.smoothstep(sin(t*2.07),-.52,1);
        if(i)ankle.set(.275+.009*lift,.9831+.028*lift,-.495+.019*lift);
        else ankle.set(-.215,.942,-.43);
        bend.set(s,i?.182:-.187,.042);
      }
      if(table){
        ankle.lerp(zero.set(.254*s,.863+.008*breath*sin(2.1*t+s),-.385-.038*s),table);
        bend.lerp(zero.set(.814*s,-1,.327),table);
      }
      if(ice>.58){
        ankle.set(pivot.x+s*.413,pivot.y-.072+s*.067*glide,pivot.z-.035+s*.137*glide);
        bend.set(.17*s,-1,1);
      }
      if(ski){
        const stroke=sin(g.pace+s*.82)*w;
        ankle.set(s*(.398+.061*Math.abs(bank)),.648+.032*stroke-.068*s*bank,-.391-.142*bank*s-.043*stroke);
        bend.set(s*.71,-.91,1);
      }
      if(trick){
        const open=trick.turn!==s;
        if(ski)ankle.lerp(zero.set(s*(open?.56:.24),open?.856:.509,open?.09:-.316),trick.weight);
        else ankle.lerp(zero.set(s*(open?.45:.154),open?.998:1.314,-.118),trick.weight);
      }
      if(p.seated)ankle.set(s*.237,.696,-.269);
      // In the cocoa portrait only the inside mitten takes the cup.
      // The outside hand remains free for the player's chosen pose.
      if(p.cocoa&&s===p.side){
        ankle.set(s*.27,.878,-.321);
        bend.set(s*.42,-1,.14);
      }else if(p.portrait===1&&s===-p.side){
        ankle.set(s*.5,1.098,-.216);
        bend.set(s*.67,-1,.31);
      }else if(p.portrait===2){
        ankle.set(s*.221,.984,-.209);
        bend.set(s*.61,-1,.24);
      }
      if(contact){
        // Both arms can reach at once. Resolve the shared targets against
        // the moving root, after the clavicles and feet have been placed.
        const dx=contact.x-p.x,dz=contact.z-p.z,c=cos(p.face),sn=sin(p.face);
        target.set(dx*c+dz*sn,contact.y-y,dz*c-dx*sn);
        ankle.lerp(target,weight);
        if(contact.arc)ankle.addScaledVector(zero.fromArray(contact.arc),4*weight*(1-weight));
        bend.lerp(zero.fromArray(contact.pole),weight);
      }else if(weight){
        ankle.lerp(target,weight);
        if(p.cuddle){
          ankle.z+=.17*sin(weight*pi);
          bend.lerp(zero.set(-s*.2,-.25,1),weight);
        }else{
          ankle.z-=.116*sin(weight*pi);ankle.x+=s*.093*sin(weight*pi);
          bend.lerp(zero.set(s*.737,-.7,.31),weight);
        }
      }
      // Ease an interrupted reach back to the free swing. Authored contact
      // targets (including the exact strike frame) keep their own timing.
      if(continuous&&!weight&&!baking&&!p.seated&&!p.portrait){
        const distance=last.distanceTo(ankle);
        if(distance>dt*3.8)ankle.copy(last.lerp(ankle,dt*3.8/distance));
      }
      chain.solve(ankle,bend,null,continuous?dt*13:pi);
      last.copy(chain.end);
      if(baking){
        orientation.setFromEuler(rot.set(1.404,-.146*s,0,'XYZ'));
        chain.tip.quaternion.copy(chain.q1).invert().multiply(orientation);
      }else if(ski){
        // Keep the cuff aligned with the forearm. Rotate the thumb around
        // the grip locally so the white knit never points out of the sleeve.
        orientation.setFromEuler(rot.set(-.103,-.958*s,.104*s));
        chain.tip.quaternion.copy(orientation);
      }else{
        small.setFromEuler(rot.set(.022+.086*free*swing,-s*.62,s*.039));
        chain.tip.quaternion.copy(small);
      }
      if(contact?.rot){
        orientation.setFromEuler(rot.set(...contact.rot,'YXZ'));
        small.copy(chain.q1).invert().multiply(orientation);
        chain.tip.quaternion.slerp(small,weight);
      }
      pole.visible=!!ski&&show;
      if(pole.visible){
        pole.position.copy(chain.end);pole.position.x+=s*.024;pole.position.z-=.052;
        plantPole(pole,p,g,s,y);
        if(trick)pole.rotation.x-=.83*trick.weight;
      }
    }
    if(lamp){
      lamp.visible=lampWeight>.01&&show;lamp.position.copy(arms[lanternHand].chain.end);
      lamp.scale.setScalar(lampWeight);
      lamp.rotation.x=view.reduce?0:walk*.19+.028*sin(t*2);
    }
    return reach;
  }
  function report(){
    return {...rig.summary(),pelvis:pelvis.position.toArray(),velocity:gait.speed,
      action:gait.ski?'ski':gait.ice>.58?'ice':gait.run>.5?'run':gait.moving?'walk':'stand',
      phase:gait.phase,bank:gait.bank,lean:gait.lean,arms:arms.map(a=>dimensions(a.chain)),
      poles:arms.filter(a=>a.pole.visible).map(a=>{
        const tip=a.pole.localToWorld(v(0,-1.035,0));
        return {tip:tip.toArray(),height:tip.y-surface(tip.x,tip.z)};
      }),
      legs:legs.map((l,i)=>{
        const f=gait.feet[i],pos=l.foot.getWorldPosition(v()),q=l.foot.getWorldQuaternion(new T.Quaternion());
        const ground=[-.166,0,.095].map(z=>v(0,0,z).applyQuaternion(q).add(pos).toArray());
        return {...dimensions(l.chain),ground,plant:f.contact,anchor:[f.wx,f.wz],step:f.stepId,
          board:l.ski.visible,blade:l.blade.visible,roll:f.roll};
      })};
  }
  return {root,core,head,pose,rig,gait,report,look:index,palm:arms[1].palm,palms:arms.map(a=>a.palm),boots:legs.map(l=>l.foot)};
}
export function sleeves(camera,kit,index=0){
  const hands=[-1,1].map(s=>{
    const glove=mitten(camera,kit,index,s,true);
    return {mitten:glove,nap:glove.getObjectByName('wool-pile'),pole:skiPole(camera,kit,index)};
  });
  const move=(view,gait,reach,present=0,t=0,low=false)=>{
    const a=camera.aspect,ratio=clamp(a,.59,1.7);
    const {pace,weight,bank,ski,run}=gait;
    const swing=view.reduce?0:weight;
    for(const [i,{mitten:hand,pole,nap}] of hands.entries()){
      nap.visible=!low;
      const s=i?1:-1,scale=Math.min(.76,ratio*.62);
      hand.visible=view.showGloves&&(!i||reach<=.01);
      pole.visible=!!ski&&hand.visible;
      if(!hand.visible)continue;
      hand.scale.setScalar(scale);
      if(ski){
        const edge=bank*s,bob=.024*sin(pace)*swing;
        hand.position.set(s*a*(a<.9?.246:.201)+bank*.067,-(a<.8?.319:.251)+bob-.082*edge,-.684-.065*edge-.016*swing);
        hand.rotation.set(-.846-.24*edge,s*.32,pi+s*.88,'YXZ');
        pole.scale.setScalar(scale);
        pole.position.copy(hand.position);
        pole.position.x-=s*scale*.034;pole.position.z-=scale*.049;pole.position.y+=scale*.016;
        pole.rotation.set(-.63-.4*edge-.1*sin(pace)*swing,-.36*s,s*.38+bank*.27,'ZXY');
      }else{
        const forward=view.reduce?0:s*gait.swing;
        hand.position.set(s*a*(a<.9?.255:.216)-s*.015*forward,
          -(a<.8?.355:.344)+(.017+.017*run)*forward,-.65-.023*forward);
        hand.rotation.set(-.6+.098*forward,s*.27,pi+s*(.67+.092*forward),'XYZ');
        // Drop the hands out of the central vista at rest. Running,
        // reaching, catching or turning away restores the walking pose.
        const vista=view.p.vista;
        if(vista){
          const still=(1-T.MathUtils.smoothstep(Math.hypot(view.p.x-vista.x,view.p.z-vista.z),.34,2.18))*
            T.MathUtils.smoothstep(Math.cos(view.look.yaw-vista.yaw),.38,.95);
          hand.position.y-=.193*still*(1-Math.max(weight,reach,present,view.p.receiving||0));
        }
        const greet=view.p.arrival*T.MathUtils.smoothstep(a,1.02,1.65);
        if(view.p.platform){
          const wide=view.p.stationLens;
          hand.position.y+=.057*wide;hand.position.x-=s*.046*a*wide;
        }
        if(greet>0){
          // Frame the welcome at the station. The mitt drops as soon as
          // walking, orbiting or a real bell interaction takes over.
          if(i){
            const motion=view.reduce?0:.005*cos(1.58*t);
            hand.position.lerp(zero.set(.068*a,-.153+motion,-.678),greet);
            hand.rotation.x-=.278*greet;hand.rotation.z+=.128*greet;
          }else{
            hand.position.y-=.014*greet;
            hand.position.x+=.026*a*greet;
          }
        }
        if(!i&&view.p.puppy&&view.p.pat>0&&view.mode==='first'){
          const paw=view.p.pat;
          hand.position.lerp(zero.set(-Math.min(.122,a*.202),a<.8?-.142:-.173,-.675),paw);
          hand.rotation.x-=.065*paw;hand.rotation.z-=.268*paw;
        }
        if(i&&present>0){
          hand.position.lerp(zero.set(-Math.min(.085,a*.093),-.248,-.603),present);
          hand.rotation.z+=present*.379;
        }
        if(i&&view.p.cat){
          const ask=beckon(view.p,t,view.reduce)*view.p.watch;
          hand.position.lerp(zero.set(a*(a<.81?.291:.181)+.016*sin(5*t),
            (a<.81?-.318:-.289)+.033*cos(5.3*t),-.621),ask);
          hand.rotation.x-=ask*(.159+.102*sin(5.3*t));
          hand.rotation.z+=ask*(.319+.144*cos(5.3*t));
        }
      }
    }
    return hands[0].pole.visible;
  };
  move.right=hands[1].mitten;
  move.hide=()=>{for(const {mitten,pole} of hands)mitten.visible=pole.visible=false;};
  return move;
}
