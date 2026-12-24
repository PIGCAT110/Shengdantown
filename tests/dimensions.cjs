// Read the placed meshes independently of the ruler labels and the route lengths.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {buildSync} = require('esbuild');
const {chromium} = require('playwright-core');

function measure() {
  const {Scene, Matrix4, Box3, Vector3} = window.THREE;
  const scene = new Scene();
  const {hero, plaza, lake} = window.makeTown(scene);
  scene.updateMatrixWorld(true);
  const box = obj => new Box3().setFromObject(obj);
  const size = bounds => bounds.getSize(new Vector3());
  const plan = bounds => [size(bounds).x, size(bounds).z];
  const crown = new Box3();
  const rails = [];
  const values = {avatarM:size(box(hero.group)).y, plazaM:plan(box(plaza)), lakeM:plan(box(lake))};
  const m = new Matrix4(), point = new Vector3();
  for (const mesh of scene.children.filter(obj => obj.isInstancedMesh)) {
    const geo = mesh.geometry;
    for (let i=0; i<mesh.count; i++) {
      mesh.getMatrixAt(i,m);
      m.premultiply(mesh.matrixWorld);
      const [x,y,z] = point.setFromMatrixPosition(m).toArray();
      const near = (a,b,c) => Math.hypot(x-a,y-b,z-c) < .003;
      // Transform mesh vertices, avoiding the overestimation of a rotated local box.
      function bounds() {
        const result = new Box3(), pos = geo.attributes.position;
        for(let j=0;j<pos.count;j++) result.expandByPoint(point.fromBufferAttribute(pos,j).applyMatrix4(m));
        return result;
      }
      if (geo.type==='BoxGeometry') {
        if (near(0,-.61,0)) values.groundM = plan(bounds());
        if (near(0,-.013,101)) values.avenueM = size(bounds()).x;
        if (near(-50,-.011,80.5)) values.laneM = size(bounds()).x;
        if (near(-7,.5,110.8)) values.cubeM = Math.max(values.cubeM||0,size(bounds()).y);
        if (near(-7,2.33,108.7)) values.doorClearM = bounds().min.y;
        if (Math.abs(y-.2)<.001 && Math.hypot(x,z)>130 && Math.hypot(x,z)<134) {
          const chord = point.setFromMatrixColumn(m,2).length();
          rails.push({radius:Math.hypot(x,z,chord/2),chord});
        }
      }
      if (x===0 && z===0 && geo.type==='BufferGeometry') crown.union(bounds());
      if (x===0 && z===0 && geo.type==='ExtrudeGeometry') values.starTopM = bounds().max.y;
    }
  }
  values.crownM = plan(crown);
  rails.sort((a,b)=>a.radius-b.radius);
  values.railSegments = rails.length;
  values.trackRadiusM = [0,512].map(i=>rails.slice(i,i+512).reduce((s,r)=>s+r.radius,0)/512);
  values.centreLengthM = rails.reduce((s,r)=>s+r.chord,0)/2;
  return values;
}

(async()=>{
  const bundle = buildSync({stdin:{contents:
    "import * as T from 'three';import {makeTown} from './src/town.js';window.THREE=T;window.makeTown=makeTown;",
    resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0];
  const browser = await chromium.launch({channel:'msedge',headless:true});
  try {
    const page = await browser.newPage({offline:true});
    await page.addScriptTag({content:bundle.text});
    const actual = await page.evaluate(measure);
    console.log(actual);
    const reference = {groundM:[300,300],avenueM:10,laneM:4,cubeM:1,doorClearM:2.25,avatarM:1.55,
      plazaM:[46,46],starTopM:18,crownM:[12,12],lakeM:[50,35],railSegments:1024,
      trackRadiusM:[131.25,132.75],centreLengthM:1024*132*Math.sin(Math.PI/512)};
    for (const [key,value] of Object.entries(reference)) {
      const data = [actual[key]].flat();
      assert.equal(data.length,[value].flat().length);
      for (const [i,target] of [value].flat().entries()) assert(Math.abs(data[i]-target)<.001,key);
    }
    const sources = Object.fromEntries(['src/town.js','src/forms.js','src/world.js'].map(file=>
      [file,createHash('sha256').update(fs.readFileSync(file)).digest('hex')]));
    fs.mkdirSync('evidence/T01',{recursive:true});
    fs.writeFileSync('evidence/T01/dimensions.json',JSON.stringify({
      edge:browser.version(),sources,toleranceM:.001,reference,actual
    },null,2)+'\n');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
