import * as T from 'three';
import {group,shape,pi,paint} from '../corner/craft.js';
import {plots} from '../world.js';

import {performance as fairPerformance} from '../fair/performance.js';
import {types,footings,local} from './sites.js';
import {streetEffects} from './street-effects.js';
import {pattern} from './craft.js';
import {hearth} from '../advent/enabled.js';
import {builtChimneys} from '../advent/lights.js';

const smooth=(v,a,b)=>T.MathUtils.smoothstep(v,a,b);
const floor=.059;
function sheet(parent,w,d,mat,x=0,y=.072,z=0){
  const m=new T.Mesh(shape.disk,mat);
  m.position.set(x,y,z);m.scale.set(w,1,d);parent.add(m);return m;
}
function ink(color,opacity=1){
  return new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,toneMapped:false});
}
function line(parent,material,points,y=.09){
  const g=new T.BufferGeometry().setFromPoints(points.map(([x,z])=>new T.Vector3(x,y,z)));
  const l=new T.LineSegments(g,material);parent.add(l);return l;
}
function survey(parent){
  const guide=group(parent);
  const edge=ink(0xb07726,.91),shade=ink(0x264f60,.28);
  for(const [x,z,w,d] of plots){
    const a=x-w/2,c=x+w/2,b=z-d/2,e=z+d/2;
    const lines=[];
    for(let u=Math.ceil(a);u<c;u+=2)lines.push([u,b],[u,e]);
    for(let v=Math.ceil(b);v<e;v+=2)lines.push([a,v],[c,v]);
    line(guide,shade,lines,.087);
    for(const k of [-1,1]){
      sheet(guide,w,.125,edge,x,.09,z+k*d/2);
      sheet(guide,.125,d,edge,x+k*w/2,.09,z);
    }
  }
  const blocked=ink(0xb7623c,.19);
  blocked.map=paint(128,g=>{
    g.strokeStyle='#fff';g.lineWidth=13;
    for(let i=-128;i<128;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.stroke();}
  });
  blocked.map.repeat.set(9,12);
  sheet(guide,32,38,blocked,-46,.102,-33);
  return guide;
}
function pennant(parent,seat){
  const g=group(parent),wood=new T.MeshStandardMaterial({color:0x804524});
  const stick=new T.Mesh(shape.pole,wood);stick.position.y=1.14;stick.scale.set(.05,2.28,.05);g.add(stick);
  const tip=new T.Mesh(shape.berry,new T.MeshBasicMaterial({color:0xffd57c}));tip.position.y=2.29;tip.scale.setScalar(.104);g.add(tip);
  const cloth=new T.Mesh(new T.PlaneGeometry(1.2,.82),new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,
    map:paint(128,c=>{
      c.fillStyle=seat?'#146357':'#b63826';c.beginPath();c.moveTo(0,0);c.lineTo(128,0);c.lineTo(106,64);c.lineTo(128,128);c.lineTo(0,128);c.fill();
      c.fillStyle='#ffecb0';c.font='bold 87px Microsoft YaHei';c.fillText(seat?'乙':'甲',11,95,80);
    })}));
  cloth.position.set(.59,1.744,0);g.add(cloth);
  const foot=new T.Mesh(new T.RingGeometry(.48,.57,32),ink(0x905324));foot.rotation.x=-pi/2;foot.position.y=.065;g.add(foot);
  return g;
}
function footprint(parent){
  const g=group(parent),border=ink(0x156446),fill=ink(0x206e4a,.24);
  const face=group(g);
  const arr=new T.Mesh(new T.ConeGeometry(.43,.76,3),border);
  arr.rotation.x=pi/2;arr.position.y=.08;face.add(arr);
  const tile=sheet(g,1,1,fill,0,.065);
  const bars=Array.from({length:4},()=>sheet(g,1,1,border,0,.096));
  const cross=[1,-1].map(k=>{const m=sheet(g,1,.16,border,0,.12);m.rotation.y=k*pi/4;return m;});
  for(const mesh of [...bars,...cross,arr])mesh.renderOrder=9;
  tile.renderOrder=8;
  return (o,bad,seat)=>{
    g.visible=!!o;
    if(!o)return;
    const {w,d}=types[o.kind];
    border.depthTest=false;
    fill.depthTest=!bad;
    g.position.set(o.x,floor,o.z);g.rotation.y=o.r*pi/2;
    tile.scale.set(w,1,d);
    for(const [i,m] of bars.entries()){
      const s=i%2?1:-1;
      m.position.x=i<2?0:s*w/2;m.position.z=i<2?s*d/2:0;
      m.scale.set(i<2?w+.13:.134,1,i<2?.134:d+.13);
    }
    for(const m of cross){m.visible=bad;m.scale.x=Math.max(1.9,Math.min(w,d)*1.4);}
    face.position.z=d/2+.6;
    border.color.set(bad?0xd93912:seat?0x076754:0x984128);
    fill.color.set(bad?0xff431a:seat?0x24aa90:0xf4b249);
    arr.scale.setScalar(Math.min(w,1.52));
    arr.visible=!o.packed;
  };
}
function limits(view){
  const original=view.barriers.limit,ray=new T.Ray(),point=new T.Vector3();
  let boxes=[];
  view.barriers.limit=(a,b)=>{
    let d=original(a,b);
    ray.origin.copy(a);ray.direction.subVectors(b,a).normalize();
    for(const {box} of boxes)if(ray.intersectBox(box,point))d=Math.min(d,Math.max(.01,point.distanceTo(a)-.07));
    return d;
  };
  return items=>{
    boxes=items.flatMap(o=>footings(o).map(b=>{
      return {id:o.id,box:new T.Box3(new T.Vector3(o.x-b.w/2,0,o.z-b.d/2),
        new T.Vector3(o.x+b.w/2,types[o.kind].h,o.z+b.d/2)).expandByScalar(.1)};
    }));
  };
}
export function streetscape(game){
  const {view,kit,scene,walls}=game;
  const fixedWalls=walls.length;
  const cast=fairPerformance(game);
  const library=new Map(),placed=new Map(),live=group(scene),plans=group(scene);
  const effects=streetEffects(game,live,plans);
  const fit=limits(view),guide=survey(plans);
  const pins=[0,1].map(i=>pennant(plans,i)),mats=new Map();
  const frames=[0,1].map(()=>footprint(plans)),ghosts=[{},{}];
  const flues=hearth?builtChimneys(scene):null;
  const smoke=hearth?null:Array.from({length:6},()=>{
    const puff=new T.Mesh(shape.puff,ink(0xffecd9,.23));live.add(puff);return puff;
  });
  let shop=null;
  const ray=new T.Raycaster();
  function grab(i,px,py){
    if(!ghosts[i].node)return false;
    ray.setFromCamera({x:2*px/innerWidth-1,y:1-2*py/innerHeight},view.camera);
    return ray.intersectObject(ghosts[i].node).some(hit=>hit.object.visible);
  }
  function choose(px,py){
    ray.setFromCamera({x:2*px/innerWidth-1,y:1-2*py/innerHeight},view.camera);
    const hits=ray.intersectObjects([...placed.values()].map(a=>a.node));
    for(const h of hits){
      if(['shadow','spill'].includes(h.object.name))continue;
      let root=h.object;while(root&&root.parent!==live)root=root.parent;
      if(root?.userData.id)return root.userData.id;
    }
  }
  const foliage=new Set(['birch','fir','starTree','roses','planter','snowdrop','holly']);
  function model(o,coarse=false){
    const variant=o.kind==='birch'?Array.from(o.id||'').reduce((n,c)=>(n*31+c.charCodeAt(0))%3,0):0;
    const key=(coarse?'far:':'')+variant+':'+o.kind+'-'+(o.sign||types[o.kind].name)+(o.eyes?.join('')||'')+(o.cups?.join('')||'')+(o.opened?'open':'');
    if(!library.has(key))library.set(key,pattern(kit,{...o,variant,coarse,sign:o.sign||types[o.kind].name}));
    return coarse?library.get(key):library.get(key).clone();
  }
  // Keep the same layer, pick ID, construction animation and scene attachments.
  // Swap only merged geometry for distant foliage. Hysteresis avoids flicker.
  function detail(a){
    const d=view.camera.position.distanceToSquared(a.node.position);
    const far=d>(a.far?14*14:18*18);
    if(far===!!a.far)return;
    if(!a.lod){
      const other=model(a.o,true);
      a.lod=[];
      a.node.children.forEach((layer,i)=>{
        for(const mesh of layer.children){
          if(!mesh.isMesh)continue;
          const lower=other.children[i].children.find(m=>m.name===mesh.name);
          a.lod.push({mesh,near:mesh.geometry,far:lower?.geometry});
        }
      });
    }
    a.far=far;
    for(const part of a.lod){
      part.mesh.visible=!far||!!part.far;
      part.mesh.geometry=far&&part.far?part.far:part.near;
    }
  }
  function setPose(m,o){
    const angle=o.r*pi/2,f=m.userData.flue;
    if(f&&(!m.userData.vent||m.position.x!==o.x||m.position.z!==o.z||m.rotation.y!==angle)){
      const {x,z}=local(o,f.u,f.v);
      // Cache in the instance buffer's precision to avoid uploads at rest.
      m.userData.vent={x:Math.fround(x),y:Math.fround(f.y+.018),z:Math.fround(z)};
    }
    m.position.set(o.x,.018,o.z);m.rotation.y=angle;
  }
  function ghost(o,i,bad){
    const memo=ghosts[i],key=o&&(o.kind+(o.kind==='birch'?o.id:'')+o.sign+(o.eyes?.join('')||'')+(o.cups?.join('')||'')+(o.opened?'open':''));
    if(memo.key!==key){
      memo.node?.removeFromParent();memo.key=key;memo.node=null;
      if(o){
        memo.node=model(o);plans.add(memo.node);
        memo.node.traverse(m=>{
          if(!m.isMesh)return;
          m.castShadow=m.receiveShadow=false;
          if(m.material.transparent){m.visible=false;return;}
          const id=m.material.id+'-'+i;
          if(!mats.has(id)){
            const mat=new T.MeshBasicMaterial({vertexColors:m.material.vertexColors,transparent:true,opacity:.53,
              color:i?0x91fff1:0xffdbab,map:m.material.map,depthWrite:true});
            mats.set(id,mat);
          }
          m.material=mats.get(id);
        });
      }
    }
    if(o)setPose(memo.node,o);
    frames[i](o,bad,i);
  }
  let seen=-1;
  function update(town,restore,f){
    if(seen===town.version){cast.bind(town,placed,f);return;}
    const active=town.items.filter(o=>!o.packed);
    walls.splice(fixedWalls,walls.length-fixedWalls,...active.flatMap(footings));fit(active);
    for(const [id,obj] of placed)if(!active.some(o=>o.id===id&&o.v===obj.o.v)){
      obj.node.removeFromParent();placed.delete(id);
    }
    for(const o of active)if(!placed.has(o.id)){
      const node=model(o);setPose(node,o);node.userData.id=o.id;live.add(node);
      const time=seen<0||restore||o.v>1||view.reduce?5:0;
      const group={o,node,time};
      if(hearth){
        group.warm=node.getObjectByName('warm');
        if(o.kind==='shop')group.sign=node.getObjectByName('sign');
      }
      placed.set(o.id,group);
    }
    if(!hearth)shop=[...placed.values()].find(v=>v.o.kind==='shop');
    seen=town.version;
    effects.update(town,placed);
    cast.bind(town,placed,f);
  }
  function draw(now,dt,editing,flags,drafts,bad){
    cast.paint(now);effects.paint(now,editing);
    guide.visible=editing&&!view.whole;
    flues?.begin(game.gameBoard.townTime);
    for(const i of [0,1]){
      const o=drafts[i]?.o;
      ghost(o&&!o.packed?o:null,i,bad[i]);
      if(!bad[i])flues?.add(ghosts[i].node?.userData.vent);
      const f=flags[i],pin=pins[i];pin.visible=!!f;
      if(f){setPose(pin,f);pin.rotation.y+=view.reduce?0:.059*sinTime(now+i);}
    }
    for(const a of placed.values()){
      if(foliage.has(a.o.kind))detail(a);
      a.node.visible=!drafts.some(d=>d?.o.id===a.o.id&&!d.o.packed&&
        Math.hypot(d.o.x-a.o.x,d.o.z-a.o.z)<Math.max(types[a.o.kind].w,types[a.o.kind].d)*.8);
      // A valid preview takes the plume with it, even if the building's
      // previous position is still shown as a reference while dragging.
      if(flues&&a.node.visible&&a.time>=2&&a.node.userData.vent&&
        !drafts.some((d,i)=>d?.o.id===a.o.id&&!d.o.packed&&!bad[i]))flues.add(a.node.userData.vent);
      if(game.gameBoard.director&&a.time>=2.32){
        const k=game.gameBoard.freeTown?1:game.gameBoard.director.warmth(a.o);
        (hearth?a.warm:a.node.getObjectByName('warm')).visible=k>.07;
        if(a.o.kind==='shop'&&a.o.opened){
          const sign=hearth?a.sign:a.node.getObjectByName('sign');
          sign.rotation.x=view.reduce?0:Math.sin(Math.PI*k)*.114;
          sign.position.y=.014*Math.sin(Math.PI*k);
        }
      }
      if(a.time>3)continue;
      a.time=view.reduce?5:a.time+dt;
      const t=a.time,long=types[a.o.kind].door;
      a.node.children.forEach((child,i)=>{
        const p=long?smooth(t,[0,.32,1,1.52,1.66][i],[.48,1.24,1.83,1.97,2.32][i]):smooth(t,0,.42);
        child.visible=p>.002;
        child.scale.y=Math.max(.001,p);
        if(i===2&&long)child.position.y=(1-p)*types[a.o.kind].h*.82;
        if(i===4)child.rotation.y=(1-p)*1.37;
      });
    }
    if(flues){flues.finish();return;}
    for(const [n,puff] of smoke.entries()){
      puff.visible=!!shop&&shop.node.visible&&shop.time>=2&&!view.reduce&&
        Math.hypot(view.focus.x-shop.o.x,view.focus.z-shop.o.z)<48;
      if(!puff.visible)continue;
      const k=(now*.00019+n/6)%1,angle=shop.node.rotation.y;
      const x=shop.o.x-1.57*Math.cos(angle)-.934*Math.sin(angle);
      const z=shop.o.z+1.57*Math.sin(angle)-.934*Math.cos(angle);
      puff.position.set(x+.84*k*k,6.32+k*2.8,z+.18*Math.sin(k*6.28));
      puff.scale.setScalar(.16+.46*k);puff.material.opacity=.34*(1-k);
    }
  }
  function dispose(){
    const all=new Set();
    for(const node of [...library.values(),plans])node.traverse(m=>{
      if(!m.isMesh&&!m.isLine)return;
      all.add(m.geometry);all.add(m.material);if(m.material.map)all.add(m.material.map);
    });
    for(const mat of mats.values())all.add(mat);
    for(const a of all)a.dispose();
  }
  game.signal.addEventListener('abort',dispose,{once:true});
  return {draw,update,choose,grab,guide:effects.guide};
}
const sinTime=t=>Math.sin(.0031*t);
