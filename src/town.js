import * as T from 'three';
import {forms,doll,brass,wood,snow,dark,spruce} from './forms.js';
import {scale,buildings,roads,fixtures,pines,railPoint,deck,ground,bridgeX,random,wings} from './world.js';
const tau=Math.PI*2;
const bark=0x654338,stone=0xb8bcc0,trim=0xf4e7d2;
const alpine=[0x284d48,0x3d6762,0x486f68,0x335754];
const whites=[snow,0xecf5fa,0xf3f5f7,0xe5eef3];
export function makeTown(scene,{props=fixtures,room=null,minutes=null,branches=null,paintDial=null,registerClock=null,dressed=false}={}){
  const f=forms(scene),{box,pole,ball,emit,shade,bulb,beam,sign}=f;
  const addDoll=(x,z,yaw,hat,coat)=>{
    const model=doll(hat,coat);
    model.group.position.set(x,.05,z);model.group.rotation.y=yaw;scene.add(model.group);
    return model;
  };
  // Heights of the thin top layers are only to separate coincident faces.
  box(0,-.61,0,300,1.22,300,0xe7eff7);
  for(const [width,points] of roads){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],angle=Math.atan2(u-x,v-z);
      const d=Math.hypot(u-x,v-z);
      const c=width===10?0xc4ced7:0xd4d8db;
      const level=width===10?.017:.019;
      box((u+x)/2,-.03+level,(v+z)/2,width,.06,d,c,angle);
      pole(x,0,z,width/2,level*2,c);pole(u,0,v,width/2,level*2,c);
      if(width===10){
        for(const s of [-1,1]){
          const dx=Math.cos(angle)*4.84*s,dz=-Math.sin(angle)*4.84*s;
          box((u+x)/2+dx,.026,(v+z)/2+dz,.22,.018,d,0xe2e3de,angle);
        }
      }
    }
  }
  function disk(x,z,rx,rz,y,c){
    const m=new T.Mesh(new T.CylinderGeometry(1,1,.04,96),new T.MeshLambertMaterial({color:c}));
    m.position.set(x,y-.02,z);m.scale.set(rx,1,rz);m.receiveShadow=true;scene.add(m);
    return m;
  }
  const plaza=disk(0,0,23,23,.04,0xc2b4a1);disk(0,0,22.58,22.58,.046,0xddd7cb);
  disk(0,0,7.4,7.4,.052,0xf7fbfc);
  const lake=disk(60,-48,25,17.5,.033,0x86b9ce);
  disk(60,-48,24.4,16.96,.04,0xa9d9e5);
  for(let i=0;!dressed&&i<55;i++){
    const x=random()*40-20,z=random()*26-13;
    if(Math.hypot(x/20,z/13)<1)box(60+x,.044,-48+z,random()*3+.3,.003,.056,0xd6edf4,.2);
  }
  for(let i=0;i<48;i++){
    const a=i*tau/48;
    if(Math.cos(a)>.86)continue;
    emit('pebble',0xf3f7fb,60+25.6*Math.sin(a),0,-48+18.1*Math.cos(a),1.12,.43+random()*.52,1.27);
  }
  // Raised northern footbridge. The lower track passes under the deck.
  const spans=[-108,-130,-134,-146];
  for(let i=1;i<spans.length;i++){
    const a=spans[i-1],b=spans[i];
    const point=(z,dx,y)=>[bridgeX(z)+dx,deck(z)+y,z];
    beam(point(a,0,-.16),point(b,0,-.16),4.24,.36,wood);
    for(const side of [-1,1]){
      beam(point(a,2*side,1.1),point(b,2*side,1.1),.18,.12,bark);
      beam(point(a,2*side,1.18),point(b,2*side,1.18),.20,.06,snow);
      for(let j=a;j>=b;j-=2)box(bridgeX(j)+side*2,deck(j)+.54,j,.12,1.12,.12,bark);
    }
  }
  for(const z of [-114,-123,-138,-145]){
    const h=deck(z); for(const s of [-1,1])box(bridgeX(z)+1.54*s,h/2,z,.42,h,.45,wood);
  }
  box(0,2.69,-144,8.5,5.8,7,0xb4bdc3);
  box(0,5.56,-144,8.8,.16,7.1,snow);
  // Gallery river and the reserved bridge over the south-east stream.
  const river=[[149,49],[125,50],[100,65],[80,84],[79,97],[111,150]];
  for(let i=1;i<river.length;i++){
    const [x,z]=river[i-1],[u,v]=river[i];
    beam([x,.002,z],[u,.002,v],10,.015,0xb0d4e4);
    disk(x,z,5,5,.012,0xb0d4e4);
  }
  beam([77,.012,79],[86,.012,93],5,.055,0xb09982);
  // A 512-chord ring matches the distance traversed by the inspection probe.
  for(let i=0;i<512;i++){
    const a=i*tau/512,b=(i+1)*tau/512;
    for(const r of [131.25,132.75]){
      const [x,z]=railPoint(a,r),[u,v]=railPoint(b,r);
      beam([x,.2,z],[u,.2,v],.135,.16,dark);
    }
    for(const v of [a,(a+b)/2]){
      const [x,z]=railPoint(v);box(x,.065,z,.24,.13,2.65,0x806550,v);
    }
  }
  for(let i=0;i<128;i++){
    const a=tau*i/128,[x,z]=railPoint(a,129.32);
    if(z<-127||Math.abs(x)<19&&z>0)continue;
    pole(x,.41,z,.084,.82,wood);
    if(i%4===0)pole(x,.85,z,.106,.1,0xc3583e);
  }
  function pine(x,z,h,index,star=false){
    const radius=star?6:h*(.21+(index%3)*.015),layers=star?6:4;
    pole(x,h*.21,z,h*.031,h*.42,bark);
    shade(x,z,radius*2.95,radius*2.95);
    const crownHeight=star?16.75:h;
    for(let i=0;i<layers;i++){
      const t=i/layers;
      const y=(.15+.74*t)*crownHeight,r=radius*(1-.83*t)/(star?1.0245:1);
      const size=(crownHeight-y)*(i===layers-1?1:.54);
      const angle=(i*1.1+index*.72)%tau;
      if(!branches?.({x,y,z,r,size,angle,i,star})){
        emit('fir',alpine[(index+i)%4],x,y,z,r,size,r,0,angle);
        emit('fir',whites[(index*3+i)%4],x,y+size*.125,z,r*.965,size*.875,r*.965,0,angle);
      }
    }
    if(star){
      pole(x,16.9,z,.086,1.27,wood);
      emit('star',0xc58c39,x,17.28,z,1.44,1.44,1.44);
      for(let i=0;i<24;i++){
        const a=i*tau/24;
        box(6.3*Math.sin(a),.24,6.3*Math.cos(a),1.45,.46,.27,bark,a);
      }
    }
  }
  pines.forEach(([x,z,h],i)=>pine(x,z,h,i));
  pine(0,0,18,0,true);
  // Outside the survey boundary, use folded silhouettes for the snow line.
  for(let layer=0;!dressed&&layer<2;layer++){
    const pos=[],cols=[];
    const tri=(a,b,c,base,k)=>{
      pos.push(...a,...b,...c);
      const color=new T.Color(base).multiplyScalar(k);
      for(let n=0;n<3;n++)cols.push(color.r,color.g,color.b);
    };
    function hillside(i){
      const a=i*tau/192;
      const peak=(.45+.21*Math.sin(a*9)+.15*Math.cos(a*24)+.14*Math.sin(a*47)+random()*.20);
      const r=216+layer*58+random()*15,h=(27+layer*21)*peak+7;
      const p=(angle,y,d)=>[Math.sin(angle)*d,y,Math.cos(angle)*d];
      return [p(a,-6,r-16),p(a+.008,h*.59,r-9),p(a,h,r)];
    }
    const hills=Array.from({length:192},(_,i)=>hillside(i));
    for(let i=0;i<192;i++){
      const [a,b,c]=hills[i],[d,e,f]=hills[(i+1)%192];
      const k=.84+random()*.16;
      tri(a,b,d,0x8195ac,k);tri(d,b,e,0x9bacc3,k);
      tri(b,c,e,0xd2dbe9,k);tri(e,c,f,0xfff6ef,k);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
    scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
  }
  for(const [x,z,h] of pines){
    if(h<6)continue;
    for(let j=0;j<3;j++){
      const a=random()*tau,r=h*.08;
      emit('pebble',whites[j],x+Math.sin(a)*r,.04,z+Math.cos(a)*r,r*1.23,r*.51,r);
    }
  }
  for(const side of [-1,1])for(let i=0;!dressed&&i<23;i++){
    const z=78+random()*28;
    emit('pebble',snow,side*(5.5+random()*1.1),-.04,z,.48+random()*.36,.14+random()*.3,1.09);
  }
  function windows(x,y,z,yaw,lit=true){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    function part(dx,dy,dz,w,h,d,color){
      box(x+dx*c+dz*s,y+dy,z-dx*s+dz*c,w,h,d,color,yaw);
    }
    part(0,0,0,1.48,1.64,.12,bark);
    part(0,0,.075,1.22,1.36,.06,lit?0xffc56e:0x739198);
    part(0,0,.131,.069,1.36,.05,bark);
    part(0,.13,.131,1.27,.065,.05,bark);
    part(0,-.87,.17,1.72,.14,.4,trim);
    part(0,.92,.10,1.69,.11,.3,snow);
    if(lit){
      part(0,-.67,.11,1.24,.23,.055,0xfca43c);
      for(const s of [-1,1])part(s*.53,.42,.12,.16,.66,.042,0xffe0a2);
    }
  }
  function clock(x,y,z,yaw=0,size=1.32){
    const face=(g,w,time=minutes)=>{
      if(paintDial)return paintDial(g,w,time);
      g.save();
      g.translate(w/2,w/2);
      const disk=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(0,0,r*w,0,tau);g.fill();};
      disk(.498,'#583d29');disk(.454,'#dcac52');disk(.418,'#ffedbf');
      g.fillStyle='#493929';
      for(let i=0;i<12;i++){g.rotate(tau/12);g.fillRect(-10,-w*.387,20,51);}
      g.save();g.rotate(time===null?-1.1:time*tau/720);g.fillRect(-16,-174,32,187);g.restore();
      g.rotate(time===null?1.19:time*tau/60);g.fillRect(-11,-238,22,248);disk(.035,'#523522');
      g.restore();
    };
    const board=sign(x,y,z,size,size,yaw,(g,w)=>face(g,w));
    registerClock?.(time=>{
      const tex=board.material.map,canvas=tex.image,g=canvas.getContext('2d');
      g.clearRect(0,0,canvas.width,canvas.height);
      face(g,canvas.width,time);tex.needsUpdate=true;
    });
  }
  function house({x,z,w,d,kind},i){
    if(room && buildings[i]===room.lot){
      room.draw(f);
      return;
    }
    const tower=kind==='tower',kiosk=kind==='kiosk',station=kind==='station';
    const h=tower?12.6:kiosk?3.15:station?5.8:4.1+i%3*.42;
    const rise=kiosk?1.4:w*.39,roof=[0x70534a,0x334e51,0xa04834,0x5e6866][i%4];
    const wall=[0xdfb897,0xb1bfba,0xe2ccb5,0xc18866,0xd6b294][i%5];
    shade(x,z,w*1.86,d*1.97);
    // Retain the original solid cores for camera collision. The corner renderer
    // builds a single detailed skin instead of stacking windows over old ones.
    if(dressed){
      const siding=station?0xa75d36:0x935331;
      box(x,h/2,z,w,h,d,siding);
      if(!tower){
        emit('gable',siding,x,h,z,w,rise,d);
        return;
      }
      for(let j=0;j<4;j++){
        const a=j*tau/4;
        clock(x+Math.sin(a)*(w/2+.37),10.78,z+Math.cos(a)*(d/2+.37),a,3.5);
      }
      return;
    }
    box(x,h/2,z,w,h,d,tower?0xbf9476:station?0xb37850:wall);
    box(x,.26,z,w+.18,.52,d+.18,stone);
    for(const side of [-1,1]){
      box(x+side*(w/2-.14),h/2,z,.31,h,d+.13,wood);
      box(x,h-.17,z+side*d/2,w+.12,.3,.2,bark);
      for(const f of [-1,1])box(x+side*w/2,h/2,z+f*(d/2-.12),.15,h,.28,wood);
      if(!tower&&!kiosk)for(let q=1;q<6;q++){
        box(x,h/6*q,z+side*(d/2+.005),w-.43,.024,.034,wood);
        box(x+side*(w/2+.005),h/6*q,z,.034,.024,d-.42,wood);
      }
    }
    for(const side of [-1,1]){
      const front=z+side*(d/2+.08),yaw=side===1?0:Math.PI;
      box(x,1.15,front,1.55,2.3,.18,bark);
      box(x,1.12,front+side*.105,1.28,2.24,.055,i%2?spruce:0x904c35);
      box(x,2.39,front+side*.2,1.96,.18,.75,snow);
      if(!kiosk)for(const s of [-1,1])windows(x+s*w*.30,1.83,front,yaw,i%3!==0);
      for(const s of (kiosk?[0]:[-1,1]))windows(x+side*(w/2+.08),1.8,z+s*d*.24,side*Math.PI/2,i%3!==2);
    }
    if(tower){
      box(x,11.8,z,w+.4,2,d+.4,trim);
      for(let j=0;j<4;j++){
        const a=j*tau/4;
        clock(x+Math.sin(a)*(w/2+.33),10.78,z+Math.cos(a)*(d/2+.33),a,3.5);
      }
      box(x,12.96,z,w+1,.44,d+1,bark);
      emit('cap',spruce,x,16.66,z,w*.78,7.36,w*.78,0,Math.PI/4);
      emit('cap',snow,x,17.18,z,w*.7,6.46,w*.7,0,Math.PI/4);pole(x,20.77,z,.115,2.2,brass);return;
    }
    emit('gable',wall,x,h,z,w,rise,d);
    const angle=Math.atan2(rise,w/2),width=(w/2+.58)/Math.cos(angle);
    for(const side of [-1,1]){
      for(const [dy,c] of [[0,roof],[.21,snow]]){
        box(x+side*(w/4+.28),h+rise/2-.28*Math.tan(angle)+dy,z,width+.15,.24,d+1.1,c,0,0,-side*angle);
      }
      if(!kiosk){
        box(x,h+.95,z+side*d/2,1.07,1.18,.19,bark);
        box(x,h+.95,z+side*(d/2+.104),.81,.93,.04,0xffcc86);
        box(x,h+.95,z+side*(d/2+.131),.075,1,.042,bark);
        box(x,h+.95,z+side*(d/2+.131),.95,.075,.042,bark);
      }
    }
    if(!kiosk){
      const xx=x+w*.26,zz=z+d*.21;
      box(xx,h+rise*.66,zz,.79,rise*.85,.8,0x8f6149);
      box(xx,h+rise*1.08,zz,1,.24,1,snow);
    }
    if(i===21||i===22){
      const side=i===21?1:-1;
      for(let n=0;n<9;n++){
        const c=n%2?trim:0xaf3a2d;
        box(x+side*(w/2+.8),3.24,z-3.2+n*.8,1.96,.16,.8,c,0,0,-side*.33);
        box(x+side*(w/2+1.69),2.84,z-3.2+n*.8,.08,.31,.8,c);
      }
    }
  }
  buildings.forEach(house);
  wings.forEach(([x,z,w,d],i)=>house({x,z,w,d,kind:'station'},i+30));
  box(0,5.28,123,9,.54,9.7,bark);
  if(!dressed)box(0,5.65,123,9.6,.28,10.2,snow);
  for(const x of [-3.75,3.75])for(const z of [118.7,126.6])box(x,2.59,z,.38,5.2,.38,bark);
  clock(0,5.23,dressed?117.415:117.81,Math.PI,1.78);
  for(const fixture of props){
    const {x,z,kind}=fixture;
    shade(x,z,2,1.5);
    if(kind==='lamp'){
      pole(x,1.61,z,.078,3.22,0x374847);pole(x,.31,z,.172,.62,spruce);
      pole(x,2.92,z,.21,.12,brass);
      bulb(x,3.21,z,.34,.51,.34,0xffdb8e);
      for(const s of [-1,1])for(const q of [-1,1])box(x+.17*s,3.23,z+.17*q,.037,.54,.037,dark);
      emit('cap',spruce,x,3.58,z,.4,.32,.4);ball(x,3.78,z,.081,brass);
    }
    if(kind==='bench'){
      for(const s of [-1,1])box(x+s*.91,.31,z,.14,.59,.55,dark);
      box(x,.49,z,2.5,.10,.58,wood);box(x,.88,z+.28,2.5,.42,.12,wood);
      box(x,1.11,z+.28,2.53,.07,.16,snow);
    }
    if(kind==='model')addDoll(x,z,-Math.PI/2,spruce,0xa87850);
    if(kind==='figure')addDoll(x,z,Math.PI,spruce,0xb48259);
    if(kind==='unit'){
      box(x,.5,z,1,1,1,0xb98259);
      box(x,.5,z,1.02,.066,1.02,trim);
      sign(x+.512,.71,z,.86,.33,Math.PI/2,letter('1 m',false));
    }
    if(kind==='door'){
      for(const s of [-1,1])box(x,1.125,z+s*.71,.25,2.25,.18,spruce);
      box(x,2.33,z,.25,.16,1.6,spruce);box(x,2.45,z,.33,.08,1.72,snow);
    }
    if(kind==='clock'){
      pole(x,1.5,z,.097,3,dark);pole(x,.42,z,.191,.84,spruce);
      clock(x,3,z+.14,0,1.16);clock(x,3,z-.14,Math.PI,1.16);ball(x,3.67,z,.089,brass);
    }
    if(kind==='gate'){
      if(dressed){
        if(x>0)sign(0,4.69,z+.58,4.76,1.18,0,letter('雪 松 镇',true));
        continue;
      }
      box(x,2.5,z,.62,5,.62,bark);box(x,.6,z,.97,1.2,.96,stone);
      if(x>0){
        box(0,4.86,z,12.6,.45,.63,wood);box(0,5.18,z,13,.21,.77,snow);
        // Open timber truss with the star visible above the beam.
        for(const s of [-1,1]){
          beam([s*5.34,3.12,z],[s*3.61,4.93,z],.3,.28,bark);
          box(s*4,4.4,z,.085,.93,.085,dark);bulb(s*4,3.99,z,.35,.5,.35,0xffdf9b);
          box(s*4,4.27,z,.48,.1,.48,dark);
        }
        box(0,4.71,z+.45,4.87,1.27,.22,spruce);
        sign(0,4.69,z+.58,4.76,1.18,0,letter('雪 松 镇',true));
      }
    }
    if(kind==='bells'){
      for(const s of [-1,1])box(x+1.66*s,1.15,z,.195,2.3,.21,bark);
      box(x,2.28,z,3.83,.23,.3,wood);box(x,2.45,z,3.93,.12,.4,snow);
      for(let i=0;i<4;i++){
        const tx=x+(i-1.5)*.754;
        pole(tx,2.08,z,.037,.35,dark);
        emit('bell',brass,tx,1.79,z,.226,.376,.226);
        pole(tx,1.618,z,.25,.065,brass);ball(tx,1.519,z,.072,brass);
      }
    }
  }
  function letter(text,border){
    return (g,w,h)=>{
      g.fillStyle=g.strokeStyle='#fff3cf';g.lineWidth=4;
      if(border)g.strokeRect(10,10,w-20,h-20);
      g.font='bold '+Math.floor(h*.62)+'px Microsoft YaHei, sans-serif';
      g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h*.53);
    };
  }
  f.finish();
  const train=new T.Group();scene.add(train);
  const t=forms(train);
  for(let car=0;car<3;car++){
    const a=-(5.8+car*8.9)/132;
    const [x,z]=railPoint(a);
    const red=0x9a3425;
    function block(u,y,v,w,h,d,c){
      t.box(x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a),w,h,d,c,a);
    }
    block(0,1,0,8.38,.43,2.69,dark);
    for(const s of [-1,1]){
      for(const u of [-3,-1.1,1.1,3]){
        const wx=x+Math.cos(a)*u+s*.79*Math.sin(a),wz=z-Math.sin(a)*u+s*.79*Math.cos(a);
        t.emit('pole',dark,wx,.72,wz,.53,.27,.53,Math.PI/2,a);
      }
      block(0,1.25,s*1.29,8.14,.14,.09,brass);
    }
    if(car===0){
      block(-2.52,2.47,0,2.95,2.6,2.6,red);
      block(-2.52,3.91,0,3.57,.29,3,dark);block(-2.52,4.11,0,3.64,.16,3.04,snow);
      for(const s of [-1,1])block(-2.52,2.84,s*1.33,1.81,1.08,.11,0xffcc85);
      const axis=(u,r,len,color)=>t.emit('pole',color,x+Math.cos(a)*u,2.13,z-Math.sin(a)*u,r,len,r,0,a,Math.PI/2);
      axis(1.34,1.04,4.7,red);axis(3.74,1.09,.3,dark);axis(3.97,.43,.18,brass);
      for(const u of [.1,1.88,3.32])axis(u,1.065,.11,brass);
      t.pole(x+2.62,3.49,z+.11,.36,1.12,dark);t.pole(x+2.62,4.08,z+.11,.5,.2,brass);
    }else{
      block(0,2.48,0,8.22,2.55,2.64,red);
      for(const s of [-1,1])for(let j=-3;j<=3;j++){
        block(j*1.05,2.74,1.34*s,.79,1.03,.1,0xffce80);
      }
      block(0,3.79,0,8.49,.22,2.94,dark);block(0,3.97,0,8.5,.18,2.96,snow);
    }
  }
  t.finish();
  return {plaza,lake,train,hero:addDoll(0,116,0)};
}
