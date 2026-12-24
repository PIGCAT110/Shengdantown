import * as T from 'three';
import {cap,blanket} from './joinery.js';
import {pi,tau,turned} from './craft.js';

// Decorative joinery is confined to the observation gallery. Keeping it in
// the deck's batches also keeps the tower at street level unchanged.
export function belfry(b){
  const oak=0xa85528,honey=0xd48039,dark=0x71331b,copper=0xebae51,iron=0x503236;
  const white=0xf3f7ff;
  const spindle=turned([[0,0],[.073,0],[.073,.095],[.08,.105],[.08,.134],[.066,.14],
    [.056,.17],[.049,.218],[.053,.249],[.073,.276],[.082,.336],[.078,.38],[.065,.419],
    [.053,.46],[.05,.525],[.063,.545],[.074,.552],[.074,.567],[.064,.573],[.067,.637],[0,.637]],24);
  // Chamfered corbels follow the rising inner edge of the arch.
  const path=new T.Shape();
  path.moveTo(0,0);path.lineTo(.21,0);
  path.bezierCurveTo(.313,.531,.719,1.123,1.726,1.291);
  path.lineTo(1.726,1.546);path.lineTo(0,1.546);path.closePath();
  const brackets=[1,-1].map(s=>{
    const block=new T.ExtrudeGeometry(path,{depth:.235,curveSegments:44,bevelThickness:.027,
      bevelSize:.025,bevelSegments:5});
    if(s===-1)block.rotateY(pi).translate(0,0,.235);
    return block;
  });
  const lantern=turned([[0,0],[.138,0],[.139,.049],[.152,.063],[.141,.086],[.104,.094],
    [.096,.106],[.091,.157],[.066,.207],[.042,.211],[.042,.272],[.029,.284],[0,.284]],36);
  const wick=turned([[0,0],[.071,0],[.09,.037],[.115,.158],[.124,.337],[.09,.374],[0,.374]],24);
  for(let j=-8;j<=8;j++){
    const x=.49*j;
    b.put(spindle,'post',j%2?oak:0x9d4923,x,.193,4.178,1,1,1);
    b.dot('copper',copper,x,.868,4.028,.016,.016,.012);
  }
  b.box('wood',dark,0,.171,4.184,8.273,.143,.206);
  b.box('wood',honey,0,.741,4.175,8.219,.04,.198);
  b.box('wood',oak,0,.83,4.178,8.263,.163,.296);
  b.box('wood',dark,0,.915,4.18,8.287,.032,.312);
  b.put(blanket,'snow',white,0,.979,4.181,8.293,.169,.332);
  b.put(cap,'snow',white,-1.418,.971,4.138,2.46,.142,.438);
  for(let j=0;j<26;j++){
    const x=j*.333-4.1625;
    b.box('post',j%2?0x964720:0x904222,x,4.156,0,.331,.162,9.08);
  }
  for(const s of [-1,1]){
    const x=4.133*s;
    for(const z of [-4.25,3.89]){
      b.box('post',oak,x,.454,z,.44,.708,.44);
      b.box('wood',dark,x,.835,z,.478,.111,.48);
      b.box('wood',honey,x,.913,z,.503,.054,.496);
      b.box('wood',dark,x,3.373,z,.474,.144,.472);
      b.box('wood',honey,x,3.484,z,.517,.075,.502);
      b.put(brackets[s>0?1:0],'wood',0xa75428,x,2.028,z-.119,1,1,1);
      for(const dy of [1.344,2.303,3.083]){
        b.box('enamel',iron,x,dy,z,.374,.057,.379);
        for(const side of [-1,1])b.dot('copper',copper,x+side*.096,dy,z-.195,.016,.016,.011);
      }
      // Inlaid curve and a wooden rosette at both ends of the beam.
      const pts=[new T.Vector3(x-s*.19,2.371,z-.163),new T.Vector3(x-s*.441,2.836,z-.163),
        new T.Vector3(x-s*.82,3.181,z-.163),new T.Vector3(x-s*1.68,3.423,z-.163)];
      const curve=new T.CubicBezierCurve3(...pts);
      b.put(new T.TubeGeometry(curve,42,.026,12),'wood',honey,0,0,0,1,1,1);
      const r=x-s*.444;
      b.ball('post',dark,r,3.317,z-.16,.169,.169,.047);
      b.put('ring','copper',copper,r,3.317,z-.201,.144,.144,.106);
      for(let j=0;j<6;j++){
        const a=tau*j/6;
        b.ball('wood',honey,r+.066*Math.sin(a),3.317+.066*Math.cos(a),z-.215,.024,.057,.012,0,0,-a);
      }
    }
    b.box('wood',oak,x,3.844,0,.428,.343,8.172);
    b.box('wood',dark,x,.178,0,.196,.123,8.374);
    b.put(blanket,'snow',white,x,1.161,0,8.446,.179,.283,0,pi/2);
    b.box('wood',dark,0,3.584,3.89*s,8.249,.092,.423);
    b.box('wood',honey,0,3.644,3.89*s,8.47,.041,.426);
    const lx=3.816*s,lz=3.64;
    b.stick('enamel',iron,[x,2.602,lz],[lx,2.602,lz],.032);
    b.stick('enamel',iron,[x,2.377,lz],[lx,2.592,lz],.024);
    b.put('ring','copper',copper,lx,2.489,lz,.075,.112,.098);
    b.put(lantern,'copper',copper,lx,2.107,lz,1.25,1.22,1.25);
    b.put(wick,'glow',0xffcc74,lx,1.763,lz,1,1,1);
    for(const side of [-1,1])b.stick('copper',copper,[lx+side*.103,1.736,lz],[lx+side*.138,2.127,lz],.012);
    b.put('pole','copper',copper,lx,1.738,lz,.14,.076,.14);
    b.put('pole','copper',honey,lx,1.68,lz,.091,.046,.091);
  }
}

