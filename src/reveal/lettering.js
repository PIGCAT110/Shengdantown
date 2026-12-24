import * as T from 'three';
import {smooth} from '../eve/score.js';
import {flake} from './score.js';
import {advent,textureContext} from '../advent/enabled.js';
import {snowSeal} from '../advent/stamp.js';

const tau=Math.PI*2;
function halo(g,x,y,r,color){
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,color);grad.addColorStop(1,'transparent');
  g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
}
function crystal(g,x,y,r,t){
  g.save();g.translate(x,y);g.rotate(.12+.056*Math.sin(1.6*t));
  halo(g,0,0,r*2.4,'#a7e1ffac');
  if(advent){
    g.shadowColor='#4779d4';g.shadowBlur=r*.27;
    g.drawImage(snowSeal(),-r,-r,2*r,2*r);
    g.restore();return;
  }
  g.lineCap='round';g.lineJoin='round';g.lineWidth=r*.076;
  g.strokeStyle='#fffef4';g.shadowColor='#528ddb';g.shadowBlur=r*.24;
  for(let k=0;k<6;k++){
    g.rotate(tau/6);g.beginPath();
    g.moveTo(0,-r);g.lineTo(0,0);g.lineTo(.29*r,-.163*r);g.lineTo(0,-.33*r);
    for(const s of [-1,1]){
      g.moveTo(s*r*.187,-r*.857);g.lineTo(0,-r*.653);
      g.moveTo(s*r*.208,-r*.667);g.lineTo(0,-r*.462);
    }
    g.stroke();g.beginPath();g.arc(0,-r,r*.059,0,tau);g.fillStyle='#fff';g.fill();
  }
  g.restore();
}
function drop(g,x,y,r){
  g.save();g.translate(x,y);g.scale(r,r);
  const lens=g.createRadialGradient(.23,.42,.09,.07,.13,1.29);
  lens.addColorStop(0,'#e3faffd9');lens.addColorStop(.48,'#aad4f634');
  lens.addColorStop(.84,'#29355380');lens.addColorStop(1,'#efffffce');
  g.beginPath();g.moveTo(.08,-1.53);g.bezierCurveTo(.18,-.84,1,-.63,1,.05);
  g.bezierCurveTo(1,1.4,-.99,1.42,-.99,.06);g.bezierCurveTo(-.99,-.49,-.31,-.91,.08,-1.53);
  g.fillStyle=lens;g.fill();g.strokeStyle='#d0ebffb5';g.lineWidth=.068;g.stroke();
  g.fillStyle='#fff';g.beginPath();g.ellipse(-.366,-.491,.157,.316,.754,0,tau);g.fill();
  g.restore();
}
function title(g,w,h,people,alpha,reduce){
  const size=Math.min(h*.056,w*.081),center=w*.5,y=Math.min(h*.862,h*.589+w*.417);
  g.save();g.globalAlpha=alpha;
  const shade=g.createLinearGradient(0,h*.747,0,h);
  shade.addColorStop(0,'#0c0a1900');shade.addColorStop(.68,'#090718b0');shade.addColorStop(1,'#070616c9');
  g.fillStyle=shade;g.fillRect(0,h*.747,w,h*.253);
  g.translate(center,y+(reduce?0:(1-alpha)*size*.19));
  g.textAlign='center';g.textBaseline='middle';
  g.shadowBlur=size*.48;g.shadowColor='#ffa04d7a';
  g.fillStyle='#ffe8bf';g.font='600 '+size+'px "STKaiti","KaiTi","Songti SC","SimSun",serif';
  const text='两个人的水晶球';
  for(const [k,c] of [...text].entries())g.fillText(c,(k-3)*size*1.24,0);
  g.lineWidth=Math.max(1,size*.023);g.strokeStyle='#f8cb89aa';g.fillStyle='#ffd599';
  for(const sign of [-1,1]){
    const x=4.59*size*sign;
    g.beginPath();g.moveTo(x,.012*size);g.lineTo(x+sign*size,0);g.stroke();
    g.beginPath();g.moveTo(x,-.108*size);g.lineTo(x+.09*size,0);g.lineTo(x,.108*size);g.lineTo(x-.09*size,0);g.fill();
  }
  g.fillStyle='#f7d29c';g.font='400 '+Math.max(11,size*.443)+'px "Microsoft YaHei",sans-serif';
  const [a,b]=people;
  g.fillText(a+'   ·   '+b,0,Math.min(h*.074,w*.114),Math.min(w*.9,size*11.3));
  g.restore();
}

