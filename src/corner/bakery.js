import * as T from 'three';
import {stove,pastry,fieldstone,logFire,freshBread} from './hearth.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {adventBakehouse} from '../advent/bakehouse.js';
import {cabin} from '../visit/layout.js';
import {pi,paint,seeded,turned,group,workshop} from './craft.js';

// The bakehouse looks east, keeping the original south entrance clear.
const {x,z}=cabin;
export const bakeSpot={name:'姜饼工坊',x:x-.605,z:z-.545,yaw:pi/2+.114,tilt:.253,friend:[x+1.481,z+.235]};
export const tray={center:-.602,edge:.386,lip:.928,cutter:-.782,u:-.04,rim:.9685};
export const bakeSolids=[
  {x:x+.47,z,w:1.36,d:2.91,kind:'worktop'},
  {x:x+3.44,z:z-2.06,w:1.56,d:2.13,kind:'oven'},
  {x:x+3.89,z:z+1.1,w:.71,d:4.21,kind:'cupboard'}
];

export function biscuit(){
  const s=new T.Shape();
  s.moveTo(-.039,.065);
  s.bezierCurveTo(-.126,.175,.126,.175,.039,.065);
  s.bezierCurveTo(.169,.091,.16,-.015,.056,.004);
  s.bezierCurveTo(.183,-.16,.039,-.155,0,-.067);
  s.bezierCurveTo(-.039,-.155,-.183,-.16,-.056,.004);
  s.bezierCurveTo(-.16,-.015,-.169,.091,-.039,.065);
  const base=new T.ExtrudeGeometry(s,{depth:.017,bevelThickness:.004,bevelSize:.005,bevelSegments:6,curveSegments:39}).rotateX(-pi/2);
  base.deleteAttribute('normal');base.deleteAttribute('uv');
  const cookie=mergeVertices(base,.000017);
  cookie.computeVertexNormals();
  const pt=cookie.attributes.position,uv=[];
  for(let i=0;i<pt.count;i++)uv.push(2.53*(pt.getX(i)+.157),2.53*(pt.getZ(i)+.154+.49*pt.getY(i)));
  cookie.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const outline=s.getSpacedPoints(250).slice(0,-1);
  // A folded copper cutting strip with an open centre and rolled upper edge.
  const rim=new T.TubeGeometry(new T.CatmullRomCurve3(
    outline.map(p=>new T.Vector3(p.x,.059,-p.y)),true),368,.0035,14,true);
  const band=new T.ExtrudeGeometry(s,{depth:.059,bevelEnabled:false,curveSegments:72});
  const pos=band.attributes.position,first=band.groups[1].start;
  const raw=new T.BufferGeometry();
  raw.setAttribute('position',new T.BufferAttribute(pos.array.slice(first*3),3));
  const wall=mergeVertices(raw,.00001);
  wall.computeVertexNormals();wall.rotateX(-pi/2);
  const line=new T.TubeGeometry(new T.CatmullRomCurve3([
    [-.021,-.089],[-.011,-.08],[0,-.077],[.012,-.08],[.021,-.089]
  ].map(([x,z])=>new T.Vector3(x,0,z))),19,.0037,7);
  const piping=new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:12},(_,i)=>
    new T.Vector3(.003*Math.sin(i*1.7),0,(i-5.5)*.0043))),18,.0034,7);
  return {cookie,rim,wall,line,piping};
}

