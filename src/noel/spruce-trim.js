import * as T from 'three';
import {seeded,pi,tau} from '../corner/craft.js';
import {wrap,peppermint} from '../advent/parcels.js';
import {arms,tipAt} from './spruce.js';
import {solstice} from '../advent/enabled.js';

const {sin,cos,abs}=Math;
const gold=0xffbf57,cream=0xffe4b6,red=0xb50e21;

// Fold a double-sided gilt star, with two ridges per point and an inset
// border. Emission follows the final cue on the original star instance.
export function treeStar(star,lit){
  const p=[],c=[];
  for(const s of [-1,1])for(let i=0;i<10;i++){
    function vertex(j,r,z,k){
      const a=tau*j/10,d=r*(j%2?.459:1);
      p.push(d*sin(a),d*cos(a),z*s);
      c.push(k,k*.91,k*.72);
    }
    const a=s>0?i+1:i,b=s>0?i:i+1,k=i%2?.515:1.4;
    vertex(a,.725,0,1.53);vertex(b,.725,0,1.53);vertex(a,.672,.039,1.22);
    vertex(a,.672,.039,1.22);vertex(b,.725,0,1.53);vertex(b,.672,.039,1.22);
    vertex(a,.672,.039,k);vertex(b,.672,.039,k);vertex(0,0,.29,k*1.39);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setAttribute('localOpacity',star.geometry.attributes.localOpacity);
  g.computeVertexNormals();star.geometry.dispose();star.geometry=g;
  star.setColorAt(0,new T.Color(0xffbc52));star.computeBoundingSphere();
  lit.vertexColors=true;lit.metalness=.51;lit.roughness=.23;lit.envMapIntensity=1.32;
  lit.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vec3(.12,.075,.032)+vColor.rgb*.54;');
  };
}

