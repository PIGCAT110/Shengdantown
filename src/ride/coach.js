import {group,workshop,pi} from '../corner/craft.js';
import {blanket} from '../corner/joinery.js';
import {stationAngle} from './route.js';
const gold=0xfbc877,red=0xc03931,oak=0x8d4024,cream=0xffedb6,green=0x174139;

// Local X points away from town, local Z is the train's forward tangent.
// Split the coach wall at the centre so both walkers fit through the doors.
export function observationCar(car,kit){
  const b=workshop(car,kit),doors=[];
  b.box('wood',oak,0,3.8,0,2.835,.216,8.28);
  b.put(blanket,'snow',0xfffaff,0,3.91,0,8.47,.252,2.954,0,pi/2);
  b.box('wood',0xb76b3f,0,1.277,0,2.59,.033,8.15);
  for(const s of [-1,1]){
    b.box('enamel',red,0,2.49,3.917*s,2.57,2.397,.162);
    b.box('enamel',red,1.233,1.671,0,.14,.782,7.81);
    b.box('post',oak,1.235,2.74,1.45*s,.177,1.729,.113);
    b.box('enamel',red,-1.233,1.671,2.596*s,.14,.782,2.791);
    b.box('wood',oak,s*1.249,3.521,0,.19,.325,8);
    b.box('copper',gold,s*1.346,3.53,0,.034,.074,8.05);
    b.box('copper',gold,s*1.223,2.031,s*2.66,.225,.072,2.5);
    for(const x of [-1.243,1.243])for(const z of [1.245,2.578,3.879]){
      b.box('post',oak,x,2.726,s*z,.13,1.418,.115);
      b.box('copper',gold,x*1.046,2.692,s*z,.036,1.46,.035);
      if(z<3){
        b.box('glass',cream,x,2.75,s*(z+.64),.034,1.246,1.2);
        b.box('wood',oak,x*1.028,3.042,s*(z+.64),.076,.051,1.26);
      }
    }
    b.box('copper',gold,-1.29,2.44,s*1.245,.17,2.31,.124);
    b.box('glow',0xffb867,-1.337,3.506,s*1.26,.168,.174,.118);
    b.put('disk','spill',0xffaf4d,-.735,1.302,.64*s,1.53,1,1.61);
    // Low velvet seats with stitched brass piping and polished wooden backs.
    for(const z of [.59,2.04,3.21]){
      b.box('wood',oak,.72,1.49,s*z,.527,.411,1.087);
      b.box('felt',green,.668,1.752,s*z,.68,.187,1.067);
      b.box('leather',0x542721,1.023,1.981,s*z,.144,.956,1.086);
      b.box('felt',green,.919,2.048,s*z,.124,.68,1.051);
      b.box('copper',gold,1.011,2.451,s*z,.182,.042,1.071);
      for(const u of [-1,1])b.dot('copper',gold,.85,2.12,s*z+.24*u,.016,.028,.028);
    }
    const door=group(car),d=workshop(door,kit);
    d.box('enamel',red,-1.197,1.679,0,.112,.782,1.255);
    d.box('copper',gold,-1.262,1.5,0,.059,.061,1.22);
    d.box('copper',gold,-1.211,2.018,0,.188,.075,1.242);
    for(const k of [-1,1])d.box('post',oak,-1.207,2.75,.581*k,.159,1.432,.091);
    d.box('post',oak,-1.205,3.14,0,.147,.054,1.22);
    d.stick('copper',gold,[-1.322,1.806,-s*.466],[-1.322,2.108,-s*.466],.032);
    d.finish();doors.push({door,s});
    for(let j=0;j<9;j++){
      const u=(.17+j*.415)*s,y=3.423-.145*Math.sin(Math.abs(u)*.81);
      b.stick('plain',green,[-1.386,y,u],[-1.386,3.423-.145*Math.sin(Math.abs(u+.415*s)*.81),u+.415*s],.012);
      b.dot('glow',j%3?0xffbe62:0xf55f42,-1.386,y-.052,u,.039,.059,.039);
    }
  }
  b.finish();
  const ramp=group(car),bridge=workshop(ramp,kit),angle=Math.atan(1.233/5.36);
  bridge.cube('wood',oak,-4,.602,0,5.55,.138,2.452,0,0,angle);
  for(let j=0;j<26;j++){
    const x=-6.29+.196*j;
    bridge.cube('wood',j%2?0x8c4b29:0xaa5f32,x,.058+(x+6.64)*1.233/5.36,0,.189,.014,2.384,0,0,angle);
  }
  for(const s of [-1,1]){
    for(const x of [-6.49,-4.01,-1.45]){
      const y=(x+6.64)*1.233/5.36;
      bridge.box('post',oak,x,y+.498,s*1.211,.093,.921,.096);
      bridge.dot('copper',gold,x,y+.991,s*1.211,.081,.088,.081);
    }
    bridge.box('wood',oak,-3.98,1.532,s*1.211,5.271,.096,.123,0,0,angle);
    bridge.stick('glow',0xffb756,[-6.488,.256,s*1.209],[-1.441,1.42,s*1.209],.016);
  }
  bridge.finish();
  return view=>{
    const aperture=view.cinema?.door??0;
    for(const {door,s} of doors)door.position.z=s*(.623+1.26*aperture);
    ramp.visible=aperture>0;
    if(ramp.visible){ramp.scale.x=aperture;ramp.position.x=-1.28*(1-aperture);}
  };
}
export const offset=stationAngle-8.335/132;
