import * as T from 'three';
import {group,pi,tau,turned} from '../corner/craft.js';
import {pattern} from '../yard/craft.js';
import {bandBear} from '../clay/band.js';
import {baker,limit} from './challenge.js';
import {tints} from './rules.js';
import {part,red,green,gold,cream,wood,ink,sides,motif,bell,counter,pineTrim,sparks} from './props.js';

const goldRim=(b,x,y,z,r)=>b.put('ring','copper',gold,x,y,z,r,r,r*.75,pi/2);
const cup=turned([[0,0],[.106,0],[.14,.012],[.158,.045],[.177,.236],[.174,.262],[.165,.265],[.157,.254],[.14,.04],[0,.04]],40);
const pot=turned([[0,0],[.14,0],[.188,.06],[.207,.183],[.201,.265],[.161,.342],[.117,.364],[0,.364]],40);

function instruments(root,kit){
  const bear=group(root,0,-.058,-3.44);
  bandBear(bear,kit);
  const arms=sides.map(s=>bear.getObjectByName('arm'+s));
  part(bear,kit,b=>{
    b.put('pole','knit',red,0,.812,.82,.46,.55,.46);
    b.put('pole','felt',cream,0,1.101,.82,.462,.051,.462);
    for(const y of [.56,1.06])goldRim(b,0,y,.82,.46);
  });
  const pads=Array.from({length:4},(_,j)=>{
    const x=(j-1.5)*.632,body=group(root,x,.9,.044);
    part(body,kit,b=>{
      const c=[red,green,0x375897,0xb04b27][j];
      b.put('pole','enamel',c,0,.135,0,.278,.26,.278);
      for(const y of [.033,.248])goldRim(b,0,y,0,.277);
      for(let i=0;i<16;i++){
        const a=tau*i/16,q=a+pi/8;
        b.stick('knit',cream,[.28*Math.sin(a),i%2?.047:.224,.28*Math.cos(a)],
          [.28*Math.sin(q),i%2?.224:.047,.28*Math.cos(q)],.009);
        if(i%2)b.dot('copper',gold,.279*Math.sin(a),.226,.279*Math.cos(a),.017,.018,.02);
      }
      b.put('pole','leather',cream,0,.267,0,.263,.027,.263);
      goldRim(b,0,.282,0,.205);
      motif(b,1,c,0,.284,0,.139,'felt',-pi/2);
      b.put('disk','shadow',ink,0,.001,0,.87,1,.87);
      b.box('leather',wood,0,.026,.386,.299,.135,.065);
      for(let n=0;n<=j;n++)b.dot('glow',gold,(n-j/2)*.061,.03,.424,.018,.021,.013);
    },true);
    const chime=part(body,kit,b=>{
      b.put(bell,'copper',gold,0,0,0,.229,.219,.229);
      goldRim(b,0,-.062,0,.155);
      b.put('ring','copper',gold,0,.187,0,.064,.076,.117);
      b.ball('felt',red,0,-.154,0,.056,.06,.056);
      b.box('knit',red,0,.141,0,.226,.061,.093);
      for(const s of sides)b.ball('knit',red,s*.072,.163,.062,.074,.044,.033,0,0,.42*s);
      b.dot('enamel',cream,0,.139,.112,.031,.032,.03);
    },true);
    const light=part(body,kit,b=>{
      b.put('ring','glow',0xffac24,0,.284,0,.287,.287,.21,pi/2);
      b.put('disk','spill',0xff9126,0,.296,0,.97,1,.97);
    });
    const star=part(body,kit,b=>motif(b,1,0xffaa13,0,0,0,.134,'glow'));
    return {body,chime,light,star,x};
  });
  const batons=sides.map(s=>part(root,kit,b=>{
    b.stick('wood',0xde9e46,[0,0,0],[-s*.12,-.09,.457],.023);
    b.ball('felt',red,-s*.12,-.09,.457,.071,.074,.071);
    b.dot('knit',cream,-s*.12,-.054,.457,.063,.046,.063);
  },true));
  let previous,last=-5,note=0,player=0,lastTarget=0,lastWho=0;
  return {start(r,o){
    previous=r;bear.visible=!o.opened;last=-5;
    bear.position.x=r.solo?-1.09:0;
    bear.rotation.y=r.solo?.18:0;
  },draw(r,f,t,fx,points){
    const beat=f.beat,lead=beat.note==null,a=previous;
    const changes=r.beats.length>a.beats.length||r.echo.length>a.echo.length||r.count>a.count||
      r.chord!=null&&a.chord==null||r.finale>a.finale;
    if(changes){
      const accent=r.beats.find(n=>!a.beats.includes(n))??a.beats[a.echo.length]??note;
      note=a.finale!=null?lastTarget:accent;
      last=t;player=a.beats.length<2?a.count:r.chord??lastWho;
      fx.burst(t,pads[note].x,1.28,.07);
    }
    previous=r;lastTarget=beat.note;lastWho=beat.who;
    const flick=Math.sin(pi*limit((t-last)/.27));
    const hands=[];
    for(const [i,s] of sides.entries()){
      const baton=batons[i];
      baton.visible=!r.solo||i===r.seat;
      const tap=flick*(r.solo||player===i||player===2?1:0);
      const pos=[r.solo?s*.15+pads[note].x*.42*tap:s*.57,1.277-.069*tap,-.397];
      baton.position.set(...pos);
      baton.rotation.x=-.298+tap*.33;
      baton.rotation.y=s*-.13+tap*(pads[note].x-(r.solo?0:s*.64))*(r.solo?1.12:.71);
      hands.push(pos);
      arms[i].rotation.x=-.16+(beat.pulse%2===i?.8:0)*Math.sin(pi*beat.phase);
    }
    for(const [j,p] of pads.entries()){
      const focus=beat.note===j,popped=lead?r.beats.includes(j):r.finale==null&&r.echo.includes(j);
      p.body.position.y=.9+(focus&&beat.hit?.054:0)-(note===j?.078*flick:0);
      p.light.visible=lead?beat.pulse===j:beat.hit&&focus||r.finale==null&&beat.pulse===j;
      p.chime.visible=!lead;
      p.chime.position.y=.527+(focus?.056:0);
      p.chime.rotation.z=.055*Math.sin(5*t+j)+(note===j?.42*flick:0);
      p.star.visible=focus||popped;
      p.star.position.set(0,(lead?.492:.914)+.035*Math.sin(4*t+j),.028);
      p.star.scale.setScalar(focus?1.13:.56);
      points.push(['pad'+j,p.x,lead?1.151:1.409,.048,.32]);
    }
    return hands;
  }};
}

