import {studio,ivory,red,gold,sides} from './face-studio.js';

const {sin,cos}=Math;
function waved(b,c,light,s=1){
  b.lock(c,[[-.059*s,.158,.169],[.048*s,.127,.214],[.15*s,.112,.202],[.246*s,.072,.107]],.048);
  b.lock(light,[[-.017*s,.161,.16],[.012*s,.123,.217],[.021*s,.067,.24]],.035);
  b.lock(c,[[-.034*s,.152,.163],[-.123*s,.122,.199],[-.203*s,.071,.133],[-.26*s,.081,.074]],.042);
}
function glasses(t,f){
  const {b,head,span,level}=f,color=0x824834;
  for(const s of sides){
    t.ring(head,'clay',color,s*span,level+.006,.256,.065,.061,.113,0,s*.182);
    b.thread(color,[[s*.16,level+.006,.245],[s*.222,.018,.134],[s*.242,.006,.009]],.006);
    b.bead(gold,s*.159,.015,.247,.011,.011,.009);
  }
  b.thread(gold,[[-.032,level,.267],[0,level+.007,.272],[.032,level,.267]],.005);
}
function baker(f){
  const {b,hair,light}=f;
  // Cinnamon pin curls, each with a slim spiral rising above the roll.
  for(let i=-3;i<=3;i++){
    const a=i*.438,x=.225*sin(a),z=.216*cos(a),y=.144-.036*Math.abs(i)/3;
    b.egg(i%2?light:hair,x,y,z,.066,.062,.055,0,a);
    const curl=[];
    for(let j=0;j<=13;j++){
      const r=.044-.0026*j,m=j*.61;
      curl.push([x+r*cos(m)*cos(a)+.048*sin(a),y+r*sin(m),z-r*cos(m)*sin(a)+.048*cos(a)]);
    }
    b.thread(i%2?hair:light,curl,.007,18);
  }
  for(const s of sides)for(let i=0;i<3;i++){
    b.egg(i===2?light:hair,s*(.244-.016*i),.005-.049*i,.103-.107*i,.056,.062,.064);
  }
}
function elders(t,f){
  const {b,role,hair,light}=f;
  if(role==='station'){
    glasses(t,f);
    for(const s of sides){
      b.lock(light,[[s*.011,-.053,.231],[s*.073,-.069,.228],[s*.127,-.057,.201],[s*.146,-.03,.186]],.024);
      b.lock(hair,[[s*.148,.13,.131],[s*.21,.077,.122],[s*.234,-.017,.091]],.044);
      b.egg(light,s*.212,.064,.1,.033,.064,.048,.13,0,s*.25);
    }
    b.lock(light,[[-.071,.132,.189],[-.024,.106,.212],[.025,.118,.225]],.029);
  }else{
    for(const s of sides){
      b.lock(hair,[[s*.184,.106,.148],[s*.211,-.019,.14],[s*.193,-.118,.114]],.052);
      b.egg(light,s*.058,-.062,.222,.057,.025,.027,.11,s*.26,-s*.144);
      for(let i=0;i<4;i++){
        const a=.18+i*.338;
        b.egg(i%2?hair:light,s*.206*sin(a),-.199+.116*(1-cos(a)),.171*cos(a),.063,.062,.056);
      }
    }
    b.lock(light,[[-.027,.148,.166],[.006,.117,.218],[.062,.113,.22]],.033);
  }
}
function braids(t,f,swing){
  const {b,head,hair,light}=f;
  // Short bob, side plait and a small tie echoing the parcel ribbon.
  for(let i=-2;i<=2;i++){
    const a=i*.336;
    b.egg(i%2?hair:light,.235*sin(a),.14-.013*cos(i*2.18),.202*cos(a),.063,.048,.047,0,a,-.16);
  }
  for(const s of sides)b.lock(hair,[[s*.151,.117,.167],[s*.221,.032,.136],[s*.245,-.129,.094]],.051);
  const cord=t.joint('RibbonBraid',head,-.226,-.031,.038),braid=studio(t,cord);
  swing.push(cord);
  for(let i=0;i<5;i++){
    const side=i%2?-1:1;
    braid.egg(i%2?hair:light,side*.018,-.039*i,.041*i,.041,.061,.041,-.36,0,side*.63);
  }
  braid.egg(hair,0,-.249,.179,.038,.057,.04);
  for(const s of sides)braid.block(ivory,.032*s,-.204,.218,.062,.048,.029,.12,0,s*.2);
  braid.egg(gold,0,-.206,.227,.019,.019,.016);
}
function orange(t,f,swing){
  const {b,head,hair,light}=f;
  for(let j=-2;j<=2;j++){
    const a=j*.362;
    b.egg(j%2?hair:light,.217*sin(a),.109+.011*cos(j*3),.202*cos(a),.062,.051,.044,0,a);
  }
  for(const s of sides){
    const bun=t.joint('Puff'+s,head,s*.224,-.046,-.015),locks=studio(t,bun);
    swing.push(bun);
    for(let i=0;i<7;i++){
      const a=i*6.283/7;
      locks.egg(i%2?hair:light,s*(.026+.05*sin(a)),-.057+.053*cos(a),-.056,.062,.062,.062);
    }
    locks.egg(red,s*.041,.002,.003,.053,.027,.053,0,0,s*.31);
    locks.star(gold,s*.051,.006,.054,.027,.03);
  }
}

