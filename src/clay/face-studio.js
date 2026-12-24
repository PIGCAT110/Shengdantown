import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {strand} from '../corner/atelier.js';
import {loft} from '../corner/rig.js';

const oval=new T.SphereGeometry(1,16,11);
const cushion=new RoundedBoxGeometry(1,1,1,2,.27);
const {sin,cos,PI}=Math;
const stars=new Map();
function charm(n){
  if(!stars.has(n)){
    const outline=new T.Shape(Array.from({length:2*n},(_,i)=>{
      const a=i*PI/n,r=i%2?.43:1;
      return new T.Vector2(r*sin(a),r*cos(a));
    }));
    const prism=new T.ExtrudeGeometry(outline,{depth:.21,bevelThickness:.092,bevelSize:.052,
      bevelSegments:2,curveSegments:2});
    prism.translate(0,0,-.105);stars.set(n,prism);
  }
  return stars.get(n);
}

// Every detail is authored in bone space. Toy merges all of them into
// the two shared surfaces used by the coat, including moving accessories.
export function studio(t,joint){
  const put=(shape,c,...p)=>t.add(joint,shape,'clay',c,...p);
  return {
    egg:(...p)=>put(oval,...p),bead:(...p)=>t.dot(joint,'clay',...p),
    block:(...p)=>put(cushion,...p),
    thread:(c,path,r,n=10,m=7)=>put(strand(path,r,n,m),c),
    lock:(c,path,r)=>put(strand(path,u=>r*(.044+.86*sin((.238+.756*u)*PI)+.085*(1-u)),14,10),c),
    crown:(c,rows,detail)=>put(loft(rows,44,3,detail),c),
    star:(c,x,y,z,r,angle=0,turn=0,n=5)=>put(charm(n),c,x,y,z,r,r,r,0,turn,angle),
    shine:(...p)=>t.dot(joint,'spark',0xfffbec,...p)
  };
}

export const ivory=0xffefcf,cream=0xfff5e3,red=0xe32a3b,gold=0xffbd38,ink=0x382024;
export const sides=[-1,1];
