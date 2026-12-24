import * as T from 'three';
import {paint,pi,tau} from '../corner/craft.js';
import {noel} from './enabled.js';

const {sin,cos}=Math;
const copper=0xfac478,red=0xc22531,cream=0xffedce;
const narrow=new T.TorusGeometry(1,.124,7,30);

// The stripe follows arc length, so its pitch remains constant around
// the hooked end. Instanced sugar sticks share a single ceramic surface.
function bend(){
  const points=[new T.Vector3(0,-.47,0),new T.Vector3(0,.074,0),new T.Vector3(0,.257,0)];
  for(let i=1;i<=12;i++)points.push(new T.Vector3(.135*(cos(pi*i/12)-1),.257+.146*sin(pi*i/12),0));
  points.push(new T.Vector3(-.27,.186,0));
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(points),86,.042,14);
  const c=new T.Color(),uv=g.attributes.uv,colors=[];
  for(let i=0;i<uv.count;i++){
    c.set((uv.getX(i)*9+uv.getY(i))%1<.462?red:cream);
    colors.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return g;
}
export const peppermint=bend();

export function paper(kit){
  const foil=paint(256,g=>{
    g.fillStyle='#ece6de';g.fillRect(0,0,256,256);
    g.fillStyle='#beb396';g.strokeStyle='#fffef5';g.lineWidth=3;
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      g.save();g.translate(32+i*64,32+j*64);
      if((i+j)%2===0){
        g.beginPath();
        for(let s=0;s<6;s++){
          g.rotate(tau/6);g.moveTo(0,0);g.lineTo(0,-23);
          g.moveTo(-7,-16);g.lineTo(0,-9);g.lineTo(7,-16);
        }
        g.stroke();
      }else{
        g.rotate(pi/4);g.fillRect(-7,-7,14,14);g.fillStyle='#fff';g.fillRect(-4,-4,8,8);
      }
      g.restore();
    }
  });
  foil.repeat.set(1.43,1.39);foil.anisotropy=4;
  kit.mats.paper=new T.MeshStandardMaterial({map:foil,roughness:.526,metalness:.07});
  kit.mats.paper.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      vec3 printInk=texture2D(map,vMapUv).rgb;
      float mark=smoothstep(.911,1.,printInk.r);
      diffuseColor.rgb=mix(diffuseColor.rgb*printInk,vec3(1.03,.754,.366),mark*.74);
    `);
  };
  kit.mats.sugar=kit.mats.enamel.clone();kit.mats.sugar.vertexColors=true;
}

// Painted baubles share one gilding mask. Mipmaps soften tiny brush marks
// across the square. Reflections are passive, independent of the six cues.
export function baubles(kit){
  const filigree=paint(512,g=>{
    g.fillStyle='#000';g.fillRect(0,0,512,512);
    if(noel){
      g.strokeStyle=g.fillStyle='white';g.lineWidth=14;g.lineCap='round';
      for(const s of [-1,1]){
        g.fillRect(0,256+s*129,512,7);g.fillRect(0,256+s*142,512,3);
      }
      for(let i=0;i<3;i++){
        g.save();g.translate((i+.75)*512/3,256);g.scale(.53,1);
        for(let j=0;j<6;j++){
          g.beginPath();g.moveTo(0,0);g.lineTo(0,-97);
          for(const y of [37,59]){
            g.moveTo(-21,-y-18);g.lineTo(0,-y);g.lineTo(21,-y-18);
          }
          g.stroke();g.beginPath();g.arc(0,-99,8,0,tau);g.fill();
          g.rotate(tau/6);
        }
        g.restore();
        for(let j=-1;j<=1;j++){
          g.beginPath();g.ellipse((i+.25)*512/3,256+j*24,4,9,0,0,tau);g.fill();
        }
      }
      return;
    }
    g.strokeStyle=g.fillStyle='#fff';g.lineWidth=3.3;g.lineCap='round';
    for(const s of [-1,1]){
      g.fillRect(0,256+s*67,512,5);g.fillRect(0,256+s*78,512,2);
      g.beginPath();
      for(let x=0;x<=512;x++){
        const y=256+s*(50+11*cos(x*tau/64));
        if(x===0)g.moveTo(x,y);else g.lineTo(x,y);
      }
      g.stroke();
    }
    for(let k=0;k<8;k++){
      g.save();g.translate(k*64+32,256);g.scale(.53,1);
      for(let j=0;j<6;j++){
        g.rotate(tau/6);
        g.beginPath();g.moveTo(0,0);g.lineTo(0,-33);g.moveTo(-9,-25);g.lineTo(0,-16);g.lineTo(9,-25);
        g.stroke();
      }
      g.restore();
      for(let j=-1;j<=1;j++){
        g.beginPath();g.ellipse(k*64,256+18*j,j?1.6:3,j?3:6,0,0,tau);g.fill();
      }
    }
  },false);
  const mat=kit.mats.lacquer=kit.mats.enamel.clone();
  mat.map=filigree;mat.roughness=.189;mat.metalness=.36;mat.envMapIntensity=.96;
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      float foil=texture2D(map,vMapUv).r;
      ${noel?'foil=smoothstep(.075,.375,foil);':''}
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.12,.778,.387),foil);
    `).replace('#include <opaque_fragment>',`
      float rim=1.-max(0.,dot(normal,normalize(vViewPosition)));
      outgoingLight+=vec3(.058,.042,.033)*foil+vec3(.14,.078,.05)*pow(rim,3.);
      ${noel?'outgoingLight+=vec3(.68,.445,.192)*foil;':''}
      #include <opaque_fragment>`);
  };
  const hat=new T.LatheGeometry([[.202,-.04],[.261,0],[.247,.043],[.203,.066],
    [.204,.166],[.224,.174],[.223,.205],[.141,.217],[.09,.24],[0,.242]].map(p=>new T.Vector2(...p)),30);
  const pos=hat.attributes.position;
  for(let i=0;i<pos.count;i++){
    const f=1+.057*sin(10*Math.atan2(pos.getX(i),pos.getZ(i)));
    pos.setXYZ(i,pos.getX(i)*f,pos.getY(i),pos.getZ(i)*f);
  }
  hat.computeVertexNormals();
  const bubble=new T.SphereGeometry(1,32,21),loop=new T.TorusGeometry(.112,.022,6,18);
  const palette=[0xb51225,0xffac35,0x126c60,0xeb3033,0xffebbc,0x94152f,0xffb93d];
  return (b,i,j,x,y,z,r,length,a)=>{
    const key=i+j*2;
    if(noel)b.put(bubble,'lacquer',i%2?0xf4a331:0xc31021,x,y-r,z,r,r,r,.14,a);
    else b.put(bubble,'lacquer',palette[key%palette.length],x,y-r,z,r,r,r,0,a+key*.36);
    b.put(hat,'copper',copper,x,y-.018*r,z,r,r,r,0,a);
    b.put(loop,'copper',copper,x,y+.31*r,z,r,r,r,0,a);
    if(!noel&&j<3&&i%3===1){
      const u=x+.21*cos(a),v=z-.21*sin(a),h=y+.32*length;
      b.put(peppermint,'sugar',0xffffff,u,h-.235,v,.59,.636,.59,.1,a,.37);
      b.stick('copper',copper,[u-.12*cos(a),h,v+.12*sin(a)],[x,y+length,z],.006);
    }
  };
}