function nape({b,role,hair,light}){
  b.egg(hair,0,.014,-.064,.261,.21,.183);
  if(role==='skate'){
    for(const s of sides)b.lock(light,[[s*.173,.117,-.148],[s*.117,.023,-.22],[s*.025,-.017,-.251]],.037);
    return;
  }
  if(role==='station'||role==='post'){
    for(const s of sides)b.lock(hair,[[s*.186,.048,-.032],[s*.207,-.041,-.123],
      [s*.063,-.089,-.208],[0,-.076,-.218]],.062);
    return;
  }
  if(role==='pippin'||role==='lantern'){
    for(let i=-3;i<=3;i++){
      const a=i*.453;
      b.lock(i%2?hair:light,[[.194*sin(a),.063,-.044-.163*cos(a)],
        [.22*sin(a),-.063,-.044-.169*cos(a)],[.229*sin(a+.132),-.136+.021*cos(3*i),-.051-.171*cos(a)]],.061);
    }
    return;
  }
  const bun=role==='baker'||role==='child',n=role==='gift'?9:7;
  for(let i=0;i<n;i++){
    const a=(i-(n-1)*.5)*(2.65/(n-1));
    b.egg(i%3?hair:light,.207*sin(a),-.044,-.044-.137*cos(a),.073,
      role==='gift'?.164:bun?.084:.127,.078,.05,-a,.19*sin(i*2.1));
  }
  if(role==='baker')b.egg(light,0,-.049,-.224,.104,.093,.088);
}
export function dressHair(t,f){
  const {b,head,role,hair,light}=f,swing=[];
  nape(f);
  if(f.senior)elders(t,f);
  else if(role==='baker')baker(f);
  else if(role==='gift')braids(t,f,swing);
  else if(role==='child')orange(t,f,swing);
  else if(role==='pippin'){
    for(let i=-2;i<=2;i++){
      const a=i*.398;
      b.lock(i%2?hair:light,[[.166*sin(a),.164,.168*cos(a)],[.219*sin(a),.117,.21*cos(a)],
        [.222*sin(a+.116),.074+.022*sin(i*2.36),.247*cos(a)]],.043);
    }
    for(const s of sides)b.lock(hair,[[s*.174,.11,.118],[s*.215,.021,.106],[s*.23,-.057,.082]],.044);
  }else if(role==='skate'){
    b.egg(hair,0,.069,-.046,.256,.194,.219);
    b.lock(hair,[[.089,.151,.122],[.029,.128,.203],[-.095,.107,.21],[-.199,.036,.175]],.058);
    b.lock(light,[[.056,.183,.12],[.188,.134,.146],[.247,.062,.048]],.046);
    for(const s of sides){
      b.lock(hair,[[s*.198,.103,.138],[s*.215,.001,.132],[s*.194,-.094,.147]],.03);
    }
    const bun=t.joint('Bun',head,-.025,.203,-.109);
    swing.push(bun);
    const k=studio(t,bun);
    k.egg(hair,0,.066,-.039,.123,.122,.118);
    for(let i=0;i<13;i++)k.bead(i%2?0xf696c0:ivory,.118*sin(.483*i),.041,-.038+.115*cos(.483*i),.021,.019,.021);
  }else if(role==='bridge'){
    for(const s of sides){
      b.egg(hair,s*.213,-.033,.088,.039,.087,.054,0,s*.31,s*.21);
      b.lock(hair,[[s*.201,.108,.128],[s*.229,.071,.104],[s*.225,-.102,.089]],.04);
      b.thread(hair,[[s*.222,-.036,.077],[s*.192,-.128,.105],[s*.113,-.176,.119],
        [s*.046,-.188,.121],[0,-.184,.127]],.035,16,10);
    }
    b.egg(hair,0,-.184,.127,.071,.041,.047,.18);
    b.lock(light,[[-.18,.104,.136],[-.111,.13,.19],[-.02,.1,.226],[.046,.123,.243]],.045);
    b.lock(hair,[[.064,.14,.171],[.149,.104,.163],[.177,.117,.194]],.044);
  }else{
    const side=role==='post'?-1:1;
    waved(b,hair,light,side);
    for(const s of sides){
      b.lock(hair,[[s*.172,.13,.106],[s*.207,.047,.121],[s*.222,-.05,.099]],.044);
      if(role==='lantern'){
        b.lock(light,[[s*.214,.097,.073],[s*.242,.053,.071],[s*.289,.038,.042]],.035);
      }
    }
    if(role==='post'){
      const tail=t.joint('Ponytail',head,.077,-.014,-.226),bunch=studio(t,tail);
      swing.push(tail);
      bunch.egg(gold,0,0,0,.067,.056,.057);
      bunch.lock(hair,[[0,0,-.021],[.051,-.089,-.041],[.016,-.211,-.097]],.071);
    }
  }
  return swing;
}
