import * as T from 'three';
import {paint,pi,tau,turned} from './craft.js';

const beam=0x7b3f24,oak=0xb86b38,honey=0xf1bd69,vanilla=0xffedbc;
const claret=0xb73721,pine=0x225742;
const glassPlane=new T.PlaneGeometry();
const jar=turned([[0,0],[.79,0],[.97,.07],[.98,.66],[.931,.736],[.71,.809],[.695,.89],[0,.89]],26);
const shade=turned([[0,.189],[.029,.184],[.033,.151],[.084,.139],[.123,.094],[.143,.045],[.182,.025],[.183,0]].reverse(),40);
const fir=turned([[0,0],[1,.017],[.923,.165],[.517,.537],[.23,.89],[0,1]],24);

// A shallow showcase in front of the solid timber wall. The mullions are on
// the street side of the glazing and the miniature goods sit behind it.
export function stationWindows(kit){
  const wall=paint(512,(g,n)=>{
    const grad=g.createLinearGradient(0,0,0,n);
    for(const [p,c] of [[0,'#71331c'],[.18,'#d7772c'],[.36,'#ffb34a'],[.53,'#e3913b'],[.88,'#ffcb72'],[1,'#a64822']])grad.addColorStop(p,c);
    g.fillStyle=grad;g.fillRect(0,0,n,n);
    for(let j=0;j<12;j++){
      g.fillStyle='#4a230c2f';g.fillRect(j*n/12,0,2,n);
      g.fillStyle='#ffd6934d';g.fillRect(j*n/12+2,0,1.5,n);
    }
    for(const x of [64,320]){
      const pool=g.createRadialGradient(x,151,12,x,166,193);
      pool.addColorStop(0,'#fff8cad9');pool.addColorStop(.41,'#ffce707d');pool.addColorStop(1,'#ffae2000');
      g.fillStyle=pool;g.fillRect(0,0,n,n);
    }
  });
  kit.mats.stationGold=new T.MeshBasicMaterial({map:wall,color:new T.Color(1.78,1.44,1.15)});
  kit.mats.casework=new T.MeshStandardMaterial({roughness:.65,emissive:0x934412,emissiveIntensity:.505});
  const glass=new T.MeshBasicMaterial({color:0xffd886,transparent:true,opacity:.112,depthWrite:false});
  glass.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 paneWorld;\n'+s.vertexShader
      .replace('#include <project_vertex>','#include <project_vertex>\n paneWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='varying vec3 paneWorld;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 d=normalize(cameraPosition-paneWorld);
      float a=abs(d.z);
      float s=fract(.91*paneWorld.x+.41*paneWorld.y+.46*d.x);
      float streak=smoothstep(.1,.29,s)*(1.-smoothstep(.29,.37,s));
      float rim=pow(1.-a,3.);
      diffuseColor.a+=.07*streak+.18*rim;
      outgoingLight+=vec3(.25,.27,.34)*streak+vec3(.21,.33,.58)*rim;
      #include <opaque_fragment>`);
  };
  kit.mats.showGlass=glass;
}

