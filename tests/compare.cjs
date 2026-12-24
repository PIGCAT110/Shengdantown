// Build and run the same metre-scale street in two local WebGL libraries.
const fs=require('node:fs');
const {gzipSync}=require('node:zlib');
const {buildSync}=require('esbuild');
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const engines = {
  three:`
    import * as T from 'three';
    const renderer=new T.WebGLRenderer({canvas, antialias:true});
    const scene=new T.Scene();
    scene.background=new T.Color(0xddeaf4);
    const camera=new T.PerspectiveCamera(52,960/540,0.1,250);
    scene.add(new T.HemisphereLight(0xffffff,0x999999,1.8));
    const sun=new T.DirectionalLight(0xffffff,2);sun.position.set(1,2,1);scene.add(sun);
    function add(x,y,z,w,h,d,c){
      const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:0.85}));
      m.position.set(x,y,z);scene.add(m);return m;
    }
    function render(z){camera.position.set(0,2.3,z);camera.lookAt(0,1,z-10);renderer.render(scene,camera)}
    const project=()=>new T.Vector3(0,1.55,0).project(camera).y;
  `,
  babylon:`
    import {Engine} from '@babylonjs/core/Engines/engine.js';
    import {Scene} from '@babylonjs/core/scene.js';
    import {Vector3} from '@babylonjs/core/Maths/math.vector.js';
    import {Color3,Color4} from '@babylonjs/core/Maths/math.color.js';
    import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera.js';
    import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight.js';
    import {DirectionalLight} from '@babylonjs/core/Lights/directionalLight.js';
    import {CreateBox} from '@babylonjs/core/Meshes/Builders/boxBuilder.js';
    import {PBRMaterial} from '@babylonjs/core/Materials/PBR/pbrMaterial.js';
    const engine=new Engine(canvas,true);
    const scene=new Scene(engine);scene.useRightHandedSystem=true;
    scene.clearColor=new Color4(.866,.918,.957,1);
    const camera=new FreeCamera('camera',new Vector3(0,2.3,10),scene);
    camera.minZ=.1;camera.maxZ=250;camera.fov=52*Math.PI/180;
    new HemisphericLight('hemi',new Vector3(0,1,0),scene);
    new DirectionalLight('sun',new Vector3(-1,-2,-1),scene);
    function add(x,y,z,w,h,d,c){
      const m=CreateBox('box',{width:w,height:h,depth:d},scene);
      m.material=new PBRMaterial('surface',scene);
      m.material.albedoColor=Color3.FromInts(c>>16,(c>>8)&255,c&255).toLinearSpace();
      m.material.metallic=0;m.material.roughness=.85;
      m.position.set(x,y,z);return m;
    }
    function render(z){camera.position.set(0,2.3,z);camera.setTarget(new Vector3(0,1,z-10));scene.render()}
    const project=()=>Vector3.TransformCoordinates(new Vector3(0,1.55,0),scene.getTransformMatrix()).y;
  `
};
const shared=`
  const objects=[];
  function block(...args){const m=add(...args);objects.push(m);return m}
  block(0,-.12,-25,75,.22,130,0xe5ecf5);block(0,-.05,-25,10,.1,110,0xb6c5c9);
  for(let i=0;i<5;i++)for(const side of [-1,1]){
    const z=-i*13,x=side*10;
    block(x,2.35,z,8,4.7,7,0xd1b5a2);block(x,4.95,z,8.6,.5,7.6,0xeff3f5);
    block(side*5.96,1.125,z,.12,2.25,1.4,0x385547);
  }
  block(-2,.5,0,1,1,1,0xb45239);const doll=block(0,.775,0,.6,1.55,.35,0xb45239);
  const arm=block(.4,1,0,.2,.52,.2,0xad784e);
  window.sample=async()=>{
    render(10);
    READY
    const gl=canvas.getContext('webgl2');
    if(!gl)throw Error('WebGL2 unavailable');
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    await frame();render(10);
    const pixel=new Uint8Array(4);gl.readPixels(480,220,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
    const first=performance.now()-window.start,top=(1-project())*270;
    const gaps=[];
    let prior=await frame();
    for(let i=0;i<45;i++){
      arm.rotation.x=Math.sin(i*.18)*.45;
      render(10-i*.1);
      const now=await frame();
      if(i>=5)gaps.push(now-prior);
      prior=now;
    }
    gaps.sort((a,b)=>a-b);
    return {meshes:objects.length,firstMs:+first.toFixed(1),headY:+top.toFixed(2),pixel:[...pixel],
      medianMs:+gaps[19].toFixed(2),p95Ms:+gaps[37].toFixed(2),errors:gl.getError()};
  };
`;
(async()=>{
  const out='evidence/T01';
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try{
    const results={edge:browser.version(),runs:{}};
    for(const [name,body] of Object.entries(engines)){
      const contents='const canvas=document.querySelector("canvas");'+body+shared.replace('READY',name==='babylon'?'await scene.whenReadyAsync();':'');
      const code=buildSync({stdin:{contents,resolveDir:process.cwd()},bundle:true,minify:true,write:false,format:'iife'}).outputFiles[0].text;
      results.runs[name]={bytes:Buffer.byteLength(code),gzip:gzipSync(code).length,trials:[],code};
    }
    for(let pass=0;pass<3;pass++){
      for(const name of pass%2?['babylon','three']:['three','babylon']){
        const p=await browser.newPage({offline:true,viewport:{width:960,height:540}});
        p.on('pageerror',err=>console.error(err.message));
        p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300));});
        await p.setContent('<style>body{margin:0}</style><canvas width=960 height=540></canvas>');
        await p.evaluate(()=>window.start=performance.now());
        await p.addScriptTag({content:results.runs[name].code});
        const data=await p.evaluate(()=>Promise.race([window.sample(),new Promise((_,reject)=>setTimeout(()=>reject(Error('sample timeout')),12000))]));
        assert.equal(data.errors,0);assert.equal(data.meshes,35);
        if(pass===0)await p.screenshot({path:out+'/'+name+'.png'});
        console.log(name,data);results.runs[name].trials.push(data);await p.close();
      }
    }
    for(const item of Object.values(results.runs))delete item.code;
    assert(Math.abs(results.runs.three.trials[0].headY-results.runs.babylon.trials[0].headY)<.1);
    fs.writeFileSync(out+'/comparison.json',JSON.stringify(results,null,2)+'\n');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
