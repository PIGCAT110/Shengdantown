import * as T from 'three';

const {PI,sin,cos}=Math;
const cream=0xffefd4,red=0xc72434,gold=0xffcc77;
function snowflake(b,x,y,z,r,tint){
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    const point=(u,v)=>[x+r*(u*sin(a)+v*cos(a)),y+r*(u*cos(a)-v*sin(a)),z];
    b.stick('felt',tint,point(0,0),point(1,0),.0021);
    for(const s of [-1,1])b.stick('felt',tint,point(.52,0),point(.775,.205*s),.0017);
  }
}
export function snowmanDetails(b,pot){
  // Lacquered pot and a sprig of holly pinned under its rim.
  for(const side of [-1,1]){
    b.dot('enamel',0x221522,side*.101,1.283,.252,.025,.029,.023);
    b.dot('glow',cream,side*.101-.006,1.294,.271,.0065,.007,.005);
    b.ball('felt',0xf5a696,side*.158,1.226,.222,.044,.019,.008,0,.614*side);
    for(let j=-1;j<=1;j++)b.dot('felt',0xcb7862,side*(.159+j*.012),1.227-.004*(j%2),.23-.009*j,.0028,.003,.003);
    b.dot('snow',0xfffcf7,side*.487,1.112,.03,.024,.052,.029);
    b.dot('snow',0xfffcf7,side*.579,1.093,.079,.059,.019,.023);
    pot.dot('copper',gold,.227*side,.088,.009,.015,.016,.015);
    pot.dot('enamel',0xad1625,.227*side,.127,.009,.015,.016,.015);
  }
  for(const h of [.045,.203])pot.put('ring','copper',gold,-h*.132,h,0,.227,.227,.042,PI/2,0,.137);
  for(let j=-1;j<=1;j++){
    const a=j*.741-.87;
    const x=-.121+.061*sin(a),y=.062+.059*cos(a);
    pot.ball('felt',j===0?0x216449:0x358b56,x,y,.219,.027,.073,.012,-.186,-.37,-a);
    pot.stick('felt',0xa1c36f,[-.117,.061,.231],[x+.042*sin(a),y+.042*cos(a),.231],.0022);
    pot.ball('enamel',j===0?0xcf0e1e:0xe32a32,-.117+.022*sin(j*2.1),.061+.022*cos(j*2.1),.242,.023,.024,.019);
  }
  // Shorter tail tucked behind the longer one. Narrow seams and uneven
  // ends keep the cloth distinguishable from the three balls of snow.
  const hem=new T.TorusGeometry(1,.021,9,56);
  b.put('ring','knit',red,0,1.032,0,.254,.254,.523,PI/2);
  for(const s of [-1,1]){
    const y=1.032+s*.03;
    b.put(hem,'knit',cream,0,y,0,.281,.281,.34,PI/2);
  }
  b.ball('knit',red,.104,1.013,.275,.083,.068,.066,-.24,.317,.397);
  b.box('knit',red,.209,.921,.215,.101,.274,.063,.11,.2,.629);
  const roll=new T.Matrix4();
  for(const s of [0,1]){
    const q=new T.Euler(s?.11:0,s?.2:0,s?.629:.34,'YXZ');
    roll.makeRotationFromEuler(q).setPosition(s?.209:.14,s?.921:.896,s?.215:.274);
    for(let i=0;i<2;i++){
      const p=new T.Vector3(0,(s?-.069:-.125)-i*.03,0).applyMatrix4(roll);
      b.box('knit',cream,p.x,p.y,p.z,.107,.014,s?.067:.052,q.x,q.y,q.z);
    }
    for(let j=-2;j<=2;j++){
      const p=new T.Vector3(.018*j,(s?-.138:-.196)-.018,.003).applyMatrix4(roll);
      b.put('pole','knit',j%2?cream:red,p.x,p.y,p.z,.008,.059+.016*cos(j),.009,q.x,q.y,q.z);
    }
  }
  snowflake(b,.139,.896,.299,.036,cream);
  for(const [y,z] of [[.88,.312],[.755,.312],[.535,.37]]){
    b.put('ring','leather',0x714437,0,y,z+.013,.032,.032,.076);
    for(const s of [-1,1])b.stick('felt',0xe7be89,[-.009,y+.011*s,z+.032],[.009,y-.011*s,z+.032],.0027);
  }
  for(let i=0;i<3;i++)b.dot('felt',0xc55225,-.011,1.277-.006*i,.308+.039*i,.011,.003,.004);
  for(let i=0;i<8;i++){
    const a=i*PI*.25;
    b.ball('snow',0xf3f7ff,.327*sin(a),.065,.327*cos(a),.136,.058+.017*cos(i*2),.126);
  }
}

export function pathBezels(scene,kit,steps){
  const profiles=[
    [new T.CylinderGeometry(.102,.139,.043,18),kit.mats.leather,0x8b512c,.079],
    [new T.TorusGeometry(.102,.013,6,20).rotateX(PI*.5),kit.mats.copper,gold,.099],
    [new T.TorusGeometry(.092,.008,6,20).rotateX(PI*.5),kit.mats.copper,gold,.121],
    [new T.SphereGeometry(1,14,7).scale(.189,.044,.156),kit.mats.snow,0xe3edff,.053]
  ];
  const m=new T.Matrix4();
  for(const [geometry,material,hex,y] of profiles){
    const items=new T.InstancedMesh(geometry,material,steps.length);
    items.name=hex===0xe3edff?'snow':'path-socket';
    const color=new T.Color(hex);
    for(const [i,p] of steps.entries()){
      items.setMatrixAt(i,m.makeTranslation(p.x,y+p.y-.099,p.z));items.setColorAt(i,color);
    }
    items.receiveShadow=true;scene.add(items);
  }
}