function velvet(){
  const p=[],uv=[],c=[],f=[];
  const widths=[-1,-.96,-.91,-.862,-.78,-.57,-.31,0,.31,.57,.78,.862,.91,.96,1];
  for(const side of [-1,1])for(const loop of [true,false]){
    const steps=loop?22:12;
    for(let j=0;j<=steps;j++){
      const t=j/steps,u=pi*t,v=sin(u);
      for(const [i,w] of widths.entries()){
        let x,y,z;
        if(loop){
          const pinch=.13+.284*v**1.86;
          x=.041+.891*v**.81+.059*w*v+.049*(1-w*w)*v;
          y=.213*v+w*pinch+.077*sin(2*u);
          z=.272*sin(2*u)+.07*cos(4*w+1.2*t)*sin(2*u)+.052*v*w-.029*t;
        }else{
          const run=t-.18*t**6*(1-abs(w));
          x=.064+.486*run+.108*run**3+(.126+.14*run)*w;
          y=-run*(1.17+side*.08)+w*.143;
          z=-.071+.13*sin(6.7*run)+.082*sin(4*w+6*run);
        }
        const k=(.73+.182*cos(w*5+2*u)+.17*sin(2*u))*(loop?1:.92);
        const hem=abs(w)>.88;
        p.push(x*side,y,z);uv.push(t,.5+.5*w);
        c.push(hem?1.26:.72*k,hem?.61:.011*k,hem?.145:.035*k);
        if(i&&j){
          const l=p.length/3-1,m=l-widths.length;
          f.push(m-1,m,l,m-1,l,l-1);
        }
      }
    }
  }
  const g=new T.BufferGeometry();g.setIndex(f);
  for(const [key,values,n] of [['position',p,3],['color',c,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(values,n));
  g.computeVertexNormals();return g;
}

function carving(){
  const path=new T.Shape();
  for(let j=0;j<6;j++){
    const a=j*tau/6;
    for(const [k,[x,y]] of [[-.072,.124],[-.072,.367],[-.227,.487],[-.194,.563],[-.069,.506],
      [-.067,.628],[-.221,.758],[-.17,.824],[-.064,.751],[-.063,.836],[-.111,.91],[0,1.016],
      [.111,.91],[.063,.836],[.064,.751],[.17,.824],[.221,.758],[.067,.628],
      [.069,.506],[.194,.563],[.227,.487],[.072,.367],[.072,.124]].entries()){
      path[!j&&!k?'moveTo':'lineTo'](cos(a)*x+sin(a)*y,cos(a)*y-sin(a)*x);
    }
  }
  return new T.ExtrudeGeometry(path,{depth:.115,bevelThickness:.023,bevelSize:.017,bevelSegments:1}).translate(0,0,-.057);
}

function bows(kit){
  const fabric=kit.mats.velvet=kit.mats.felt.clone();
  fabric.vertexColors=true;fabric.side=T.DoubleSide;fabric.roughness=.567;
  fabric.onBeforeCompile=kit.mats.felt.onBeforeCompile;
  const loops=velvet();
  return (b,x,y,z,r,a,roll)=>{
    b.put(loops,'velvet',0xffffff,x,y,z,r,r,r,0,a,roll);
    b.box('felt',red,x+.204*r*sin(a),y,z+.204*r*cos(a),.391*r,.437*r,.297*r,0,a,roll);
    b.box('copper',gold,x+.219*r*sin(a),y,z+.219*r*cos(a),.076*r,.442*r,.313*r,0,a,roll);
  };
}

// The trim and gifts stay inside the original edging, leaving the snowman
// and the two toy chests on the outside accessible from the street.
export function treeBase(b,kit){
  if(solstice&&kit.mats.lacquer){
    const mat=kit.mats.lacquer,prepare=mat.onBeforeCompile;
    mat.onBeforeCompile=function(shader,renderer){
      prepare.call(this,shader,renderer);
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float lacquerEdge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.5);
        outgoingLight+=vec3(1.64,.872,.252)*lacquerEdge*(.54+.46*normal.y);
        outgoingLight+=vec3(.264,.136,.037)*foil;
        #include <opaque_fragment>`);
    };
  }
  const rng=seeded(1948),tie=bows(kit),flake=carving();
  const count=18,span=2*6.34*Math.tan(pi/count);
  for(let j=0;j<count;j++){
    const a=tau*(j+.5)/count,x=sin(a),z=cos(a);
    b.box('wood',0xb57044,x*6.286,.378,z*6.286,span,.711,.371,0,a);
    for(const y of [.123,.691])b.box('wood',0x884321,x*6.451,y,z*6.451,span,.064,.092,0,a);
    b.ball('snow',0xfffcf9,x*6.312,.722,z*6.312,span*.625,.143+rng()*.066,.291,0,a);
    b.put(flake,'wood',cream,x*6.514,.403,z*6.514,.279,.279,.329,0,a);
    for(const s of [-1,1]){
      const u=.543*s;
      b.box('wood',cream,x*6.499+z*u,.401,z*6.499-x*u,.478,.037,.033,0,a);
      for(const l of [-1,1])b.box('wood',cream,x*6.5+z*u,.401+l*.061,z*6.5-x*u,.182,.043,.036,0,a,l*s*.746);
      b.dot('copper',gold,x*6.507+z*.828*s,.402,z*6.507-x*.828*s,.053,.053,.034);
    }
    const d=a-pi/count,s=sin(d),t=cos(d);
    b.box('post',0x9f5934,s*6.404,.461,t*6.404,.444,.853,.454,0,d);
    b.put('pole','copper',gold,s*6.404,.892,t*6.404,.267,.082,.267);
    b.ball('snow',0xffffff,s*6.404,.94,t*6.404,.283,.19,.268,0,d);
    tie(b,s*6.688,.777,t*6.688,.427,d,rng()*.142-.071);
    b.ball('snow',0xfffcfe,x*5.037,.084,z*5.037,1.38,.57,1.305,0,a);
  }
  for(let j=0;j<32;j++){
    const front=j<20,a=tau*(front?j/20:(j-19.47)/12)+.033*rng();
    const r=front?5.452:4.047,w=(front?.684:.89)+.563*rng(),h=(front?.637:.91)+.697*rng();
    const color=[0xc22526,0x125845,0xffefd4,0x932039,0xfbcd74,0x164a37,0xb61321][j%7];
    wrap(b,j,a,.431+.5*h,w,h,r,color,j%4===2?red:gold);
  }
  return {tie,flake};
}

// Small enamel holly pins and brass pinecones share the ornament batch.
// Attach each pin to a fork above the cable, away from the larger bows.
function sprig(p,point,start,end,scale,cone){
  const u=start.a+.253*(end.a-start.a),r=.74*start.r+.26*end.r;
  const y=.74*start.h+.26*end.h;
  const stem=point(u,.823*r,y+.135);
  const pin=point(u,(cone?1.031:.983)*r,y+(cone?.078:.142));
  const a=Math.atan2(pin.x,pin.z);
  const local=(x,h,z)=>[pin.x+scale*(x*cos(a)+z*sin(a)),pin.y+scale*h,pin.z+scale*(z*cos(a)-x*sin(a))];
  const bead=(color,x,h,z,w,b,d,roll=0)=>p.dot('copper',color,...local(x,h,z),w*scale,b*scale,d*scale,0,a,roll);
  p.stick('copper',0x8c6437,stem.toArray(),pin.toArray(),.017);
  if(cone){
    bead(0x632d16,0,-.225,0,.155,.272,.155);
    for(let j=0;j<4;j++)for(let k=0;k<4;k++){
      const t=(k+.5*j)*pi/2,rad=[.103,.147,.125,.068][j];
      bead(j%2?0xb7682b:0x935325,rad*sin(t),-.101-j*.112,rad*cos(t),.109,.102,.098);
      if(!(k%2))bead(0xffe1ac,1.36*rad*sin(t),-.04-j*.112,1.36*rad*cos(t),.071,.048,.072);
    }
  }else{
    for(const s of [-1,1]){
      bead(0x1b5639,s*.282,.088,-.014,.327,.115,.08,.391*s);
      bead(0x15533f,s*.233,-.124,.018,.281,.104,.075,-.673*s);
      bead(0xf8fbff,s*.337,.191,.01,.195,.052,.082,.38*s);
      bead(0xc01521,s*.125,-.035,.108,.14,.136,.135);
    }
    bead(0xe41b21,0,.148,.126,.134,.132,.138);
    bead(0xfff7fc,0,.251,.136,.107,.049,.106);
  }
}

// Carry the hook out on the branch itself. The final few centimetres of
// brass remain visible beneath the paired sprays at its end.
function hanger(p,anchor,hook,yaw,scale){
  const length=Math.hypot(hook.x-anchor.x,hook.z-anchor.z);
  const sn=sin(yaw),cs=cos(yaw);
  const top=hook.y+.133*scale;
  p.stick('copper',0x61422a,anchor.toArray(),[hook.x,top,hook.z],.033*scale);
  p.stick('copper',gold,[hook.x,top,hook.z],[hook.x,hook.y-.022,hook.z],.018);
  for(let i=0;i<4;i++){
    const t=(i+.38)/4,d=length*t;
    const y=anchor.y+(top-anchor.y)*t;
    for(const side of [-1,1]){
      const spread=side*(.112-.06*t)*scale;
      const x=anchor.x+d*sn+spread*cs,z=anchor.z+d*cs-spread*sn;
      p.dot('felt',i%2?0x256049:0x1d4d3c,x,y,z,.126*scale,.098*scale,
        (.312-.125*t)*scale,.298,yaw+side*(.65-.33*t));
    }
    if(i<3)p.dot('snow',0xe7efff,anchor.x+d*sn,y+.093*scale,anchor.z+d*cs,
      (.253-.081*t)*scale,(.145-.045*t)*scale,.285*scale,.133,yaw);
  }
}

export function strandOnTree(p,tree,j,matrix,ornament,centers,trim){
  const cord=[],scale=1-.074*j,n=[7,7,6,6,5,4][j];
  // Stagger the larger pieces rather than repeating a stripe on each tier.
  const pattern=['cgrfgrcrgfr','fgbrcgrcbrg','rgbcrgfgcgb','fgrgcfbrcgr','rbgcrfgbrcg','rbrgfrcrgfg'][j];
  const point=(a,r,y)=>new T.Vector3(r*sin(a),y,r*cos(a)).applyMatrix4(matrix);
  for(let i=0;i<arms;i++){
    const {a,r,h}=tipAt(i),end=tipAt(i+1),kind=pattern[i];
    if(solstice&&j<5&&kind!=='b'&&(i+j)%2===0)
      sprig(p,point,{a,r,h},end,scale,(i+3*j)%4===2);
    const anchor=point(a,r*(solstice?.89:.968),h+.015),hook=point(a,r*1.042,h-.012);
    if(solstice){
      const clearance=1.063+(kind==='r'||kind==='g'?.282:.169)/Math.hypot(hook.x,hook.z);
      hook.x*=clearance;hook.z*=clearance;hook.y+=.092*scale;
    }
    const {x,y,z}=hook,yaw=Math.atan2(x,z);
    const size=(kind==='g'?.298:.413)*scale;
    const length=((solstice?.212:.308)+.066*sin(2*i+4*j))*scale;
    if(solstice)hanger(p,anchor,hook,yaw,scale);
    else p.stick('copper',gold,anchor.toArray(),[x,y-.022,z],.018);
    if(kind==='b'){
      trim.tie(p,x,y+.024,z,(solstice?.988:.866)*scale,yaw,.19*sin(j+2*i));
    }else{
      p.stick('copper',gold,[x,y,z],[x,y-length,z],.015);
      if(kind==='f'){
        p.put(trim.flake,'wood',cream,x,y-length-size,z,size,size,size,0,yaw,.085);
        p.dot('copper',gold,x+.055*sin(yaw),y-length-size,z+.055*cos(yaw),.054,.054,.048);
      }else if(kind==='c'){
        const q=1.17*scale;
        p.put(peppermint,'sugar',0xffffff,x+.245*q*cos(yaw),y-length-.298*q,z-.245*q*sin(yaw),q,q,q,0,yaw,.327);
      }else ornament(p,+(kind==='g'),j,x,y-length,z,size,length,yaw);
    }
    const sag=.51*scale;
    for(let k=0;k<n;k++){
      const t=k/n,u=a+(end.a-a)*t,wave=4*t*(1-t);
      const w=point(u,(r+(end.r-r)*t)*(1.042-.019*wave),h+(end.h-h)*t-.012);
      w.y-=sag*wave;cord.push(w.clone());
      if(!k)continue;
      const radius=(k%2?.069:.096)*scale;
      w.y-=radius*1.66;
      p.put('pole','copper',gold,w.x,w.y+radius*1.14,w.z,radius*.547,radius*1.18,radius*.547);
      p.dot('plain',0xffcf75,w.x,w.y,w.z,radius,1.15*radius,radius);
      centers.push(w);
    }
  }
  const wire=new T.TubeGeometry(new T.CatmullRomCurve3(cord,true),cord.length*2,.021*scale,5,true);
  p.put(wire,'copper',gold,0,0,0,1,1,1);
  tree.userData.candles??=[];
  tree.userData.candles[j]=centers;
}

export function spruceDress(scene,lights){
  const tree=scene.getObjectByName('plaza-star-fir');
  for(const [j,centers] of tree.userData.candles.entries()){
    for(const [i,v] of centers.entries()){
      lights.push([v.x,v.y,v.z,(1-j*.067)*(i%3?.654:.899),i%4?0xffbd48:0xff9427,20+j,.69,i%3?.32:1.24]);
    }
  }
  for(let i=0;i<5;i++){
    const a=tau*i/5;
    lights.push([.818*sin(a),17.28+.818*cos(a),.152,1.032,0xffdb7a,26,.277,1.89]);
  }
  lights.push([0,17.28,.22,5.88,0xffb732,26,.173,9.12]);
  return {tree,update(){}};
}
