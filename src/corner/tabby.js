import * as T from 'three';
import {clay} from '../advent/enabled.js';
import {kitten,neckerchief,coatPaint} from '../clay/kitten.js';
import {group,workshop,v,pi,tau,seeded} from './craft.js';
import {Rig,Chain,blend,loft,bendWeights} from './rig.js';
import {eyes,strand} from './atelier.js';
import {colourFur,groom,furMaterial} from './fur.js';
import {cavity} from './cavity.js';
import {surface,ramp} from './locomotion.js';
import {turn} from '../visit/camera.js';

const {sin,cos,abs,exp,hypot,min,max}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const bell=(x,a,b)=>exp(-(((x-a)/b)**2));
const honey=new T.Color(0xf4a046),apricot=new T.Color(0xffc575),copper=new T.Color(0xbc531e),
  cream=new T.Color(0xfff0cf),toffee=new T.Color(0xb74e1c),pink=new T.Color(0xf7a088);
const unit=[0,0,0,1,1,1],soft=new T.SphereGeometry(1,30,21),front=v(0,0,1),down=v(0,-1,0);
const zero=v(),axis=v(),offset=v(),temp=v(),orient=new T.Quaternion(),baseQ=new T.Quaternion();
const tempEuler=new T.Euler();
const originY=.303,originZ=.114;
const shoulderZ=originZ-.244;
const jointY=.042;
const positionAt=(node)=>node.getWorldPosition(v()).toArray();
function muzzle(c,x,y,z,ny){
  const a=abs(x);
  const bridge=bell(x,0,.019+.013*ramp(-.041,.017,-y))*ramp(.042,-.008,y);
  const milk=1-ramp(-.018,.008,y+.025+.024*a/.139-.019*bell(a,.052,.019));
  const pad=bell(a,.027,.049)*bell(y,-.04,.043);
  const blaze=max(milk,bridge,min(1,pad*1.42))*ramp(-.049,-.116,z);
  const brow=bell(a,.059,.044)*bell(y,.039,.027)*ramp(-.061,-.101,z);
  const stripes=bell(a,.011+.26*(y-.049),.0074)*ramp(.032,.11,y)
    +bell(a,.044+.52*(y-.066),.009)*ramp(.042,.097,y)
    +bell(a,.099+.42*(y-.091),.007)*ramp(.067,.108,y);
  const whisker=(bell(y,.018-.42*(a-.101),.006)+bell(y,-.002-.71*(a-.109),.007))*ramp(.093,.14,a);
  const occ=bell(a,.064,.029)*bell(y,.014,.023)*ramp(-.061,-.122,z);
  const lip=bell(y,-.049-.011*sin(min(1,a/.035)*2.52),.0068)*bell(a,.017,.026)*ramp(-.11,-.149,z);
  const nose=bell(y,-.032,.007)*bell(a,0,.019)*ramp(-.123,-.153,z);
  c.copy(honey).lerp(apricot,.42+.35*brow).lerp(toffee,min(1,stripes*1.25+whisker)*.89)
    .lerp(cream,blaze).multiplyScalar((.977+.148*ny)*(1-.31*occ-.21*lip-.34*nose));
}
function coat(c,x,y,z,ny){
  const a=abs(x),d=(y-originY);
  const bib=ramp(.064,-.104,z)*ramp(.139,.049,a)*ramp(.072,-.021,d+.36*z);
  const belly=ramp(-.045,-.109,d);
  let stripe=0;
  for(let i=-2;i<=2;i++){
    const line=.018+.065*i+(.019+.004*i)*sin(d*16+i*.65)+.14*d+.055*a;
    stripe+=bell(z,line,.009+.012*ramp(-.01,.12,d))*ramp(-.098+.039*sin(i*2.35),.058,d);
  }
  c.copy(honey).lerp(apricot,.32).lerp(copper,min(1,stripe*1.27)*.87)
    .lerp(cream,min(1,bib*1.26+belly*.78)).multiplyScalar(.953+.1*ny);
}
function ear(rig,parent,kit,fur,s,filaments){
  const pivot=rig.joint((s<0?'L.':'R.')+'Pinna',parent,.096*s,.075,.001),b=workshop(pivot,kit);
  pivot.rotation.z=-s*.31;
  const shape=loft([[-.039,.046,.043],[-.011,.068,.052],[.012,.065,.052],[.053,.054,.039],
    [.091,.034,.024,.006*s],[.128,.011,.008,.01*s],[.135,.004,.004,.011*s],[.137,0,0,.012*s]],52,4,(p,a)=>{
      const w=ramp(.028,-.034,p.z)*ramp(-.002,.038,p.y)*(1-ramp(.091,.136,p.y));
      p.z+=.028*w*bell(p.x,0,.032);
    });
  colourFur(shape,(c,x,y,z,ny)=>{
    const inner=ramp(.045,.024,abs(x)+.202*Math.max(0,y-.034))*ramp(.003,.031,y)*ramp(.003,-.011,z);
    c.copy(honey).lerp(pink,inner).multiplyScalar(1-.27*inner*bell(y,.042,.031));
  });
  function add(g,m,name){
    const obj=new T.Mesh(g,m);pivot.add(obj);obj.name=name;obj.castShadow=obj.receiveShadow=true;return obj;
  }
  add(shape,kit.coloured.felt,'ear-shell');
  const fibres=groom(shape,1370,s+60,.007,.00065,(d,p)=>{d.set(.3*s,1,-.16);return p.z<-.018?.44:1;});
  const fluff=add(fibres,fur,'ear-silk');fluff.castShadow=false;filaments.push(fluff);
  for(const k of [-1,1]){
    const pts=[[k*.047,.012,-.036],[k*.041,.043,-.027],[k*.025+.005*s,.083,-.019],[.011*s,.119,-.007]];
    b.put(strand(pts,t=>.00091+.0045*(1-t),24,11),'felt',0xffd897,...unit);
  }
  const random=seeded(638+s);
  for(let i=-24;i<=24;i++){
    const x=i*.00161,y=.015+.012*random(),d=.008*sin(i*.92)+.004*s;
    const h=.037+.029*random()+.007*sin(i*.53);
    b.put(strand([[x,y,-.037],[x+.37*d,y+.42*(h-y),-.048],[x*.77+d,h,-.036-.009*random()]],
      u=>.00013+.00146*(1-u)**1.94,10,5),'felt',i%3?0xffe9bc:0xf3b161,...unit);
  }
  b.finish();return pivot;
}