export function lettering(renderer){
  const canvas=document.createElement('canvas'),g=textureContext(canvas);
  const texture=new T.CanvasTexture(canvas);texture.generateMipmaps=false;
  texture.minFilter=T.LinearFilter;texture.colorSpace=T.SRGBColorSpace;
  const layer=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false}));
  layer.add(quad);camera.position.z=.5;quad.frustumCulled=false;
  const dots=[];
  function stroke(seat,x,y,at,down){
    dots.push({seat,x,y,at,down});if(dots.length>212)dots.shift();
  }
  function mist(w,h,unit,t,still,cat){
    const x=w*flake.x,y=h*flake.y;
    if(t<.52){
      const fade=smooth(t,.04,.52);
      g.globalAlpha=1-fade;
      crystal(g,x,y,unit*(.042-.026*fade),still?0:t);
    }
    if(t<0)return;
    g.globalAlpha=1;
    const age=smooth(t,0,.47)*(1-smooth(t,6.9,9));
    g.globalAlpha=age;
    const frost=g.createRadialGradient(x,y,.04*unit,x,y,unit*.89);
    frost.addColorStop(0,'#ddeeff14');frost.addColorStop(.42,'#daeafb2a');frost.addColorStop(1,'#dbf1ff93');
    g.fillStyle=frost;g.fillRect(0,0,w,h);
    const shine=smooth(t,2.57,4.56)*(1-smooth(t,6,8.25));
    g.globalAlpha=shine;
    for(const [i,j,k] of [[.17,.24,.13],[.248,.33,.055],[.84,.26,.068]]){
      halo(g,w*i,h*j,k*unit,'#ffbe6882');halo(g,w*i,h*j,k*unit*.41,'#ffe6b2a6');
    }
    g.globalAlpha=age;
    const paths=[null,null];
    for(const p of dots){
      const prev=paths[p.seat],cx=p.x*w,cy=p.y*h;
      paths[p.seat]=p;
      const alpha=age*(1-smooth(t-p.at,2.4,4.5));
      if(!alpha)continue;
      g.save();g.globalAlpha=alpha;
      g.lineCap='round';g.lineWidth=unit*.072;
      g.beginPath();
      if(prev&&!p.down&&p.at-prev.at<.27)g.moveTo(prev.x*w,prev.y*h);
      else g.moveTo(cx-.1,cy);
      g.lineTo(cx,cy);
      g.globalCompositeOperation='destination-out';g.strokeStyle='#fff';g.stroke();
      g.globalCompositeOperation='source-over';
      if(t-p.at<.19)halo(g,cx,cy,unit*.052,p.seat?'#a0ffe7b8':'#ffe4bcb8');
      g.restore();
    }
    g.globalAlpha=age;
    halo(g,x,y,unit*.124,'#e6f5ffbf');
    g.lineWidth=unit*.0028;g.strokeStyle='#effaffcc';
    g.beginPath();g.arc(x,y,unit*(.044+.023*smooth(t,0,1.15)),0,tau);g.stroke();
    if(cat){
      for(const [a,b,r] of [[0,.014,.018],[-.026,0,.008],[-.011,-.018,.009],[.01,-.018,.009],[.026,0,.008]]){
        g.beginPath();g.ellipse(x+a*unit,y+b*unit,r*unit,r*unit*.9,0,0,tau);g.fillStyle='#fff4de';g.fill();
      }
    }
    const u=smooth(t,.23,3.9);
    g.globalAlpha=smooth(t,.19,.54)*(1-smooth(t,3.15,4.57));
    const scale=still?.19:1,dy=unit*.381*scale,dx=unit*.147*scale;
    g.beginPath();g.moveTo(x,y);
    const tx=x+dx*u*u,ty=y+dy*u;
    g.quadraticCurveTo(x,y+dy*u*.5,tx,ty);
    g.strokeStyle='#f9ffff87';g.lineWidth=.006*unit;g.stroke();
    drop(g,tx,ty,.016*unit);
    g.globalAlpha=1;
  }
  function warm(){
    const auto=renderer.autoClear;renderer.autoClear=false;
    renderer.render(layer,camera);renderer.autoClear=auto;
  }
  let cached=false;
  function draw(state,size,sample,reduce){
    const {time,waiting,waitAge,shot,names,shown,source}=state;
    if(!waiting&&time>9.08&&!shown&&shot.fade<.001)return;
    const k=Math.min(1,1650/Math.max(size.x,size.y));
    const w=Math.round(size.x*k),h=Math.round(size.y*k);
    if(canvas.width!==w||canvas.height!==h){texture.dispose();canvas.width=w;canvas.height=h;cached=false;}
    if(cached&&shown){warm();return;}
    const unit=Math.min(w,h);
    g.clearRect(0,0,w,h);g.globalAlpha=1;
    if(waiting||time<=9.08)mist(w,h,unit,waiting?-1-waitAge:time,reduce,source==='cat');
    if(shot.fade>.001){
      g.globalAlpha=shot.fade;g.fillStyle='#303f5c';g.fillRect(0,0,w,h);g.globalAlpha=1;
    }
    if(shown){
      title(g,w,h,names,smooth(time,32.08,33.7),reduce);
      cached=time>=33.71;
    }
    texture.needsUpdate=true;warm();
  }
  function prime(size){
    const shot={fade:0};
    draw({time:1,shot,waiting:false,source:'cat'},size,null,false);
    draw({time:4.8,shot,waiting:false},size,null,false);
    title(g,canvas.width,canvas.height,['雪松镇','平安夜'],1,false);
    texture.needsUpdate=true;warm();
    g.clearRect(0,0,canvas.width,canvas.height);
  }
  return {prime,draw,stroke,reset:()=>{dots.length=0;cached=false;},
    dispose(){texture.dispose();quad.geometry.dispose();quad.material.dispose();}};
}
