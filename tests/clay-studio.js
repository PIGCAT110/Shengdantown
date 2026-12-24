import * as T from 'three';
import {resident} from '../src/advent/people.js';
import {puppy} from '../src/advent/puppy.js';
import {reindeer} from '../src/advent/reindeer.js';
import {critter} from '../src/advent/wildlife.js';
import {cast} from '../src/life/schedule.js';
import {cat} from '../src/corner/tabby.js';
const people=['station','post','baker','lantern','gift','child','pippin','skate','keeper','bridge'];
const pets=['tabby','corgi','spaniel','husky','hare','deer','robin-station','robin-bakery','robin-plaza','robin-lake'];
const swatches=[0xaecddb,0x96c6c3,0xf3ce99,0x9cbbda,0xecb4ac,0xf4d6a6,0x94cecb,0xc2b4d6,0x9fbeb9,0xe7bf9d];
const names=[...people,...pets];
window.roles=names.map(role=>({role,name:cast.find(r=>r.role===role)?.name||'小橘'}));
const kit={},scene=new T.Scene(),camera=new T.OrthographicCamera(-.5,.5,.5,-.5,.01,25);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(560,630);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const sky=new T.HemisphereLight(0xfff8f5,0xffdecd,1.66);
const sun=new T.DirectionalLight(0xffedcd,2.3),edge=new T.DirectionalLight(0xffe7bd,2.3);
sun.position.set(-3,5,5);edge.position.set(2,3,-3);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-1.75,right:1.75,top:2.1,bottom:-1.4,near:.5,far:16});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias=.003;sun.shadow.bias=-.00022;sun.shadow.radius=3;
scene.add(sun,edge,sky);
const floor=new T.Mesh(new T.PlaneGeometry(18,18),new T.ShadowMaterial({opacity:.17,color:0x522e29}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const board=document.createElement('canvas');board.width=560;board.height=630;
const ctx=board.getContext('2d');
const backdrop=new T.CanvasTexture(board);backdrop.colorSpace=T.SRGBColorSpace;scene.background=backdrop;
const display=new T.Group();scene.add(display);
const cache={};
function model(role){
  if(cache[role])return cache[role];
  const r=cast.find(n=>n.role===role);
  if(role==='tabby'){
    const update=cat(display,kit,true);
    return cache[role]={root:update.nodes.root,pose(time,x,y,z,d,reply){
      update(time,false,true,0,{cat:!!reply,shared:true,playAt:time-(reply?.27:12),epoch:1});
      this.root.position.set(0,0,0);this.root.rotation.y=reply?Math.PI+.5:Math.PI+.2;
      this.expression=update.report().expression;
    }};
  }
  return cache[role]=r.dog?puppy(kit,r.role==='spaniel',r.role,true):role==='deer'?reindeer(kit,true):
    r.height?critter(kit,r,true):resident(kit,role,true);
}
window.pose=(role,active)=>{
  const i=names.indexOf(role),toy=model(role);
  display.clear();display.add(toy.root);display.rotation.y=0;
  const visitor=i<10,guest=role==='tabby',bird=role.startsWith('robin');
  const turn=(i%2?1:-1)*(visitor?.182:bird?.46:role==='deer'?.523:.359);
  const when=active?5.12:guest?4.31:3.91;
  toy.pose(when,active?.12:.3,0,-turn*.38,active?1:0,active?1:0,false,
    visitor&&active?{wave:1,talk:.4,lean:.32,expression:'laugh'}:null);
  if(!guest)toy.root.rotation.y=turn;
  display.updateMatrixWorld(true);
  display.traverse(m=>m.skeleton?.update());
  const bounds=new T.Box3().setFromObject(display,true);
  const at=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  const span=Math.max(size.y*1.228,size.x*1.375),w=span*4/9;
  at.y+=span*.007;
  camera.position.set(at.x,at.y+.89,at.z+7.9);
  camera.lookAt(at);Object.assign(camera,{left:-w,right:w,top:.5*span,bottom:-.5*span});
  camera.updateProjectionMatrix();floor.position.y=bounds.min.y+.002;
  const bg=new T.Color(swatches[(i+(visitor?0:3))%10]);
  const grad=ctx.createLinearGradient(0,0,0,630);
  grad.addColorStop(0,'#'+bg.getHexString());
  grad.addColorStop(.74,'#'+bg.lerp(new T.Color(0xfff4d9),.36).getHexString());
  grad.addColorStop(1,'#'+bg.lerp(new T.Color(0xfff6db),.63).getHexString());
  ctx.fillStyle=grad;ctx.fillRect(0,0,560,630);
  const y=315+630*(at.y-bounds.min.y)/span;
  ctx.save();ctx.translate(280,y-2);ctx.scale(1,.174);
  const shade=ctx.createRadialGradient(0,0,0,0,0,202);
  shade.addColorStop(0,'rgba(87,46,33,0.36)');shade.addColorStop(1,'rgba(65,24,14,0)');
  ctx.fillStyle=shade;ctx.fillRect(-210,-210,420,420);ctx.restore();backdrop.needsUpdate=true;
  renderer.render(scene,camera);
  return {url:renderer.domElement.toDataURL('image/jpeg',.96),expression:toy.expression,gesture:toy.gesture,
    triangles:renderer.info.render.triangles,draws:renderer.info.render.calls};
};
