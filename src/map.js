import {roads,wings,plots,buildings,pines,stops,clamp,distance} from './world.js';
export function makeMap(mini,full,clear,readout){
  const marks=[];
  const source=document.createElement('canvas');
  source.width=source.height=1200;
  const g=source.getContext('2d');
  g.scale(4,4);g.translate(150,150);
  function dot(ctx,x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
  function stroke(ctx,points,color,w,dash=[]){
    ctx.beginPath();
    for(const [x,z] of points)ctx.lineTo(x,z);
    ctx.lineJoin='round';ctx.strokeStyle=color;ctx.lineWidth=w;
    ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
  }
  g.fillStyle='#bed0bf';g.fillRect(-150,-150,300,300);
  g.fillStyle='#e8ebda';g.fillRect(-90,-90,180,180);
  for(const [x,z,w,d] of plots){g.fillStyle='#cdd8b4';g.fillRect(x-w/2,z-d/2,w,d)}
  for(const [x,z,h] of pines){
    g.fillStyle='#658a79';const r=h*.17;
    g.beginPath();g.moveTo(x,z-r*1.3);g.lineTo(x+r,z+r);g.lineTo(x-r,z+r);g.fill();
  }
  stroke(g,[[149,49],[125,50],[100,65],[80,84],[79,97],[111,150]],'#8fbdcc',10);
  g.setLineDash([.75,1.4]);g.lineWidth=3;g.strokeStyle='#795943';g.beginPath();g.arc(0,0,132,0,Math.PI*2);g.stroke();
  g.setLineDash([]);g.lineWidth=.55;for(const r of [131.25,132.75]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()}
  for(const [w,pts] of roads)stroke(g,pts,'#fffaf0',w);
  stroke(g,[[-8,-108],[0,-134],[0,-144]],'#fffaf0',4);
  dot(g,0,0,23,'#fff5dc');dot(g,0,0,6,'#377060');
  g.beginPath();g.ellipse(60,-48,25,17.5,0,0,Math.PI*2);g.fillStyle='#86bdce';g.fill();
  for(const {x,z,w,d} of [...buildings,...wings.map(([x,z,w,d])=>({x,z,w,d}))]){
    g.fillStyle='#b3815f';g.fillRect(x-w/2,z-d/2,w,d);
    g.fillStyle='#d9b38b';g.fillRect(x-w/2,z-d/2,w/2,d);
  }
  function draw(canvas,route,pos,yaw){
    const little=canvas===mini;
    const ctx=canvas.getContext('2d');
    const size=little?154:326;
    const factor=canvas.width/size;
    ctx.setTransform(factor,0,0,factor,canvas.width/2,canvas.height/2);
    const cx=little?clamp(pos.x,-73,73):0,cz=little?clamp(pos.z,-73,73):0;
    ctx.save();ctx.translate(-cx,-cz);ctx.drawImage(source,-150,-150,300,300);
    if(!little){
      for(let i=-150;i<=150;i+=30){
        stroke(ctx,[[i,-150],[i,150]],'#405d5637',.4);
        stroke(ctx,[[-150,i],[150,i]],'#405d5637',.4);
      }
      stroke(ctx,[[-90,-90],[90,-90],[90,90],[-90,90],[-90,-90]],'#407360',.8,[3,1.5]);
      ctx.lineWidth=.6;ctx.strokeStyle='#5f876e';ctx.strokeRect(-150,-150,300,300);
      ctx.font='bold 7px Segoe UI';ctx.fillStyle='#35665a';ctx.textAlign='center';
      for(let i=-150;i<=150;i+=60){ctx.fillText(i,i,159);ctx.fillText(i,-156,i+2);}
      ctx.fillText('N ↑',141,-154);
    }
    stroke(ctx,route.points,'#fffcf0',3.45);stroke(ctx,route.points,'#bf4932',1.85,[3.5,1.5]);
    for(const p of [route.points[0],route.points.at(-1)]){dot(ctx,...p,3.7,'white');dot(ctx,...p,2.35,'#b73e29')}
    if(!little){
      ctx.textAlign='center';ctx.font='bold 7.8px Microsoft YaHei';
      ctx.strokeStyle='#fffbee';ctx.lineWidth=2.7;ctx.lineJoin='round';ctx.fillStyle='#20413d';
      for(const [label,x,z] of [['中央广场',0,14],['车站',0,125],['冰湖',60,-45],['观景台',0,-136],['林间小径',-25,-103],['钟楼',-14,-55],['集市',68,29],['松林',-100,-83],['花园街',-40,75],['环镇铁路',0,144]]){
        ctx.strokeText(label,x,z);ctx.fillText(label,x,z);
      }
      stroke(ctx,marks,'#22463f',1.25,[2,1]);
      for(const p of marks){dot(ctx,...p,3.2,'#fff');dot(ctx,...p,2.35,'#133e39')}
    }
    ctx.translate(pos.x,pos.z);ctx.rotate(yaw);
    ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(6.5,6);ctx.lineTo(0,3.4);ctx.lineTo(-6.5,6);ctx.closePath();
    ctx.fillStyle='#164a42';ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle='#fff';ctx.stroke();ctx.restore();
    if(little){
      dot(ctx,0,-65,10,'#1e4641');ctx.fillStyle='#fff5d7';ctx.textAlign='center';ctx.font='bold 13px Georgia';ctx.fillText('N',0,-61);
    }
  }
  let last;
  full.addEventListener('click',e=>{
    const rect=full.getBoundingClientRect();
    const x=((e.clientX-rect.left)/rect.width-.5)*326,z=((e.clientY-rect.top)/rect.height-.5)*326;
    if(Math.max(Math.abs(x),Math.abs(z))>150)return;
    if(marks.length===2)marks.length=0;
    marks.push([x,z]);
    readout.textContent=marks.length===1?'已选起点，再点终点':'直线 '+distance(...marks).toFixed(1)+' m';
    draw(full,...last);
  });
  clear.onclick=()=>{marks.length=0;readout.textContent='在图上依次点两处测直线距离';draw(full,...last)};
  return (route,pos,yaw,expanded)=>{
    last=[route,pos,yaw];
    draw(mini,...last);
    if(expanded)draw(full,...last);
  };
}
