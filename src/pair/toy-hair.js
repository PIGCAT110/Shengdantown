import * as T from 'three';
import {group} from '../corner/craft.js';
import {cavity} from '../corner/cavity.js';
import {loft} from '../corner/rig.js';
import {maker,red,pine,cream,gold} from './toy-clay.js';
import {hearth} from '../advent/enabled.js';

const {PI,cos,sin}=Math;
function lock(b,c,path,r){
  // Bring the last ring to a point. An open curl shows sky from behind.
  b.curl(c,path,u=>hearth&&u===1?0:r*(.074+.78*sin(PI*(u*.79+.19))+.18*(1-u)),20,14);
}
function plait(head,kit,s){
  const braid=group(head,.204*s,-.096,-.116),b=maker(braid,kit);
  braid.userData.side=s;
  for(let i=0;i<5;i++){
    const sign=i%2?-1:1;
    b.egg(sign>0?0xad4d1c:0xc45d25,s*(.008+.016*sign),-.025-i*.041,-.024-.027*i,
      .045,.074,.049,.45,0,s*sign*.72);
  }
  for(const d of [-1,1]){
    b.egg(0xbc5622,s*.017+d*.022,-.306,-.163,.041,.057,.043,0,0,d*.31);
    b.block(red,s*.015+d*.045,-.239,-.196,.085,.078,.047,.045,0,d*.13);
    b.bead(0xb61828,s*.015+d*.026,-.239,-.221,.017,.007,.004);
  }
  b.block(0xe82036,s*.015,-.239,-.219,.041,.053,.04);
  b.done();cavity(braid,46,1.68);return braid;
}
export function tresses(head,kit,boy){
  const b=maker(head,kit),hair=boy?0x53251c:0xb6531c,light=boy?0x6a3526:0xd96a25;
  b.egg(hair,0,.016,.076,.274,.241,.198);
  for(let i=-4;i<=4;i++){
    const a=i*.367;
    b.egg(hair,.216*sin(a),-.039,.042+.177*cos(a),.072,.168,.071,.1,a,.31*cos(a));
  }
  for(const s of [-1,1]){
    if(hearth){
      // Tuck the side locks under the slanted brim. The roots overlap
      // the fringe and back row, but the tips fall around the ear.
      b.egg(hair,s*.221,.059,-.051,.058,.099,.063,-.26,0,s*.13);
      b.egg(hair,s*.216,.034,-.094,.052,.114,.043,.09,0,s*.13);
      b.egg(hair,s*.210,-.012,.012,.064,.174,.052,.035,0,s*.086);
    }
    lock(b,hair,[[s*.17,.142,-.144],[s*.212,.052,-.137],[s*.228,-.049,-.112]],.048);
    if(!boy){
      lock(b,hair,[[s*.196,.065,-.148],[s*.256,.007,-.135],[s*.299,-.058,-.099],[s*.305,-.105,-.101]],.043);
      lock(b,light,[[s*.193,.047,-.168],[s*.246,-.024,-.15],[s*.297,-.027,-.12]],.034);
    }
  }
  lock(b,hair,[[.012,.164,-.162],[-.086,.147,-.217],[-.216,.073,-.212],[-.306,.098,-.143]],.055);
  lock(b,light,[[.018,.164,-.177],[.13,.145,-.229],[.232,.083,-.193],[.316,.109,-.143]],.057);
  lock(b,hair,[[.009,.174,-.205],[.035,.148,-.23],[.104,.094,-.227]],.046);
  if(boy){
    lock(b,hair,[[.187,.111,-.164],[.265,.035,-.13],[.316,-.012,-.05]],.053);
    lock(b,light,[[.064,.147,-.178],[.146,.155,-.198],[.208,.182,-.154]],.039);
    lock(b,light,[[.013,.17,-.197],[.036,.126,-.252],[.023,.063,-.238]],.038);
  }
  b.done();
  return boy?[]:[plait(head,kit,-1),plait(head,kit,1)];
}
function star(b){
  const points=Array.from({length:10},(_,i)=>{
    const angle=i*PI/5,r=i%2?.032:.067;
    return new T.Vector2(r*sin(angle),r*cos(angle));
  });
  const charm=new T.ExtrudeGeometry(new T.Shape(points),{depth:.018,bevelThickness:.012,bevelSize:.006,bevelSegments:3});
  b.egg(gold,-.116,.15,-.277,.042,.042,.023,0,.398);
  b.put(charm,gold,-.119,.151,-.292,1,1,1,0,.398,-.18);
}
function holly(b){
  for(const a of [.13,1.34]){
    const line=new T.Shape();
    line.moveTo(0,0);line.quadraticCurveTo(-.013,.032,-.044,.034);
    line.quadraticCurveTo(-.021,.057,-.034,.084);
    line.quadraticCurveTo(-.012,.079,0,.127);
    line.quadraticCurveTo(.013,.08,.033,.084);
    line.quadraticCurveTo(.02,.057,.043,.034);
    line.quadraticCurveTo(.012,.032,0,0);
    b.put(new T.ExtrudeGeometry(line,{depth:.009,bevelSize:.004,bevelThickness:.004,bevelSegments:2}),
      0x6a962b,.151,.134,-.265,1.12,1.11,1,0,-.619,-a);
  }
  for(const [x,y,z] of [[.139,.158,-.285],[.161,.115,-.283],[.189,.159,-.256]]){
    b.egg(0xf92930,x,y,z,.033,.033,.034);
  }
}
export function bonnet(head,kit,boy){
  const cap=group(head),b=maker(cap,kit),color=boy?pine:red;
  cap.rotation.set(.317,0,boy?-.052:.067);
  b.put(loft([[.071,.235,.22],[.102,.297,.28],[.165,.293,.275],[.234,.265,.26],
    [.292,.2,.21],[.336,.094,.11],[.349,.001,.001]],108,4,(p,a)=>{
    const k=.0035*cos(18*a)*Math.min(1,p.y/.12,(.349-p.y)*80);
    p.x+=sin(a)*k;p.z+=cos(a)*k;
  }),color);
  const count=boy?17:23;
  for(let i=0;i<count;i++){
    const a=i*PI*2/count;
    b.block(color,.266*sin(a),boy?.157:.146,.258*cos(a),2.04/count,boy?.131:.1,.091,-.081,a,0);
  }
  if(boy)star(b);
  else{
    for(let i=0;i<24;i++){
      const a=PI*2*i/24;
      b.egg(cream,.244*sin(a),.239+.008*sin(a*5),.246*cos(a),.049,.034,.044);
    }
    const centre=new T.Vector3(.087,.389,.024);
    b.egg(red,...centre.toArray(),.117,.113,.118);
    for(let i=0;i<22;i++){
      const y=(i+.5)/11-1,a=i*2.4,r=.083*Math.sqrt(1-y*y);
      b.egg(i%3?red:0xf4273d,centre.x+r*sin(a),centre.y+.08*y,centre.z+r*cos(a),.058,.057,.057);
    }
    holly(b);
  }
  b.done();cavity(cap,76,1.74);
}
