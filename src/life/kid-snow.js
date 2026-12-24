import * as T from 'three';
import {shape} from '../corner/craft.js';
import {surface} from '../corner/locomotion.js';
import {loft} from '../corner/rig.js';
import {Toy,brass,ink,ivory,umber,berry,step} from '../advent/tailor.js';

const {sin,cos,PI}=Math;
const snow=0xf6fbff,pine=0x0e5a50,holly=0x1f9160;

function packedSnow(t,b,r){
  const shell=new T.SphereGeometry(1,32,22);
  const p=shell.attributes.position,v=new T.Vector3();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    const bump=1+.017*cos(v.y*13+v.x*5)*sin(v.z*9)+.013*cos(v.x*17)*sin(v.y*7-v.z*3);
    v.multiplyScalar(bump).toArray(p.array,i*3);
  }
  shell.computeVertexNormals();
  t.add(b,shell,'snow',snow,0,0,0,r,r,r);
  // Tufts of compressed powder break the edge and make the roll readable.
  for(let i=0;i<24;i++){
    const a=2.4*i,y=(i-11.5)/12,k=Math.sqrt(1-y*y);
    t.dot(b,'snow',i%4?snow:0xe1ebff,r*.93*k*sin(a),r*.93*y,r*.93*k*cos(a),
      r*.13,r*.118,r*.095,0,a);
  }
}

function face(t,b){
  for(const s of [-1,1]){
    t.ball(b,'felt',ink,s*.086,.037,.217,.027,.033,.021,0,s*.36);
    t.dot(b,'snow',0xffffff,s*.086-.007,.046,.236,.007,.007,.006);
    t.dot(b,'felt',0xff9583,s*.143,-.018,.187,.046,.021,.011,0,s*.709);
  }
  t.add(b,loft([[0,.038],[.024,.044],[.072,.038],[.128,.018],[.165,.003]],18,2),
    'felt',0xff7621,0,-.007,.219,1,1,1,PI*.464,.182);
  for(let i=-3;i<=3;i++){
    const h=.016*Math.abs(i)/3;
    t.dot(b,'felt',ink,i*.028,-.089+h,.219-h*.563,.011,.012,.011);
  }
}

function topper(t,b){
  t.ball(b,'felt',pine,0,0,0,.269,.032,.223);
  t.add(b,loft([[0,.177],[.024,.181],[.119,.178],[.18,.199],[.193,.179],[.198,.003]],32,3),
    'felt',pine);
  t.pole(b,'knit',berry,0,.061,0,.182,.071);
  t.ball(b,'snow',snow,-.033,.196,0,.181,.036,.176);
  for(let j=0;j<8;j++){
    const a=j*.822;
    t.dot(b,'snow',snow,-.021+.141*sin(a),.198,.134*cos(a),.047,.031,.042);
  }
  for(const s of [-1,1]){
    t.box(b,'copper',brass,s*.047,.06,.179,.013,.074,.014);
    t.box(b,'copper',brass,0,.06+s*.032,.179,.099,.012,.014);
    t.ball(b,'felt',holly,-.139+.036*s,.083,.126,.035,.08,.018,0,-.61,.263-s*.81);
  }
  for(let i=0;i<3;i++)t.dot(b,'felt',berry,-.146+.021*i,.061-.027*(i%2),.162,.021,.022,.021);
}

function winterCap(t,b){
  t.add(b,loft([[0,.192],[.062,.201],[.161,.151,.146,.028],[.224,.081,.071,.117],
    [.261,.016,.018,.213]],32,3),'knit',berry);
  for(let j=0;j<22;j++){
    const a=2*PI*j/22;
    t.dot(b,'felt',ivory,.192*cos(a),.031,.192*sin(a),.049,.052,.046);
    t.dot(b,'felt',ivory,.177*cos(a)+.013,.121,.175*sin(a),.014,.014,.014);
  }
  t.ball(b,'felt',ivory,.224,.234,.011,.079,.077,.077);
  t.dot(b,'copper',brass,.227,.173,.04,.031,.031,.031);
}

function scarf(t,b){
  t.ball(b,'knit',berry,0,0,0,.252,.069,.237);
  t.ring(b,'knit',berry,0,.007,0,.235,.221,.462,PI/2-.065,0,.062);
  for(const s of [-1,1]){
    t.ring(b,'knit',ivory,0,.007+.023*s,0,.238,.225,.068,PI/2-.065,0,.062);
    const tip=[.19+.057*s,-.219+.033*s,.259-.067*s];
    const path=[[.138,.004,.182],[.141+.026*s,-.084,.214-.031*s],tip];
    t.tube(b,'knit',berry,path,.043);
    t.ring(b,'knit',ivory,...tip,.041,.042,.164);
    for(let i=-2;i<=2;i++)t.dot(b,'knit',ivory,tip[0]+i*.014,tip[1]-.027,tip[2]-.006*i,.008,.034,.011);
  }
  t.ball(b,'knit',berry,.156,-.019,.179,.077,.072,.059);
  t.ball(b,'copper',brass,.156,-.029,.236,.033,.033,.031);
}

function arms(t,b){
  for(const s of [-1,1]){
    const h=.061*s;
    t.tube(b,'felt',umber,[[.225*s,0,0],[.394*s,.082+h*.5,0],[.504*s,.182+h,.036]],.022);
    t.line(b,'felt',umber,[.322*s,.048+h*.3,0],[.351*s,.132+h*.33,-.017],.013);
    t.ball(b,'knit',berry,.545*s,.246+h,.037,.067,.103,.048,0,0,-.573*s);
    t.dot(b,'knit',berry,.482*s,.246+h,.072,.034,.049,.033);
    t.ball(b,'knit',ivory,.493*s,.174+h,.034,.077,.033,.059,0,0,-.573*s);
  }
  for(const y of [-.074,-.189,-.299]){
    t.dot(b,'felt',ink,0,y,.325-.009*(y===-.189?0:2),.028,.028,.017);
  }
}

