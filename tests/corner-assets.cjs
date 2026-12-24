// Instantiate the same source meshes in an isolated browser page. These are
// model-space inventories including hidden components, not frame measurements.
const {launch,fs,root,file,hash,assert}=require('./corner-env.cjs');
const esbuild=require('esbuild');
const code=esbuild.buildSync({bundle:true,write:false,format:'iife',stdin:{resolveDir:process.cwd(),contents:`
  import * as T from 'three';
  import {textileKit} from './src/corner/craft.js';
  import {traveller} from './src/corner/friends.js';
  import {snowman,chimes,cat} from './src/corner/props.js';
  import {streets} from './src/corner/street.js';
  const assets={},kit=textileKit();
  function inspect(key,load){
    const scene=new T.Scene();load(scene);scene.updateMatrixWorld(true);
    const bounds=new T.Box3(),surfaces={},g=new Set();let lines=0,triangles=0,parts=0,bones=0,skinned=0,blended=0;
    scene.traverse(o=>{
      if(o.isBone)bones++;
      if(!o.isMesh&&!o.isLineSegments)return;
      if(o.isSkinnedMesh){
        skinned++;
        const w=o.geometry.attributes.skinWeight;
        for(let j=0;j<w.count;j++){
          const a=[w.getX(j),w.getY(j),w.getZ(j),w.getW(j)];
          if(!a.every(n=>n>=0&&Number.isFinite(n))||Math.abs(a.reduce((v,n)=>v+n)-1)>.0001)
            throw Error('Bad skin weights on '+o.name);
          if(a.filter(v=>v>.001).length>1)blended++;
        }
      }
      g.add(o.geometry.uuid);
      const n=(o.geometry.index?.count??o.geometry.attributes.position.count)*(o.count??1);
      if(o.isLineSegments){lines+=n/2;return;}
      const id=o.name||'other';
      surfaces[id]=(surfaces[id]||0)+n/3;triangles+=n/3;parts+=o.count??1;
      // Stand height excludes unmounted winter sport equipment. The counts
      // still include every mesh, including the hidden accessories.
      let visible=true;
      for(let p=o;p;p=p.parent)visible=visible&&p.visible;
      if(visible&&!o.material.transparent)bounds.expandByObject(o,true);
    });
    assets[key]={parts,triangles,lines,geometries:g.size,surfaces,bones,skinned,blended,
      opaqueSizeM:bounds.getSize(new T.Vector3()).toArray(),minM:bounds.min.toArray(),maxM:bounds.max.toArray()};
  }
  for(let i=0;i<2;i++)inspect(i?'aran':'xiaoman',scene=>{
    const t=traveller(scene,kit,i);
    t.pose({x:0,z:0,face:0,step:0},0,0,0,{reduce:true,showBody:true,camera:new T.PerspectiveCamera()},false,null);
  });
  inspect('cat',scene=>cat(scene,kit)(0,true));
  inspect('chimes',scene=>chimes(scene,kit));
  inspect('snowman',scene=>snowman(scene,kit));
  inspect('streetExtras',scene=>streets(scene,kit).finish());
  window.inventory=assets;
`}}).outputFiles[0].text;
(async()=>{
  const browser=await launch();
  try{
    const page=await browser.newPage({offline:true});await page.addScriptTag({content:code});
    const assets=await page.evaluate(()=>window.inventory);
    for(const [key,s] of Object.entries(assets))console.log(key,s.opaqueSizeM,s.triangles,s.lines,s.bones,s.skinned,s.blended);
    for(const k of ['xiaoman','aran']){
      assert(Math.abs(assets[k].opaqueSizeM[1]-1.55)<.01);
      assert(assets[k].bones>=23&&assets[k].skinned>=9&&assets[k].blended>2500);
    }
    assert(assets.cat.bones>=43&&assets.cat.skinned>=12&&assets.cat.blended>20000);
    fs.writeFileSync(root+'/assets.json',JSON.stringify({sha256:hash(file),edge:browser.version(),assets},null,2)+'\n');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
