import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {workshop,v,pi} from './craft.js';
import {strand} from './atelier.js';
import {cavity} from './cavity.js';

const panel=new RoundedBoxGeometry(1,1,1,4,.19);
const snap=new T.SphereGeometry(1,16,10),ring=new T.TorusGeometry(1,.143,9,32);
const seam=new T.CylinderGeometry(1,1,1,7);
const brass=0xffcb79,edge=0x68321e,leather=0xab5a2b,flap=0xc17940,twine=0xe5a369;
const unit=[0,0,0,1,1,1],down=v(0,1,0);
function pipe(b,line,radius,tone,material='leather',n=28){
  b.put(strand(line,radius,n,8),material,tone,...unit);
}
function stitch(b,path,count){
  const spline=new T.CatmullRomCurve3(path.map(x=>v(...x)));
  const q=new T.Quaternion(),p=v(),t=v(),n=spline.getLength()/count;
  for(let i=0;i<count;i++){
    spline.getPointAt((i+.5)/count,p);spline.getTangentAt((i+.5)/count,t);
    q.setFromUnitVectors(down,t);
    b.put(seam,'felt',twine,p.x,p.y,p.z,.00112,n*.537,.00112,q);
  }
}

// Brass hardware is attached to one rigid carrier. A short swing at the
// shoulder strap keeps the flap, gussets, stitching and buckles together.
export function satchel(rig,spine,kit,index){
  const pack=!!index,w=pack?.322:.226,h=pack?.292:.214;
  const hinge=rig.joint(pack?'Rucksack':'Satchel',spine,pack?0:.169,pack?.014:-.134,pack?.223:.205);
  const b=workshop(hinge,kit);
  const box=(c,x,y,z,width,height,depth)=>b.put(panel,'leather',c,x,y,z,width,height,depth);
  const rivet=(x,y,z,r=.0047,c=brass)=>b.put(snap,'copper',c,x,y,z,r,r,r*.568);
  const y=-h*.493;
  box(edge,0,y,-.009,w+.012,h+.008,.136);
  box(leather,0,y,.007,w,h,.142);
  box(0x75351e,0,-h*.266,.032,w+.013,h*.581,.114);
  box(flap,0,-h*.25,.037,w+.016,h*.573,.11);
  const welt=[[-w*.493,-.031,.088],[-w*.48,-h*.367,.092],[-w*.409,-h*.502,.092],
    [-w*.22,-h*.505,.092],[0,-h*.52,.091],[w*.22,-h*.505,.092],[w*.409,-h*.502,.092],
    [w*.48,-h*.367,.092],[w*.493,-.031,.088]];
  pipe(b,welt,.0033,0x91502b);
  stitch(b,welt.map(([x,y,z])=>[x*.923,y+.009,z+.0014]),pack?32:24);
  pipe(b,[[-w*.469,-h*.564,.071],[-w*.447,-h*.911,.075],[-w*.35,-h*.951,.076],[0,-h*.958,.077],
    [w*.35,-h*.951,.076],[w*.447,-h*.911,.075],[w*.469,-h*.564,.071]],.003,0x834320);
  if(pack)pipe(b,[[-.073,-.004,.002],[-.065,.037,.002],[0,.061,.002],[.065,.037,.002],[.073,-.004,.002]],.012,edge);
  for(const s of [-1,1]){
    const x=w*.277*s,u=w*.5*s;
    const gusset=[[u,-.04,-.041],[u+s*.005,y,-.04],[u,-h*.894,-.04],
      [u,-h*.931,.006],[u,-h*.898,.041],[u+s*.005,y,.043],[u,-.043,.044]];
    pipe(b,gusset,.0036,0x8b4728);
    stitch(b,gusset.map(([x,y,z])=>[x+.002*s,y+.003,z*.79]),22);
    b.put(ring,'copper',brass,u+.006*s,-.03,.005,.019,.023,.017,0,pi/2);
    box(edge,u,-.066,.005,.024,.072,.018);rivet(u,-.083,.016);
    box(0x864022,x,-h*.261,.059,.031,h*.555,.078);
    box(edge,x,-h*.591,.085,.034,h*.535,.019);
    box(0x97522e,x,-h*.58,.099,.029,h*.55,.012);
    rivet(x,-h*.335,.107);
    const k=-.532*h;
    const loop=[[-.017,.022],[-.021,.016],[-.021,-.016],[-.014,-.022],[.014,-.022],
      [.021,-.016],[.021,.016],[.017,.022],[0,.022],[-.017,.022]];
    pipe(b,loop.map(([a,b])=>[x+a,k+b,.111]),.0045,brass,'copper',45);
    pipe(b,[[x,k-.022,.117],[x,k-.011,.119],[x,k+.004,.11]],.0027,brass,'copper',9);
    for(let i=0;i<3;i++)b.put(snap,'leather',0x542517,x,k-.038-i*.012,.105,.0023,.0028,.0014);
    pipe(b,[[x-.016,k-.038,.104],[x,k-.038,.114],[x+.016,k-.038,.104]],.004,edge);
  }
  // Small hot-stamped fir in the centre of the flap.
  for(let i=0;i<3;i++){
    const dx=.007+i*.0037,y=-h*.165-i*.01;
    pipe(b,[[-dx,y-.009,.093],[0,y,.093],[dx,y-.009,.093]],.0013,0x99502b,'leather',8);
  }
  pipe(b,[[0,-h*.165,.093],[0,-h*.165-.036,.093]],.0013,0x894019,'leather',4);
  b.finish();cavity(hinge,69);
  let sway=0,velocity=0,last;
  const carry=(g,epoch,dt,reduced,crouch)=>{
    if(pack)return;
    const target=reduced?0:g.ski?-.117*g.bank:.138*g.strike-.14*g.bank+.064*g.glide;
    if(epoch!==last||reduced||dt>.062){sway=target;velocity=0;}
    else{
      velocity+=(target-sway)*184*dt;velocity*=Math.exp(-10.73*dt);sway+=velocity*dt;
    }
    last=epoch;
    const pitch=g.ski?.113:-.071-.083*g.weight-.076*g.run+.299*crouch;
    hinge.position.z=.205-.022*crouch;
    hinge.rotation.set(pitch+.22*sway,.31+.6*sway,-.074+sway,'YXZ');
  };
  carry.hinge=hinge;
  return carry;
}