export function bakery(scene,kit){
  const root=group(scene,x,0,z,-pi/2),w=workshop(root,kit,true,true),rng=seeded(526);
  const {put,cube,box,ball,dot,stick}=w;
  const brass=0xf7a456,cedar=0xc9804b,beam=0x885334,green=0x417364,sugar=0xffefca;
  const disk=(x,y,z,a,b)=>put('disk','shadow',0x361306,x,y,z,a,1,b);
  // Floor boards and low joinery sit just above the original finish.
  for(let i=0;i<6;i++){
    const u=-.64+i*.7;
    cube('post',0x274d46,u,.48,-3.89,.702,.855,.68);
    cube('post',green,u,.49,-3.53,.68,.765,.059);
    box('post',0x4d7b67,u,.49,-3.49,.54,.599,.082);
    ball('copper',brass,u+(i%2?-.228:.228),.76,-3.409,.045,.045,.046);
  }
  box('wood',cedar,1.09,.974,-3.85,4.26,.133,.827);
  for(const s of [-1,1]){
    cube('post',beam,s*3.08,2.42,-4.1,.226,4.72,.24);
    stick('post',beam,[s*3.08,2.94,-4.08],[s*2.04,4.42,-4.08],.115);
    cube('wood',beam,s*3.13,3.65,0,.211,.18,8.39);
  }
  // Cold light through the recessed blue casement.
  const sky=paint(512,(g,n)=>{
    const grad=g.createLinearGradient(0,0,0,n);
    for(const [k,c] of [[0,'#4c7ccd'],[.36,'#ef9eaf'],[.58,'#ffe8be'],[.86,'#9ababf'],[1,'#fff6fa']])grad.addColorStop(k,c);
    g.fillStyle=grad;g.fillRect(0,0,n,n);
    for(let j=0;j<2;j++)for(let i=-1;i<8;i++){
      const X=i*95+42*rng(),Y=114+95*rng()+j*114;
      for(const side of [-1,1]){
        g.fillStyle=j?(side>0?'#899acb':'#6b7fb9'):(side>0?'#f6e2dd':'#a7aada');
        g.beginPath();g.moveTo(X,Y);
        for(let l=1;l<17;l++)g.lineTo(X+side*(l*8+rng()*9),Y+12*l+rng()*13);
        g.lineTo(X-side*23,Y+202);g.fill();
        g.fillStyle='#fff5f3b0';g.beginPath();g.moveTo(X,Y);
        for(let l=1;l<14;l++)g.lineTo(X+side*(l*4+rng()*4),Y+6*l+rng()*6);
        for(let l=13;l>0;l--)g.lineTo(X+side*(l*4+rng()*3),Y+6*l+rng()*45);g.fill();
      }
    }
    for(let i=0;i<26;i++){
      const x=rng()*512,y=242+174*rng(),h=64+93*rng();
      for(let k=4;k>=0;k--)for(const dy of [9,0]){
        const w=h*(.076+.042*k),top=y+h*k*.16+dy;
        g.beginPath();g.moveTo(x,top);g.quadraticCurveTo(x-w*.27,top+h*.26,x-w,top+h*.31);
        for(let i=0;i<=8;i++)g.lineTo(x-w+w*i*.25,top+h*.31+11*rng());
        g.quadraticCurveTo(x+w*.34,top+h*.26,x,top);
        g.fillStyle=dy?'#405774':'#d2def1';g.fill();
      }
    }
  });
  stove(w,kit,sky);
  kit.mats.bakeWindow=new T.MeshBasicMaterial({map:sky,color:new T.Color(1.38,1.31,1.18)});
  cube('bakeWindow',0xffffff,1.94,2.039,-4.211,2.189,1.956,.035);
  for(let i=0;i<5;i++)cube('post',0x234c60,.846+i*.549,2.046,-4.14,i%4?.042:.099,2.062,.125);
  for(let i=0;i<4;i++)cube('wood',0x2b5064,1.94,1.072+i*.649,-4.138,2.292,i%3?.049:.118,.129);
  for(let i=0;i<2;i++){
    const y=1.677+i*.605;
    box('wood',cedar,-.08,y,-3.985,1.699,.104,.501);
    for(const s of [-1,1])stick('post',beam,[s*.66-.08,y-.288,-4.183],[s*.66-.08,y-.061,-3.849],.066);
  }
  freshBread(w,kit);
  const vase=turned([[0,0],[.12,0],[.143,.042],[.153,.131],[.09,.286],[.09,.302],[.116,.335],[.097,.35],[.077,.331],[.071,.261]]);
  put(vase,'enamel',0xffe2b5,2.63,1.041,-3.699,1,1,1);
  put('ring','enamel',sugar,2.747,1.266,-3.693,.083,.085,.143);
  for(let i=0;i<7;i++){
    const x=2.63+.24*Math.sin(i*2.35),y=1.61+.197*rng(),z=-3.71+.143*Math.cos(i*2.35);
    stick('plain',0x675331,[2.63,1.339,-3.692],[x,y,z],.007);
    for(let k=0;k<5;k++){
      const a=k*1.37;
      dot('enamel',0xc6261d,x+.047*Math.cos(a),y+.048*Math.sin(a),z+.028*rng(),.033,.035,.032);
      if(k<2)ball('plain',0x496b36,x+.044*(k?1:-1),y-.061,z,.041,.073,.016,0,.18,k?-.81:.81);
    }
  }
  put('pole','copper',brass,.302,1.213,-3.86,.223,.324,.223);
  ball('copper',brass,.302,1.372,-3.86,.232,.061,.232);
  ball('wood',beam,.302,1.443,-3.86,.054,.044,.054);
  // Radiating arch stones surround a recessed hearth.
  const ox=-2.068;
  cube('plain',0x321c19,ox,.971,-3.604,1.939,1.153,1.176);
  put('pole','plain',0x3e201a,ox,1.32,-3.604,.916,1.179,.916,pi/2);
  ball('felt',0xb78565,ox,1.625,-3.704,1.012,1.061,.527);
  for(let i=0;i<10;i++)put(fieldstone,'fieldstone',0xc29277,ox,2.441+i*.244,-3.695,1.11,.243,.931);
  const stone=()=>[0xe0c0a6,0xe4cbb4,0xc89d85,0xdab7a0][Math.floor(4*rng())];
  for(let i=0;i<3;i++)for(let j=-2;j<=2;j++)put(fieldstone,'fieldstone',stone(),ox+j*.423,.17+i*.229,-3.412,.417,.227,1.482);
  for(const s of [-1,1])for(let i=0;i<2;i++)put(fieldstone,'fieldstone',stone(),ox+s*.852,.888+i*.302,-3.421,.384,.3,1.29);
  for(let i=-5;i<=5;i++){
    const a=i*pi/11;
    put(fieldstone,'fieldstone',stone(),ox+.856*Math.sin(a),1.335+.856*Math.cos(a),-3.419,.266,.431,1.303,0,0,-a);
  }
  for(let i=-5;i<=5;i++){
    const a=i*pi/11;
    box('felt',i%2?0x79432e:0x653523,ox+.591*Math.sin(a),1.334+.591*Math.cos(a),-3.048,.174,.139,.27,0,0,-a);
  }
  for(const s of [-1,1])for(let j=0;j<3;j++)
    box('felt',0x764231,ox+s*.584,.833+j*.203,-3.048,.142,.201,.27);
  const flame=logFire(root,ox);
  for(let i=-1;i<=1;i++)put('pole','post',0x482018,ox+i*.162,.866,-2.785,.062,.47,.069,.42,.5,i?1.24*i:1.86);
  for(let i=0;i<32;i++)dot(i%2?'glow':'plain',i%2?0xff5317:0x4e251c,ox+rng()-.5,.773,-2.886+rng()*.142,.03,.032,.031);
  const glow=new T.Sprite(new T.SpriteMaterial({map:kit.radial,color:0xff6613,transparent:true,opacity:.704,blending:T.AdditiveBlending,depthWrite:false}));
  glow.position.set(ox,1.13,-2.649);glow.scale.set(2.32,2.07,1);root.add(glow);
  put('disk','spill',0xff9626,ox,.062,-2.12,2.8,1,2.89);
  // Turned legs, pastry board, sheet pan, and cut biscuits.
  const leg=turned([[0,0],[.057,0],[.064,.004],[.069,.015],[.069,.03],[.064,.036],
    [.068,.063],[.082,.134],[.089,.198],[.09,.231],[.089,.247],[.084,.263],[.072,.281],
    [.065,.292],[.064,.299],[.067,.305],[.079,.309],[.086,.316],[.09,.33],[.086,.344],
    [.08,.351],[.069,.355],[.066,.364],[.066,.388],[.073,.409],[.085,.429],[.089,.448],
    [.091,.47],[.091,.492],[.098,.496],[.101,.502],[.101,.514],[.097,.52],[.09,.526],[.092,.652]],52);
  disk(0,.061,-.47,4,2.44);
  for(const s of [-1,1])for(const k of [-1,1]){
    const u=s*1.052,v=-.47+k*.443;
    put(leg,'post',green,u,.06,v,1,1,1);disk(u,.064,v,.468,.435);
    for(const [h,r] of [[.087,.07],[.393,.091],[.57,.102]])
      put('pole','copper',0xbf7438,u,h,v,r,.006,r);
  }
  box('wood',green,0,.648,-.47,2.408,.181,1.071);
  const tableShape=new T.Shape();
  tableShape.moveTo(-.84,-.679);tableShape.lineTo(.84,-.679);
  tableShape.bezierCurveTo(1.637,-.679,1.637,.679,.84,.679);
  tableShape.lineTo(-.84,.679);tableShape.bezierCurveTo(-1.637,.679,-1.637,-.679,-.84,-.679);
  const block=new T.ExtrudeGeometry(tableShape,{depth:.102,bevelThickness:.017,bevelSize:.016,bevelSegments:9,curveSegments:83});
  block.deleteAttribute('normal');
  const table=mergeVertices(block);table.computeVertexNormals();
  put(table,'plank',0xc78650,0,.729,-.47,1,1,1,-pi/2);
  const pan=new RoundedBoxGeometry(1,1,1,5,.067);
  const {center,edge}=tray;
  put(pan,'enamel',0x463639,.015,.871,center,1.062,.044,.792);
  for(const s of [-1,1]){
    put(pan,'enamel',0x746354,.015,.895,center+s*edge,1.047,.057,.021);
    put(pan,'enamel',0x746354,.015+s*.52,.895,center,.021,.057,.771);
    stick('copper',0xc38250,[-.506,tray.lip-.005,center+s*.385],[.536,tray.lip-.005,center+s*.385],.005);
    stick('copper',0xc38250,[.015+s*.52,.923,center-edge],[.015+s*.52,.923,center+edge],.005);
  }
  box('felt',0xedaa59,0,.899,center+.002,1.002,.013,.737);
  const cake=biscuit();
  kit.mats.cutter=kit.mats.copper.clone();kit.mats.cutter.side=T.DoubleSide;
  for(const u of [-.326,0,.326])for(const d of [tray.cutter,center+.161]){
    const c=u===0&&d===tray.cutter;
    if(c){
      put(cake.wall,'cutter',brass,tray.u,tray.rim-.0625,d,1,1,1);
      put(cake.rim,'copper',brass,tray.u,tray.rim-.0625,d,1,1,1);
    }else put(cake.cookie,'felt',u<0?0xb5622a:d<-.5?0xbd682f:0xcc7433,u,.911,d,1,1,1);
    disk(c?tray.u:u,.907,d,.461,.314);
    if(!c){
      for(const s of [-1,1]){
        dot('enamel',0x492016,u+s*.019,.934,d-.105,.007,.006,.007);
        put(cake.piping,'felt',sugar,u+s*.102,.933,d-.035,1,1,1,0,.18*s);
        put(cake.piping,'felt',sugar,u+s*.081,.933,d+.071,1,1,1,0,-.57*s);
      }
      put(cake.line,'felt',sugar,u,.933,d,1,1,1);
      for(const i of [0,1,2])dot('enamel',i%2?sugar:d<-.5?0x25794a:0xd02922,u,.935,d+.027-i*.027,.009,.007,.009);
    }
  }
  const bowl=turned([[0,0],[.09,0],[.133,.048],[.172,.111],[.198,.209],[.19,.217],[.177,.214],[.146,.103],[.092,.046],[0,.03]],80);
  put(bowl,'enamel',0xd8edf3,.938,.849,-.744,1,1,1);
  ball('snow',sugar,.938,.979,-.744,.143,.047,.143);
  put('pole','post',0xe79e5b,.871,.925,-.185,.073,.502,.073,0,.54,pi/2);
  put('pole','post',cedar,.871,.925,-.185,.033,.76,.033,0,.54,pi/2);
  for(const s of [-1,1])ball('wood',cedar,.871+s*.319,.925,-.185-s*.191,.073,.043,.045,0,.54);
  disk(.018,.851,center,1.914,1.274);
  disk(.944,.851,-.744,.553,.484);
  put('disk','shadow',0x361306,.877,.851,-.185,1.161,1,.348,0,.54);
  const lamp=turned([[.052,.239],[.08,.231],[.088,.201],[.148,.171],[.216,.104],[.235,.045],[.246,.022],[.25,.003],[.24,0]].reverse(),48);
  put(lamp,'copper',brass,0,2.304,-.47,1,1,1);
  put('pole','glow',sugar,0,2.314,-.47,.236,.018,.236);
  ball('glow',0xffdeb3,0,2.301,-.47,.055,.054,.055);
  stick('plain',0x432a22,[0,2.519,-.47],[0,4.821,-.47],.015);
  put('pole','copper',brass,0,2.563,-.47,.047,.109,.047);
  put('ring','copper',brass,0,2.314,-.47,.248,.248,.059,pi/2);
  pastry(w,kit);
  const snow=kit.aura?adventBakehouse(w,kit,tray):null;
  w.finish();
  return function update(view,clock,level,low,reduce){
    root.visible=Math.hypot(view.position.x-x,view.position.z-z)<18;
    if(!root.visible)return;
    kit.mats.bakeWindow.color.setRGB(1.38-.592*level,1.31-.508*level,1.18-.259*level);
    kit.mats.coolPane.color.copy(kit.mats.bakeWindow.color).multiplyScalar(.767);
    snow?.(clock,reduce);
    flame(clock,low);
  };
}
