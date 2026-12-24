import * as T from 'three';
import {turned,pi,tau} from '../corner/craft.js';
import {cap} from '../corner/joinery.js';
const {sin,cos}=Math;
const ivory=0xffddac,white=0xfffcfb,oak=0x9b482e,honey=0xffbd5d;

// Only the fixed chapter ring changes. The room still supplies the minute
// and the existing two hands are repainted by the shared clock callback.
export function romanDial(ctx){
  ctx.save();ctx.translate(256,256);
  for(const [r,width,color] of [[250,10,'#82432c'],[241,5,'#ffd488'],[232,3,'#9f542f'],
    [204,2,'#cf8c45'],[132,4,'#9d502a'],[123,2,'#e7a852']]){
    ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  for(let j=0;j<60;j++){
    ctx.fillStyle=j%5?'#b57943':'#663222';
    ctx.beginPath();ctx.arc(0,-218,j%5?2.3:6,0,tau);ctx.fill();
    ctx.rotate(pi/30);
  }
  ctx.font='bold 53px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const number of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
    ctx.fillStyle='#502416';ctx.fillText(number,0,-165,69);
    ctx.fillStyle='#d7914d';ctx.beginPath();ctx.moveTo(0,-116);ctx.lineTo(5,-103);
    ctx.lineTo(0,-68);ctx.lineTo(-5,-103);ctx.closePath();ctx.fill();
    ctx.rotate(pi/6);
  }
  ctx.restore();
}

export function clockTower(b,x,z,w,d){
  // Open viewing slots under a swept four-sided cap. The decorative bell
  // above the clock does not occupy the playable observation deck.
  const hip=turned([[0,12.776],[7.7,12.776],[7.731,12.907],[5.035,13.428],[0,13.428]],4);
  const drift=turned([[7.626,12.908],[7.772,12.986],[7.693,13.126],[5.391,13.518],[0,13.585]],4);
  const roof=turned([[0,15.751],[5.093,15.751],[5.093,15.974],[4.614,16.051],
    [3.401,16.48],[2.516,17.2],[1.773,18.78],[1.016,20.65],[.113,23.678],[0,23.678]],4);
  const peak=turned([[4.944,15.956],[5.214,16.017],[5.149,16.161],[4.647,16.292],
    [3.331,16.856],[2.501,17.61],[1.741,19.22],[1.384,19.869],[0,20.209]],4);
  for(const [g,m,color] of [[hip,'wood',oak],[drift,'snow',white],[roof,'enamel',0x763b36],[peak,'snow',white]])
    b.put(g,m,color,x,0,z,1,1,d/w,0,pi/4);
  const bell=turned([[0,13.916],[.732,13.916],[.744,14.019],[.566,14.166],
    [.439,14.819],[.344,14.941],[.148,15.02],[.096,15.75],[0,15.75]],28);
  b.put(bell,'copper',honey,x,0,z,1,1,1);
  b.dot('copper',honey,x,13.861,z,.146,.155,.146);
  const arc=new T.TorusGeometry(.822,.117,7,24,pi);
  const frame=new T.TorusGeometry(1.763,.119,9,80);
  const frameLip=new T.TorusGeometry(1.692,.044,7,80);
  for(let side=0;side<4;side++){
    const a=side*pi*.5,depth=side%2?w:d;
    const at=(u,y,v)=>[x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a)];
    const box=(m,c,u,y,v,l,h,t,angle=0)=>b.box(m,c,...at(u,y,v),l,h,t,0,a,angle);
    b.put(frame,'copper',honey,...at(0,10.78,depth*.5+.29),1,1,1,0,a);
    b.put(frameLip,'wood',0xffcd75,...at(0,10.78,depth*.5+.354),1,1,1,0,a);
    const v=side%2?2.85:3.08,span=side%2?3.08:2.85;
    for(const j of [-1,0,1]){
      const u=j*span*2/3;
      b.put(arc,'wood',ivory,...at(u,14.779,v+.158),span/2.85,1,1,0,a);
      box('post',oak,u,14.225,v,.108,1.311,.122);
      box('wood',ivory,u,15.543,v+.19,.233,.236,.126,pi/4);
      b.dot('copper',honey,...at(u,15.544,v+.254),.077,.082,.074);
    }
    for(const j of [-3,-1,1,3]){
      const u=j*span/3;
      box('post',oak,u,14.641,v,.302,2.349,.281);
      for(const y of [13.661,14.817,15.516]){
        box('wood',ivory,u,y,v,.383,.144,.354);
        box('copper',honey,u,y+.068,v,.393,.037,.363);
      }
    }
    for(const y of [13.597,15.682])box('wood',0x723527,0,y,v,2*span+.516,.218,.445);
    b.put(cap,'snow',white,...at(0,13.754,v+.122),2*span+.655,.297,.519,0,a);
    for(const s of [-1,1]){
      box('wood',oak,s*1.406,16.337,v+.454,3.117,.271,.303,-s*.425);
      box('wood',ivory,s*1.406,16.294,v+.587,3.099,.12,.151,-s*.425);
      b.put(cap,'snow',white,...at(s*1.409,16.515,v+.43),3.397,.321,.564,0,a,-s*.425);
    }
  }
  b.put('pole','copper',honey,x,23.788,z,.078,1.65,.078);
  for(const [y,r] of [[23.489,.184],[23.932,.314],[24.32,.117]])b.ball('copper',honey,x,y,z,r,r,r);
}
