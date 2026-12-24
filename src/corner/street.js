import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {cap,blanket,bellSnow,joinery,cushion} from './joinery.js';
import {paint,pi,tau,workshop,group,seeded} from './craft.js';
import {buildings,wings} from '../world.js';
import {cabin,props} from '../visit/layout.js';
import {rack,bells} from './score.js';
import {lanternWorks,benchMaker} from '../noel/lantern.js';
import {clockTower} from '../noel/lantern-tower.js';
import {noel,solstice} from '../advent/enabled.js';
import {roofDrift,eaveSnow} from '../solstice/powder-roof.js';
import {awning,brickwork,counter,gable} from '../noel/facade.js';
import {bakerDoor,hangingPastry,pastryBay} from '../noel/facade-pastry.js';

const wood=0xb76939,beam=0x794025,iron=0x293737,brass=0xffbf58,red=0xc62b23,tip=0x285949;
const snow=0xfffefa,bulb=0xffe4a0;
export const special=p=>p.kind==='bells'||p.kind==='bench'||p.kind==='lamp';

const postProfile=new RoundedBoxGeometry(.225,2.35,.245,3,.027);
const headerProfile=new RoundedBoxGeometry(3.83,.25,.31,3,.035);
const stopProfile=new RoundedBoxGeometry(.261,.37,.29,2,.027);
const braceProfile=new RoundedBoxGeometry(.152,.697,.166,2,.014);
const hoop=new T.TorusGeometry(.071,.013,10,30);

export function bellFrame(scene,kit){
  const street=workshop(scene,kit,true,true);
  const {put,dot,ball,box}=street;
  const {x,z}=rack,rise=.447;
  for(const s of [-1,1]){
    const u=x+1.66*s;
    put(postProfile,'post',0xcb804a,u,1.186+rise/2,z,1,1+rise/2.35,1);
    put(stopProfile,'post',0x915232,u,.212,z,1,1,1);
    box('copper',brass,u,.394,z,.267,.050,.299);
    box('wood',wood,u,.45,z,.255,.059,.275);
    put(braceProfile,'post',0xac5d35,x+s*1.433,1.965+rise,z,1,1,1,0,0,s*.75);
    for(const d of [-1,1])for(const y of [1.756+rise,2.28+rise]){
      const v=z+d*(y>2.5?.156:.124);
      ball('wood',0x753920,u,y,v,.048,.048,.018);
      ball('copper',brass,u,y,v+.01*d,.033,.033,.019);
    }
    put('disk','shadow',0x311d23,u,.063,z,1.05,1,.945);
    ball('snow',snow,u,.064,z,.312,.178,.302);
    ball('snow',snow,u,2.475+rise,z,.258,.172,.243);
  }
  put(headerProfile,'wood',0xc4763e,x,2.28+rise,z,1,1,1);
  put(bellSnow,'snow',snow,x,2.46+rise,z,4.036,.26,.469);
  // Wrapped brass stirrups around the beam share the pendulum axis.
  for(const b of bells){
    for(const d of [-1,1]){
      box('copper',brass,b.x,2.244+rise,z+.159*d,.066,.235,.042);
      ball('copper',0xffcf78,b.x,2.295+rise,z+.175*d,.052,.052,.033);
      dot('copper',brass,b.x,2.295+rise,z+.205*d,.023,.023,.012);
    }
    put(hoop,'copper',brass,b.x,2.091+rise,b.z,1,1,1);
    put('ring','copper',brass,b.x,2.15+rise,b.z,.047,.062,.127,0,pi/2);
  }
  street.finish();
}

