import {smooth,yaw} from './score.js';

export function shopPoint(o,x,y,z){
  const a=o.r*Math.PI/2;
  return [o.x+x*Math.cos(a)+z*Math.sin(a),y,o.z+z*Math.cos(a)-x*Math.sin(a)];
}
// Each shot uses the same scene, buildings and hooks as walking. The framing
// changes for narrow displays, without moving the actors or shortening a street.
export function shot(view,t,shop,snow,stage){
  const ratio=view.camera.aspect;
  const slim=1-smooth(ratio,.53,1.29);
  const move=(a,b)=>view.reduce?.51:smooth(t,a,b);
  if(t<.48){
    const d=3.93+.61*slim,u=move(0,.48);
    return {deck:true,name:'钟楼',eye:[-13.68-d*Math.sin(yaw),11.21+.38*slim+.08*u,-37.61+d*Math.cos(yaw)],
      at:[-13.68,10.62+.13*slim,-37.61],fov:53+32*slim};
  }
  if(t<3){
    const u=move(.48,3);
    return {name:'灯街',eye:[15-10*u,25+14*u+9*slim,-69+46*u],
      at:[-9+9*u,3,-35+57*u],fov:49+14*slim};
  }
  if(t<5.12&&shop){
    const u=move(3,5.12);
    return {name:shop.kind==='cocoa'?'可可亭':'姜饼店',eye:shopPoint(shop,-1.55+2.08*u,3.73+.55*u,11.8-.88*u+2*slim),
      at:shopPoint(shop,0,2.88,2.56),fov:46+40*slim,
      key:[shopPoint(shop,1.8,2.5,4.6).concat(14*smooth(t,3.1,3.9)),shopPoint(shop,-2,2.6,4.8).concat(12*smooth(t,3.1,3.9))]};
  }
  if(t<7&&stage){
    const u=move(5.12,7);
    return {name:'乐台',eye:shopPoint(stage,1.45-u*2.5,2.83,9+slim),
      at:shopPoint(stage,0,1.86,.98),fov:40+38*slim,key:[-1,1].map(side=>shopPoint(stage,side*1.6,2.56,3.4).concat(7*u))};
  }
  if(t<7){
    const u=move(shop?5.12:3,7);
    return {name:'冰湖',eye:[43+7*u,19+3*u,-10+5*u+17*slim],at:[60,1,-49],fov:45+34*slim};
  }
  if(t<9.5){
    const u=move(7,9.5);
    return {name:snow?'雪人':'挂线',eye:[-2.7+1.83*u,1.34+.62*u,12.55+1.17*slim],
      at:[.11,1.17+.24*u,7.71],fov:41+28*slim,
      key:[[-1,.92,9.24,3.1*smooth(t,7.25,8.2)],[1.45,1.65,8.92,2.5*smooth(t,7.55,8.2)]]};
  }
  const u=move(9.5,12.74),rise=move(12.75,15);
  return {name:'星光树',eye:[-4.8+3*u+1.4*rise,3.65+4.65*u+.82*rise,23.15+.82*u+8.4*slim+1.38*rise],
    at:[0,7.76+1.17*u+.12*rise,0],fov:52+7*slim-2*u};
}
