import * as T from 'three';
import {group,seeded,turned,workshop,pi,tau} from '../corner/craft.js';
import {bough} from '../corner/grove.js';
import {noel} from './enabled.js';
import {spruceDress} from '../noel/spruce-trim.js';
import {rack} from '../corner/score.js';
import {buildings,fixtures,wings} from '../world.js';
import {cabin} from '../visit/layout.js';
import {arrival} from '../eve/lights.js';
import {winterStreet,snowbank} from './street.js';
import {dressPosts} from '../noel/lantern.js';
import {bow,ring,needles,star,sprig,ribbon,loop,sprinkles,berry,honey,holly} from './trim.js';
import {lightBeads,chimneys} from './lights.js';
import {lowHolly} from '../noel/holly.js';

const {sin,cos}=Math;
const gold=0xffcf85,snow=0xfffcfa,evergreen=0x174536;
const drop=turned([[0,-1],[.084,-.96],[.23,-.651],[.391,-.44],[.665,-.092],[.995,.021],[0,.049]],9);
const hardCandy=new T.SphereGeometry(1,13,9);
const cap=turned([[.71,0],[.97,.09],[1,.42],[.75,.45],[.64,.69],[.36,.77],[0,1]],14);
function bellTrim(parent,kit){
  const b=workshop(parent,kit,true),{x,z}=rack;
  // Cut out the stirrups, ropes and upper edge of the moving bell shells.
  for(const s of [-1,1]){
    const u=x+s*1.65;
    sprinkles(b,u,2.743,z+.163,1.18);
    bow(b,u,2.671,z+.232,.181,0,s*.12);
    for(let i=0;i<14;i++){
      const a=tau*i/14;
      b.put(needles,'balsam',i%3?holly:0x387450,u+.135*sin(a),.59+.026*cos(a*2),z+.137*cos(a),.132,.103,.092,0,a,.24);
      if(i%2===0)b.dot('enamel',berry,u+.166*sin(a),.623,z+.164*cos(a),.029,.029,.029);
    }
    for(let i=0;i<3;i++){
      const h=.695+.021*i;
      b.put('pole','copper',gold,u,h,z,.113,.007,.115);
    }
  }
  // Inlaid lozenges and two narrow fillets cut into the snow-covered beam.
  for(let i=-1;i<=1;i++){
    const u=x+i*.754;
    for(const d of [-1,1]){
      b.box('copper',gold,u+d*.164,2.722,z+.156,.183,.008,.01);
      b.dot('copper',honey,u+d*.262,2.722,z+.156,.013,.013,.009);
    }
    b.box('wood',0x793e29,u,2.722,z+.156,.097,.097,.009,0,0,.785);
    b.put(star,'gilded',gold,u,2.725,z+.164,.048,.048,.015);
  }
  b.finish();
}

function lamplight(b,detail,lights){
  const choice=fixtures.filter(l=>l.kind==='lamp');
  if(noel){
    dressPosts(b,detail,choice);
    const tower=buildings.find(h=>h.kind==='tower');
    const cue=arrival(tower);
    lights.push([tower.x,23.932,tower.z,2.12,0xffc572,cue,.56,1.51]);
    for(let i=0;i<4;i++){
      const a=i*pi*.5,depth=i%2?2.85:3.08;
      for(const u of [-2,0,2]){
        const x=tower.x+u*cos(a)+(depth+.13)*sin(a);
        const z=tower.z-u*sin(a)+(depth+.13)*cos(a);
        b.dot('copper',gold,x,15.19,z,.127,.225,.127);
        lights.push([x,15.19,z,1.56,0xffae47,cue,.394,1.08]);
      }
    }
    for(const l of choice)lights.push([l.x,3.21,l.z,1.364,0xffbd62,arrival(l),.363,1.06]);
    return;
  }
  for(const l of choice){
    const {x,z}=l;
    const yaw=x>0?-.674:.674;
    for(const y of [.156,.268,2.556,2.612]){
      const r=y<.3?.185:.11;
      b.put('pole','copper',honey,x,y,z,r,.032,r);
    }
    // A traditional evergreen collar, dressed on both faces of the lamp.
    for(const a of [yaw,yaw+pi]){
      ring(b,x+.157*sin(a),2.19,z+.157*cos(a),.336,a);
      b.put(star,'gilded',gold,x+.19*sin(a),2.195,z+.19*cos(a),.122,.122,.069,0,a);
    }
    for(const s of [-1,1]){
      b.dot('snow',snow,x+s*.133,.042,z,.256,.113,.317);
      b.put('ring','copper',honey,x+.187*s,2.742,z,.13,.094,.113,0,0,-s*.45);
    }
    lights.push([x,3.21,z,1.364,0xffbd62,arrival(l),.363,1.06]);
  }
}