export function showcase(b,x,f,side){
  const z=f+.229;
  b.box('post',beam,x,1.74,f+.065,2.68,2.15,.095);
  b.cube('stationGold',0xffffff,x,1.747,f+.119,2.507,1.935,.025);
  b.put(glassPlane,'showGlass',0xffffff,x,1.744,f+.317,2.47,1.906,1);
  for(const s of [-1,1]){
    b.box('post',beam,x+s*1.282,1.762,f+.202,.138,2.012,.303);
    b.box('post',oak,x+s*1.283,1.739,f+.356,.171,2.061,.037);
  }
  for(let i=-2;i<=2;i++){
    const u=x+i*.621;
    b.box('post',beam,u,1.746,f+.342,.061,1.99,.072);
    b.box('post',oak,u,1.746,f+.379,.039,1.99,.026);
  }
  for(const j of [-1,0,1]){
    const y=1.746+j*.955;
    b.box('wood',beam,x,y,f+.314,2.54,.069,.15);
    b.box('wood',oak,x,y,f+.39,2.559,.037,.028);
  }
  const canister=(u,y,h,r,c)=>{
    b.put(jar,'casework',c,u,y,z,r,h,r);
    b.put('pole','casework',vanilla,u,y+h*.428,z,r*1.013,h*.331,r*1.012);
    b.put('pole','copper',honey,u,y+h*.898,z,r*.83,h*.136,r*.83);
    b.dot('casework',claret,u,y+h*.429,z+r,.021,.031,.009);
    b.dot('copper',honey,u,y+h*.989,z,.016,.016,.016);
  };
  const present=(u,y,w,h,c)=>{
    b.box('casework',c,u,y+h*.5,z,w,h,.147);
    b.box('casework',c,u,y+h*.91,z,w+.019,h*.21,.155);
    b.box('casework',vanilla,u,y+h*.514,z,w*.138,h+.004,.164);
    for(const s of [-1,1])b.put('ring','copper',honey,u+.027*s,y+h+.021,z+.018,.036,.018,.046,0,0,.58*s);
  };
  for(const [j,y] of [1.102,1.776].entries()){
    b.box('wood',beam,x,y-.034,z,2.454,.062,.19);
    b.box('copper',honey,x,y-.019,z+.087,2.412,.013,.018);
    for(let k=0;k<4;k++){
      const u=x+(k-1.5)*.621,n=(j*3+k+(side<0?1:0))%4;
      if(n===0){
        for(const q of [-1,0,1])canister(u+q*.158,y,.264+.042*Math.cos(q*4),.071,[claret,0x86501b,pine][q+1]);
      }else if(n===1){
        present(u-.113,y,.192,.202,claret);present(u+.107,y,.208,.278,pine);
        present(u+.099,y+.307,.145,.106,0xc26337);
      }else if(n===2){
        for(const q of [-1,1]){
          const c=u+.116*q;
          b.dot('casework',0xf4aa50,c,y+.106,z,.123,.116,.074);
          for(let l=-1;l<=1;l++)b.dot('casework',vanilla,c+l*.05,y+.138,z+.006,.014,.089,.073,0,0,-.41);
          b.dot('casework',0xf2e0ab,c,y+.011,z,.143,.015,.088);
        }
      }else{
        for(const s of [-1,1]){
          const a=u+.129*s,h=s===1?1:.754;
          b.put('pole','casework',claret,a,y+.047,z,.064,.091,.064);
          for(let t=0;t<3;t++)b.put(fir,'casework',pine,a,y+.078+.098*t*h,z,h*(.104-.018*t),h*.226,h*(.09-.013*t));
          b.dot('copper',honey,a,y+.081+.404*h,z,.021,.021,.021);
        }
      }
      if(j){
        const h=2.435+.033*Math.sin(2*k+side);
        if(k%2===0){
          b.put('pole','casework',beam,u,(2.68+h)/2,z,.008,2.684-h,.008);
          b.put(shade,'copper',honey,u,h-.087,z,.63,.65,.514);
          b.dot('glow',vanilla,u,h-.086,z,.051,.045,.051);
        }else{
          for(let q=-1;q<=1;q++){
            const H=h+.096*Math.sin(3*k+q*2.1);
            b.put('pole','copper',honey,u+.146*q,(2.716+H)*.5,z,.004,2.716-H,.004);
            b.dot('casework',q?claret:pine,u+.146*q,H,z,.047,.057,.047);
            b.dot('glow',vanilla,u+.146*q-.012,H+.014,z+.04,.009,.01,.008);
          }
        }
      }
    }
  }
}

export function dial(ctx,n){
  ctx.save();ctx.translate(n/2,n/2);
  for(const [r,width,color] of [[249,7,'#8e4e2f'],[240,4,'#c98e46'],[208,1,'#c98e46'],[115,1,'#e5ad64']]){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();
  }
  ctx.font='bold 55px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#472013';
  for(let k=1;k<=12;k++){
    const a=k*pi/6;
    ctx.fillText(String(k),159*Math.sin(a),-159*Math.cos(a)+4);
  }
  for(let k=0;k<60;k++){
    ctx.fillStyle=k%5?'#a67244':'#44251c';
    if(k%5)ctx.fillRect(-1.45,218,2.9,11);else ctx.fillRect(-4,202,8,32);
    ctx.rotate(pi/30);
  }
  ctx.strokeStyle='#aa6437';ctx.lineWidth=3.5;
  for(let k=0;k<3;k++){
    const y=-85+11*k,w=10+6*k;
    ctx.beginPath();ctx.moveTo(-w,y+16);ctx.lineTo(0,y);ctx.lineTo(w,y+16);ctx.stroke();
  }
  ctx.restore();
}