function drinks(root,kit){
  const cups=tints.map((c,k)=>{
    const base=part(root,kit,b=>{
      b.put('pole','enamel',cream,0,.015,0,.243,.024,.243);
      goldRim(b,0,.032,0,.222);
      b.put(cup,'enamel',c,0,.032,0,1,1,1);
      b.put('ring','enamel',c,.182,.184,0,.082,.086,.21);
      b.put('ring','plain',cream,0,.293,0,.169,.169,.106,pi/2);
      motif(b,k,cream,0,.169,.171,.071);
      for(let j=0;j<12;j++)b.dot('copper',gold,.155*Math.sin(j*pi/6),.092,.155*Math.cos(j*pi/6),.011,.012,.011);
      b.put('disk','shadow',ink,0,.002,0,.76,1,.66);
    },true);
    const cocoa=part(base,kit,b=>{
      b.put('pole','enamel',0x59281d,0,0,0,.154,.023,.154);
      for(let j=0;j<10;j++)b.dot('enamel',0xcd8a4c,.113*Math.sin(j*.66),.011,.118*Math.cos(j*.66),.008+j%3*.007,.009,.014);
    });
    const sugar=part(base,kit,b=>{
      motif(b,k,cream,0,.044,0,.104,'felt',-1.08);
      motif(b,k,c,0,.057,.023,.059,'knit',-1.08);
      for(const s of sides)b.box('felt',cream,s*.092,.024,.048,.071,.065,.069,.14,s*.42,-s*.22);
    },true);
    const steam=sides.map(s=>part(base,kit,b=>b.dot('spill',cream,0,0,0,.026,.063,.028)));
    const ring=part(base,kit,b=>b.put('ring','glow',0xffb926,0,.04,0,.25,.25,.177,pi/2));
    return {base,cocoa,sugar,steam,ring};
  });
  // Loose toppings have their own colour, shape and landing arc. They can
  // remain on a different saucer while the player reaches for a second one.
  const toppings=Array.from({length:4},()=>cups.map(({sugar})=>{
    const item=sugar.clone();root.add(item);return item;
  }));
  const landed=[];
  const kettle=part(root,kit,b=>{
    b.put(pot,'enamel',red,0,0,0,1,1,1);
    b.put('ring','leather',wood,-.205,.191,0,.104,.139,.249);
    for(const y of [.054,.317])goldRim(b,0,y,0,.179);
    b.ball('copper',gold,0,.374,0,.152,.042,.152);
    b.dot('leather',ink,0,.427,0,.049,.043,.05);
    b.stick('enamel',red,[.131,.131,0],[.322,.352,0],.052);
    b.stick('copper',gold,[.313,.339,0],[.344,.372,0],.057);
    motif(b,1,cream,0,.179,.205,.084);
  },true);
  const stream=part(root,kit,b=>b.put('pole','enamel',0x693219,0,0,0,.023,1,.023));
  const tray=part(root,kit,b=>{
    b.box('wood',wood,0,0,0,.43,.048,.772);
    for(let j=0;j<3;j++){
      const z=(j-1)*.248;
      b.put('pole','enamel',tints[j],0,.034,z,.113,.054,.113);
      motif(b,j,cream,0,.076,z,.089,'felt',-pi/2);
    }
  },true);
  // A hinged serving handle keeps the kettle attached to the operator
  // while its spout travels between the three saucers.
  const handle=part(root,kit,b=>{
    b.put('pole','copper',gold,0,0,0,.022,1,.022);
    b.put('pole','leather',wood,0,-.356,0,.034,.282,.034);
  },true);
  const up=new T.Vector3(0,1,0),grip=new T.Vector3(),tip=new T.Vector3();
  let prev,start=-5,tilt=0,dropAt=-5;
  const sugarArm=part(root,kit,b=>{
    b.put('pole','wood',0xb36635,0,0,0,.015,1,.015);
    b.put('pole','copper',gold,0,.412,0,.022,.091,.022);
  });
  const ladle=part(root,kit,b=>goldRim(b,0,0,0,.151));
  return {start(r){prev=r;start=dropAt=-5;tilt=0;landed.length=0;},draw(r,f,t,fx,points,dt){
    if(prev.cup!==r.cup){start=t;if(prev.cup!=null){dropAt=t;fx.burst(t,(r.count-2)*.599,1.24,.064);}}
    prev=r;
    const {aim,holding}=f,drop=r.sugar!=null;
    toppings.forEach(set=>set.forEach(g=>g.visible=false));
    if(r.solo){
      let index=0;
      for(const [j,stack] of r.toppings.entries()){
        for(const [layer,k] of stack.entries()){
          const item=toppings[index][k];
          landed[index]??=t;
          const u=limit((t-landed[index])/.27);
          item.visible=true;item.scale.setScalar(j===2?.72:.91);
          item.position.set((j-1)*.599+(j===2?(layer?1:-1)*.077:0),1.626-.454*u*u,.058);
          index++;
        }
      }
      if(drop){
        const item=toppings[index][r.sugar];item.visible=true;item.scale.setScalar(1);
        item.position.set((r.count-1)*.599+(aim.value-.5)*1.03,1.626,.058);
      }
    }
    const target=r.order[r.count],pos=(r.count-1)*.599;
    const side=baker(r)?1:-1,gripX=r.solo?.298:.926,raised=r.cup!=null&&r.level==null;
    const pour=raised&&holding;
    for(let k=0;k<3;k++){
      const {base,cocoa,sugar,ring,steam}=cups[k],index=r.order.indexOf(k),done=index<r.count;
      const active=target===k,fill=done?.84:active?r.level??(pour?aim.value:0):0;
      base.position.set((index-1)*.599,.898+(active&&raised?.04*Math.sin(pi*limit((t-start)*3)):0),.058);
      ring.visible=active&&r.cup!=null;
      cocoa.visible=fill>0;cocoa.position.y=.104+fill*.192;
      sugar.visible=!r.solo&&(done||active&&drop);
      const settle=done&&index===r.count-1?limit((t-dropAt)/.27):1;
      sugar.position.set(done?0:(aim.value-.5)*1.03,done?.728-.454*settle*settle:.728,0);
      for(const [j,p] of steam.entries()){
        const u=(t*.74+j*.43+index*.29)%1;p.visible=fill>.16;
        p.position.set(Math.sin(7*u+j)*.073,cocoa.position.y+.09+u*.39,-.033);
        p.scale.setScalar(.14+Math.sin(pi*u));
      }
      points.push([r.cup==null?'pad'+k:'act',base.position.x,1.067,.058,.255]);
      points.push(['pad'+k,-side*1.135,.998,(k-1)*.248,.155]);
    }
    ladle.visible=sugarArm.visible=drop;
    if(drop){
      ladle.position.set(pos+(aim.value-.5)*1.03,1.626,.058);
      grip.set(-side*gripX,1.12,-.398);
      tip.copy(ladle.position);tip.z-=.135;
      sugarArm.position.lerpVectors(grip,tip,.5);sugarArm.scale.y=tip.distanceTo(grip);
      sugarArm.quaternion.setFromUnitVectors(up,tip.sub(grip).normalize());
    }
    tilt+=((pour?1:0)-tilt)*(1-Math.exp(-16*dt));
    const x=T.MathUtils.lerp(side*1.129,pos+side*.499,tilt);
    kettle.position.set(x,.906+.571*tilt,-.032+.08*tilt);
    kettle.rotation.set(0,side<0?0:pi,0);
    kettle.rotateZ(-.91*tilt);
    handle.visible=!r.solo||!drop;
    grip.set(side*gripX,1.12+.232*tilt,-.398);
    tip.set(-.2,.191,0).applyQuaternion(kettle.quaternion).add(kettle.position);
    handle.position.lerpVectors(grip,tip,.5);handle.scale.y=tip.distanceTo(grip);
    handle.quaternion.setFromUnitVectors(up,tip.sub(grip).normalize());
    tray.position.set(-side*1.135,.924,0);
    stream.visible=pour&&tilt>.93;
    if(pour){
      const tip=kettle.position.y-.042,end=1.009+.191*aim.value;
      stream.position.set(pos,(tip+end)/2,.048);stream.scale.y=tip-end;
    }
    return sides.map(s=>[(r.solo&&drop?-s:s)*gripX,1.12+(s===side?.232*tilt:0),-.398]);
  }};
}
export function shops(root,kit,kind){
  counter(root,kit);
  const stage=kind==='stage',fx=sparks(root,kit);
  part(root,kit,b=>{
    b.box('wood',wood,0,.203,-.989,2.75,.406,.917);
    b.box('knit',red,0,.409,-.989,2.72,.012,.84);
  });
  part(root,kit,b=>{
    pineTrim(b,3.76,2.34,-1.458);
    for(const s of sides){
      b.box('post',wood,s*1.86,1.168,-1.496,.092,2.57,.094);
      b.ball('snow',cream,s*1.86,2.532,-1.496,.137,.081,.126);
      motif(b,1,gold,s*1.86,2.238,-1.423,.148,'glow');
    }
  });
  const obj=stage?instruments(root,kit):drinks(root,kit);
  let popUp;
  return {enter(state,r){
    let o=state.town.items.find(q=>q.kind===kind&&!q.packed);
    if(!o){
      // A temporary booth on the festival street leaves the build inventory alone.
      o={kind,r:0,x:stage?17:-9,z:62,sign:stage?'雪夜乐台':'热可可'};
      if(!popUp){
        popUp=pattern(kit,o);popUp.position.set(0,-.058,-3.44);
        root.add(popUp);
      }
      popUp.visible=true;
    }else if(popUp)popUp.visible=false;
    root.rotation.y=o.r*pi/2;
    root.position.set(o.x,.058,o.z).add(new T.Vector3(0,0,3.44).applyQuaternion(root.quaternion));
    obj.start(r,o);
  },draw(r,f,t,mode,api){
    const hands=obj.draw(r,f,t,fx,api.points,api.reduce?1:api.dt);fx.draw(t,api.reduce);
    const poses=sides.map((s,i)=>api.person(i,r.solo?0:.737*s,.415,-.922,pi+s*.16,.061+.032*Math.sin(5*t+i)));
    const high=mode===1,wide=mode===2;
    const shot=api.shot([wide?-1.68:.068,high?4.51:wide?2.17:stage?2.74:2.72,high?1.95:wide?4.38:stage?4.36:3.74],
      [0,high?1.24:stage?1.43:1.327,high?-.13:-.225],high?41:wide?43:stage?42:40,3.54);
    return {poses,shot,hands:hands.map((a,i)=>api.hand(stage||r.solo&&r.sugar!=null?i:1-i,...a))};
  }};
}
