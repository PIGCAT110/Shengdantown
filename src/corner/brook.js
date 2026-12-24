import * as T from 'three';
import {group,workshop,seeded,turned} from './craft.js';
import {bough} from './grove.js';

// The south-east footbridge in town.js goes from (77,79) to (86,93).
const len=Math.hypot(9,14),yaw=Math.atan2(9,14),half=len/2;
const post=2.32,snow=0xf4f7ff,brass=0xe1a457,dark=0x61382c;
const sides=[-1,1],trees=[[89,88,5.5],[91,90,7.9],[93,86,6.6],[96,82,9.3],
  [74,93,7.4],[71,98,9.3],[72,89,5.2],[73,80,6.1],[85,76,5.5]];
export const brookSolids=trees.map(([x,z])=>({x,z,w:.52,d:.52,kind:'cedar'}));
// The collision solver uses axis-aligned boxes. Short sections keep the
// diagonal rails tight to the timber without blocking the player's lane.
for(const s of sides)for(let j=0;j<26;j++){
  const x=post*s,z=len*((j+.5)/26-.5);
  brookSolids.push({x:81.5+(14*x+9*z)/len,z:86+(14*z-9*x)/len,w:.54,d:.72,kind:'railings'});
}

function crossing(root,kit,rng){
  const span=group(root,81.5,0,86,yaw),b=workshop(span,kit,false,true);
  const light=new T.SpriteMaterial({map:kit.radial,color:0xffad52,blending:T.AdditiveBlending,depthWrite:false,opacity:.49});
  const shades=[0xab6541,0xb8784c,0xca8654,0xb36f4a];
  for(let i=0;i<46;i++){
    const z=(i+.5)*len/46-half;
    b.cube('wood',shades[Math.floor(rng()*4)],0,.044,z,5,.028,len/46-.011);
    for(const s of sides)b.dot('copper',0x935434,s*1.89,.058,z,.022,.006,.022);
  }
  const lanternTop=turned([[0,0],[.32,.01],[.305,.06],[.125,.175],[.07,.23],[0,.24]],16);
  for(const s of sides){
    const x=s*post;
    for(const y of [.24,.985])b.cube('wood',dark,x,y,0,.164,.115,len,0,0,0);
    b.box('snow',snow,x,1.086,0,.216,.11,len);
    for(let j=0;j<=6;j++){
      const z=(j/6-.5)*(len-.3),lit=j%3===0;
      b.put('pole','post',0x87452a,x,.625,z,.147,1.245,.147);
      for(const y of [.194,1.195])b.put('pole','copper',brass,x,y,z,.164,.065,.164);
      if(lit){
        b.put('pole','post',dark,x,1.43,z,.112,.455,.112);
        b.put('pole','copper',brass,x,1.65,z,.237,.104,.237);
        b.put('pole','glow',0xffbd65,x,1.945,z,.173,.5,.173);
        for(const u of sides)for(const v of sides)
          b.cube('enamel',dark,x+.13*u,1.945,z+.13*v,.028,.508,.028);
        b.put(lanternTop,'copper',brass,x,2.19,z,1,1,1);
        b.ball('snow',snow,x,2.336,z,.298,.137,.292);
        const halo=new T.Sprite(light);
        halo.position.set(x,1.944,z);halo.scale.setScalar(1.47);span.add(halo);
      }else b.ball('snow',snow,x,1.274,z,.208,.123,.201);
      b.ball('snow',snow,x,.074,z,.32,.113,.84);
      if(j===6)continue;
      for(const m of sides)b.cube('post',0x995135,x+.04*m,.606,z+(len-.3)/12,.077,.077,2.54,m*.273);
      for(let k=0;k<9;k++){
        const a=(k+.5)/9,q=z+a*(len-.3)/6;
        const y=.954-.24*Math.sin(a*Math.PI);
        b.dot('felt',0x285042,x-.085*s,y,q,.12,.104,.189);
        if(k%2)b.dot('glow',0xffb344,x-.181*s,y-.074,q,.05,.067,.05);
        else b.dot('enamel',0xe92635,x-.173*s,y+.008,q,.065,.068,.066);
      }
    }
  }
  b.finish();
}