// Form the nasal bridge, paired whisker beds, philtrum and lower jaw on
// the same skin. The fur and the little whisker roots use this surface too.
function snout(p){
  if(p.z>=0)return;
  const x=abs(p.x),y=p.y;
  const union=(z,d,r)=>min(z,d)-.25*r*max(0,1-abs(z-d)/r)**2;
  const eye=bell(x,.061,.027)*bell(y,.011,.043);
  const pads=((x-.029)/.051)**2+((y+.043)/.037)**2;
  const chin=(x/.047)**2+((y+.075)/.024)**2;
  let z=p.z+.0064*eye-.016*bell(x,0,.03)*bell(y,-.016,.042);
  const bed=union(z,-.166+.016*pads+.003*pads*pads,.018);
  z=mix(z,bed,1-.94*bell(x,.061,.028)*ramp(-.032,-.008,y));
  z=union(z,-.152+.017*chin,.017);
  z+=.0028*bell(x,0,.005)*bell(y,-.042,.016);
  z+=.0031*bell(y,-.049-.011*sin(min(1,x/.035)*2.52),.0053)*bell(x,.017,.026);
  p.z=z;
}
function face(rig,node,kit,fur,filaments){
  const b=workshop(node,kit);
  const g=loft([[-.124,0],[-.114,.071,.079,0,-.02],[-.092,.127,.106,0,-.017],
    [-.064,.158,.127,0,-.009],[-.029,.167,.138,0,-.004],[.012,.157,.143],
    [.061,.151,.128],[.103,.131,.102],[.127,.089,.063],[.137,.043,.03],[.14,0]
  ],216,10,(p,a)=>{
    snout(p);
    p.x+=sin(3*a)*.002*bell(p.y,-.017,.033);
  });
  colourFur(g,muzzle);
  const base=new T.Mesh(g,kit.coloured.felt);base.castShadow=base.receiveShadow=true;base.name='cheeks';node.add(base);
  // Cast in head-local space once at construction, before posing. Project
  // the ends of every small feature onto the actual triangulated skin.
  const ray=new T.Raycaster(v(0,0,-.4),v(0,0,1));
  const here=(x,y,offset=0)=>{
    ray.ray.origin.set(x,y,-.4);
    const hit=ray.intersectObject(base,false)[0];
    if(!hit)throw Error('Muzzle anchor off face');
    return [x,y,hit.point.z-offset];
  };
  const strands=groom(g,29200,155,.0087,.00075,(d,p)=>{
    const u=abs(p.x);
    if(p.z<-.091&&abs(u-.063)<.031&&abs(p.y-.012)<.031)return 0;
    if(p.z<-.128&&u<.081&&p.y<-.012){
      d.set(p.x*14,-.74,.14);
      return .214+.362*ramp(.026,.081,u);
    }
    d.set(p.x*9,(p.y+.021)*7-.46,.27);
    return .54+.97*ramp(.09,.151,u)+.32*ramp(-.071,.03,p.z);
  });
  const fine=new T.Mesh(strands,fur);fine.name='down';fine.receiveShadow=true;node.add(fine);filaments.push(fine);
  const blink=eyes(node,kit,true),ears=[];
  for(const s of [-1,1]){
    ears.push(ear(rig,node,kit,fur,s,filaments));
    for(let i=0;i<6;i++){
      const x=.038+(i%3)*.0106,y=-.032-Math.floor(i/3)*.0104-.0023*(i%3);
      const q=here(s*x,y,.00068),h=.034-i*.014+.002*s;
      b.put(soft,'felt',0xd49462,...q,.00142,.00127,.0012);
      b.put(strand([q,[s*.091,y+h*.59,-.177+.002*i],[s*.153,y+h,-.181+.007*i],
        [s*(.215+.016*sin(i*4+s)),y+h*1.27-.012,-.163+.014*i]],
        u=>.00017+.000817*(1-u),24,7),'felt',0xfff5d8,...unit);
    }
    for(let i=0;i<3;i++){
      b.put(strand([[s*(.072+.011*i),.046,-.116],[s*(.109+.008*i),.074,-.124],
        [s*(.152+.009*i),.093+.009*i,-.116]],u=>.001*(1-u)+.0001,12,6),'felt',0xffdda8,...unit);
    }
    const lip=Array.from({length:10},(_,j)=>here(s*.004*j,-.049-.011*sin(j/9*2.52),.00076));
    b.put(strand(lip,u=>.00024+.00173*(1-u*u),28,8),'felt',0x773d29,...unit);
    for(let j=0;j<11;j++){
      const y=-.014-.0051*j;
      b.put(strand([[.122*s,y,-.02],[.15*s,y-.007,-.027],[(.166+.009*cos(2.39*j))*s,y-.026,-.032]],
        t=>.0007+.008*(1-t),8,6),'felt',j<4?0xf7b15b:0xffdfa2,...unit);
    }
  }
  b.put(strand(Array.from({length:7},(_,i)=>here(0,-.031-.003*i,.00086)),.00163,15,8),'felt',0x693b2d,...unit);
  const nose=loft([[-.01,.003,.005],[-.005,.011,.009],[.003,.017,.01],[.009,.014,.006],[.011,0,0]],62,5,(p)=>{
    if(p.z<0)p.z+=.0034*bell(abs(p.x),.009,.0036)*bell(p.y,.001,.0027);
    p.y-=.0018*bell(p.x,0,.008)*ramp(.003,.011,p.y);
  });
  b.put(nose,'enamel',0xe17768,0,-.026,-.164,1,1,1);
  for(const s of [-1,1]){
    b.put(strand([[.006*s,-.026,-.172],[.009*s,-.024,-.171],[.013*s,-.023,-.17]],
      u=>.00034+.00098*sin(pi*u),10,7),'felt',0x843f38,...unit);
  }
  b.put(soft,'plain',0xffb09d,.003,-.021,-.173,.003,.00094,.00083);
  b.finish();cavity(node,79,.97);
  return {blink,ears};
}
function body(rig,kit,fur,filaments,hips,waist,chest,neck){
  const mesh=loft([[-.238,.022,.032],[-.215,.076,.082],[-.161,.115,.118],
    [-.112,.121,.132],[-.039,.123,.135],[.028,.133,.142],
    [.092,.143,.151],[.144,.148,.144],[.192,.129,.111],[.233,.08,.069],[.246,0]
  ],84,5,(p,a)=>{
    p.z+=.011*sin(p.y*14)-.023*ramp(-.123,-.214,p.y);
  }).rotateX(pi/2).translate(0,originY,0);
  colourFur(mesh,fur?coat:coatPaint);
  const weights=(x,y,z)=>{
    if(z<-.114)return blend(neck,chest,ramp(-.221,-.114,z));
    if(z<.001)return blend(chest,waist,ramp(-.114,.001,z));
    return blend(waist,hips,ramp(.001,.131,z));
  };
  rig.skin(rig.root,mesh,kit.coloured.felt,'tabby-coat',weights);
  if(!fur)return;
  const fluff=groom(mesh,21700,93,.011,.00094,(d,p,n)=>{
    d.set(p.x*.49,-.67,.76);return 1+.74*ramp(-.121,-.192,p.z);
  });
  const downy=rig.skin(rig.root,fluff,fur,'guard-hair',weights);downy.castShadow=false;filaments.push(downy);
}
function tail(rig,kit,fur,filaments,hips){
  const joints=[],N=16,segment=.046,start=originZ+.106,height=originY-.036;
  for(let j=0;j<N;j++)joints.push(rig.joint('Caudal.'+j,j?joints[j-1]:hips,0,j?0:-.036,j?segment:.106));
  const skin=loft([[-.046,.013],[-.022,.038],[.045,.046],[.134,.049],[.31,.052],
    [.46,.049],[.57,.048],[.678,.043],[.702,.037],[.722,.026],[.734,.007],[.735,0]],
    48,10).rotateX(pi/2).translate(0,height,start);
  colourFur(skin,(c,x,y,z)=>{
    if(!fur){
      c.set(0xff9232).lerp(copper,ramp(.51,.78,sin((z-start)*32+.46))).lerp(cream,ramp(.566,.591,z-start));return;
    }
    const u=z-start+.009*sin(x*85+z*29)+.003*cos(y*66);
    const stripe=ramp(.24,.91,sin(47*u+.59));
    c.copy(apricot).lerp(toffee,stripe*.91).lerp(cream,ramp(.574,.632,u));
  });
  const weights=(x,y,z)=>{
    const u=T.MathUtils.clamp((z-start)/segment-.43,0,N-1),i=min(N-2,Math.floor(u));
    return blend(joints[i],joints[i+1],u-i);
  };
  rig.skin(rig.root,skin,kit.coloured.felt,'tabby-tail',weights);
  if(fur){
    const pile=groom(skin,10400,35,.009,.001,(d)=>{d.set(0,0,1);return 1;});
    const hair=rig.skin(rig.root,pile,fur,'tail-fluff',weights);
    hair.castShadow=false;filaments.push(hair);
  }
  const prev=new T.Quaternion(),dir=v(),full=new T.Quaternion(),sitting=v(),moving=v();
  return (t,seat,reduced)=>{
    rig.orientation(hips,prev);
    for(let j=0;j<N;j++){
      const u=j/(N-1),wag=(reduced?0:sin(2.13*t-2.44*u));
      const a=1.056+u*3.46+.146*wag*u;
      sitting.set(sin(a),-.017+.132*u**5*(1+wag),cos(a));
      const up=.44+u*2+.13*wag;
      moving.set(.22*wag,sin(up),cos(up));
      dir.lerpVectors(moving,sitting,seat).normalize();
      full.setFromUnitVectors(front,dir);
      joints[j].quaternion.copy(prev).invert().multiply(full);
      prev.copy(full);
    }
  };
}
function makePaw(rig,kit,fur,filaments,hips,chest,s,rear){
  const id=(s===1?'R.':'L.')+(rear?'Hind':'Fore');
  const scapula=.032;
  const x=(rear?.072:.071)*s,y=originY+(rear?0:-.018),z=rear?originZ:shoulderZ+scapula;
  const chain=new Chain(rig,id,rear?hips:chest,x,y-originY,rear?0:scapula,
    rear?.149:.127,rear?.131:.132,rear?['Hip','Stifle','Hock']:['Scapula','Elbow','Carpus']);
  const h=rear?.107:.038;
  const paw=rig.joint(id+'Paw',chain.tip,0,-h,0);
  const toes=rig.joint(id+'Digits',paw,0,-.018,-.024);
  // A continuous sock, wrist, palm and four small digital arches. Foot
  // sections are specified relative to the paw joint, including the sole.
  const length=chain.a+chain.b+h,baseY=y-length;
  const outline=[
    [-.0417,.005,.008,0,-.022],[-.0412,.025,.037,0,-.023],[-.038,.038,.05,0,-.022],
    [-.032,.044,.054,0,-.022],[-.022,.047,.055,0,-.021],[-.011,.047,.054,0,-.019],
    [-.002,.045,.05,0,-.016],[.009,.042,.044,0,-.011],[.018,.039,.038,0,-.005],
    [.028,.037,.035,0,-.001],[.037,.036,.035,0,0]
  ].map(([q,...args])=>[q-length,...args]);
  const upper=rear?[
    [-.336,.034,.034],[-.314,.034,.036],
    [-.288,.037,.041],[-.255,.046,.051],[-.211,.058,.064],[-.174,.071,.076],
    [-.132,.071,.081],[-.088,.079,.097,-s*.004],[-.04,.085,.108,-s*.01],
    [.017,.081,.104,-s*.014],[.059,.069,.091,-s*.018],[.092,.043,.062,-s*.02],[.115,0,0,-s*.021]
  ]:[
    [-.242,.036],[-.195,.038],[-.161,.041],
    [-.118,.042,.048],[-.082,.045,.053,-s*.004],[-.06,.042,.055,-s*.009],
    [-.011,.04,.052,-s*.014],[.023,.03,.043,-s*.017],[.042,.02,.027,-s*.018],[.057,0,0,-s*.02]
  ];
  const grooves=u=>bell(u,0,.0031)+bell(abs(u),.021,.0034);
  const shape=loft([...outline,...upper],fur?96:28,fur?4:2,(p,a)=>{
    const height=p.y+length,front=ramp(-.034,-.063,p.z)*ramp(.016,-.009,height);
    const part=grooves(p.x)*front;
    p.z+=.0038*part-.0023*front;
    p.y-=.0035*part*ramp(-.031,-.005,height);
  }).translate(x,y,z);
  colourFur(shape,(c,x1,y1,z1,ny)=>{
    if(!fur){c.set(0xff9232).lerp(cream,ramp(.122,.1,y1));return;}
    const dy=y-y1;
    const bars=bell(dy,.087+.19*(x-x1),.011)+bell(dy,.126-.15*(z-z1),.01)+bell(dy,.17+.26*(z-z1),.008);
    const sock=ramp(.188,.255,dy+.012*sin(67*x1+39*z1));
    const flank=rear?bell(dy,.05+.4*(z1-z)+.009*sin(z1*42),.013)+bell(dy,.108+.26*(z1-z),.016):bars;
    const crease=grooves(x1-x)*ramp(-.036,-.061,z1-z)*ramp(.017,-.006,y1-baseY);
    const chestReturn=rear?0:ramp(.123,.058,abs(x1))*ramp(.179,.077,dy)*ramp(.037,-.029,z1-z);
    c.copy(honey).lerp(apricot,.21).lerp(copper,flank*ramp(.014,.072,abs(x1)-.058)*.78).lerp(cream,max(sock,chestReturn))
      .multiplyScalar(.972+.093*ny-.112*bell(dy,.102,.08)*(1-ramp(.05,.115,abs(x1)))-.23*crease);
  });
  const joint=bendWeights(chain,y,.071);
  const weights=(u,q,w)=>{
    const height=q-baseY;
    const end=ramp(chain.a+chain.b-.046,chain.a+chain.b+.033,y-q);
    if(height<.1){
      const digit=ramp(.009,-.01,height)*ramp(-.02,-.056,w-z);
      const leg=(1-digit)*ramp(.004,rear?.075:.043,height-.225*max(0,z-w));
      return [toes,digit,paw,1-digit-leg,chain.tip,leg*end,chain.hinge,leg*(1-end)];
    }
    // Tuck the upper foreleg under the bib. A rigid cap rotating just
    // around the elbow would protrude as a second shoulder when seated.
    if(!rear&&q>y-.069)return blend(chain.base,chest,ramp(y-.069,y+.032,q)*.87);
    if(rear&&q>y-.092)return blend(chain.base,hips,ramp(y-.092,y+.061,q)*.95);
    return end?blend(chain.hinge,chain.tip,end):joint(u,q,w);
  };
  rig.skin(rig.root,shape,kit.coloured.felt,id+'Fur',weights);
  if(!fur)return {s,rear,chain,paw,toes,h,x,z,anchor:null,lift:0,support:true,u:0};
  const fibre=groom(shape,rear?8050:6600,rear?583+s:214+s,.007,.00081,(d,p)=>{
    const level=p.y-baseY,foot=ramp(.05,.002,level);
    d.set(.092*s,-1+.55*foot,.18-1.05*foot);
    return (1-.37*foot)*ramp(-.039,-.025,level);
  });
  const fine=rig.skin(rig.root,fibre,fur,id+'Tufts',weights);fine.castShadow=false;filaments.push(fine);
  const pad=workshop(paw,kit),tip=workshop(toes,kit);
  pad.put(soft,'felt',0xe49b84,0,-.039,-.009,.021,.0028,.016);
  for(let i=0;i<4;i++){
    const u=(i-1.5)*.0207,k=abs(u)/.03105;
    tip.put(soft,'felt',0xe69b84,u,-.021+.001*k,-.027+.014*k,.008,.0028,.011);
  }
  pad.finish();tip.finish();
  return {s,rear,chain,paw,toes,h,x,z,anchor:null,lift:0,support:true,u:0};
}

