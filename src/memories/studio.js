import * as T from 'three';
import {tints} from '../fair/rules.js';
import {textileKit,workshop,group,seeded,pi,paint} from '../corner/craft.js';
import {traveller} from '../corner/friends.js';
import {cat,chimes,snowman} from '../corner/props.js';
import {finishPass} from '../corner/finish.js';
import {pattern} from '../yard/craft.js';
import {segment} from '../festival/town.js';
import {tip,ribbons} from './scene.js';

// An immutable scene description rather than a view of the current town.
// No HTML, player name, draft, invitation or camera feed enters this scene.
const width=1200,height=800;
const relative=(o,b)=>{
  const angle=b.r*pi/2,dx=o.x-b.x,dz=o.z-b.z;
  return [dx*Math.cos(angle)-dz*Math.sin(angle),dx*Math.sin(angle)+dz*Math.cos(angle)];
};
function lakeSurface(){
  const rand=seeded(174);
  const tex=paint(1536,(g,n)=>{
    const sky=g.createLinearGradient(n*.23,0,n*.69,n);
    for(const [t,c] of [[0,'#152953'],[.38,'#315e84'],[.68,'#44768c'],[1,'#102b4a']])sky.addColorStop(t,c);
    g.fillStyle=sky;g.fillRect(0,0,n,n);
    // Translucent trapped bubbles, skate scratches and reflections.
    for(let j=0;j<1450;j++){
      const x=rand()*n,y=rand()*n,r=rand()**3;
      g.fillStyle='rgba(207,238,255,'+(.018+.105*rand())+')';
      g.fillRect(x,y,4+r*130,rand()*2.3);
      g.beginPath();g.arc(x,y,r*5,0,pi*2);g.fill();
    }
    g.strokeStyle='#c9eaff23';
    for(let j=0;j<72;j++){
      const x=rand()*n,y=rand()*n,r=rand()*500;
      g.beginPath();g.arc(x,y,r,1,1+rand()*2.45);g.stroke();
    }
    for(let j=0;j<15;j++){
      const x=n*rand(),y=n*(j%2?.19:.82);
      const warm=g.createRadialGradient(x,y,1,x,y,150);
      warm.addColorStop(0,'#ffbe7266');warm.addColorStop(1,'#efa6ab00');
      g.fillStyle=warm;g.fillRect(x-150,y-150,300,300);
      for(let k=0;k<57;k++){
        g.fillStyle='rgba(255,215,156,'+rand()*.3+')';
        g.fillRect(x+35*(rand()-.5),y+185*(rand()-.5),4+rand()*28,1+rand()*3);
      }
    }
  });
  return new T.MeshStandardMaterial({map:tex,roughness:.53});
}
export function studio(game){
  const {renderer}=game,kit=textileKit(),room=new T.Scene(),props=group(room),models=new Map();
  const rigs=[[],[]],camera=new T.PerspectiveCamera(34,1.5,.1,130),finish=finishPass(renderer);
  const output=new T.WebGLRenderTarget(width,height,{colorSpace:T.SRGBColorSpace,depthBuffer:false});
  const pixels=new Uint8Array(4*width*height);
  const view={camera,showBody:true,reduce:true};
  let tabby,epoch=0;
  const key=new T.DirectionalLight(0xffd69d,2.68),edge=new T.DirectionalLight(0xffab55,3.65);
  key.position.set(-3,5,4);edge.position.set(2,4,-4);
  key.castShadow=true;key.shadow.mapSize.set(1536,1536);
  Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:23});
  key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.008;key.shadow.bias=-.00023;
  const lamp=new T.PointLight(0xff9946,5.8,5);lamp.position.set(1,1.7,-1);
  room.add(key,edge,lamp,new T.HemisphereLight(0xfff3fa,0xceb4e6,1.34));
  room.background=new T.Color(0x839acb);
  room.fog=new T.FogExp2(0xb7c6ed,.046);
  const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:0xd1e0ff,roughness:.84}));
  floor.rotation.x=-pi/2;floor.receiveShadow=true;floor.position.y=.025;room.add(floor);
  const frosted=new T.Mesh(new T.PlaneGeometry(1,1),lakeSurface());
  frosted.rotation.x=-pi/2;frosted.position.y=.045;frosted.receiveShadow=true;room.add(frosted);
  const film=group(room),trace=ribbons(film,.115);
  const forest=group(room);
  function model(o){
    const code=o.kind+(o.eyes?.join('-')||'')+(o.cups?.join('')||'');
    if(!models.has(code))models.set(code,pattern(kit,o));
    return models.get(code).clone();
  }
  const random=seeded(88);
  for(let j=0;j<18;j++){
    const fir=model({kind:'fir'});
    fir.position.set(-15+j*1.8,0,-8-random()*9);fir.scale.setScalar(1+random()*.93);
    forest.add(fir);
  }
  const flakes=workshop(forest,kit,true);
  for(let n=0;n<780;n++){
    const r=.005+.019*random()**2;
    flakes.dot('snow',0xf3f7ff,(random()-.5)*17,random()*6,1.1-random()*12,r,r,r);
  }
  flakes.finish();
  const station=group(room),bells=group(station,-6.85,0,-109.17);
  chimes(bells,kit).update(0,true);
  const timber=workshop(station,kit);
  for(const s of [-1,1]){
    timber.box('post',0x693818,s*1.72,1.39,-1,.21,2.78,.24);
    for(const v of [.23,2.47])timber.box('copper',0xe5ad5f,s*1.72,v,-1,.236,.094,.261);
  }
  timber.box('wood',0x8d512c,0,2.73,-1,4.1,.29,.28);
  timber.box('snow',0xfff8f4,0,2.93,-1,4.17,.14,.36);
  timber.finish();
  const snow=group(room,0,0,-8.13),figure=snowman(snow,kit,true);
  figure.node.rotation.y=-.29;
  const cable=group(snow),contacts=group(room);
  let wireKey;
  function setWire(route){
    const id=JSON.stringify(route);
    if(id===wireKey)return;
    wireKey=id;
    for(const g of cable.children)g.geometry.dispose();
    cable.clear();
    if(!route.length)return;
    const b=workshop(cable,kit);
    for(const seat of [0,1]){
      let from='root';
      for(const hook of [...route.filter(h=>h.seat===seat).map(h=>h.hook),'join']){
        segment(b,from,hook,seat?1:-1);from=hook;
      }
    }
    b.finish();
  }
  function setScene(photo){
    const {kind,looks,poses,feet,items}=photo;
    const seated=kind==='cat',shop=kind==='opening'||kind==='cocoa',plaza=kind==='snow',ice=kind==='ice';
    const anchor=items.find(o=>o.id===photo.anchor);
    ++epoch;props.clear();station.visible=kind==='station';snow.visible=plaza;
    forest.visible=!ice;film.visible=frosted.visible=ice;lamp.visible=!ice;
    room.fog.density=ice?.001:.046;
    key.position.set(ice?-7:-3,ice?12:5,ice?3:4);
    key.color.set(ice?0xe2eaff:0xffd69d);
    edge.intensity=ice?1.2:3.65;
    if(plaza){tip(figure.hat,photo.pot);setWire(photo.route);}
    if(anchor)for(const o of items){
      const [x,z0]=relative(o,anchor),z=z0-(shop?4.82:0);
      // Drop obstructions between the lens and the bench. The bakery
      // stays at its signed position even if the bench faces away.
      if(o!==anchor&&z>.3)continue;
      const m=model(o);
      m.position.set(x,.018,z);m.rotation.y=(o.r-anchor.r)*pi/2;props.add(m);
    }
    if(!ice){
      for(const side of [-1,1]){
        const l=model({kind:'lamp'});l.position.set(side*(plaza?2.61:2.14),0,plaza?-2.62:-2.01);props.add(l);
        if(!shop&&!seated){
          const h=model({kind:'cabin'});h.position.set(side*5.25,0,-6.7);h.rotation.y=-side*.47;props.add(h);
        }
      }
      camera.position.set(seated?-.13:.12,shop?1.79:seated?1.33:1.41,shop?6.18:seated?3.59:plaza?4.08:4.68);
      camera.lookAt(0,shop?1.701:seated?1.016:station.visible?1.244:.874,0);
    }else{
      // Bound the exact recorded strokes, preserving their aspect ratio.
      const xs=photo.points.map(p=>p[1]),zs=photo.points.map(p=>p[2]);
      for(const p of feet){xs.push(p.x);zs.push(p.z);}
      const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;
      const d=Math.max(7,(Math.max(...xs)-Math.min(...xs)+3)*1.29,(Math.max(...zs)-Math.min(...zs)+3)*1.99);
      camera.position.set(0,d*.928,d*.37);camera.lookAt(0,.25,0);
      frosted.scale.set(d*1.38,d*1.38,1);
      film.position.set(-x,0,-z);trace(photo.points);
      film.userData={x,z};
    }
    if(seated&&!tabby)tabby=cat(room,kit);
    if(tabby){
      tabby.nodes.root.visible=seated;
      if(seated)tabby(1,true,true,0,{epoch,x:0,z:0,perch:{x:0,z:0,r:0,id:anchor.id}},view);
    }
    for(const actor of rigs.flat())if(actor)actor.root.visible=false;
    for(const g of contacts.children)g.geometry.dispose();contacts.clear();
    const marks=workshop(contacts,kit);
    for(let i=0;i<2;i++){
      const side=i?1:-1,look=looks[i];
      const rig=rigs[i][look]??=traveller(room,kit,look,false);
      const x=ice?feet[i].x-film.userData.x:side*(seated?.672:plaza?.966:kind==='cocoa'?.63:shop?.701:.465);
      const z=ice?feet[i].z-film.userData.z:seated?.222:plaza?.23:0;
      const face=ice?feet[i].face:pi+side*(seated?.077:.14);
      rig.root.visible=true;
      rig.pose({x,z,...(ice&&feet[i]),face,side,epoch,seated,cocoa:kind==='cocoa',portrait:poses[i],skates:ice},.058,1,0,view,false);
      rig.root.position.set(x,.058,z);
      if(kind==='cocoa'){
        const tint=tints[anchor.cups[i]],cx=side*.128;
        const grip=rig.palms[i].getWorldPosition(new T.Vector3());
        marks.put('pole','enamel',tint,cx,grip.y,grip.z,.12,.206,.12,0,0,side*.095);
        marks.put('ring','enamel',tint,side*.261,grip.y,grip.z,.071,.066,.148);
        marks.dot('felt',0xfff4df,cx,grip.y+.108,grip.z,.112,.035,.11);
      }
      if(!seated)marks.put('disk','shadow',0x362941,x,.069,z,1.07,1,.72);
    }
    marks.finish();
  }
  function print(photo){
    setScene(photo);
    const old=renderer.getRenderTarget();
    try{
      renderer.shadowMap.needsUpdate=true;
      finish.draw(room,camera,false,false,output);
      renderer.readRenderTargetPixels(output,0,0,width,height,pixels);
    }finally{
      renderer.setRenderTarget(old);renderer.shadowMap.needsUpdate=true;
    }
    const canvas=typeof document==='undefined'?new OffscreenCanvas(width,height):document.createElement('canvas'),stride=width*4;
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d'),image=ctx.createImageData(width,height);
    for(let y=0;y<height;y++)image.data.set(pixels.subarray(y*stride,(y+1)*stride),(height-1-y)*stride);
    ctx.putImageData(image,0,0);
    if(canvas.convertToBlob)return canvas.convertToBlob({type:'image/jpeg',quality:.94})
      .then(blob=>new FileReaderSync().readAsDataURL(blob));
    return canvas.toDataURL('image/jpeg',.94);
  }
  game.signal.addEventListener('abort',()=>{
    finish.dispose();output.dispose();
    const assets=new Set();
    for(const root of [room,...models.values()])root.traverse(o=>{
      for(const a of [o.geometry,o.material,o.shadow,o.skeleton,o.isInstancedMesh?o:null])if(a)assets.add(a);
      if(o.material)for(const value of Object.values(o.material))if(value?.isTexture)assets.add(value);
    });
    for(const a of assets)a.dispose();
  },{once:true});
  return print;
}
