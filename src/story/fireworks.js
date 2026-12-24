import * as T from 'three';
import {tau,pi,seeded} from '../corner/craft.js';
export function outline(kind,u){
  const a=u*tau,c=Math.cos(a),s=Math.sin(a);
  if(kind===2)return [s*s*s,.813*c-.31*Math.cos(a*2)-.124*Math.cos(a*3)-.06*Math.cos(a*4)+.09];
  if(kind===0){
    if(u<.45){
      const v=a/.45;
      return [.652*Math.sin(v),-.329+.454*Math.cos(v)+.08*Math.cos(3*v)];
    }
    const k=Math.min(3,Math.floor((u-.45)*4/.55)),v=(u-.45)*tau*4/.55,side=k-1.5;
    return [side*.477+Math.sin(v)*.167+side*.038*Math.cos(v),.643-.153*side*side+.254*Math.cos(v)];
  }
  if(kind===1){
    const branch=Math.floor(6*u)*pi/3,v=(u*6)%1;
    const x=v<.5?0:(v<.75?-1:1)*.235*Math.sin(8*pi*v)**2;
    const y=v<.5?v*2:.53+.19*Math.sin(8*pi*v)**2;
    return [Math.sin(branch)*y+Math.cos(branch)*x,Math.cos(branch)*y-Math.sin(branch)*x];
  }
  const corner=n=>[Math.sin(n*pi/5)*(n%2?.456:1),Math.cos(n*pi/5)*(n%2?.456:1)];
  const n=Math.floor(10*u),w=u*10-n,from=corner(n),to=corner(n+1);
  return [from[0]+w*(to[0]-from[0]),from[1]+w*(to[1]-from[1])];
}

// Two sizes share the same dynamic geometry. All shells are sampled from
// the room clock, so the same flight is visible on both sides at low fps.
export function lights({scene,kit},size,capacity){
  const geom=new T.BufferGeometry(),root=new T.Group();
  const buffer=()=>new T.BufferAttribute(new Float32Array(3*capacity),3).setUsage(T.DynamicDrawUsage);
  const pos=buffer(),col=buffer();
  geom.setAttribute('position',pos);geom.setAttribute('color',col);
  for(const k of [1,3.6]){
    const mat=new T.PointsMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      map:kit.radial,size:size*k,opacity:k===1?1:.13,toneMapped:false,fog:false});
    const obj=new T.Points(geom,mat);obj.frustumCulled=false;root.add(obj);
  }
  scene.add(root);root.visible=false;
  let n=0;
  return {
    scale(f){root.children[0].material.size=size*f;root.children[1].material.size=size*f*3.6;},
    dot(x,y,z,[r,g,b],a){
      if(n>=capacity||a<=.001)return;
      pos.setXYZ(n,x,y,z);col.setXYZ(n++,a*r,a*g,a*b);
    },
    flush(){
      root.visible=n>0;
      if(n){
        geom.setDrawRange(0,n);
        for(const b of [pos,col]){b.clearUpdateRanges();b.addUpdateRange(0,n*3);b.needsUpdate=true;}
      }
      n=0;
    }
  };
}
const gold=[1.8,.69,.09],rose=[2,.037,.16],blue=[.04,.49,2.1],mint=[.044,1.37,.71],
  lilac=[.78,.11,1.6],snow=[1.19,1.32,1.54],peach=[1.75,.36,.13];
