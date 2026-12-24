import * as T from 'three';
import {paint,pi,tau,seeded} from './craft.js';
import {noel} from '../advent/enabled.js';
import {caseGlass,pantry} from '../noel/facade-glass.js';

// Cross-sections have a short underside tucked into the supporting timber,
// a rounded overhang and one continuous, gently drifting ridge of snow.
export function cushion(steps,rounded,depthSteps=14,sections=2){
  const positions=[],uv=[],index=[];
  const keys=rounded?
    [[.02,-.34],[.77,-.32],[.96,-.24],[1,-.08],[.98,.12],[.87,.32],[.59,.46],[0,.52],[-.59,.46],[-.87,.32],[-.98,.12],[-1,-.08],[-.96,-.24],[-.77,-.32],[-.02,-.34]]:
    [[0,-.3],[.9,-.32],[.98,-.29],[1,-.03],[.991,.19],[.956,.4],[.92,.48],[.57,.52],[.23,.56],[0,.55],[-.23,.52],[-.57,.55],[-.92,.49],[-.956,.42],[-.991,.19],[-1,-.03],[-.98,-.28],[-.9,-.32],[0,-.3]];
  const profile=new T.CatmullRomCurve3(keys.map(([x,y])=>new T.Vector3(x,y,0)))
    .getPoints((keys.length-1)*sections).map(p=>[p.x,p.y]);
  const n=profile.length;
  for(let i=0;i<=steps;i++){
    // A cosine distribution resolves the rolled ends without inflating
    // the triangle count on the flatter middle of a snow ledge.
    const t=-Math.cos(Math.PI*i/steps);
    const edge=Math.min(1,(1-Math.abs(t))*(rounded?9:depthSteps));
    const swell=.87+.12*Math.sin(t*6+.2)+.04*Math.cos(18*t);
    const radius=Math.sqrt(1-(1-edge)**2);
    for(let j=0;j<n;j++){
      const [z,h]=profile[j];
      const flow=.115*Math.cos(11*t+z)+.069*Math.sin(23*t+2*z)+.069*Math.sin(t*5+z*2);
      positions.push(t*.5,(h*swell+flow)*radius,(.50+.011*Math.sin(18*t+z))*z*radius);
      uv.push(i/steps,j/(n-1));
      if(i&&j){
        const a=i*n+j;
        index.push(a-n-1,a-1,a,a-n-1,a,a-n);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
  g.type='DriftGeometry';return g;
}
export const cap=cushion(38,true),blanket=cushion(48,false),bellSnow=cushion(78,false,7);

// Build a shallow round-top window in the XY plane. Negative values describe
// trim boards and glass that sit behind the facade's foremost rim.
function arch(){
  const s=new T.Shape();
  s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(.5,.14);
  s.bezierCurveTo(.5,.36,.29,.5,0,.5);s.bezierCurveTo(-.29,.5,-.5,.36,-.5,.14);s.closePath();
  const geo=new T.ShapeGeometry(s,8),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+.5,uv.getY(i)+.5);
  return geo;
}
const curve=arch();
export function joinery(kit,street){
  const grain=seeded(503);
  // Subtle edge shadows under each course provide depth without hundreds
  // of separate boards per house. End grain and actual posts stay geometric.
  const siding=paint(1024,(g,n)=>{
    for(let row=0;row<16;row++){
      const y=row*64,c=g.createLinearGradient(0,y,0,y+64);
      for(const [t,k] of [[0,'#8e7161'],[.026,'#c29f80'],[.08,'#eee4cf'],[.82,'#fff6e8'],[.93,'#fffbee'],[1,'#a78c81']])c.addColorStop(t,k);
      g.fillStyle=c;g.fillRect(0,y,n,64);
      g.fillStyle='rgba(96,60,36,'+grain()*.078+')';g.fillRect(0,y,n,64);
      for(let j=0;j<26;j++){
        const v=grain()*58+y+3;
        g.beginPath();
        for(let i=0;i<=n;i+=8)g.lineTo(i,v+Math.sin(i*.027+v)*.65+Math.sin(i*.011+v*.046)*2);
        g.strokeStyle=j%3?'#6c371412':'#ffffff3d';g.lineWidth=.6+grain()*1.4;g.stroke();
      }
    }
    const edge=g.createLinearGradient(0,0,0,n);
    for(const [t,c] of [[0,'#48150889'],[.21,'#5a2a080d'],[.6,'#813e1100'],[1,'#49232059']])edge.addColorStop(t,c);
    g.fillStyle=edge;g.fillRect(0,0,n,n);
  });
  kit.mats.siding=new T.MeshStandardMaterial({map:siding,bumpMap:siding,bumpScale:.003,roughness:.81});
  // Silhouettes sit behind a lit veil and real projecting frames. The baked
  // luminance profiles keep distant window light distinct from the wall.
  function lightbox(shop=false){
    const texture=paint(256,(g,n)=>{
      const c=g.createLinearGradient(0,0,0,n);
      for(const [p,s] of [[0,'#7a2b16'],[.16,'#eb6818'],[.47,'#ffb434'],[.74,'#ffda74'],[1,'#ffab2c']])c.addColorStop(p,s);
      g.fillStyle=c;g.fillRect(0,0,n,n);
      const wash=g.createRadialGradient(130,142,10,130,142,134);
      wash.addColorStop(0,'#fffacdca');wash.addColorStop(.63,'#ffe59767');wash.addColorStop(1,'#aa4c1e3b');
      g.fillStyle=wash;g.fillRect(0,0,n,n);
      if(noel&&shop)pantry(g,n);
      else if(shop){
        g.fillStyle='#df7b1f83';g.fillRect(126,8,4,44);
        g.beginPath();g.arc(128,56,22,pi,2*pi);g.fill();
        g.fillStyle='#fff8e8';g.beginPath();g.arc(128,57,7,0,tau);g.fill();
      }else{
        for(const side of [0,1]){
          g.save();if(side){g.translate(n,0);g.scale(-1,1);}
          g.fillStyle='#de6929aa';g.beginPath();g.moveTo(0,0);g.lineTo(69,0);
          g.quadraticCurveTo(78,73,32,152);g.lineTo(54,256);g.lineTo(0,256);g.fill();
          for(let j=0;j<6;j++){
            g.beginPath();g.moveTo(16+j*9,0);g.quadraticCurveTo(37+j*6,81,10+j*4,152);
            g.lineTo(23+j*6,256);g.strokeStyle='#ffb455a3';g.lineWidth=5;g.stroke();
          }
          g.restore();
        }
        g.fillStyle='#a3402090';g.fillRect(0,n-16,n,16);
        for(const [x,r] of [[48,22],[149,16],[187,15]]){
          g.beginPath();g.ellipse(x,n-18,r,r*1.1,0,0,tau);g.fill();
          g.fillRect(x-r*.49,n-18-r*1.36,r*.98,r*.7);
        }
      }
      g.fillStyle='#fff4bb20';g.beginPath();g.moveTo(0,0);g.lineTo(n*.75,0);g.lineTo(0,n*.71);g.fill();
    });
    texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;
    return new T.MeshBasicMaterial({map:texture});
  }
  kit.mats.parlour=lightbox();kit.mats.display=lightbox(true);
  const glazing=noel?new T.PlaneGeometry():null;
  if(noel)kit.mats.pastryGlass=caseGlass();
  const lens=paint(128,(g,n)=>{
    const pool=g.createRadialGradient(64,70,4,64,67,84);
    for(const [t,c] of [[0,'#ffffee'],[.26,'#fff6b5'],[.56,'#ffca61'],[.88,'#ed7722'],[1,'#ba4615']])pool.addColorStop(t,c);
    g.fillStyle=pool;g.fillRect(0,0,n,n);
  });
  lens.repeat.set(4,1);
  kit.mats.kerosene=new T.MeshBasicMaterial({map:lens,color:new T.Color(3.67,2.72,1.97)});
  kit.mats.parlour.color.setRGB(1.72,1.42,1.01);
  kit.mats.display.color.setRGB(1.953,1.57,1.23);
  const timber=0x965735;
  return function pane(x,y,z,w,h,yaw=0,kind='plain'){
    const portal=kind==='arched',shop=kind==='shop',fine=kind==='fine'||shop;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const item=(geo,mat,color,dx,dy,dz,sx,sy,sz)=>street.put(geo,mat,color,x+dx*c+dz*s,
      y+dy,z-dx*s+dz*c,sx,sy,sz,0,yaw);
    const bar=(m,a,b,d,u,v,p)=>item('cube',m,timber,a,b,d,u,v,p);
    if(portal){
      item(curve,'post',0x673822,0,0,0,w+.29,h+.29,1);
      item(curve,'post',0xbf7741,0,0,.019,w+.13,h+.13,1);
      item(curve,'parlour',0xffffff,0,0,.045,w,h,1);
    }else{
      item('cube','wood',0x66301e,0,0,-.022,w+.224,h+.208,.15);
      item('cube',shop?'display':'parlour',0xffffff,0,0,.057,w,h,.032);
      if(noel&&shop)item(glazing,'pastryGlass',0xffffff,0,0,.523,w,h,1);
      bar('wood',0,h*.5+.038,.109,w+.25,.12,.147);
      for(const f of [-1,1])bar('post',f*(w*.5+.045),0,.095,.103,h+.07,.137);
      if(fine&&!shop)item(cap,'snow',0xf9fcff,0,h*.5+.134,.095,w+.36,.171,.291);
    }
    for(const q of (fine?[-1,1]:[0]))bar('post',q*w*.166,0,.092,.057,h,.064);
    bar('wood',0,h*.107,.111,w,.067,.076);
    if(fine)bar('wood',0,-h*.211,.111,w,.065,.073);
    bar('wood',0,-h*.5-.074,.103,w+.368,.145,.302);
    if(!shop)item('cube','wood',0xd89855,0,-h*.5-.014,.134,w+.4,.044,.34);
  };
}
