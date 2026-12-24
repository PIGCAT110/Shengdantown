// X east, Z south. The plaza center is (0,0). All distances are metres.
export const scale = Object.freeze({
  world:300, core:180, plaza:46, crown:12, tree:18, lake:[60,-48,50,35],
  rail:132, street:10, lane:4, door:2.25, height:1.55, eye:1.32,
  radius:0.32, speed:2.5
});
export const distance = (a,b) => Math.hypot(b[0]-a[0], b[1]-a[1]);
export const clamp = (x,lo,hi)=>Math.max(lo, Math.min(hi,x));
export function segmentDistance([x,z],[a,b],[c,d]){
  const dx=c-a, dz=d-b;
  const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
  return Math.hypot(x-a-t*dx,z-b-t*dz);
}
export const lengthOf = path=>path.slice(1).reduce((s,p,i)=>s+distance(path[i],p),0);
export const lineDistance = (p,line)=>Math.min(...line.slice(1).map((q,i)=>segmentDistance(p,line[i],q)));
export const railPoint = (angle,r=scale.rail)=>[Math.sin(angle)*r,Math.cos(angle)*r];
export const bridgeX = z=>clamp((-z-134)*8/26,-8,0);
export const deck = z=>clamp((-z-108)/22,0,1)*5.6;
export const ground = (x,z)=>z<-108 && Math.abs(x-bridgeX(z))<=2.08 ? deck(z) : 0;
const entry=[[0,116],[0,86],[-9,65],[0,43],[0,23]];
const loop=[[0,116],[-75,88],[-108,18],[-80,-80],[0,-80],[92,-80],[100,-12],[85,67],[0,116]];
const lake=[[0,-23],[0,-25],[21,-18],[57,-21],[60,-30.5]];
const forest=[[0,-23],[0,-79],[-8,-108], [bridgeX(-130),-130],[0,-134],[0,-144]];
const rail=Array.from({length:513},(_,i)=>railPoint(Math.PI*2*i/512));
export const roads=[
  [10,[...entry.slice(0,-1),[0,-79]]],
  [10,[[-66,73],[-6,73],[36,73],[68,51],[68,0],[0,0],[-73,0],[-94,0]]],
  [10,[[-73,73],[-73,-62],[-33,-62],[0,-79],[51,-78],[83,-78]]],
  [10,lake.slice(1,-1).concat([[68,0]])],
  [4,lake.slice(-2)], [4,forest.slice(1,3)], [4,[[-50,73],[-50,88],[-65,88]]],
  [4,[[-22,0],[-22,-31],[-14,-36],[0,-36]]],
  [4,[[68,51],[77,57],[77,79],[86,93]]]
];
export const routes=[
  {id:'entry',name:'车站到广场',short:'入口街',points:entry,from:'车站',to:'中央广场'},
  {id:'loop',name:'环镇步道',short:'环镇',points:loop,from:'车站',to:'车站'},
  {id:'lake',name:'广场到冰湖',short:'湖岸',points:lake,from:'广场北缘',to:'冰湖'},
  {id:'forest',name:'北坡林间小径',short:'林道',points:forest,from:'广场北缘',to:'观景台'},
  {id:'rail',name:'环镇铁路线',short:'铁路',points:rail,from:'南站台',to:'南站台',rail:true}
].map(r=>{
  const y=p=>r.rail?0:ground(...p);
  const lengths=r.points.slice(1).map((p,i)=>Math.hypot(distance(p,r.points[i]),y(p)-y(r.points[i])));
  return {...r, lengths, length:lengths.reduce((a,b)=>a+b), speed:r.rail?10.37:scale.speed};
});
export const plots=[[-39.5,34,47,48],[-42,-33,40,38],[31.5,39+1/3,39,34]];
// Centers from the scale drawing plus a small entrance street sample.
// The station is two wings with a walkable passage under its canopy.
const centers=[
  [276,435],[276,474],[360,309],[414,309],[579,336],[611,354],
  [484,378,30,33],[741,459],[696,570],[763,573],[697,648],[763,648],
  [414,778],[453,778],[330,778],[607,778],[650,778],[725,729],
  [408,720],[544,705],[459,720]
];
export const buildings=centers.map(([u,v,w=27,h=21],i)=>({
  x:(u+w/2-540)/3, z:(v+h/2-540)/3, w:w/3,d:h/3,kind:i===6?'tower':'house'
}));
for(const [x,z,w=8,d=7,kind='house'] of [
  [-11.5,98],[12.5,98],[-14,84],[15,83],[-13,35],[14,32],
  [53,-69,8,7,'boathouse'],[1,66,5,3.5,'kiosk']
]) buildings.push({x,z,w,d,kind});
export const wings=[[-10,122+5/6,12,9],[10,122+5/6,12,9]];
export const stops=[
  ['车站',0,116,0],['广场',0,23,0],['湖畔长椅',60,-29,0],
  ['松林',-8,-108,Math.PI],['钟楼',-13.67,-36,0],['北坡',0,-144,Math.PI],
  ['南站台',0,128.3,Math.PI],['尺度样板',-3,108.7,-Math.PI/2],
  ['花园小巷',-50,76,Math.PI],['街口',-9,65,.135]
];
// Shared placement data controls both meshes and collision checks.
export const fixtures=[];
export const boxes=[];
export const discs=[];
function box(x,z,w,d,kind){boxes.push({x,z,w,d,kind});}
function fixture(kind,x,z,w,d){
  fixtures.push({kind,x,z,w,d});
  if(w)box(x,z,w,d,kind);
}
for(const b of buildings)box(b.x,b.z,b.w,b.d,b.kind);
for(const wing of wings)box(...wing,'station');
fixture('unit',-7,110.8,1,1);
fixture('door',-7,108.7,0.25,1.6);
fixture('model',-6.7,106.9,0.6,0.6);
fixture('bells',6.85,108,3.6,0.6);
fixture('bench',-5.7,105,2.5,0.85);
fixture('bench',55.6,-28.5,2.5,0.85);
fixture('bench',9,16,2.5,0.85);
fixture('clock',-5.3,112.4,0.45,0.45);
fixture('figure',0,8,0.55,0.55);
for(const s of [-1,1]){
  fixture('gate',s*5.5,85,0.62,0.62);
  for(const z of [106,95,80,44,30,18,-17,-34,-57,-70]){
    const x=(z===80?-2.4:0)+s*6.15;
    fixture('lamp',x,z,0.35,0.35);
  }
  for(const x of [33,64,83])fixture('lamp',x,-48+s*20.4,0.35,0.35);
  for(const x of [27,47,-35,-61])fixture('lamp',x,s*6.4,0.35,0.35);
}
discs.push({x:0,z:0,r:1.1,kind:'spruce'});
export const pines=[];
function pine(x,z,h){
  pines.push([x,z,h]);
  discs.push({x,z,r:0.13+h*0.031,kind:'pine'});
}
for(const tree of [[-10,106,8],[11,105,10],[7.5,102,5.4],[-16,104,6],
 [-7.4,88,7.8],[9,87,8.6],[-17,91,10],[-18,78,7],[12,70,7.5],
 [-7,46,9],[8.5,40,8],[-17,27,10],[20,23,6],[29,-16,6],
 [-5.2,-86,11],[-.9,-90,9],[-8.2,-95,12],[-2,-98,11],[-10.8,-102,11],
 [-3,-105,12],[0,-93,12],[-6.65,-92,10],[-11,-110,11],[-9,-116,10]])pine(...tree);
