import {group} from '../corner/craft.js';
import {SphereGeometry} from 'three';
import {maker,red,pine,gold,cream,chocolate,ginger,leather} from '../pair/toy-clay.js';

const ink=0x341d28,rose=0xff7871,honey=0xcf793d;
const sides=[-1,1];

// Keep the pivots and mallet tips in stage space so existing scores still strike the drum.
export function bandBear(parent,kit){
  const root=group(parent,0,.52,-.046),b=maker(root,kit);
  root.name='drummer';
  const eyes=group(root,0,1.19,.397),e=maker(eyes,kit);
  eyes.name='bandEyes';
  b.egg(red,0,.49,0,.415,.516,.321);
  b.egg(pine,0,.802,0,.46,.137,.365);
  b.egg(honey,0,1.13,0,.49,.443,.421);
  b.egg(cream,0,1.01,.336,.264,.17,.141);
  b.egg(ink,0,1.066,.479,.084,.055,.048);
  b.bead(cream,-.022,1.087,.522,.023,.01,.008);
  b.egg(ink,0,.968,.47,.064,.046,.018);
  b.bead(rose,0,.949,.481,.042,.021,.012);
  b.egg(pine,0,1.584,0,.308,.173,.276);
  b.egg(pine,0,1.488,.133,.312,.048,.252);
  b.egg(cream,0,1.771,0,.125,.109,.125);
  b.bead(gold,0,1.613,.269,.067,.066,.027);
  for(const s of sides){
    b.egg(leather,s*.362,1.426,0,.17,.184,.117);
    b.egg(0xffac84,s*.368,1.428,.064,.115,.128,.077);
    e.egg(ink,s*.18,0,0,.074,.093,.052);
    e.gloss(s*.18-.019,.033,.046,.023,.025,.011);
    e.gloss(s*.18+.018,-.023,.05,.01,.01,.006);
    b.bead(chocolate,s*.199,1.317,.346,.063,.021,.018,0,s*.42,-s*.21);
    b.egg(rose,s*.29,1.065,.332,.075,.044,.022,0,s*.72);
    b.egg(chocolate,s*.18,.107,.084,.142,.135,.18);
    for(let k=0;k<2;k++)b.bead(gold,s*.111,.61-.136*k,.303,.037,.037,.019);
    const arm=group(root,.378*s,.676,0),a=maker(arm,kit);
    arm.name='arm'+s;
    a.egg(red,s*.042,-.017,.171,.13,.132,.241,.09,s*.23);
    a.egg(cream,s*.074,-.034,.314,.139,.139,.049);
    a.egg(honey,s*.074,-.034,.403,.127,.136,.134);
    a.curl(gold,[[s*.124,-.079,.324],[-.211*s,.244,.803]],.024,4);
    a.egg(cream,-.211*s,.244,.803,.075,.075,.075);
    a.done();
  }
  b.done();e.done();
  return root;
}

// Each miniature is a single batch, including eyes and accessories.
const costumes=[
  [red,pine,leather,0xffc69d],
  [pine,gold,ink,0xcc7848],
  [0x9b55bb,cream,0xfda536,0xffdcc0],
  [0x008787,red,chocolate,0xea9d68],
  [ginger,0x85d3cc,ink,0xffcb9d],
  [0x3354a0,0xfe6580,0xebd3bc,0xffb88b]
];
const small=new SphereGeometry(1,7,5),round=new SphereGeometry(1,11,8);
export function fan(parent,kit,i){
  const root=group(parent,0,0,0),m=maker(root,kit);
  const b={...m,egg:(...args)=>m.put(round,...args),bead:(...args)=>m.put(small,...args)};
  root.name='dancer'+i;
  const [coat,trim,hair,skin]=costumes[i];
  b.egg(coat,0,.385,0,.244,.317,.22);
  b.egg(trim,0,.603,0,.263,.079,.235);
  b.bead(trim,.116,.473,.196,.053,.142,.028,0,0,.37);
  b.egg(hair,0,.866,-.048,.287,.277,.242);
  b.egg(skin,0,.823,.006,.263,.263,.242);
  for(const s of sides){
    b.bead(chocolate,s*.126,.095,.034,.093,.115,.153);
    b.bead(coat,s*.263,.549,0,.175,.082,.085,0,0,s*.34);
    b.bead(trim,s*.39,.59,0,.095,.095,.092);
    b.bead(rose,s*.149,.769,.203,.041,.024,.015,0,s*.55);
    if(i%3===2)b.curl(ink,[[s*.06,.809,.244],[s*.094,.841,.242],[s*.128,.809,.224]],.012,6,5);
    else{
      b.bead(ink,s*.094,.823,.235,.037,.046,.024);
      b.bead(cream,s*.094-.009,.837,.256,.012,.013,.007);
    }
    b.bead(hair,s*.152,.982,.149,.094,.069,.066,0,0,-s*.49);
    if(i===0){
      for(let j=0;j<3;j++)b.bead(hair,s*(.237+j*.02),.877-j*.1,.036,.079,.082,.094);
      b.bead(gold,s*.28,.633,.082,.078,.033,.051);
    }else if(i===2){
      b.bead(trim,s*.27,.841,0,.085,.116,.128);
    }else if(i===3){
      b.bead(hair,s*.248,.941,0,.087,.118,.126);
      b.curl(ink,Array.from({length:13},(_,j)=>[s*.095+.068*Math.cos(j*Math.PI/6),
        .825+.068*Math.sin(j*Math.PI/6),.253]),.009,14,5);
    }else if(i===4){
      b.bead(hair,s*.229,.812,-.009,.068,.178,.154);
      b.bead(cream,s*.116,1.18,0,.061,.152,.071,0,0,-s*.26);
      b.bead(rose,s*.116,1.19,.049,.036,.114,.028,0,0,-s*.26);
    }else if(i===5)b.bead(hair,s*.231,1.063,0,.118,.119,.142);
  }
  if(i%2)b.curl(ink,[[-.049,.761,.24],[0,.734,.241],[.049,.761,.24]],.012,6,5);
  else{
    b.bead(ink,0,.749,.238,.046,.037,.017);
    b.bead(rose,0,.734,.251,.029,.015,.007);
  }
  b.bead(hair,i%2?.025:-.047,.986,.181,.123,.061,.062,0,0,i%2?-.29:.31);
  if(i===0){
    for(const s of sides)b.bead(coat,-.149+s*.064,1.043,.178,.074,.056,.051,0,0,s*.47);
    b.bead(gold,-.149,1.043,.216,.038,.038,.031);
  }else if(i===1){
    b.egg(coat,0,1.065,0,.29,.186,.26);
    b.egg(trim,0,1.006,0,.305,.057,.283);
    b.bead(cream,0,1.259,0,.083,.083,.083);
  }else if(i===2)b.curl(trim,[[-.28,.86,0],[-.22,1.063,0],[0,1.156,0],[.22,1.063,0],[.28,.86,0]],.035,12,6);
  else if(i===3){
    b.bead(ink,0,.844,.253,.037,.008,.008);
    b.egg(coat,.033,1.084,0,.293,.111,.269,0,0,.19);
    b.bead(trim,.059,1.19,0,.034,.048,.029);
  }else if(i===5)b.egg(trim,0,1.049,0,.279,.042,.246);
  b.done();
  return root;
}