function strand(b,detail,lights,a,c,slack,cue,fir=false){
  const [x,h,z]=a,dx=c[0]-x,dz=c[2]-z,dy=c[1]-h;
  const len=Math.hypot(dx,dz),n=Math.ceil(len/(fir?.286:.46)),yaw=Math.atan2(-dz,dx);
  let previous;
  for(let i=0;i<=n;i++){
    const t=i/n,u=x+dx*t,w=z+dz*t,v=h+dy*t-4*slack*t*(1-t);
    if(previous)b.stick('plain',evergreen,previous,[u,v,w],fir?.026:.014);
    previous=[u,v,w];
    if(fir){
      const turn=Math.atan2(dy-4*slack*(1-2*t),len);
      for(const j of [-1,1])detail.put(needles,'balsam',j<0?0x2d6940:0x1e5839,
        u,v,w,.331,.221,.222,j*.68,yaw,turn+j*.383);
      if(i%3===0)detail.dot('enamel',berry,u+sin(yaw)*.084,v,w+cos(yaw)*.084,.051,.051,.051);
      if(i%5===1)detail.dot('snow',snow,u,v+.126,w,.155,.051,.087,0,yaw,turn);
    }
    if(i===0||i===n)continue;
    const big=len>5&&i%7===0;
    const fall=big?.319:fir?.138:.081;
    const r=big?.16:fir?.043:.056;
    b.put('pole','plain',0x543622,u,v-fall*.5,w,.011,fall,.011);
    if(big){
      b.put(star,cue<0?'litStar':'gilded',gold,u,v-fall,w,r,r,r,0,yaw);
      b.put('pole','copper',honey,u,v-fall+.157,w,.041,.045,.031);
    }else b.put(hardCandy,cue<0?'glow':'enamel',cue<0?0xffda89:i%4?gold:berry,u,v-fall,w,r,1.27*r,r);
    lights.push([u,v-fall,w,big?1.085:fir?.434:.562,i%7===1?0xff9846:0xffc974,cue,cue<0?.487:.725,big?.967:.213]);
  }
}

function station(b,detail,lights){
  // The station canopy and the rail fence carry the everyday welcome lights.
  for(const [a,c] of [[19.47,23.15],[23.15,26.86]]){
    strand(b,detail,lights,[a,3.43,121.43],[c,3.43,121.43],.211,-1,true);
    bow(b,a,3.237,121.504,.23);
  }
  for(let i=0;i<11;i++){
    const x=26.96+1.37*i,z=120.912-i*.301;
    strand(b,detail,lights,[x,1.068,z],[x+1.37,1.068,z-.301],.212,-1,true);
    if(!(i%2))bow(b,x,1.018,z+.124,.146,.218);
  }
  for(let j=6;j<15;j++){
    const a=(16+j*1.59)/129.56,c=(16+(j+1)*1.59)/129.56;
    const post=t=>[129.47*sin(t),1.027,129.47*cos(t)];
    strand(b,detail,lights,post(a),post(c),.213,-1,true);
    if(j%2===0)bow(b,129.39*sin(a),1.024,129.39*cos(a),.15,a+pi);
  }
  for(const x of [-3.75,3.75])ring(b,x,2.052,118.413,.439,pi);
  for(const z of [80,44,30]){
    const x=z===80?-2.4:0;
    strand(b,detail,lights,[x-6.15,3.384,z],[x+6.15,3.384,z],.591,2.45,true);
  }
  for(const s of [-1,1]){
    for(const q of [-1,1]){
      const z=q<0?-17:18;
      strand(b,detail,lights,[s*6.15,3.327,z],[s*27,3.327,q*6.4],.684,1.348);
    }
    strand(b,detail,lights,[0,4.067,85.27],[s*4.07,4.323,85.27],.329,-1,true);
    bow(b,s*5.48,3.968,85.401,.356);
    ring(b,s*5.48,2.41,85.47,.492);
  }
}

