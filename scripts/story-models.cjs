// Bake the live textile models at board scale, without a second WebGL
// context in the running game. Rerun when outfits or street props change.
const fs=require('node:fs'),{chromium}=require('playwright-core'),esbuild=require('esbuild');
const flags=['ADVENT','LIFE','PLAY','TOGETHER','CLAY','NOEL','SOLSTICE','HEARTH','FROST','RIDGE','RINK','RECITAL'];
const source=`
import * as T from 'three';
import {textileKit} from './src/corner/craft.js';
import {traveller} from './src/corner/friends.js';
import {pattern} from './src/yard/craft.js';
import {types} from './src/yard/sites.js';

const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
renderer.setSize(768,768);
const kit=textileKit();
window.bake=kind=>{
  const room=new T.Scene(),key=new T.DirectionalLight(0xffdeae,2.26),edge=new T.DirectionalLight(0xffb365,3.35);
  key.position.set(-3,5,4);edge.position.set(2,4,-4);
  room.add(key,edge,new T.HemisphereLight(0xfff3fa,0xd2bbef,1.63));
  const person=kind.startsWith('look'),item=types[kind];
  const h=person?2.12:item.h,half=person?1.42:Math.max(item.w,h)*.8;
  const camera=new T.OrthographicCamera(-half,half,half,-half,.05,140);
  camera.position.set(0,h*.5+(person?1.6:5),20);camera.lookAt(0,h*.5,0);camera.updateMatrixWorld();
  if(person){
    const rig=traveller(room,kit,Number(kind.at(-1)),false);
    rig.root.visible=true;
    rig.pose({x:0,z:0,face:Math.PI-.35,side:1,epoch:1},.058,1,0,{camera,showBody:true,reduce:true},false);
  }else{
    const prop=pattern(kit,{kind,sign:item.name,opened:true,eyes:[1,2,0]});
    prop.rotation.y=kind==='sled'?.47:kind==='lamp'?0:-.24;
    room.add(prop);
  }
  renderer.render(room,camera);
  const c=document.createElement('canvas');c.width=c.height=768;
  const g=c.getContext('2d');g.drawImage(renderer.domElement,0,0);
  const d=g.getImageData(0,0,768,768).data;
  let l=768,r=0,b=0,t=768;
  for(let y=0;y<768;y++)for(let x=0;x<768;x++)if(d[(768*y+x)*4+3]>130){
    l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
  }
  if(l<1||t<1||b>766||r>766||b<=t)throw Error('Bad frame '+kind+' '+[l,r,t,b]);
  const o=document.createElement('canvas'),k=448/Math.max(r-l+4,b-t+4);
  o.width=Math.round((r-l+4)*k);o.height=Math.round((b-t+4)*k);
  const ctx=o.getContext('2d');ctx.imageSmoothingQuality='high';
  ctx.drawImage(c,l-2,t-2,r-l+4,b-t+4,0,0,o.width,o.height);
  return o.toDataURL('image/webp',.96).split(',')[1];
};`;
(async()=>{
  const code=esbuild.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,
    define:Object.fromEntries(flags.map(f=>['__'+f+'__','true']))}).outputFiles[0].text;
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try{
    const page=await browser.newPage();
    page.on('pageerror',err=>console.error(err.message));
    await page.addScriptTag({content:code});
    fs.mkdirSync('assets/story31',{recursive:true});
    for(const id of ['look0','look1','fir','shop','cabin','lamp','sled','snowman']){
      const data=await page.evaluate(k=>window.bake(k),id);
      fs.writeFileSync('assets/story31/'+id+'.webp',Buffer.from(data,'base64'));console.log(id);
    }
  }finally{await browser.close();}
})();