// Bottom and lid, tied under the base. A small angled card hangs in front
// of the bow, with a wax bead. All details are local to the existing gifts.
export function wrap(b,j,a,y,w,h,r,color,ribbon){
  const x=sin(a),z=cos(a),rt=j%2?copper:cream;
  const P=(u,v,l)=>[r*x+z*u+x*l,y+v,r*z-x*u+z*l];
  const box=(mat,c,u,v,l,sw,sh,sd,roll=0)=>b.box(mat,c,...P(u,v,l),sw,sh,sd,0,a,roll);
  box('paper',color,0,0,0,w,h,w);
  box('paper',color,0,h*.436,0,1.075*w,h*.164,1.075*w);
  box('copper',rt,0,h*.377,0,1.086*w,.023,1.086*w);
  box('felt',ribbon,0,0,0,w*.152,h*1.055,1.089*w);
  box('felt',ribbon,0,0,0,w*1.089,h*1.055,w*.153);
  for(const s of [-1,1]){
    box('copper',rt,s*w*.061,0,0,.012,h*1.059,1.095*w);
    box('copper',rt,0,0,s*w*.061,1.095*w,h*1.059,.012);
    b.put(narrow,'felt',ribbon,...P(w*.149*s,h*.527+w*.069,0),w*.161,w*.071,w*.298,.028,a+s*.13,s*.419);
    b.put(narrow,'copper',rt,...P(w*.149*s,h*.527+w*.069,w*.029),w*.161,w*.071,w*.083,.028,a+s*.13,s*.419);
  }
  b.dot('copper',copper,...P(0,h*.555,0),.064,.058,.068,0,a);
  const u=w*.163;
  box('felt',cream,u,h*.217,w*.559,w*.179,h*.238,.017,-.356);
  b.dot('enamel',red,...P(u,h*.248,w*.574),.034,.035,.014,0,a);
  b.stick('leather',0x975737,P(0,h*.513,w*.491),P(u,h*.249,w*.576),.006);
  if(j%2===0&&(!noel||j%8===0)){
    b.put(peppermint,'sugar',0xffffff,...P(-w*.388,h*.411,-w*.426),w*.81,w*.813,w*.811,.123,a,-.429);
    b.dot('snow',0xfbfaff,...P(w*.367,h*.518,w*.392),.16*w,.051,.135*w);
  }
}