function cottages(b,detail,lights,smoke){
  const rng=seeded(931);
  const all=buildings.concat(wings.map(([x,z,w,d])=>({x,z,w,d,kind:'station'})));
  for(const [i,o] of all.entries()){
    const {x,z,w,d,kind}=o;
    if(o===cabin||kind==='tower'||kind==='kiosk')continue;
    const station=kind==='station',shop=z===98,lake=kind==='boathouse';
    const h=station?5.8:4.1+i%3*.42,rise=w*.39;
    if(!station&&(i%3===1||shop||lake)){
      const cx=x+w*.266,cz=z+d*.211,cy=h+rise*1.083+.21;
      smoke.push([cx,cy,cz]);
      b.put('pole','plain',0x612b22,cx,cy,cz,.24,.126,.24);
      b.put('pole','plain',0x381f1e,cx,cy+.064,cz,.151,.018,.151);
    }
    for(const q of [-1,1]){
      const front=z+q*(d*.5+.828);
      const k=x+q*(w*.5+.708);
      const important=station||shop||lake||Math.hypot(x,z)<57;
      // Fine icicles gather at the two cold, sloping roof edges.
      for(let j=0;j<(important?27:10);j++){
        const u=x+(rng()-.5)*(w+1.15),y=h+rise-Math.abs(u-x)*.78+.088;
        const r=.024+rng()*.061,dropH=.091+.388*rng()**2;
        detail.put(drop,'glaze',0xc0e4ff,u,y,front,r,dropH,r);
        detail.put(drop,'glaze',0xdceaff,k,h-.36,z+(rng()-.5)*d,r,dropH,r);
      }
      if(!important)continue;
      const sign=station?1:z>0?-1:1;
      const v=z+q*(d*.5+.47);
      if(!station&&q===sign){
        const section=Math.min(w*.5-.05,4.8),y=h+.09;
        strand(b,detail,lights,[x-section,y,v],[x,y+rise*.872,v],.138,-1);
        strand(b,detail,lights,[x,y+rise*.872,v],[x+section,y,v],.138,-1);
        bow(b,x,y+rise*.797,v+.068*q,.339,q>0?0:pi);
      }
      if(shop||station||q===sign){
        for(const s of [-1,1]){
          const u=x+s*(w*.5-.038);
          sprinkles(detail,u,h-.53,z+q*(d*.5+.283),1.23,q>0?0:pi);
          bow(b,u,h-.612,z+q*(d*.5+.339),.234,q>0?0:pi);
        }
      }
      if(shop&&(q===1)===(x<0)){
        const u=x+q*(w*.5+1.839);
        strand(b,detail,lights,[u,2.964,z-3.24],[u,2.964,z+3.24],.049,-1,true);
        for(const t of [-1,1])bow(b,u+q*.098,2.908,z+t*3.152,.266,q*pi*.5);
      }
    }
  }
}

