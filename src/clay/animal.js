import {Toy,step} from '../advent/tailor.js';
import {materials,cream,gold,chocolate,red,pine} from '../pair/toy-clay.js';

export {cream,gold,chocolate,red,pine};
export const dark=0x3f1e21,white=0xfffaf0,rose=0xff8a76;
const {sin,cos,PI}=Math;
export const beat=(t,k=1)=>.5+.5*cos(k*t);

// One skinned clay batch and one batch for glints. No card sprites, texture
// switches or per-view state, including the eyelids and tiny accessories.
export class Animal extends Toy{
  constructor(kit,name){
    super(materials(kit),name);
    this.expression='smile';
  }
  egg(b,c,...args){this.ball(b,'clay',c,...args);}
  bead(b,c,...args){this.dot(b,'clay',c,...args);}
  glint(b,x,y,z,r){this.dot(b,'spark',white,x,y,z,r,r,r*.74);}
  cord(b,c,path,r,n=8){
    this.tube(b,'clay',c,path,r,n);
    for(const p of [path[0],path.at(-1)])this.bead(b,c,...p,r,r,r);
  }
  star(b,x,y,z,r,color=gold){
    this.bead(b,color,x,y,z,.55*r,.55*r,.275*r);
    for(let i=0;i<5;i++){
      const a=i*PI*.4;
      this.bead(b,color,x+.49*r*sin(a),y+.49*r*cos(a),z,.275*r,.56*r,.23*r,0,0,-a);
    }
  }
  holly(b,x,y,z,r){
    for(const s of [-1,1]){
      this.egg(b,pine,x+s*.56*r,y+.42*r,z,r*.39,r*.81,r*.19,0,0,-s*.81);
      this.cord(b,0x88ac49,[[x,y,z+.15*r],[x+.48*r*s,y+.38*r,z+.19*r],[x+.99*r*s,y+.79*r,z+.13*r]],r*.042);
    }
    for(let i=0;i<3;i++){
      const a=i*2*PI/3;
      this.bead(b,i===0?0xfb3435:red,x+.346*r*sin(a),y+.32*r*cos(a),z+.26*r,.346*r,.36*r,.31*r);
    }
  }
}

// Ovals and the smiling arcs pivot about the same curved eye plane. Hide
// their thickness as well as their height to keep the wet glint off a wink.
export function eyes(t,head,{x,y,z,r,angle=.38,iris=0x693423,brow=chocolate,cheek=rose,seed=0,blush=0}){
  const lids=[];
  for(const s of [-1,1]){
    const socket=t.joint('Eyesocket'+s,head,s*x,y,z);
    socket.rotation.y=angle*s;
    const oval=t.joint('Eye'+s,socket);
    t.egg(oval,dark,0,.05*r,-.113*r,.93*r,1.13*r,.422*r);
    t.egg(oval,white,0,-.026*r,.036*r,.914*r,1.032*r,.383*r);
    const pupil=t.joint('Iris'+s,oval);
    t.egg(pupil,iris,-s*.042*r,-.066*r,.218*r,.737*r,.927*r,.304*r);
    t.egg(pupil,dark,-s*.068*r,.014*r,.329*r,.648*r,.77*r,.233*r);
    t.glint(pupil,-.174*r,.347*r,.503*r,.214*r);
    t.glint(pupil,.177*r,-.397*r,.513*r,.092*r);
    const closed=t.joint('Smile'+s,socket);
    t.cord(closed,dark,[[-.77*r,-.038*r,.243*r],[0,.326*r,.424*r],[.77*r,-.038*r,.243*r]],.122*r);
    const arch=t.joint('Brow'+s,socket,0,1.456*r,-.281*r);
    t.cord(arch,brow,[[-.52*r,-.045*r,0],[0,.135*r,.072*r],[.52*r,-.045*r,0]],.15*r);
    t.egg(arch,brow,0,.055*r,-.206*r,.53*r,.143*r,.365*r);
    t.egg(socket,cheek,.911*s*r,-.968*r,(blush-.112)*r,.724*r,.39*r,.185*r,-.13,s*.273);
    for(let i=0;i<2;i++)t.bead(socket,0xf16451,(.78+i*.28)*s*r,(-1.01+.114*i)*r,(blush+.058)*r,.071*r,.081*r,.057*r);
    lids.push({s,oval,pupil,closed,arch});
  }
  return (time,gaze,happy,alert,expression)=>{
    const u=(time+seed)%4.73;
    const blink=1-step(.019,.112,Math.abs(u-.164));
    const joy=step(.33,.88,happy);
    for(const {s,oval,pupil,closed,arch} of lids){
      const amount=Math.max(blink,joy);
      const k=1-.996*amount;
      oval.scale.set(1,k*(1+.11*alert),k);
      oval.position.z=-.62*r*amount;
      closed.scale.setScalar(.001+.999*amount);
      pupil.position.x=r*(.117*gaze+.051*sin(time*2.43+seed));
      arch.position.y=r*(1.443+.176*alert-.075*joy+.036*sin(2.7*time+s));
      arch.rotation.z=s*(.153*alert-.126*joy+.172*gaze);
    }
    t.expression=expression||(joy>.62?'joy':blink>.5?'blink':alert>.58?'curious':'smile');
  };
}