export function brook(scene,kit){
  const root=group(scene),rng=seeded(4081);
  crossing(root,kit,rng);
  const b=workshop(root,kit,true,true);
  // Catch the sky in the open channels. Narrow glints over the surface
  // share the lamp palette, without rendering a second reflection pass.
  const water=new T.MeshStandardMaterial({color:0x699fc2,metalness:.39,roughness:.27,
    envMap:kit.metalSky,envMapIntensity:.42});
  const channel=[[100,65],[80,84],[79,97],[98,128]];
  const strip=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  for(let i=1;i<channel.length;i++){
    const [x,z]=channel[i-1],[u,v]=channel[i],angle=Math.atan2(u-x,v-z);
    const surface=new T.Mesh(strip,water);
    surface.rotation.y=angle;surface.position.set((x+u)/2,.018+.00085*i,(z+v)/2);
    surface.scale.set(9.96,1,Math.hypot(u-x,v-z));surface.receiveShadow=true;root.add(surface);
    const c=Math.cos(angle),s=Math.sin(angle);
    for(const side of sides)for(let j=0;j<22;j++){
      const f=(j+rng())/22,r=side*(4.84+rng()*.71);
      const px=x+(u-x)*f+r*c,pz=z+(v-z)*f-r*s;
      const ax=(14*(px-81.5)-9*(pz-86))/len;
      if(Math.abs(ax)<2.98||Math.abs(Math.hypot(px,pz)-132)<2.4)continue;
      const size=.21+rng()*.51;
      b.dot('plain',0x727c8c,px,.021,pz,size,.43*size,size*1.32,0,angle);
      b.dot('snow',snow,px,.3*size,pz,size*1.08,size*.39,size*1.39,0,angle);
      for(let k=0;k<4;k++){
        const h=.19+rng()*.45,tx=px-side*c*.62+rng()*.26,tz=pz+side*s*.62;
        const tilt=(rng()-.5)*.65;
        b.cube('plain',0xb08752,tx,h*.5,tz,.016,h,.018,0,0,tilt);
        if(k===0)b.dot('plain',0x7a4d2d,tx-h*.5*Math.sin(tilt),h,tz,.032,.092,.032,0,0,tilt);
      }
    }
    for(let j=0;j<78;j++){
      const f=rng(),r=(rng()-.5)*8.4;
      b.put('disk','spill',j%7?0xbfecff:0xffcd78,x+(u-x)*f+r*c,.024,z+(v-z)*f-r*s,.33+rng()*2.55,1,.08+rng()*.17,0,yaw);
    }
  }
  const crown=turned([[0,0],[.91,.008],[1,.085],[.67,.278],[0,1]],39);
  const pos=crown.attributes.position;
  for(let i=0;i<pos.count;i++){
    const {spread,sag}=bough(Math.floor(i/5)*Math.PI*2/39);
    const w=1+(spread-1)*1.26;
    const y=pos.getY(i);
    pos.setXYZ(i,pos.getX(i)*w,y+sag*(1-y),pos.getZ(i)*w);
  }
  crown.computeVertexNormals();
  function pine(x,z,h){
    b.put('pole','post',dark,x,h*.16,z,h*.032,h*.34,h*.032);
    b.dot('snow',snow,x,.047,z,h*.183,h*.057,h*.18);
    for(let i=0;i<5;i++){
      const y=h*(.127+i*.14),r=h*(.242-i*.034),a=rng()*6.28;
      b.put(crown,'plain',i%2?0x254947:0x325551,x,y,z,r,h*.365,r,0,a);
      b.put(crown,'snow',snow,x,y+h*.041,z,r*.986,h*.364,r*.986,0,a);
    }
  }
  for(const tree of trees)pine(...tree);
  for(let i=0;i<22;i++){
    const a=.483+i*.028+rng()*.013,r=138+rng()*6;
    if(a>.592&&a<.686)continue;
    pine(Math.sin(a)*r,Math.cos(a)*r,3.9+rng()*6.3);
  }
  b.finish();
  function update(view,clock,light,low){
    const p=view.camera.position;
    root.visible=(p.x-81.5)**2+(p.z-86)**2<70**2;
    if(root.visible)water.envMapIntensity=(low?.22:.39+.032*Math.sin((view.reduce?0:clock)*1.26))*(1-.21*light);
  }
  return update;
}
