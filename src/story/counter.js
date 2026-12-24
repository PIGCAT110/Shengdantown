import * as T from 'three';
import {group,workshop,pi,seeded} from '../corner/craft.js';
import {biscuit} from '../corner/bakery.js';
import {surface} from '../corner/locomotion.js';
import {front} from '../yard/sites.js';
import {dough,axisMatch} from '../festival/rules.js';
import {pinAt,rolled,glazeAt} from './street-rules.js';

export function kitchen(game){
  const {kit,scene}=game,root=group(scene),make=node=>workshop(node,kit,false,true);
  const b=make(root),random=seeded(340),geo=biscuit();
  const amber=0xc38143,red=0xb32724,gold=0xffbf58,cream=0xffedd2;
  const top=.846,lower=.117;
  const legs=[-1,1];
  for(const s of legs){
    for(const d of legs){
      b.box('post',0x74361d,s*1.07,.41,d*.511,.118,.82,.113);
      b.box('copper',gold,s*1.07,.094+lower,d*.511,.128,.056,.127);
    }
    b.box('wood',0x7c3221,s*1.07,.24,0,.09,.08,1.12);
  }
  b.box('wood',0x6f291c,0,.726,0,2.47,.184,1.29);
  for(let j=-3;j<=3;j++)b.box('wood',j%2?0xb96732:0xc0733b,j*.36,.802,0,.357,.084,1.31);
  b.box('knit',0xa22a20,0,.69,.646,2.37,.244,.026);
  for(let j=-12;j<=12;j++){
    b.box('knit',cream,j*.093,.69,.664,.036,.036,.009,0,0,.785);
    for(const s of legs)b.dot('felt',cream,j*.093,.69+.077*s,.664,.011,.011,.008);
  }
  b.box('wood',0xe3ae72,0,top+.015,0,1.62,.036,1.025);
  b.box('leather',0xf6ce89,0,top+.035,0,1.53,.009,.969);
  for(let i=0;i<115;i++){
    const x=(random()-.5)*1.5,z=(random()-.5)*.96;
    b.dot('snow',cream,x,top+.041,z,.011*random()+.003,.003,.009);
  }
  for(const s of legs){
    const x=s*1.063;
    b.put('pole','enamel',s>0?red:0x317867,x,.94,-.255,.147,.18,.147);
    b.put('ring','copper',gold,x,1.027,-.255,.142,.142,.076,pi/2);
    b.ball('felt',cream,x,1.036,-.255,.134,.047,.134);
    for(let i=0;i<16;i++)b.dot('enamel',[red,0x367752,gold][i%3],x+.083*Math.cos(i*2),1.076,-.255+.076*Math.sin(i*2),.016,.01,.015);
    b.stick('wood',amber,[x,1.01,-.255],[x+s*.133,1.249,-.34],.017);
    b.put('disk','shadow',0x312324,x,.851,-.24,.51,1,.52);
    b.put('disk','shadow',0x382c39,x,.019+lower,0,1.96,1,2.37);
  }
  // A timber riser keeps both pairs of boots well behind the 65.5 cm lip.
  b.box('wood',0x853d1c,0,lower+.048,-1.23,2.28,.11,1.01);
  for(let j=-3;j<=3;j++)b.box('wood',j%2?0xb96e34:0xaf5829,j*.32,lower+.116,-1.23,.315,.036,.992);
  b.finish();
  const pastry=group(root,0,top+.041,0),base=make(pastry);
  base.ball('felt',0xc67933,0,0,0,.721,.064,.443);
  for(let i=0;i<34;i++){
    const a=i/34*2*pi;base.ball('felt',0xc67933,.665*Math.cos(a),0,.392*Math.sin(a),.06,.028,.052);
  }
  base.finish();
  const tool=group(root),cut=make(tool),stamp=group(root),mark=make(stamp);
  cut.put(geo.rim,'copper',0xffab47,0,0,0,1.33,1.2,1.33);
  // Fold the strip back on itself. The inner face, rim and outside share
  // the town's warm copper shader and a single draw even on the first stamp.
  const wall=geo.wall;
  wall.setAttribute('uv',new T.BufferAttribute(new Float32Array(wall.attributes.position.count*2),2));
  const lining=wall.clone(),indices=lining.index.array;
  for(let j=0;j<indices.length;j+=3)[indices[j],indices[j+1]]=[indices[j+1],indices[j]];
  lining.computeVertexNormals();
  cut.put(wall,'copper',0xb45516,0,0,0,1.33,1.2,1.33);
  cut.put(lining,'copper',0xe68f3c,0,0,0,1.317,1.2,1.317);
  cut.stick('post',red,[-.115,.083,0],[.115,.083,0],.024);
  for(const s of legs)cut.dot('copper',gold,s*.119,.083,0,.033,.031,.032);cut.finish();
  mark.put(geo.cookie,'glow',gold,0,0,0,1.23,.42,1.23);
  mark.put('ring','glow',0xffbe36,0,.008,0,.223,.223,.027,pi/2);mark.finish();
  const pin=group(root),roller=make(pin);
  roller.stick('wood',0xda914e,[-.544,0,0],[.544,0,0],.083);
  for(const s of legs){
    roller.stick('copper',gold,[s*.47,0,0],[s*.514,0,0],.089);
    roller.stick('enamel',red,[s*.54,0,0],[s*.78,0,0],.039);
    roller.ball('wood',amber,s*.78,0,0,.047,.047,.047);
  }
  roller.finish();
  const cakes=Array.from({length:3},(_,i)=>{
    const node=group(root),w=make(node);
    w.put(geo.cookie,'felt',0xb75521,0,0,0,1,1,1);
    w.put(geo.line,'plain',cream,0,.024,0,1,1,1);
    for(let j=0;j<3;j++)w.dot('enamel',[red,gold,0x458959][j],0,.024,-.038+j*.031,.011,.009,.01);
    w.finish();return node;
  });
  const press=group(root),halo=make(press);
  halo.put('ring','glow',0xffda5a,0,0,0,.227,.227,.069,pi/2);halo.finish();
  const world=(x,y,z)=>root.localToWorld(new T.Vector3(x,y,z));
  const axis=new T.Vector3(0,1,0),delta=new T.Vector3();
  function connect(mesh,a,b){
    delta.subVectors(b,a);
    mesh.position.lerpVectors(a,b,.5);
    mesh.scale.y=Math.max(.0001,delta.length());
    mesh.quaternion.setFromUnitVectors(axis,delta.normalize());
  }
  const hardware=legs.map((s,i)=>{
    const grip=group(root),g=make(grip);
    g.put('pole','enamel',i?0x13645a:red,0,0,0,.033,.26,.033,pi/2);
    for(const d of legs)g.ball('copper',gold,0,0,d*.13,.042,.042,.041);
    g.finish();
    const rod=group(root),h=workshop(rod,kit);
    h.put('pole','copper',0xe4a557,0,0,0,.016,1,.016);
    h.put('pole','wood',0x8d4a27,0,.09,0,.021,.44,.021);h.finish();
    const bag=group(root),b=make(bag);
    b.put('cone','plain',cream,0,.141,0,.082,.242,.082,pi);
    b.put('cone','copper',0xffca75,0,.036,0,.026,.072,.026,pi);
    b.put('pole','felt',s<0?red:0x1a7051,0,.211,0,.078,.035,.078);
    b.ball('plain',cream,0,.267,0,.062,.034,.062);b.finish();
    const eyes=cakes.map(cake=>[0,1,2].map(style=>{
      const node=group(cake,s*.027,.031,-.092),a=workshop(node,kit);
      if(style===2){
        for(let j=0;j<3;j++)a.box('glow',gold,0,0,0,.009,.007,.035,0,j*pi/3);
      }else if(style===1){
        for(const d of legs)a.box('enamel',0x361612,d*.006,.002,0,.016,.008,.007,0,d*.45);
      }else{
        a.ball('enamel',0x331513,0,0,0,.011,.009,.011);
        a.dot('plain',cream,.003,.008,-.004,.003,.003,.003);
      }
      a.finish();node.visible=false;return node;
    }));
    const ring=group(root),halo=workshop(ring,kit);
    halo.put('ring','glow',gold,0,0,0,.035,.035,.043,pi/2);halo.finish();
    return {grip,rod,bag,eyes,ring,tip:new T.Vector3(),selected:null,since:0,dots:0,pop:-10};
  });
  const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),kit.mats.plain,66);
  const flour=new T.Color(0xffedcd);
  for(let i=0;i<dust.count;i++)dust.setColorAt(i,flour);
  dust.frustumCulled=false;root.add(dust);
  const fleck=new T.Object3D();
  const mix=T.MathUtils.lerp,clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>{n=clamp(n);return n*n*(3-2*n);};
  const follow=(a,b,h)=>a+(b-a)*(1-Math.exp(-h));
  let zoom,roll,die,pushed,x,z,yaw,travel,cutAt,lastCount,cutX,cutZ,previous,stop,dusting;
  function enter(state,r){
    const shop=state.town.items.find(o=>o.kind==='shop'&&!o.packed);
    const anchor=front(shop,2.51);yaw=shop.r*pi/2;
    root.position.set(anchor.x,surface(anchor.x,anchor.z)-lower,anchor.z);root.rotation.y=yaw;
    root.visible=true;lastCount=r.count;zoom=.12;roll=r.roll[0]+r.roll[1];
    [x,z]=pinAt(...r.axis);cutX=x;cutZ=z;cutAt=dusting=-10;
    travel=rolled(r)?1:0;die=travel;pushed=0;stop=r.count===3?1:0;
    for(const [i,h] of hardware.entries()){
      h.selected=r.eyes[i];h.since=-10;h.dots=r.dots?.[i]||0;h.pop=-10;
      h.bag.position.set(i?.46:-.46,top+.17,-.19);
    }
    previous=roll;
  }
  function tick(r,f,t,dt,mode){
    const finish=r.count===3,ready=!finish&&rolled(r),n=r.roll[0]+r.roll[1],reduce=game.view.reduce;
    const smooth=reduce?1:Math.min(.06,dt);
    if(lastCount!==r.count){
      cutAt=t;cutX=x;cutZ=z;lastCount=r.count;
      roll=previous=0;
    }
    const age=reduce?10:t-cutAt;
    if(n!==previous){previous=n;dusting=t;}
    // Each accepted input advances a quarter-turn of the stroke. Retargeting
    // continues the previous motion even when two packets arrive together.
    roll=reduce?n:Math.min(n,roll+dt*4.1);
    const wave=.5-.5*Math.cos(pi*.5*roll);
    travel=follow(travel,ready&&roll>3.74?1:0,smooth*9);
    die=follow(die,ready&&travel>.35?1:0,smooth*11);
    stop=follow(stop,finish?1:0,smooth*7);
    const [dx,dz]=pinAt(...r.axis),[tx,tz]=pinAt(...(r.targets||dough)[r.count%3]);
    x=follow(x,age<.15?cutX:dx,smooth*16);z=follow(z,age<.15?cutZ:dz,smooth*16);
    const force=!!f.hold&&ready;
    if(force&&pushed<.01)dusting=t;
    pushed=follow(pushed,force&&f.hold<330?1:0,smooth*16);
    const bakeOpen=finish?0:ease((age-.095)/.43);
    pastry.visible=bakeOpen>0;
    pastry.scale.set((.45+.134*roll)*bakeOpen,(2.65-.47*roll)*bakeOpen,(.55+.108*roll)*bakeOpen);
    const cleared=Math.max(travel,stop,1-ease(age/.58));
    const strokeZ=mix(-.242+.49*wave,.562,cleared);
    pin.position.set(0,mix(top+.118+.036*(4-roll)+.037*wave,top+.098,cleared),strokeZ);
    pin.rotation.x=strokeZ/.083;
    stamp.visible=die>.02&&ready;stamp.scale.setScalar(die);
    stamp.position.set(tx,top+.111,tz);
    tool.visible=die>.015;tool.scale.setScalar(die);
    tool.position.set(x,top+.125+.176*(1-die)-.072*pushed,z);
    press.visible=ready&&axisMatch(r)&&!!f.tempo?.hit;
    press.position.set(x,top+.122,z);press.scale.setScalar(1+.06*Math.sin(t*11));
    const transfer=ease(age/.58);
    for(const [i,c] of cakes.entries()){
      c.visible=i<r.count;
      if(!c.visible)continue;
      const baked=i===r.count-1,u=baked?transfer:1,layout=finish?ease(age/.77):0;
      const bx=mix((i?1:-1)*1.039,(i-1)*.417,layout),bz=mix(.197,-.058,layout);
      c.position.set(mix(cutX,bx,u),top+mix(.111,.035+.017*layout,u)+.149*Math.sin(pi*u),mix(cutZ,bz,u));
      c.rotation.y=.23*Math.sin(pi*u);c.scale.setScalar(mix(1.29,1.05+.37*layout,u));
    }
    const poses=[],hands=[],icing=r.dots&&glazeAt(r,f.glaze||0);
    for(const [i,s] of legs.entries()){
      const h=hardware[i],{tip,grip,rod,bag}=h;
      if(h.selected!==r.eyes[i]){h.selected=r.eyes[i];h.since=t;}
      const pour=reduce?10:t-h.since;
      const style=h.selected;
      if(icing&&r.dots[i]!==h.dots){h.pop=t;h.dots=r.dots[i];}
      const pressAge=reduce?2:t-h.pop;
      const draw=icing&&h.dots===icing.index;
      const cookieX=icing?(icing.index-1)*.417+s*.038:0;
      h.ring.visible=!!draw;
      if(draw){
        h.ring.position.set(cookieX,top+.105,-.189);
        h.ring.scale.setScalar(icing.hit?1.13:.84);
      }
      let j=0;
      for(const eyes of h.eyes){
        const size=style==null?0:r.trial?(j<h.dots?(j===h.dots-1?ease(pressAge/.143):1):0):ease((pour-.17-.39*(i?2-j:j))/.16);
        for(const [idx,eye] of eyes.entries()){
          eye.visible=idx===style&&size>0;
          if(eye.visible)eye.scale.setScalar(size);
        }
        j++;
      }
      const progress=style==null?0:ease((pour-.24)/.37)+ease((pour-.63)/.37)-2*ease((pour-1.15)/.4);
      const pump=style==null||pour>1.38?0:Math.sin(pi*clamp(pour/1.38))*Math.sin(pour*pi/.39)**2;
      bag.visible=stop>.02;
      bag.scale.setScalar(stop*(r.trial?.84:1));
      const idle=r.trial?s*.47:s*(.455-.417*progress);
      const lift=icing?Math.sin(pi*clamp(pressAge/.29)):0;
      const targetX=icing?cookieX+(draw?icing.swing*.13:0):idle;
      bag.position.x=follow(bag.position.x,targetX,smooth*20);
      bag.position.y=top+(r.trial?.176-.077*lift:.168-.073*pump);
      bag.rotation.z=-s*.46;
      const rollHand=-.697+.104*wave;
      const stampHand=-.67+z*.21;
      const hx=mix(s*.424,s*.376+x*.19,travel);
      const hy=top+.283+.044*wave-.072*pushed;
      grip.position.set(hx,hy,mix(rollHand,stampHand,travel));
      tip.set(mix(.668*s,x+s*.115,travel),mix(pin.position.y,tool.position.y+.083,travel),mix(strokeZ,z,travel));
      if(stop>0){
        tip.lerp(delta.set(bag.position.x+s*.071,bag.position.y+.15,-.19),stop);
        grip.position.y+=stop*.057;
        grip.position.x+=stop*bag.position.x*.21;
      }
      connect(rod,grip.position,tip);
      // Feet stay on the riser. Both sleeves solve toward the rear grips,
      // independently of the mould's 7 by 5 travel across the board.
      const p=world(s*.604,0,-1.146),hand=world(...grip.position.toArray());
      poses.push({x:p.x,z:p.z,lift:.134,face:pi-yaw+s*.119,epoch:2000+r.id,skates:false,
        pair:{weight:.62,look:s*.11,bow:.046+.106*wave+.071*pushed,twist:s*.031,neck:-.071,pitch:-.14-.054*wave}});
      hands.push({...hand,weight:1,arm:i,greeting:true});
    }
    const puff=(t-dusting)/.59;
    dust.visible=!reduce&&puff>=0&&puff<1&&!finish;
    if(dust.visible){
      for(let j=0;j<dust.count;j++){
        const u=clamp(puff*1.19-(j%9)*.023),a=j*2.4;
        fleck.position.set((force?x:0)+Math.cos(a)*(.14+.35*u),top+.087+u*(1-u)*(.38+.068*(j%7)),(force?z:strokeZ*.6)+Math.sin(a)*(.075+.18*u));
        fleck.scale.setScalar((1-u)*(.005+.0017*(j%6)));fleck.updateMatrix();dust.setMatrixAt(j,fleck.matrix);
      }
      dust.instanceMatrix.needsUpdate=true;
    }
    const desired=mode===1?1:mode===2?0:finish?.48:.13+travel*.42;
    zoom=follow(zoom,desired,smooth*3.35);
    const a=game.view.camera.aspect,k=Math.max(1,1.13/a);
    const eye=world(.133*(1-zoom),2.38+1.49*zoom,3.17-1.17*zoom),at=world(0,1.152,-.267);
    return {poses,hands,shot:{eye:eye.toArray(),at:at.toArray(),fov:2*Math.atan(Math.tan((43-zoom*7)*pi/360)*k)*180/pi},
      hot:ready?world(tx,top+.153,tz):world(0,1,0)};
  }
  // Optional QA probe. Run only on demand, after the regular town draw.
  function clearance(){
    const inv=root.matrixWorld.clone().invert(),point=new T.Vector3(),matrix=new T.Matrix4(),model=new T.Matrix4();
    return game.actors.map(actor=>{
      let tested=0,inside=0,edge=Infinity;
      actor.root.traverseVisible(m=>{
        if(!m.isMesh||!m.geometry.attributes.position||m.name==='shadow')return;
        const count=m.isInstancedMesh?m.count:1;
        for(let j=0;j<count;j++){
          matrix.multiplyMatrices(inv,m.matrixWorld);
          if(m.isInstancedMesh){m.getMatrixAt(j,model);matrix.multiply(model);}
          for(let i=0;i<m.geometry.attributes.position.count;i++){
            m.getVertexPosition(i,point);point.applyMatrix4(matrix);
            if(Math.abs(point.x)>1.261||point.y<.13||point.y>.886)continue;
            tested++;edge=Math.min(edge,-.655-point.z);
            if(Math.abs(point.z)<.655)inside++;
          }
        }
      });
      return {tested,inside,edge};
    });
  }
  return {root,enter,tick,clearance};
}
