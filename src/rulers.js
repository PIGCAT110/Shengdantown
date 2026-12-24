import {Vector3} from 'three';
import {scale} from './world.js';
// Project the two measured endpoints using the live camera. Hide labels behind it.
export function rulers(canvas,camera,position,route){
  const w=innerWidth,h=innerHeight,dpr=canvas.width/w;
  const ctx=canvas.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const p=point=>new Vector3(...point).project(camera);
  const seen=[];
  const labels=[];
  const font=w>630?14:11;
  function dimension(a,b,name,shift=0){
    const a1=p(a),b1=p(b);
    const x1=(1+a1.x)*w/2,x2=(1+b1.x)*w/2,y1=(1-a1.y)*h/2,y2=(1-b1.y)*h/2;
    if(a1.z>1||b1.z>1||a1.z<-1||b1.z<-1||Math.hypot(x1-x2,y1-y2)<10)return;
    ctx.font='bold '+font+'px Microsoft YaHei';
    const width=ctx.measureText(name).width+19,x=(x1+x2)/2,y=(y1+y2)/2+shift;
    if(x<width/2||x>w-width/2||y<68||y>h-48)return;
    if(seen.some(q=>Math.abs(q.y-y)<30&&Math.abs(q.x-x)<(q.width+width)*.5+3))return;
    seen.push({x,y,width});
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
    const ang=Math.atan2(y2-y1,x2-x1);
    for(const [u,v] of [[x1,y1],[x2,y2]]){
      ctx.moveTo(u+Math.sin(ang)*7,v-Math.cos(ang)*7);
      ctx.lineTo(u-Math.sin(ang)*7,v+Math.cos(ang)*7);
    }
    ctx.lineWidth=4;ctx.strokeStyle='#fff7e4';ctx.stroke();
    ctx.lineWidth=1.65;ctx.strokeStyle='#903320';ctx.stroke();
    labels.push({x,y,width,name});
  }
  const {x,z}=position;
  const near=(a,b,r)=>Math.hypot(x-a,z-b)<r;
  if(near(-7,109,6)){
    dimension([-6.45,0,111.5],[-6.45,1,111.5],'1 m');
    dimension([-6.73,0,108.7],[-6.73,2.25,108.7],'门 2.25 m',-22);
    dimension([-6.39,.05,106.4],[-6.39,1.6,106.4],'人 1.55 m');
  }
  if(near(0,0,60)){
    dimension([-9,0,0],[-9,scale.tree,0],'树高 18 m');
    dimension([-23,.07,0],[23,.07,0],'广场 Ø 46 m',23);
    dimension([-6,2.75,0],[6,2.75,0],'树冠 12 m');
  }
  if(near(60,-48,61)){
    dimension([35,.08,-48],[85,.08,-48],'冰湖 50 m');
    dimension([60,.08,-65.5],[60,.08,-30.5],'35 m',51);
  }
  if(near(0,-110,43)){
    dimension([-10,.09,-108],[-6,.09,-108],'林道 4 m',-17);
    dimension([0,0,-134],[0,5.6,-134],'桥面 5.6 m');
  }
  if(z>82&&z<121)dimension([-5,.09,94],[5,.09,94],'主街 10 m');
  if(near(-50,80,25))dimension([-52,.09,83],[-48,.09,83],'巷宽 4 m');
  if(near(0,132,18))dimension([0,.29,131.25],[0,.29,132.75],'双轨间距 1.5 m',-38);
  for(const {x,y,width,name} of labels){
    ctx.fillStyle='#8b3423';ctx.beginPath();ctx.roundRect(x-width/2,y-13,width,26,6);ctx.fill();
    ctx.fillStyle='#fffbed';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,x,y);
  }
  const text='全域 300 × 300 m   ·   核心 180 × 180 m';
  ctx.font='bold '+font+'px Segoe UI, Microsoft YaHei';ctx.textAlign='center';ctx.textBaseline='middle';
  const tw=ctx.measureText(text).width+24,ty=w>880?54:Math.min(222,h-60);
  ctx.fillStyle='#1b403ee6';ctx.beginPath();ctx.roundRect((w-tw)/2,ty-16,tw,32,16);ctx.fill();
  ctx.fillStyle='#fff';ctx.fillText(text,w/2,ty);
}