function pawsPose(rig,feet,root,p,seat,phase,velocity,wave){
  const ca=cos(root.rotation.y),sa=sin(root.rotation.y);
  for(const leg of feet){
    const {s,rear,chain,paw,h}=leg;
    // A cat uses a lateral sequence. The opposite hind foot arrives
    // just ahead of the front paw, with a longer planted than swing phase.
    const u=(phase+(s>0?.5:0)+(rear?0:.78))%1;
    const x=leg.x+(rear?.057*s*seat:0),z=rear?mix(.096,.049,seat):mix(-.155,-.081,seat);
    const step=.147*velocity;
    let toe=rear?mix(.708+.123*velocity*sin(tau*(u-.14)),1.31,seat):.181;
    const reach=!rear&&s>0?wave:0;
    const lift=.038*velocity*sin(pi*ramp(.63,1,u))+.234*reach;
    toe-=1.3*reach;
    const support=!reach&&(u<=.63||velocity<.002);
    const dx=x*ca+(z-step*.5)*sa,dz=(z-step*.5)*ca-x*sa;
    // Release each planted paw gradually while drawing it underneath the
    // body. Replacing a world anchor as soon as sitting started caused a pop.
    const rising=seat>0&&seat<leg.seat;
    if(!leg.anchor||rising||seat>.993||velocity<.015||u<leg.u){
      const first=leg.anchor==null||rising?min(1,u/.63):0;
      leg.anchor={x:p.x+dx+sa*step*first,z:p.z+dz+ca*step*first};
    }
    leg.seat=seat;
    leg.landed=!leg.support&&support&&velocity>.95;
    leg.u=u;leg.support=support;leg.lift=lift;
    const t=ramp(.63,1,u);
    const wx=mix(leg.anchor.x,p.x+dx,t),wz=mix(leg.anchor.z,p.z+dz,t);
    const standing=velocity*(1-ramp(0,.9,seat));
    const tx=mix(x,(wx-p.x)*ca-(wz-p.z)*sa,standing);
    const tz=mix(z,(wz-p.z)*ca+(wx-p.x)*sa,standing)-reach*.115;
    if(rear){
      // Fold the hock towards the sacrum on a long step. Constrain its
      // angle, not the planted paw, to the two-link reach of the leg.
      rig.space(chain.base,temp);
      const x=temp.x-tx,y=temp.y-jointY-lift,z=temp.z-tz;
      const d=hypot(y,z),reach=chain.a+chain.b-.0019;
      const cone=(x*x+d*d+h*h-reach*reach)/(2*h*max(.0001,d));
      const angle=Math.atan2(z,y),arc=Math.acos(T.MathUtils.clamp(cone,-1,1));
      toe=T.MathUtils.clamp(toe,angle-arc,angle+arc);
    }
    orient.setFromEuler(tempEuler.set(toe,0,0));
    offset.set(0,-h,0).applyQuaternion(orient);
    temp.set(tx,jointY+lift,tz).sub(offset);
    axis.set(.139*s,0,rear?-1:1);
    chain.solve(temp,axis,orient);
    paw.quaternion.copy(orient).invert();
    leg.toes.rotation.x=-.229*ramp(0,.032,lift);
  }
}

