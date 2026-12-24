// node tests/hearth-portraits.js --record
// Renders only the actual traveller meshes. Does not build or open a game.
import {chromium} from 'playwright-core';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {buildSync} from 'esbuild';
import assert from 'node:assert/strict';

const dir=process.argv.includes('--record')?'evidence/T22/hair/':'tmp/t22/hair/';
mkdirSync(dir,{recursive:true});
const source=`
import * as T from 'three';
import {traveller} from './src/corner/friends.js';

const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(650,760);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const camera=new T.PerspectiveCamera(26,650/760,.1,12);
const scene=new T.Scene();
scene.background=new T.Color(0x879ac4);
const toys=new T.Group();
scene.add(toys);
const sky=new T.HemisphereLight(0xfff8ff,0xffdecc,1.37);
const sun=new T.DirectionalLight(0xffedcd,2.07),edge=new T.DirectionalLight(0xffeaca,2.05);
sun.position.set(-3,5,4);edge.position.set(2,3,-3);
sun.castShadow=true;sun.target.position.y=1.2;
sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-.78,right:.78,top:.69,bottom:-.74,near:.5,far:16});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias=.003;sun.shadow.bias=-.00022;sun.shadow.radius=3;
scene.add(sun,sun.target,edge,sky);
const kit={coloured:{},radial:new T.Texture(),mats:new Proxy({},{get:()=>new T.MeshStandardMaterial()})};
const pair=[0,1].map(i=>traveller(toys,kit,i,false,true));
const view={reduce:false,showBody:true,camera};
const stand={x:0,z:0,face:0,epoch:1,distance:0,step:0};
window.snapshot=(index,yaw,low)=>{
  const person=pair[index];
  for(const t of pair)t.root.visible=t===person;
  person.pose(stand,0,1,.016,view,low);
  toys.rotation.y=yaw*Math.PI/180;
  toys.updateMatrixWorld(true);
  const target=person.head.getWorldPosition(new T.Vector3());
  target.y+=.127;
  camera.position.set(0,target.y,-2.37);
  camera.lookAt(0,target.y,0);
  renderer.render(scene,camera);
  return {url:renderer.domElement.toDataURL('image/jpeg',.98),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};
};`;
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
  const report=[];
  for(const version of [21,22]){
    const js=buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',target:'es2022',minify:true,
      define:{__HEARTH__:String(version===22),__SOLSTICE__:'true',__NOEL__:'true',__CLAY__:'true',__TOGETHER__:'true',__LIFE__:'true',__PLAY__:'true',__ADVENT__:'true'}}).outputFiles[0].text;
    const page=await browser.newPage({offline:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addScriptTag({content:js});
    for(const index of [0,1])for(const yaw of [-90,90,0,135,-135,180,55,-55]){
      const low=yaw<0;
      const {url,...info}=await page.evaluate(a=>snapshot(...a),[index,yaw,low]);
      const file=version+'-'+index+'-'+yaw+'.jpg';
      const bytes=Buffer.from(url.split(',')[1],'base64');
      writeFileSync(dir+file,bytes);
      report.push({version,index,yaw,low,file,...info,sha256:createHash('sha256').update(bytes).digest('hex')});
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
  const fn='src/pair/toy-hair.js';
  writeFileSync(dir+'poses.json',JSON.stringify({source:fn,digest:createHash('sha256').update(readFileSync(fn)).digest('hex'),images:report},null,2));
  console.log(report.length,report.filter(x=>x.yaw===90).map(x=>[x.version,x.index,x.calls,x.triangles]));
}finally{await browser.close()}