const ink=[gold,peach,blue,rose,lilac,mint,gold,peach];
const particles=()=>{
  const rand=seeded(3188);
  return Array.from({length:196},(_,i)=>{
    const u=i/196,phi=i*2.39996,z=2*u-1,h=Math.sqrt(1-z*z);
    return {x:h*Math.cos(phi),y:h*Math.sin(phi),z,u,w:rand(),s:rand(),v:rand(),
      shapes:[-1,0,1,2].map(k=>outline(k,u))};
  });
};
// 3 peony, 4 double halo, 5 willow, 6 dahlia with a gold centre.
export function shells(game){
  const {dot,flush}=lights(game,1.01,16000),stars=particles();
  function burst(t,kind,x,y,z,r,hue){
    if(t<-.94||t>2.88)return;
    const narrow=Math.min(1,game.view.camera.aspect*1.28),reduce=game.view.reduce;
    x*=narrow;r*=.69+.31*narrow;
    const c=hue||ink[kind+1],willow=kind===5,ring=kind===4,drawn=kind<3;
    if(t<.25){
      for(let j=0;j<76;j++){
        const p=stars[j],v=1+t/.94-.38*p.w*p.w;
        if(v>1||v<.02)continue;
        const h=1-(1-v)**1.62,shake=(1-v)*.16+p.w*.23;
        dot(x*(.34+h*.66)+p.x*shake,2+h*(y-.6),z+p.z*shake,p.w>.45?gold:snow,(1-p.w)*.97);
      }
    }
    if(t<0)return;
    const reach=1-Math.exp(-t*3.7);
    if(!reduce&&t<.19)dot(x,y+1.4,z,snow,3*(1-t/.19));
    for(let j=0;j<stars.length;j++){
      const p=stars[j],age=t-p.v*.097;
      if(age<0)continue;
      const life=(willow?2.14:drawn?1.69:1.26)+.63*p.w;
      const power=Math.min(1,(life-age)*1.63)*(reduce?.82:.78+.22*Math.sin(23*t+p.w*52));
      if(power<=0)continue;
      let dx=p.x,dy=p.y,dz=p.z,color=c;
      if(drawn){
        [dx,dy]=p.shapes[kind+1];dz*=.067;
        if(j%8===1)color=snow;
      }else if(ring){
        const a=p.u*tau,small=j%2;
        dx=Math.cos(a)*(small?.69:1);dy=Math.sin(a)*(small?.69:1);
        dz=.4*dy;dy=dy*.66+(small?.58:-.58)*dx;
        if(small)color=lilac;
      }else if(willow){
        dx*=1.08;dy=.43+.7*dy;dz*=.76;color=p.w<.3?peach:gold;
      }else if(j%3===0){dx*=.58;dy*=.58;dz*=.58;color=kind===6?gold:snow;}
      const tail=reduce?2:drawn?2:willow?11:6;
      for(let m=0;m<tail;m++){
        const s=age-m*(willow?.042:.029);
        if(s<=0)break;
        const d=r*(drawn?reach:1-Math.exp(-(willow?1.61:2.62)*s))*(drawn?1:.92+.13*p.s);
        const fall=s*s*(willow?2.32:drawn?.25:.98);
        dot(x+d*dx+.18*s*s,y+1.4+d*dy-fall,z+d*dz,color,power*(m===0?1.34:.68*(1-m/tail))*(drawn?.76:1));
      }
    }
  }
  return {burst,flush};
}
export function trainShow(game){
  const {burst,flush}=shells(game);
  // Crossing pair, three personalised bouquets, then a five-shell fan.
  const score=[[1.03,3,-14,21,5,rose],[1.28,4,14,22,5.4,mint],
    [1.94,5,-5,26,6.4],[2.81,6,17,20,5,blue],[3.32,4,-17,22,5.6],
    [4.06,3,14,23,6,rose],[4.84,5,-13,21,5.6],[5.19,3,18,19,4,blue],
    [5.73,6,-19,24,4,peach],[6.41,4,18,24,5,mint],[6.75,5,-15,22,6.6],
    [6.93,3,-8,24,5,lilac],[7.09,6,11,23,5.9,rose],[7.26,5,2,25,6.8]];
  return (t,plan)=>{
    t-=57;
    if(plan&&t>=0&&t<9){
      for(const [at,kind,x,y,r,c] of score)burst(t-at,kind,x,y,-10,r,c);
      const picks=plan.sparks?.length?[...new Set(plan.sparks)]:[-1];
      for(let i=0;i<3;i++)burst(t-2.27-i*1.68,picks[i%picks.length],[4,-2,2][i],23.35,-5.7,6.27);
    }
    flush();
  };
}

