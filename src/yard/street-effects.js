import * as T from 'three';
import {workshop,group,pi,tau} from '../corner/craft.js';
import {overview,lampLinks,radius} from './streets.js';
const red=0xbd2b20,gold=0xffc055,cream=0xffedb0,green=0x145640,black=0x302223,orange=0xe48524;
const colors=[red,0x31d5af,gold,0xfc6297,0x89ceff];
function bear(b,x,y,z){
  b.ball('felt',0xa15929,x,y,z,.229,.268,.209);
  b.ball('felt',0xb66d31,x,y+.322,z,.29,.256,.256);
  b.dot('felt',cream,x,y+.245,z+.206,.151,.105,.086);
  b.dot('plain',black,x,y+.282,z+.288,.039,.03,.031);
  for(const s of [-1,1]){
    b.dot('felt',0x824121,x+.196*s,y+.498,z,.106,.117,.095);
    b.dot('felt',0xe8996a,x+.196*s,y+.498,z+.068,.064,.076,.032);
    b.ball('felt',0x965125,x+s*.209,y+.013,z+.056,.092,.163,.08,-.5,0,s*.368);
    b.dot('felt',0xd29156,x+.216*s,y-.181,z+.238,.075,.081,.026);
    b.dot('plain',0xffffff,x+.117*s-.006,y+.368,z+.247,.009,.01,.011);
    b.dot('plain',black,x+.117*s,y+.352,z+.223,.029,.039,.025);
    b.dot('felt',0xa45828,x+.216*s,y-.181,z+.124,.131,.159,.131);
  }
  b.dot('copper',gold,x,y+.148,z+.223,.045,.045,.024);
  b.box('knit',green,x-.068,y+.033,z+.224,.095,.247,.049,0,0,-.312);
  for(const dx of [-.114,-.047])b.box('knit',cream,x+dx,y-.047,z+.254,.036,.016,.013);
  b.put('ring','knit',green,x,y+.162,z,.226,.228,.498,pi/2);
}
function accent(kit,kind){
  const node=new T.Group(),b=workshop(node,kit);
  if(kind==='snowman'){
    const cord=i=>{const x=(i-6)*.15;return [x,1.004+.484*x*x,.062+.516*Math.cos(x*1.63)];};
    for(let i=1;i<=12;i++){
      b.stick('post',black,cord(i-1),cord(i),.019);
      const [x,y,z]=cord(i);
      b.dot('glow',colors[i%5],x,y-.025,z,.068,.081,.069);
    }
    b.put('disk','spill',gold,0,.071,.38,2.94,1,2.8);
  }else if(kind==='bench'){
    b.ball('felt',orange,-.221,.771,.04,.48,.236,.295);
    b.ball('felt',cream,-.208,.694,.194,.435,.126,.163);
    b.ball('felt',orange,-.534,.88,.129,.232,.198,.211);
    for(let j=0;j<3;j++)b.dot('felt',0xad4c19,-.285+j*.132,.967,.086,.035,.044,.143);
    for(const s of [-1,1]){
      const x=-.534+s*.117;
      b.put('cone','felt',orange,x,1.081,.101,.092,.183,.097,0,0,-s*.23);
      b.dot('plain',black,-.534+s*.089,.874,.324,.041,.011,.011);
      b.dot('felt',cream,-.534+s*.045,.812,.317,.067,.038,.032);
    }
    b.dot('felt',0xe16951,-.534,.833,.351,.023,.021,.02);
    for(const s of [-1,1]){
      b.put('cone','felt',0xf69982,-.534+s*.117,1.066,.163,.053,.129,.026,0,0,-s*.23);
      for(const j of [-1,1])b.stick('felt',0x945638,[-.534+s*.086,.817+j*.017,.34],[-.534+s*.257,.812+j*.047,.353],.005);
    }
    b.dot('felt',0xe67a17,.13,.703,.231,.267,.089,.096,0,.19);
  }else if(kind==='birdhouse'){
    b.ball('felt',black,.095,2.456,0,.202,.246,.186);
    for(const s of [-1,1]){
      b.ball('felt',0x624844,.098+s*.162,2.439,0,.069,.138,.133,.49,0,-s*.127);
      b.dot('plain',black,.098+s*.075,2.546,.177,.014,.016,.011);
      b.dot('plain',cream,.097+s*.072,2.552,.186,.007,.005,.005);
      b.stick('post',0x8a4926,[.095+s*.057,2.301,0],[.095+s*.064,2.177,.032],.015);
    }
    b.dot('felt',red,.09,2.42,.093,.183,.167,.126);
    for(const s of [-1,1])b.dot('plain',cream,.098+.075*s,2.546,.159,.021,.023,.018);
    b.put('cone','plain',gold,.091,2.493,.222,.045,.143,.043,pi/2);
    b.dot('felt',black,.31,2.423,-.053,.169,.073,.063,0,0,.444);
  }else if(kind==='mailbox'){
    for(const s of [-1,1]){
      b.box('plain',cream,s*.155,1.25,.464,.27,.198,.038,.39,0,s*.22);
      b.dot('enamel',red,s*.154,1.241,.487,.036,.032,.02);
    }
    for(let j=0;j<4;j++)b.box('plain',j%2?cream:red,.411,.083*j+.071,.274,.42,.081,.284,0,.183*j);
    b.box('knit',green,.418,.184,.279,.068,.364,.321);
  }else if(kind==='starTree'){
    for(let j=0;j<7;j++){
      const a=j*tau/7;
      for(let k=0;k<2;k++)b.dot('glow',gold,.869*Math.cos(a),3.93+.284*Math.sin(a*2),.869*Math.sin(a),k?.043:.127,k?.171:.044,.04);
    }
  }else if(kind==='sled'){
    bear(b,-.364,.816,.034);
    b.box('knit',green,.471,.793,0,.514,.514,.514);
    b.box('knit',gold,.471,.794,0,.087,.53,.531);
    b.box('knit',gold,.471,.794,0,.532,.534,.087);
    for(const s of [-1,1])b.dot('felt',red,.47+s*.107,1.088,0,.123,.086,.073,0,0,s*.31);
  }
  b.finish();return node;
}
function disposeMeshes(root){root?.traverse(m=>m.geometry?.dispose());}
export function streetEffects(game,live,plans){
  const {kit,view}=game,templates=new Map(),active=new Map();
  const ring=new T.Mesh(new T.RingGeometry(radius-.056,radius+.056,96).rotateX(-pi/2),
    new T.MeshBasicMaterial({color:0x158171,transparent:true,opacity:.9,depthWrite:false}));
  const fill=new T.Mesh(new T.CircleGeometry(radius,80).rotateX(-pi/2),
    new T.MeshBasicMaterial({color:0x38ad8e,transparent:true,opacity:.096,depthWrite:false}));
  ring.add(fill);plans.add(ring);ring.visible=false;
  let wires=null,wireKey='';
  function update(town,placed){
    if(!town.free)return;
    const report=overview(town.items);
    const wanted=new Set(report.areas.flat().flatMap(s=>s.matches.map(o=>o.id)));
    for(const [id,m] of active)if(!wanted.has(id)||m.parent!==placed.get(id)?.node.children[0]){
      m.removeFromParent();active.delete(id);
    }
    for(const id of wanted)if(!active.has(id)){
      const a=placed.get(id),kind=a.o.kind;
      if(!templates.has(kind))templates.set(kind,accent(kit,kind));
      const m=templates.get(kind).clone();
      m.name=kind;a.node.children[0].add(m);active.set(id,m);
    }
    const links=lampLinks(town.items);
    const key=links.map(({a,b})=>[a.id,a.v,b.id,b.v].join('.')).join('|');
    if(key===wireKey)return;
    wireKey=key;
    wires?.removeFromParent();disposeMeshes(wires);wires=group(live);
    const craft=workshop(wires,kit);
    for(const {a,b,d} of links){
      const steps=Math.ceil(d/.48),height=p=>p.kind==='lamp'?2.64:2.93;
      const at=j=>{
        const u=j/steps;
        return [a.x+(b.x-a.x)*u,height(a)+(height(b)-height(a))*u-1.43*u*(1-u),a.z+(b.z-a.z)*u];
      };
      for(let j=1;j<=steps;j++){
        const p=at(j);
        craft.stick('enamel',green,at(j-1),p,.021);
        if(j<steps){
          craft.put('pole','copper',gold,p[0],p[1]-.033,p[2],.036,.058,.036);
          craft.dot('glow',j%3?gold:0xff7146,p[0],p[1]-.117,p[2],.067,.078,.067);
        }
      }
    }
    craft.finish();
  }
  function paint(now,editing){
    if(!editing)ring.visible=false;
    const t=view.reduce?0:now*.001;
    for(const m of active.values()){
      if(m.name==='starTree'){m.rotation.y=t*.41;m.position.y=.12*Math.sin(t*2);}
      if(m.name==='birdhouse')m.position.y=.142*Math.max(0,Math.sin(t*2.79))**12;
      if(m.name==='bench')m.scale.y=1+.016*Math.sin(t*2.16);
    }
  }
  function guide(center,done){
    ring.visible=!!center;
    if(center){ring.position.set(center.x,.106,center.z);ring.material.color.set(done?0xac6520:0x137962);fill.material.color.set(done?0xffb325:0x38ad8e);}
  }
  game.signal.addEventListener('abort',()=>{
    for(const node of templates.values())disposeMeshes(node);
    disposeMeshes(wires);ring.material.dispose();fill.material.dispose();
  },{once:true});
  return {update,paint,guide};
}