export function streets(scene,kit){
  const rng=seeded(202612),roots=group(scene),street=workshop(roots,kit,true);
  const {put,box,cube,stick,dot}=street;
  const halos=[],ornaments=group(scene),trim=workshop(ornaments,kit,true);
  const pane=joinery(kit,street);
  const castings=noel?lanternWorks(kit):null;
  const lanternGlow=new T.SpriteMaterial({map:kit.aura??kit.radial,color:0xffa041,depthWrite:false,
    transparent:true,blending:T.AdditiveBlending,opacity:.55});
  function halo(x,y,z,r){
    const s=new T.Sprite(lanternGlow);s.position.set(x,y,z);s.scale.setScalar(r);
    scene.add(s);halos.push(s);
  }
  function spill(x,z,w,d){
    put('disk','spill',0xffad44,x,.079,z,w,1,d);
  }
  function shade(x,z,w,d){
    put('disk','shadow',0x382638,x,.064,z,w,1,d);
  }
  const ebon=0x483a37;
  // A small tapered warm core reads through four dark jambs and a sloping cap.
  const lens=new T.CylinderGeometry(.243,.183,.461,4,1).rotateY(pi*.25);
  const lid=new T.CylinderGeometry(.052,.352,.216,4,1).rotateY(.25*pi);
  function lantern(x,y,z,k=1,big=false){
    if(noel){
      castings.light(street,x,y,z,k);
      if(big)halo(x,y,z+.17*k,k*2.58);
      spill(x,z,k*5.7,k*5.7);
      return;
    }
    cube('plain',ebon,x,y-.241*k,z,.342*k,.066*k,.342*k);
    put(lens,'kerosene',0xfff7dc,x,y,z,k,k,k);
    for(const s of [-1,1])for(const t of [-1,1]){
      stick('plain',ebon,[x+s*.138*k,y-.243*k,z+t*.138*k],[x+s*.185*k,y+.233*k,z+t*.185*k],.017*k);
    }
    cube('wood',0xaa6638,x,y+.204*k,z,.474*k,.046*k,.477*k);
    cube('plain',ebon,x,y+.24*k,z,.511*k,.051*k,.511*k);
    put(lid,'plain',ebon,x,y+.369*k,z,k,k,k);
    dot('snow',snow,x,y+.411*k,z,.206*k,.088*k,.177*k);
    dot('copper',brass,x,y+.53*k,z,.058*k,.068*k,.058*k);
    if(big)halo(x,y,z+.17*k,k*2.58);
    spill(x,z,k*5.7,k*5.7);
  }
  function posy(x,y,z,width,dir=1){
    cube('wood',0x76391d,x,y-.088,z,width,.189,.247);
    cube('wood',0xc3854b,x,y-.021,z,width+.048,.058,.298);
    for(let i=0;i<width*6;i++){
      const dx=i/6-width/2+.025,a=.145*rng()-.073;
      trim.dot('plain',i%2?0x286443:0x29502b,x+dx,y+.097+a,z,.157,.136,.185,0,i,dx);
      trim.dot('plain',i%2?0x588841:0x375a2c,x+dx,y+.031+a,z+dir*.168,.058,.131,.06,0,0,dx);
      if(i%2===0)trim.dot('enamel',red,x+dx,y+.092+a,z+.176*dir,.054,.054,.052);
      if(i%4===0)trim.dot('snow',snow,x+dx,y+.195+a,z,.186,.064,.15);
    }
  }
  function wreath(x,y,z,r){
    for(let i=0;i<32;i++){
      const a=i*tau/32,u=x+r*Math.cos(a),h=y+r*Math.sin(a);
      dot('plain',i%2?tip:0x16382d,u,h,z,r*.36,r*.32,r*.29,0,0,a);
      if(i%3===0)dot('enamel',i%2?red:brass,u,h,z+r*.26,r*.109,r*.106,r*.102);
    }
    for(const s of [-1,1])dot('felt',red,x+s*r*.23,y-r*.82,z+r*.36,r*.34,r*.195,r*.112,0,0,s*.31);
  }

  const drift=solstice?roofDrift():null;
  function roof(x,z,w,d,h,rise,shade,rich){
    const slope=rise/(w*.5),angle=Math.atan(slope),span=w*.5+.654,length=span/Math.cos(angle);
    for(const side of [-1,1]){
      const u=x+side*span/2,y=h+rise-span*slope*.5,a=-side*angle;
      cube('wood',shade,u,y,z,length+.177,.221,d+1.213,0,0,a);
      // Each wing of the roof receives a continuous drift with rolled edges.
      if(solstice){
        put(drift,'snow',snow,u,y+.347,z,length+.53,.732,d+1.794,0,0,a);
        if(rich&&!(z===98&&side===-Math.sign(x)))
          eaveSnow(street,trim,x+side*span,z,h-.654*slope,d+1.71,side);
      }else put(blanket,'snow',snow,u,y+.313,z,length+.53,.537,d+1.699,0,0,a);
      cube('post',shade,x+side*span,h-.49*slope,z,.273,.288,d+1.216);
      for(const q of [-1,1]){
        const v=z+q*(d/2+.644);
        cube('wood',0x7e4229,u,y,v,length+.218,.286,.178,0,0,a);
        cube('wood',0xd38a57,u,y-.104,v+.086*q,length+.192,.045,.037,0,0,a);
        if(solstice&&rich)for(const f of [.24,.592,.674,.952]){
          // Extend the root into the drift even at the shallowest scallop.
          const t=f*span,drop=.371+.183*Math.sin(11*f+side+z)**2;
          trim.put('cone','snow',0xc7dcf8,x+t*side,h+rise-t*slope+.306-drop*.5,
            z+q*(d*.5+.832),.042,drop,.042,pi);
        }
        for(const r of [.37,.83]){
          const v2=x+r*span*side,k=h+rise-r*span*slope;
          cube('post',beam,v2,k-.249,v-.322*q,.245,.271,.756);
          if(rich)dot('copper',brass,v2,k-.241,v+.077*q,.04,.04,.016);
        }
      }
      if(rich)for(let j=0;j<6;j++){
        const v=z-d*.46+j*d*.187;
        cube('wood',beam,x+side*w*.5,h-.473,v,.844,.16,.177);
        stick('post',beam,[x+side*w*.5,h-.982,v],[x+side*(w*.5+.42),h-.504,v],.061);
      }
    }
    // Lapped ridge closes the seam between the inclined blankets.
    if(solstice)put(cap,'snow',snow,x,h+rise+.502,z,d+1.958,.673,.918,0,pi/2);
    else put(cap,'snow',snow,x,h+rise+.319,z,d+1.92,.476,.812,0,pi/2);
  }
  function door(x,z,q,doorTint,rich,baker){
    const f=z+.168*q;
    if(baker){
      bakerDoor(street,x,z);
      hangingPastry(street,x+2.246,z);
      for(const s of [-1,1]){
        cube('post',beam,x+s*1.27,2.61,f+.084*q,.096,.121,.502);
        lantern(x+s*1.27,2.179,f+q*.315,.784,true);
      }
      cube('wood',beam,x,.119,f+.02*q,1.981,.172,.322);
      return;
    }
    cube('post',0x643820,x,1.219,f,1.821,2.463,.222);
    cube('post',doorTint,x,1.2,f+.122*q,1.473,2.289,.066);
    for(const side of [-1,1]){
      cube('post',0xb97043,x+.808*side,1.235,f+.135*q,.123,2.431,.131);
      cube('post',0xc7854f,x+.554*side,.675,f+.158*q,.051,.627,.042);
    }
    for(const y of [.36,.988])cube('wood',0xc17e42,x,y,f+.167*q,1.141,.05,.05);
    dot('copper',brass,x+.532,1.123,f+.221*q,.075,.075,.061);
    cube('wood',0x743b24,x,2.486,f+.061*q,2.08,.155,.449);
    if(rich){
      put(cap,'snow',snow,x,2.615,f+.061*q,2.247,.244,.508);
      wreath(x,1.765,f+.21*q,.287);
      for(const s of [-1,1]){
        cube('post',beam,x+s*1.27,2.61,f+.084*q,.096,.121,.502);
        lantern(x+s*1.27,2.179,f+q*.315,.784,true);
      }
    }else pane(x,1.746,f+.187*q,.72,.813,q>0?0:pi);
    // Shallow sill stays within the lot's existing collision allowance.
    cube('wood',beam,x,.119,f+.02*q,1.981,.172,.322);
  }
  function fairyLights(x,h,front,w,q){
    const depth=front+q*.419;
    const n=Math.ceil(w*2.7);
    const sag=j=>h-.413-.33*Math.abs(Math.sin(j*tau/n));
    for(let j=0;j<=n;j++){
      const dx=w*(j/n-.5),y=sag(j);
      if(j)stick('plain',iron,[x+dx-w/n,sag(j-1),depth],[x+dx,y,depth],.013);
      dot('glow',bulb,x+dx,y-.061,depth,.056,.081,.056);
    }
  }
  // Carved shutters on the lake boathouse and the cottages facing the
  // plaza. Keep the sills shallow and the original thresholds usable.
  function chalet(x,h,front,w,q,hue,lake){
    const green=lake?0x2b6156:hue===0x45998d?0x813425:0x446559;
    for(const s of [-1,1]){
      const xx=x+s*(w*.306+1.16);
      for(let i=-1;i<=1;i++)
        box('post',i?green:0x386252,xx+i*.147,1.862,front+.17*q,.146,1.85,.091);
      for(const y of [1.201,2.51]){
        box('wood',0x573625,xx,y,front+.213*q,.461,.098,.062);
        for(const d of [-1,1])dot('copper',brass,xx+d*.151,y,front+.252*q,.024,.024,.016);
      }
      put(cap,'snow',snow,xx,2.806,front+.176*q,.542,.108,.243);
      const mid=x+s*w*.218;
      cube('post',0x763920,mid,h+.388,front+.139*q,.123,1.061,.121);
      const up=x+s*w*.405;
      stick('wood',wood,[up,h-.156,front+.235*q],[mid,h+.841,front+.235*q],.066);
      cube('wood',0xcb8046,x+s*w*.2,h+.116,front+.18*q,w*.4,.13,.252);
    }
    put(cap,'snow',snow,x,h+.39,front+.245*q,1.83,.21,.367);
    for(let i=0;i<7;i++){
      const a=i*pi/6;
      dot('plain',i%2?0x336547:0x1b4e37,x+.817*Math.cos(a),h+1.381+.715*Math.sin(a),front+.195*q,.231,.146,.167,0,0,a-pi/2);
      dot('enamel',i%2?red:brass,x+.808*Math.cos(a),h+1.38+.696*Math.sin(a),front+.336*q,.066,.066,.066);
    }
  }
  function frontage({x,z,w,d,kind},i){
    if(x===cabin.x&&z===cabin.z)return;
    const station=kind==='station',shop=z===98,kiosk=kind==='kiosk',tower=kind==='tower',rich=shop||station;
    const h=station?5.8:tower?12.6:kiosk?3.15:4.1+i%3*.42;
    const rise=kiosk?1.4:w*.39,lake=kind==='boathouse';
    const hue=station?0xe1995b:tower?(noel?0xaa4034:0xe7b387):shop?x<0?(noel?0xc02f2e:0xdb4736):0x43917b:
      [0xdf8151,0x45998d,0xdf5e44,0xd39865,0xa4644a,0x829e9f][i%6];
    const doorTint=i%2?0x397769:0x933327;
    if(tower)spire(x,z,w,d);
    else roof(x,z,w,d,h,rise,[0xa54e37,0x28524e,0x973122,0x3c6357][i%4],rich||lake);
    for(const q of [-1,1]){
      const front=z+d*.5*q,sideX=x+w*.5*q,yaw=q===1?0:pi;
      const lodge=lake&&q===1||kind==='house'&&Math.abs(x)<18&&z>=30&&z<=35&&q===-1;
      const show=station||shop&&q===1||lodge;
      cube('siding',hue,x,h*.5,front+.038*q,w,h,.091);
      cube('siding',hue,sideX+.029*q,h*.5,z,d,h,.071,0,pi/2);
      cube('wood',beam,x,h-.158,front+.104*q,w,.267,.148);
      cube('wood',beam,x,.289,front+.133*q,w,.318,.14);
      cube('wood',beam,sideX+.094*q,.27,z,d,.295,.163,0,pi/2);
      cube('plain',0x9c8172,x,.135,front+.105*q,w+.121,.219,.159);
      cube('plain',0x9c8172,sideX+.083*q,.135,z,d+.149,.215,.111,0,pi/2);
      const isCanvas=shop&&(x<0?1:-1)===q;
      for(const s of [-1,1]){
        const u=x+s*(w*.5-.057);
        cube('post',beam,u,h*.5,front,.269,h,.414);
        cube('post',0xab6540,u,h*.5,front+.204*q,.157,h,.046);
        if(rich)for(const y of [.41,h-.32])cube('wood',0x794224,u,y,front,.317,.158,.493);
        const win=x+s*w*.306;
        if(!kiosk){
          pane(win,1.867,front+.166*q,station?2.36:1.685,1.79,yaw,show?'fine':'plain');
          if(show)posy(win,.764,front+.359*q,station?2.48:1.811,q);
          if(station)pane(win,4.168,front+.186*q,1.644,1.782,yaw,'arched');
        }
        if(!isCanvas&&!(station&&q*x<0)&&(!kiosk||s>0)){
          pane(sideX+q*.128,1.864,z+(kiosk?0:s*d*.223),1.606,1.715,q*pi*.5,rich?'fine':'plain');
        }
        if(!tower&&!kiosk){
          const r=w*.287;
          cube('post',0x9b5e39,x+s*r,h+rise*.16,front+.124*q,.137,rise*.36,.186);
        }
      }
      door(x,front,q,doorTint,show,noel&&shop&&x<0&&q>0);
      if(!tower&&!kiosk){
        pane(x,h+rise*.312,front+.151*q,station?1.756:1.319,station?1.985:1.533,yaw,'arched');
        if(noel&&(station||shop||lodge||q===(z<0?1:-1))){
          gable(street,trim,x,h,front,w,q,hue,station,shop);
        }
        cube('post',beam,x,h+rise*.792,front+.117*q,.192,rise*.419,.179);
        for(const s of [-1,1]){
          const a=Math.atan(2*rise/w);
          cube('wood',beam,x+s*w*.245,h+rise*.479,front+.099*q,w*.505/Math.cos(a),.182,.231,0,0,-a*s);
        }
      }
      if(lodge)chalet(x,h,front,w,q,hue,lake);
      if(q>0&&!station&&!tower&&!kiosk&&(i%3===1||rich||lake)){
        cube('post',0xa36244,x+w*.266,h+rise*.735,z+d*.211,.644,rise*.601,.703);
        if(noel)brickwork(street,x+w*.266,z+d*.211,h,rise);
        cube('wood',0x78362a,x+w*.266,h+rise*1.043,z+d*.211,.843,.236,.863);
        put(cap,'snow',snow,x+w*.266,h+rise*1.083+.054,z+d*.211,1.08,.27,1.07);
      }
      if(isCanvas)storefront(sideX,z,q);
      if(show)fairyLights(x,h,front,w,q);
      spill(x,front+q*.67,w*1.17,5.236);
    }
  }

  function spire(x,z,w,d){
    const width=w+.978,depth=d+.883;
    for(const y of [3.52,8.168,12.66]){
      cube('wood',beam,x,y,z,width,.232,depth);
      cube('snow',snow,x,y+.159,z,width+.07,.107,depth+.07);
    }
    for(const s of [-1,1]){
      for(const side of [0,1]){
        const yaw=side?pi*.5*s:s>0?0:pi;
        const u=x+(side?s*(w*.5+.193):0),v=z+(side?0:s*(d*.5+.197));
        for(const j of [-1,0,1])pane(u+j*1.926*Math.cos(yaw),5.838,v-j*1.926*Math.sin(yaw),1.151,3.18,yaw,'arched');
        if(!noel)put('ring','copper',brass,u,10.78,v,1.795,1.795,1.05,0,yaw);
      }
    }
    if(noel)return clockTower(street,x,z,w,d);
    const top=new T.ConeGeometry(1,1,4);
    put(top,'plain',0x31655c,x,16.447,z,width*.724,7.4,depth*.724,0,pi/4);
    put(top,'snow',snow,x,16.858,z,width*.694,6.923,depth*.694,0,pi/4);
    put('pole','copper',brass,x,20.521,z,.093,2.031,.093);
    dot('copper',brass,x,21.57,z,.207,.227,.207);
  }

  // The canopy has a continuous rolled valance on each stripe.
  const edge=new T.Shape();
  edge.moveTo(-.39,.144);edge.lineTo(.39,.144);edge.lineTo(.39,-.048);
  edge.bezierCurveTo(.39,-.39,-.39,-.39,-.39,-.048);edge.closePath();
  const flounce=new T.ExtrudeGeometry(edge,{depth:.045,bevelSegments:2,bevelSize:.01,bevelThickness:.01,curveSegments:12});
  const pan=new T.SphereGeometry(1,20,14,0,tau,0,pi*.57);
  const apron=new T.CylinderGeometry(.136,.102,.118,14);
  const cake=new T.TorusGeometry(.078,.043,6,18);
  const drop=new T.LatheGeometry([[0,-.027],[.036,-.024],[.054,-.006],[.046,.018],[.038,.044],[.008,.058],[0,.070]].map(([x,y])=>new T.Vector2(x,y)),14);
  function storefront(wall,z,q){
    const side=wall+q*.151;
    if(noel)awning(street,wall,z,q);
    else for(let i=-4;i<=4;i++){
      const k=i%2?0xfff2d5:q>0?0xd22f23:0x215b52;
      const v=z+i*.8;
      cube('felt',k,wall+q*.881,3.403,v,1.92,.114,.802,0,0,-q*.366);
      put(flounce,'felt',k,wall+q*1.746,2.975,v,1,1,1,0,q*pi*.5);
      put(cap,'snow',snow,wall+q*1.126,3.457,v,1.266,.181,.932,0,0,-q*.366);
    }
    for(const s of [-1,1]){
      stick('plain',ebon,[side,2.483,z+s*3.21],[wall+q*1.729,3.078,z+s*3.214],.03);
      cube('post',beam,side+q*.281,1.815,z+s*3.054,.266,2.241,.217);
      lantern(side+q*.603,2.263,z+s*3.14,.787,true);
    }
    for(let j=-1;j<=1;j++){
      const v=z+j*1.947;
      pane(side,1.808,v,1.715,2.038,q*pi*.5,'shop');
      for(const y of [.782,1.637]){
        cube('wood',beam,side+q*.233,y,v,.577,.131,1.819);
        cube('wood',0xd5894b,side+q*.498,y+.049,v,.049,.07,1.822);
        cube('copper',brass,side+q*.511,y-.039,v,.034,.025,1.81);
      }
      for(const s of [-1,1]){
        cube('post',0x8a4726,side+q*.461,1.845,v+.904*s,.127,2.197,.109);
        dot('copper',brass,side+q*.532,1.624,v+.904*s,.029,.031,.031);
      }
      if(noel&&q>0){
        pastryBay(street,side+.344,v,j);
        continue;
      }
      for(let i=-1;i<=1;i++){
        const a=v+i*.533,u=side+.322*q;
        loaf(u,.899,a,q);
        if(j===0&&q===1){loaf(u,1.761,a,q);continue;}
        const y=1.84;
        put(apron,'plain',j<0?0xffba59:0xbc6a37,u,y-.061,a,1,1,1);
        dot('plain',0xa7411b,u,y+.002,a,.15,.082,.15);
        const frosting=j<0?0xffefc9:0xffbda7;
        put(cake,'plain',frosting,u,y+.051,a,1,.99,1,pi*.5);
        put(cake,'plain',frosting,u,y+.091,a,.77,.85,.86,pi*.5);
        put(drop,'plain',frosting,u,y+.137,a,1,1,1);
        dot('enamel',red,u,y+.203,a,.047,.051,.047);
      }
    }
    cube('wood',beam,side+q*.251,.592,z,.494,.258,6.094);
    cube('wood',wood,side+q*.273,.337,z,.349,.407,5.713);
    if(noel&&q>0)counter(street,trim,wall,z);
    else for(let i=-4;i<=4;i++){
      const v=z+i*.641;
      trim.dot('plain',i%2?0x245237:tip,side+.46*q,.506,v,.161,.123,.433);
      for(let j=-1;j<=1;j++){
        trim.dot('plain',0x4b8a43,side+.562*q,.53,v+.142*j,.044,.144,.068,.218+j*.593);
        trim.dot('enamel',red,side+.609*q,.512,v+.181*j,.042,.046,.044);
      }
      trim.dot('snow',snow,side+.473*q,.628,v,.122,.063,.218);
    }
    spill(side+q*.8,z,5.7,8.55);
  }
  function loaf(x,y,z,q){
    put(pan,'plain',0xe19542,x,y,z,.16,.196,.224);
    for(let j=-1;j<=1;j++){
      const v=z+j*.088,u=x+.067*q;
      trim.dot('plain',0x9b5122,u,y+.148-Math.abs(j)*.017,v,.083,.029,.021,.173,0,-q*.52);
      trim.dot('plain',0xffca78,u,y+.153-Math.abs(j)*.017,v+.008,.082,.031,.019,.173,0,-q*.52);
    }
  }
  function porch(){
    for(const s of [-1,1]){
      for(const z of [118.7,126.6]){
        cube('post',wood,s*3.75,2.569,z,.401,5.079,.409);
        for(const y of [.38,4.096])cube('wood',beam,s*3.75,y,z,.529,.186,.498);
        stick('post',beam,[s*3.75,3.409,z],[s*2.134,5.064,z],.142);
        lantern(s*3.75,2.955,z-.423,1.048);
      }
      for(let j=0;j<4;j++)pane(s*3.681,1.988,119.586+1.99*j,1.652,1.77,-s*pi/2,'fine');
      stick('plain',iron,[s*2.26,5.07,118.4],[s*2.26,4.424,118.4],.028);
      lantern(s*2.26,3.978,118.4,.957);
    }
    put(blanket,'snow',snow,0,5.718,123,10.251,.548,10.376);
    for(const s of [-1,1]){
      cube('wood',wood,0,5.304,123+s*4.86,9.279,.251,.139);
      cube('wood',0xb56536,0,5.145,123+s*4.921,9.218,.071,.083);
    }
    put('pole','post',beam,0,5.23,117.83,.899,.778,.899,pi*.5);
    put('ring','copper',brass,0,5.23,117.462,.875,.875,.665);
    put('ring','plain',0x502a18,0,5.23,117.416,.826,.826,.287);
    for(let j=0;j<=26;j++){
      const x=-4.38+j*.337;

      if(Math.abs(x)>1)dot('glow',bulb,x,4.936-.26*Math.sin(j*pi/13)**2,118.009,.062,.097,.062);
    }
    spill(0,120,12,9);
    const board=paint(512,(g,n)=>{
      g.fillStyle='#103d36';g.fillRect(0,0,n,n);
      g.strokeStyle='#ffcc70';g.lineWidth=6;g.strokeRect(8,25,496,462);
      g.fillStyle='#fff0c3';g.textAlign='center';g.font='bold 90px Microsoft YaHei';
      g.scale(1,3.5);g.fillText('雪 松 车 站',256,103);
    });
    const sign=new T.Mesh(new T.PlaneGeometry(3.624,.952),new T.MeshBasicMaterial({map:board}));
    sign.position.set(0,3.766,118.179);sign.rotation.y=pi;scene.add(sign);
    for(const s of [-1,1])stick('plain',iron,[s*1.51,4.14,118.222],[s*1.51,5.235,118.222],.022);
  }
  function gate(){
    const z=85;
    for(const s of [-1,1]){
      const x=s*5.5;
      box('post',wood,x,2.53,z,.67,5.06,.67);
      for(let i=0;i<4;i++)box('plain',i%2?0x9f8174:0xae9182,x,.198+.28*i,z,.957,.276,.946);
      box('wood',beam,x,1.223,z,1.028,.156,1.022);
      put(cap,'snow',snow,x,1.326,z,1.09,.226,1.06);
      cube('post',beam,s*4.535,4.051,z,.278,2.273,.284,0,0,s*.785);
      for(const y of [1.453,3.203,4.528])box('wood',beam,x,y,z,.744,.134,.751);
      for(const y of [3.23,4.93])dot('copper',brass,x,y,z+.39,.056,.056,.04);
      stick('plain',iron,[s*3.892,4.74,z],[s*3.892,4.056,z],.027);
      lantern(s*3.892,3.717,z,.944,true);
    }
    cube('wood',beam,0,4.91,z,12.87,.476,.619);
    cube('wood',wood,0,4.92,z+.273,12.786,.31,.171);
    put(bellSnow,'snow',snow,0,5.237,z,13.595,.388,.944);
    box('plain',0x184a3e,0,4.69,z+.441,4.902,1.331,.247);
    put(cap,'snow',snow,0,5.323,z+.458,5.208,.144,.325);
  }
  function fixtures(){
    const bench=noel?benchMaker():null;
    for(const p of props.filter(special)){
      const {x,z}=p;
      if(p.kind==='lamp'){
        if(noel){
          castings.post(street,x,z);
          shade(x,z,1.6,1.6);lantern(x,3.21,z,1.087,true);
          continue;
        }
        put('pole','plain',iron,x,1.493,z,.076,2.99,.076);
        for(const [y,r,h] of [[.388,.173,.774],[.823,.127,.151],[2.815,.105,.193]])
          put('pole','plain',iron,x,y,z,r,h,r);
        for(const y of [.735,.927,2.812])put('pole','copper',brass,x,y,z,y<.8?.175:.123,.052,y<.8?.175:.123);
        shade(x,z,1.6,1.6);lantern(x,3.21,z,1.087,true);
      }
      if(p.kind==='bench'){
        shade(x,z,4.36,1.99);
        if(noel){bench(street,x,z);continue;}
        for(let j=-1;j<=1;j++){
          box('wood',wood,x,.48,z+j*.213,2.453,.103,.202);
          box('wood',wood,x,.918+j*.185,z-.291,2.453,.171,.093,-.113);
        }
        for(const s of [-1,1]){
          for(const q of [-1,1])stick('plain',iron,[x+s*.931,.047,z+.278*q],[x+s*.931,.459,z+.164*q],.07);
          box('plain',iron,x+s*.931,.684,z-.346,.09,.937,.118);
          box('plain',iron,x+s*.931,.716,z,.093,.082,.689);
          for(const y of [.739,.93,1.116])dot('copper',brass,x+s*.931,y,z-.23,.028,.03,.022);
        }
        put(cap,'snow',snow,x,1.228,z-.303,2.661,.153,.221);
        put(bellSnow,'snow',snow,x,.564,z-.087,2.586,.15,.456);
      }
    }
    bellFrame(scene,kit);
  }
  function finish(collectLodge=false){
    buildings.forEach((house,i)=>{
      if(house.kind!=='boathouse'||!collectLodge)return frontage(house,i);
      const body=street.mark(house.x,house.z),details=trim.mark(house.x,house.z);
      frontage(house,i);kit.lodge=body().concat(details());
    });
    wings.forEach(([x,z,w,d],i)=>frontage({x,z,w,d,kind:'station'},i+30));
    fixtures();porch();gate();
    street.finish({tile:solstice});trim.finish({tile:solstice});
    castings?.bind(roots);
    if(kit.aura)for(const m of roots.children){
      if(m.geometry===blanket)Object.assign(m.userData,{distant:cushion(16,false,14,1),range:39});
      if(m.geometry===drift)Object.assign(m.userData,{distant:roofDrift(true),range:39});
      if(m.geometry===cap)Object.assign(m.userData,{distant:cushion(12,true,14,1),range:25});
    }
  }
  return {finish,update(low,light,view){
    ornaments.visible=!low&&view.arm<145;
    lanternGlow.opacity=.412+.364*light;kit.mats.spill.opacity=.185+light*.239;
    for(const sprite of halos)sprite.visible=!(view.tree&&Math.abs(sprite.position.y-3.21)<.01)&&view.arm<86&&sprite.position.distanceToSquared(view.focus)<(low?210:1050);
  }};
}