// Additional pine sprays, alternating bows, striped baubles and micro lights
// share the tier transforms and the six actual envelopes of the ringing scene.
function treeDress(scene,kit,lights){
  if(noel)return spruceDress(scene,lights);
  const tree=scene.getObjectByName('plaza-star-fir');
  const rng=seeded(4573),mat=new T.Matrix4(),p=new T.Vector3(),root=group(scene),b=workshop(root,kit,true);
  const knot=new T.TorusGeometry(1,.043,5,19);
  for(let j=0;j<tree.count;j++){
    tree.getMatrixAt(j,mat);
    const {elements:e}=mat,r=Math.hypot(e[0],e[2]),scale=.627+.079*r;
    const place=(a,d,h)=>p.set(sin(a)*d,h,cos(a)*d).applyMatrix4(mat);
    for(let i=0;i<9;i++){
      const a=tau*(i+.492)/9,{spread,sag}=bough(a);
      const point=place(a,spread*.99+.058,sag+.018);
      const {x,y,z}=point,yaw=Math.atan2(x,z);
      const len=.32+.205*rng(),size=(.124+rng()*.06)*scale;
      const color=[0xc7152c,0xffecbf,0x22878b,0xe6ad35][(i+j)%4];
      b.put('pole','copper',gold,x,y-len*.31,z,.012,len*1.42,.012);
      if((j+i)%3===0){
        bow(b,x,y-.235*scale,z,.484*scale,yaw,rng()*.32-.16);
      }else{
        b.put(cap,'copper',honey,x,y-len,z,.058,.106,.058);
        b.put(hardCandy,'enamel',color,x,y-len-size,z,size,size,size);
        for(const s of [-1,1]){
          b.put(knot,'copper',gold,x,y-len-size+s*.042,z,.982*size,.982*size,size,pi/2,.227*s);
        }
      }
    }
    const n=81-j*5;
    for(let i=0;i<n;i++){
      const a=(i+.5)*tau/n,{spread,sag}=bough(a);
      const {x,y,z}=place(a,spread*(.83+.177*rng()),sag+.019+.067*rng());
      const yaw=Math.atan2(z,-x)+pi/2;
      const k=.32*scale*(.7+.44*rng());
      b.put(needles,'balsam',i%2?0x256154:0x215042,x,y-.072,z,k*1.57,k,k,.31,yaw,i%2?.387:-.397);
      if(i%3===0)b.put(hardCandy,'snow',snow,x,y+.142,z,k,k*.51,k*.661,.25,yaw);
      const rad=spread*.85+.028+.016*cos(11*a),h=.214+.037*sin(3*a);
      const q=place(a,rad,h+.41*sag),w=.034+rng()*.024;
      // A small brass socket under the warm filament keeps the unlit
      // afternoon tree just as readable as the night-time silhouette.
      b.dot('copper',i%3?gold:honey,q.x,q.y,q.z,w,w,w);
      lights.push([q.x,q.y,q.z,.458*scale,i%5?0xffc25a:0xff6d32,20+j,.896,.406]);
      if(!(i%4)){
        const t=place(a,spread*1.039,sag+.016);
        lights.push([t.x,t.y,t.z,1.15*scale,0xffaf44,j+20,.248,.84]);
      }
    }
  }
  for(let i=0;i<5;i++){
    const a=tau*i/5;
    lights.push([.445*sin(a),17.28+.445*cos(a),.04,.91,0xffda7c,26,.131,1.72]);
  }
  lights.push([0,17.28,.055,4.9,0xffc452,26,.2,8.055]);
  b.finish();
  return {tree,update(view,low){
    // When a camera cuts into the crown, remove the corresponding extra
    // ornaments with it so they never hover in front of the traveller.
    const opacity=tree.geometry.attributes.localOpacity;
    root.visible=view.camera.position.length()<(low?44:92)&&!opacity.array.some(a=>a<.55);
  }};
}

export function christmas(scene,kit,platformRoot){
  kit.mats.gilded=new T.MeshStandardMaterial({vertexColors:true,roughness:.291,metalness:.78,
    envMap:kit.metalSky,envMapIntensity:1.2,side:T.DoubleSide});
  kit.mats.litStar=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(3.84,2.347,1.27),side:T.DoubleSide});
  kit.mats.glaze=new T.MeshStandardMaterial({metalness:.27,roughness:.16,transparent:true,
    opacity:.61,depthWrite:false,envMap:kit.metalSky,envMapIntensity:.949});
  const ornaments=group(scene),extra=group(scene),b=workshop(ornaments,kit,true),detail=workshop(extra,kit,true);
  const lights=[],smoke=[];
  bellTrim(platformRoot,kit);bellTrim(scene,kit);
  lamplight(b,detail,lights);
  winterStreet(b,detail,lights,strand);
  if(noel)lowHolly(b);
  station(b,detail,lights);
  cottages(b,detail,lights,smoke);
  const fir=treeDress(scene,kit,lights);
  const shine=lightBeads(scene,lights,fir.tree),steam=chimneys(scene,smoke);
  b.finish({tile:noel});detail.finish({tile:noel});
  for(const o of extra.children)o.castShadow=false;
  const balsam=sprig(10),bowLod=ribbon(true);
  for(const m of [...ornaments.children,...extra.children]){
    if(m.geometry===needles)Object.assign(m.userData,{distant:balsam,range:17});
    if(m.geometry===loop)Object.assign(m.userData,{distant:bowLod,range:26});
    if(m.name==='shore')Object.assign(m.userData,{distant:snowbank(true),range:21});
    if(m.geometry===drop)Object.assign(m.userData,{distant:turned([[0,-1],[.323,-.53],[.92,.013],[0,.049]],5),range:20});
  }
  let clock=0;
  return (view,dt,level,low)=>{
    if(!view.reduce)clock+=dt;
    const wide=view.arm>103;
    extra.visible=!wide&&!low;
    ornaments.visible=view.arm<197;
    fir.update(view,low);
    shine(view,low,level,clock,view.tree);
    steam(view,low,level,clock);
  };
}