// The same bound body handles sitting at the platform and walking near
// the four chimes. All animation clocks are simulation time in seconds.
export function cat(scene,kit,cartoon=clay){
  const root=group(scene),rig=new Rig(root),fur=cartoon?null:furMaterial(),filaments=[];
  root.name='小橘';
  const hips=rig.joint('Sacrum',null,0,originY,originZ);
  const waist=rig.joint('Lumbar',hips,0,0,-.104);
  const chest=rig.joint('Thorax',waist,0,0,-.14);
  const neck=rig.joint('Neck',chest,0,.048,-.062);
  const skull=rig.joint('Skull',neck,0,.071,-.041);
  // Make the surface palette available in an isolated model preview too.
  if(!cartoon&&!kit.coloured?.felt){
    kit.coloured??={};kit.coloured.felt=kit.mats.felt.clone();
    kit.coloured.felt.vertexColors=true;kit.coloured.felt.onBeforeCompile=kit.mats.felt.onBeforeCompile;
  }
  const head=cartoon?kitten(rig,skull,kit):face(rig,skull,kit,fur,filaments);
  if(cartoon)neckerchief(neck,kit);
  const skin=cartoon?{coloured:{felt:head.coat}}:kit;
  body(rig,skin,fur,filaments,hips,waist,chest,neck);
  const sway=tail(rig,skin,fur,filaments,hips);
  const legs=[-1,1].flatMap(s=>[false,true].map(rear=>makePaw(rig,skin,fur,filaments,hips,chest,s,rear)));
  rig.bind();
  const mark=v(),landings=[];
  let previous=null,place=0,phase=0,seat=1,near=true,distance=0,streetClock=0;
  function update(t,reduced,east=false,dt=0,viewer={},view,low=false){
    // Every shared pose is sampled from the same time, even after a late join.
    if(cartoon&&viewer.shared)reduced=false;
    const bench=viewer.perch;
    const seated=bench&&(view?.cinema?.perch||hypot(viewer.x-bench.x,viewer.z-bench.z)<32);
    if(seated)east=true;
    const watch=east&&viewer.cat&&(!cartoon||t>=viewer.playAt),square=!east&&viewer.square;
    const change=place!==viewer.epoch||!previous||east!==previous.east||previous.perch!==(seated?bench.id:null);
    place=viewer.epoch;
    if(change)streetClock=t;
    const seconds=t-(viewer.playAt??-100);
    const play=watch&&(!reduced||viewer.shared)?ramp(0,.86,seconds)*(1-ramp(7.65,8.59,seconds)):0;
    const loop=viewer.shared?t*.526:reduced?0:streetClock*.526,breath=reduced?0:sin(2.48*t);
    let x=23.194,z=122.018,rot=pi-.26;
    if(square){
      x=-1.543;z=10.281;rot=-1.852;
    }else if(!east){
      x=4.424+.38*cos(loop);z=108.812+.463*sin(loop);
      rot=reduced&&!viewer.shared?pi-.61:Math.atan2(.38*sin(loop),-.463*cos(loop));
    }else if(watch){
      // The kitten rises, pads around a small loop by the bench and sits
      // again at the same place. The orbit stays inside the open snow.
      const a=tau*T.MathUtils.clamp((seconds-.89)/6.73,0,1);
      const dx=-sin(a)*.253,dz=(1-cos(a))*.212,angle=.541;
      x+=dx*cos(angle)+dz*sin(angle);z+=dx*sin(angle)-dz*cos(angle);
      rot=turn(pi-.91,pi/2-angle-Math.atan2(.212*sin(a),.253*cos(a)),play);
    }
    if(seated){x=bench.x;z=bench.z;rot=pi+bench.r*pi/2-.21;}
    const ds=change?0:hypot(x-previous.x,z-previous.z);
    distance=change?0:distance+ds;phase=(distance/.233)%1;
    if(change){
      seat=east||square?1:0;
      for(const leg of legs)leg.anchor=null;
    }
    if(viewer.shared&&!seated){
      if(!east&&!square)phase=(t*.526*.4235/.233)%1;
      else if(watch)phase=(tau*.233*T.MathUtils.clamp((seconds-.89)/6.73,0,1)/.233)%1;
      else phase=0;
    }
    const radius=hypot((viewer.x||0)-x,(viewer.z||0)-z);
    const target=square?1:east?1-play:(radius<.76&&!viewer.shared?1:0);
    if(!east&&!reduced&&target===0)streetClock+=dt;
    seat=east||viewer.shared?target:mix(seat,target,1-exp(-dt*4));
    const speed=reduced&&!viewer.shared?0:east?play:viewer.shared?(square?0:1):ramp(0,.16,dt?ds/dt:0);
    root.position.set(x,seated?.59:surface(x,z),z);
    root.rotation.y=rot;
    rig.start();
    const bob=sin(phase*tau*2)*.005*speed;
    hips.position.set(.009*speed*sin(phase*tau),mix(originY,.162,seat)+bob,originZ);
    hips.rotation.set(.763*seat,.066*speed*cos(phase*tau),.023*speed*sin(phase*tau),'YXZ');
    waist.rotation.set(.361*seat+.009*breath,0,.02*breath);
    chest.rotation.set(-.117*seat-.008*breath,-.109*speed*cos(phase*tau),-.022*speed*sin(phase*tau));
    neck.rotation.x=-.664*seat;
    const curl=square?.55:east?(watch?.237-.18*play:.486):.15;
    const side=square?-.439:east?(watch?.337-.37*play:.407):.182;
    skull.rotation.set(curl-.343*seat+.037*breath,side+(reduced?0:.119*sin(t*1.13)),
      -.051+(reduced?0:.068*cos(t*1.37)),'YXZ');
    if(!reduced&&viewer.bellAt!=null){
      const age=t-viewer.bellAt;
      skull.rotation.z+=(viewer.bellSide||1)*.34*ramp(0,.2,age)*(1-ramp(.51,1.08,age));
    }
    if(cartoon){
      if(east&&!seated&&!watch)skull.rotation.y-=.58;
      head.animate(t,watch?seconds:-1,play,seat);
    }else{
      head.blink(t,reduced,(reduced?0:.002*cos(t*.73)),.0008);
      for(const [i,ear] of head.ears.entries()){
        const twitch=reduced?0:sin((1.361+i*.156)*t+i)**23;
        ear.rotation.x=.033+.202*twitch;
        ear.rotation.y=(i?1:-1)*(.168+.121*twitch);
      }
    }
    sway(t,seat,reduced);
    const welcome=cartoon&&watch?ramp(.02,.23,seconds)*(1-ramp(.37,.71,seconds)):0;
    const wave=max(view?.cinema?.paw||0,welcome*.81);
    skull.rotation.x-=.34*wave;
    if(cartoon&&viewer.shared)for(const leg of legs){
      leg.anchor=null;leg.seat=seat;
    }
    pawsPose(rig,legs,root,{x,z},seat,phase,speed,wave);
    landings.length=0;
    if(!change)for(const l of legs)if(l.landed){
      l.paw.getWorldPosition(mark);
      landings.push({x:mark.x,z:mark.z,yaw:-rot});
    }
    near=!low&&(!view||view.camera.position.distanceToSquared(root.position)<83);
    for(const m of filaments)m.visible=near;
    previous={x,z,east,perch:seated?bench.id:null};
    return root.position;
  }
  update.landings=landings;
  update.nodes={root,paws:legs.map(l=>l.paw),tail:rig.bones.filter(b=>b.name.startsWith('Caudal.'))};
  update.report=()=>({...rig.summary(),seat,phase,near,expression:head.expression,position:root.position.toArray(),
    paws:legs.map(l=>({point:positionAt(l.paw),plant:l.support,flex:l.chain.flex,error:l.chain.error}))});
  return update;
}