function snowman(kit){
  const toy=new Toy(kit,'冬豆和小柚的雪人');
  const joint=name=>toy.joint(name,toy.base);
  const base=joint('Base snow'),head=joint('Head snow'),coal=joint('Carrot and smile');
  const hat=joint('Holly top hat'),wrap=joint('Muffler'),twigs=joint('Mittens'),ball=joint('Snowball');
  packedSnow(toy,base,.327);packedSnow(toy,head,.236);
  const cap=joint('Berry cap');
  face(toy,coal);topper(toy,hat);scarf(toy,wrap);arms(toy,twigs);winterCap(toy,cap);
  toy.ball(ball,'snow',snow,0,0,0,.081,.079,.081);
  toy.finish();
  // Both players can stand next to either end of the throw.
  for(const mesh of toy.meshes)mesh.boundingSphere.radius=3.22;
  const show=(b,x,y,z,k)=>{
    b.position.set(x,y,z);
    b.scale.setScalar(Math.max(.00001,k));
  };
  function pose({body,head:h,shot,t,fall,cx,cz,choice,rewind=1},reduce){
    show(base,body.x-cx,body.y,0,body.radius/.327);
    show(head,h.x-cx,h.y,0,h.radius/.236);
    base.rotation.z=-body.rotation;head.rotation.z=-h.rotation;
    const pop=(1-step(.017,.47,fall))*rewind,wrapAge=step(7.24,7.97,t)*pop;
    const dress=step(7.98,8.59,t)*pop;
    const tip=step(0,.473,fall);
    show(wrap,body.x-cx,.534,0,wrapAge);
    wrap.rotation.z=.076-.38*tip;
    show(coal,h.x-cx,h.y,0,dress);
    coal.rotation.z=-.32*tip;
    const scale=step(8.68,9.55,t)*pop;
    show(hat,h.x-cx+.196*tip,h.y+.172+.187*tip,0,choice==='berry'?0:scale);
    hat.rotation.z=-.158-.744*tip+(reduce?0:.11*sin((t-9.55)*11)*Math.exp(-5*Math.abs(t-9.55)));
    show(cap,h.x-cx+.196*tip,h.y+.152+.187*tip,0,choice==='berry'?scale:0);
    cap.rotation.z=hat.rotation.z;
    show(twigs,body.x-cx,.457,0,step(9.49,10.09,t)*pop);
    const flight=shot&&shot.after<0;
    show(ball,flight?shot.x-cx:0,flight?shot.y:0,flight?shot.z-cz:0,flight?shot.radius/.081:0);
  }
  return {root:toy.root,pose};
}

export function snowPlay(scene,kit){
  const {root,pose}=snowman(kit);
  root.visible=false;scene.add(root);
  const tint=kit.mats.shadow.clone();
  tint.color.set(0x362746);tint.opacity=.85;
  tint.polygonOffset=true;tint.polygonOffsetFactor=-1;tint.polygonOffsetUnits=-1;
  const shadows=new T.InstancedMesh(shape.disk,tint,3);
  const spray=new T.InstancedMesh(shape.puff,kit.mats.snow,56);
  for(const mesh of [shadows,spray]){
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;root.add(mesh);
  }
  const pivot=new T.Object3D();
  function place(mesh,x,y,z,w,d=w){
    pivot.position.set(x,y,z);pivot.scale.set(w,d,w);
    pivot.updateMatrix();mesh.setMatrixAt(mesh.count++,pivot.matrix);
  }
  return function poseSnow(state,visible,reduce,low){
    root.visible=visible;
    if(!visible)return;
    const {cx,cz,body,head,shot}=state;
    root.position.set(cx,surface(cx,cz),cz);pose(state,reduce);
    shadows.count=spray.count=0;
    for(const q of [body,head,shot]){
      if(!q||q.radius<=0||q.after>=0)continue;
      const shade=4.32*q.radius*(1-step(.025,.587,q.y-q.radius));
      if(shade>.008)place(shadows,q.x-cx,.006,q.z-cz,shade,1);
    }
    if(shot?.radius>.001&&!reduce){
      const {x,y,z,after,u,dx,dy,dz,index}=shot;
      if(after<0&&u>0){
        for(let i=1;i<=(low?4:9);i++){
          const lag=.012*i,drift=.021*cos(135*u-i*13);
          if(lag<u)place(spray,x-cx-lag*dx,y-lag*dy+drift,z-cz-lag*dz+drift,.043-.0038*i);
        }
      }else if(after>=0){
        const big=index===3;
        for(let i=0;i<(low?14:big?56:31);i++){
          const a=i*2.4+index,lifetime=Math.min(.42+.29*sin(i*23.72),big?.71:shot.reaction);
          if(after>=lifetime)continue;
          const d=(.071+after*(1.06+.67*sin(i*6.77)))*(big?1.35:1);
          const h=y+after*(1.49+1.24*cos(i*35)-4.905*after);
          const r=(big?.074:.049)*(1+.37*cos(i*21))*(1-step(.071,lifetime,after));
          place(spray,x-cx+d*sin(a),Math.max(h,r*.67),z-cz+d*cos(a),r);
        }
      }
    }
    for(const mesh of [shadows,spray]){
      mesh.visible=mesh.count>0;
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=true;
    }
  };
}
