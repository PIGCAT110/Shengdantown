import * as T from 'three';
import {surface} from '../corner/locomotion.js';
import {flags,heart,gateWidth,finishZ,ringRadius} from './course.js';

const {PI,sin,cos,atan2,hypot}=Math;
const vanilla=0xfff4ce,copper=0xb2683e,honey=0xffb538,mint=0x53f4df,berry=0xff5766,teal=0x088d91;
function star(){
  const path=new T.Shape();
  for(let i=0;i<10;i++){
    const a=PI*.2*i,r=i%2?.46:1;
    path[i?'lineTo':'moveTo'](r*sin(a),r*cos(a));
  }
  path.closePath();
  return new T.ExtrudeGeometry(path,{depth:.19,bevelThickness:.076,bevelSize:.045,bevelSegments:2}).center();
}
// Decorations are visual only. One reusable pool per geometry, populated on
// changes of round or checkpoint, with separate particles for brief accents.
export function markers(scene,seat){
  const root=new T.Group(),dummy=new T.Object3D(),color=new T.Color();
  root.name='雪坡旗门与冰上星环';root.visible=false;scene.add(root);
  const cloth=new T.MeshLambertMaterial({emissive:0x332436}),lit=new T.MeshBasicMaterial({toneMapped:false});
  function pool(geo,n,mat){
    const mesh=new T.InstancedMesh(geo,mat,n);
    mesh.count=0;mesh.frustumCulled=false;root.add(mesh);
    mesh.setColorAt(0,color);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    return mesh;
  }
  const cube=new T.BoxGeometry(),bar=pool(cube,460,lit),pole=pool(new T.CylinderGeometry(.84,1,1,10),168,cloth);
  const ball=pool(new T.SphereGeometry(1,12,8),95,lit),badge=pool(star(),36,lit);
  const trail=pool(new T.RingGeometry(.971,1,64).rotateX(-PI/2),40,lit);
  const burst=pool(new T.OctahedronGeometry(),50,lit);
  const chain=pool(ball.geometry,62,lit);
  const fixed=[bar,pole,ball,badge,trail];
  function put(mesh,c,x,y,z,w,h=w,d=w,ry=0,rz=0,rx=0){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
    dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
    mesh.setMatrixAt(mesh.count,dummy.matrix);mesh.setColorAt(mesh.count++,color.set(c));
  }
  const upload=m=>{
    if(m.count>m.instanceMatrix.count)throw Error('冰雪挑战的场地标志数量超限');
    m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
  };
  function post(x,z,h,c){
    const y=surface(x,z);
    put(pole,copper,x,y+h*.5,z,.053,h,.053);
    for(let j=0;j<6;j++)put(pole,j%2?vanilla:c,x,y+h*(.16+j*.154),z,.06,h*.13,.06);
    put(ball,vanilla,x,y+h+.015,z,.099,.079,.099);
    put(ball,0xd5e5ff,x,y-.02,z,.23,.145,.203);
  }
  function stripe(x,z,dx,dz,w,c){
    const dist=hypot(dx,dz),y=surface(x,z),rise=surface(x+dx,z+dz)-y;
    put(bar,c,x+dx/2,y+rise*.5+.038,z+dz/2,w,.022,hypot(dist,rise),atan2(dx,dz),0,-atan2(rise,dist));
  }
  function downhill(r){
    const a=r.people[seat];
    for(const [i,row] of flags(r.variant).entries()){
      const active=i===a.index,passed=i<a.index;
      for(const [lane,x] of row.lanes.entries()){
        const z=row.z,y=surface(x,z),fav=r.duo?lane===seat:lane===row.gold;
        const color=passed?(a.marks[i].lane===lane?mint:0x8597ad):r.duo?(lane?teal:berry):fav?honey:teal;
        for(const s of [-1,1]){
          const u=x+s*gateWidth;
          post(u,z,1.69,color);
          put(bar,color,u+s*.282,y+1.39,z,.59,.49,.056);
          put(bar,vanilla,u+s*.115,y+1.39,z-.034,.061,.48,.02);
          put(badge,vanilla,u+s*.354,y+1.39,z-.042,.152,.152,.12,PI);
        }
        stripe(x-gateWidth,z,gateWidth*2,0,active?.155:.07,color);
        if(!passed){
          if(fav)put(badge,active?0xffdf72:vanilla,x,y+(row.jump?1.63:1.08),z,.322,.322,.23,PI);
          if(row.jump)for(let j=0;j<3;j++)for(const s of [-1,1])
            stripe(x,z-1.63-j*.78,s*.93,-.52,.19,j%2?vanilla:honey);
          else if(active)for(const s of [-1,1])stripe(x,z-.47,s*.46,-.34,.114,vanilla);
        }
      }
    }
    const y=surface(-46,finishZ);
    for(const x of [-52.4,-39.6])post(x,finishZ,3.58,berry);
    for(let i=0;i<32;i++){
      const x=-52.2+i*.4,h=3.08+.34*((x+46)/6.4)**2;
      put(bar,berry,x,y+h,finishZ,.411,.42,.06);
      if(i%2)put(bar,vanilla,x,y+h,finishZ-.04,.28,.25,.03);
      if(i%3===1)put(ball,0xffda73,x,y+h-.31,finishZ,.088);
      for(const j of [0,1])stripe(x-.2,finishZ+j*.38,.4,0,.38,(i+j)%2?vanilla:teal);
    }
  }
  function rink(r,shared){
    for(const i of r.ids){
      const local=seat===i,tone=i?mint:0xff8899;
      const a=r.people[i],path=heart(r.duo,i,r.variant);
      const controls=[{x:60,z:-37},...path,{x:60,z:r.duo?-51.04:-37}];
      const curve=new T.CatmullRomCurve3(controls.map(q=>new T.Vector3(q.x,0,q.z)));
      // Leave the actual blade cuts intact. Join lit stars with a separate curve.
      const edge=(j,done,ink)=>{
        const count=done?15:10;
        let u=curve.getPoint(j/(path.length+1));
        for(let k=1;k<=count;k++){
          const v=curve.getPoint((j+k/count)/(path.length+1));
          const dx=v.x-u.x,dz=v.z-u.z;
          put(bar,ink,(u.x+v.x)*.5,.115,(u.z+v.z)*.5,done?.11:.075,.023,
            hypot(dx,dz)*(done?1.12:.52),atan2(dx,dz));
          u=v;
        }
      };
      for(const [j,q] of path.entries()){
        const {x,z,spin}=q,done=j<a.index,next=j===a.index;
        const ink=done?tone:next&&local&&!shared?honey:next?tone:0xe4faff;
        if(done||next||local||shared)edge(j,done,ink);
        if(done){put(badge,tone,x,.12,z,.37,.37,.09,0,0,-PI/2);continue;}
        if(!next){if(local)put(trail,ink,x,.103,z,.7,1,.7);continue;}
        put(trail,ink,x,.129,z,ringRadius,1,ringRadius);
        put(trail,ink,x,.129,z,ringRadius-.16,1,ringRadius-.16);
        put(badge,ink,x,.61,z,local?.391:.283,.391,.246,0,0,-.59);
        if(spin){
          for(let k=0;k<18;k++){
            const a=k*PI/10;
            put(ball,k%2?ink:vanilla,x+1.38*sin(a),.184+k*.029,z+1.38*cos(a),.056+k*.003);
          }
        }
      }
      if(a.done)edge(path.length,true,tone);
    }
    if(r.ids.every(i=>r.people[i].done))put(badge,vanilla,60,.139,-37,.46,.46,.09,0,0,-PI/2);
  }
  let last='',pop=null,thread=null;
  return {
    pair(t,mirror){thread={t,mirror};},
    flash(p,t,c){pop={x:p.x,z:p.z,at:t,c};},
    draw(run,t,reduced,p,other,shared){
      root.visible=!!run;
      if(!run){last='';thread=pop=null;return;}
      const key=run.id+'|'+run.people.map(p=>p?.index).join('-')+'|'+shared;
      if(last!==key){
        last=key;fixed.forEach(m=>m.count=0);
        if(run.kind==='ski')downhill(run);else rink(run,shared);
        fixed.forEach(upload);
      }
      chain.count=burst.count=0;
      if(thread&&run.duo&&!reduced){
        const age=t-thread.t,dist=hypot(p.x-other.x,p.z-other.z);
        const n=Math.min(58,Math.ceil(dist*2.25));
        if(age>=0&&age<.99&&n>2){
          const shine=Math.sin(PI*age/.99);
          for(let j=1;j<n;j++){
            const k=j/n,x=p.x+(other.x-p.x)*k,z=p.z+(other.z-p.z)*k;
            const y=surface(x,z)+.72+Math.sin(k*PI)*shine*(thread.mirror?1.08:.52);
            const glint=(1+sin(PI*4*k-age*11))*.021*shine;
            put(chain,j%2?thread.mirror?mint:honey:vanilla,x,y,z,.046*shine+glint);
          }
          upload(chain);
        }
      }
      if(!pop||reduced)return;
      const u=t-pop.at;
      if(u<0||u>.78){pop=null;return;}
      for(let j=0;j<34;j++){
        const theta=j*2.4,d=(.35+u*(1.2+j%7*.4)),x=pop.x+sin(theta)*d,z=pop.z+cos(theta)*d;
        const y=surface(x,z)+.23+u*(2.9+j%5*.6)-4.905*u*u,w=.069*(1-u/.78);
        if(y>surface(x,z))put(burst,j%3===0?pop.c?mint:honey:vanilla,x,y,z,w,w*1.86,w,theta,u*5);
      }
      upload(burst);
    }
  };
}