let seed=742971;
export function random(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
}
export function boxDistance(x,z,b){
  return Math.hypot(Math.max(0,Math.abs(x-b.x)-b.w/2),Math.max(0,Math.abs(z-b.z)-b.d/2));
}
for(let i=0;i<1800;i++){
  const x=random()*294-147,z=random()*294-147,h=3.4+random()*8;
  const r=Math.hypot(x,z), p=[x,z];
  if(r<27 || Math.abs(r-132)<4 || Math.abs(x)<6 && z<-80 || (r<82&&random()<0.87))continue;
  if(Math.hypot((x-60)/28,(z+48)/21)<1 || x>72&&z>53)continue;
  if(roads.some(([w,line])=>lineDistance(p,line)<w/2+1.9) ||
    routes.slice(0,4).some(t=>lineDistance(p,t.points)<2.75) ||
    plots.some(([u,v,w,d])=>Math.abs(x-u)<w/2 && Math.abs(z-v)<d/2))continue;
  if(boxes.some(b=>boxDistance(x,z,b)<2)||pines.some(([a,b])=>Math.hypot(x-a,z-b)<4.1))continue;
  pine(x,z,h);
}
export function obstacle(x,z,radius=scale.radius,solids=boxes){
  if(Math.max(Math.abs(x),Math.abs(z))>scale.world/2-radius)return 'boundary';
  const onBridge=z<=-108 && Math.abs(x-bridgeX(z))<=2-radius && z>=-146+radius;
  if(Math.hypot(x,z)>129.25-radius&&!onBridge)return 'rail';
  if(onBridge)return null;
  if(z<-108.6&&Math.abs(x-bridgeX(z))<2+radius)return 'bridge';
  for(const b of solids)if(boxDistance(x,z,b)<radius)return b.kind;
  for(const d of discs)if(Math.abs(x-d.x)<d.r+radius&&Math.hypot(x-d.x,z-d.z)<d.r+radius)return d.kind;
  return null;
}
// Manual input and the survey runner share the same swept movement.
export function move(p,dx,dz,slide=false,solids=boxes){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/0.09));
  let hit=null;
  for(let i=0;i<n;i++){
    const x=p.x+dx/n,z=p.z+dz/n;
    const reason=obstacle(x,z,scale.radius,solids);
    if(!reason){ p.x=x; p.z=z; continue; }
    hit=reason;
    if(!slide)break;
    if(!obstacle(x,p.z,scale.radius,solids))p.x=x;
    if(!obstacle(p.x,z,scale.radius,solids))p.z=z;
  }
  return hit;
}
export function begin(route){
  const [x,z]=route.points[0];
  return {x,z,index:0,metres:0,seconds:0,hit:null,done:false,splits:[]};
}
export function advance(s,route,seconds){
  let left=seconds*route.speed;
  while(left>1e-9&&!s.done&&!s.hit){
    const from=route.points[s.index], to=route.points[s.index+1];
    const [x,z]=[s.x,s.z];
    const rem=distance([x,z],to)*route.lengths[s.index]/distance(from,to);
    const step=Math.min(left,rem);
    const dx=(to[0]-x)*step/rem,dz=(to[1]-z)*step/rem;
    if(route.rail){s.x+=dx;s.z+=dz;}
    else s.hit=move(s,dx,dz);
    const actual=Math.hypot(s.x-x,s.z-z,route.rail?0:ground(s.x,s.z)-ground(x,z));
    s.metres+=actual;
    s.seconds+=actual/route.speed;
    left-=step;
    if(rem-step<1e-8&&!s.hit){
      s.x=to[0]; s.z=to[1];s.index++;
      s.splits.push([s.x,s.z,s.metres,s.seconds]);
      s.done=s.index===route.lengths.length;
    }
  }
  return s;
}