export function castBell(b,x,z,shade,withCord=true){
  const bell=turned([[0,.261],[.167,.24],[.244,.14],[.279,-.151],[.345,-.302],[.469,-.422],
    [.491,-.44],[.522,-.437],[.531,-.426],[.531,-.405],[.518,-.393],[.499,-.387],
    [.494,-.361],[.477,-.351],[.448,-.339],[.388,-.262],[.36,-.216],[.368,-.201],
    [.361,-.187],[.348,-.181],[.32,.118],[.331,.131],[.324,.145],[.318,.151],[.31,.186],
    [.301,.217],[.28,.25],[.246,.276],[.199,.299],[.146,.311],[.133,.337],[0,.337]],80);
  const bronze=0xd79436,luster=0xf2bb59,iron=0x4b3032;
  b.put(bell,'copper',bronze,x,3.19,z,1,1,1);
  for(const [h,r] of [[-.315,.435],[-.238,.386],[.018,.338],[.074,.332],[.255,.278]]){
    b.put('ring','copper',luster,x,3.19+h,z,r,r,.066,pi/2);
  }
  for(let j=0;j<14;j++){
    const a=tau*j/14;
    b.box('copper',luster,x+.343*Math.sin(a),3.104,z+.343*Math.cos(a),.06,.061,.018,.094,a,pi/4);
  }
  b.put('ring','enamel',iron,x,3.529,z,.108,.117,.283);
  b.put('pole','post',iron,x,3.641,z,.077,.247,.077);
  b.ball('copper',bronze,x,2.732,z,.109,.119,.109);
  if(!withCord)return;
  for(let i=0;i<3;i++){
    const points=[];
    for(let j=0;j<=217;j++){
      const t=j/217,a=tau*(i/3+t*11.2);
      points.push(new T.Vector3(.019*Math.cos(a),1.056+1.64*t,.019*Math.sin(a)));
    }
    b.put(new T.TubeGeometry(new T.CatmullRomCurve3(points),217,.019,9),'felt',[0xe9b46c,0xc89761,0xe3ae72][i],x,0,z,1,1,1);
  }
  b.put('ring','knit',shade,x,.932,z,.116,.168,.204);
  b.put('pole','copper',bronze,x,1.098,z,.062,.104,.062);
  for(const y of [1.052,1.139])b.put('ring','copper',luster,x,y,z,.064,.064,.091,pi/2);
}
