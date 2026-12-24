import {studio,cream,ivory,red,gold,ink,sides} from './face-studio.js';
import {loft} from '../corner/rig.js';

const {PI,cos,sin}=Math;
const walnut=0x76341d,cognac=0xad5126,teal=0x077667,bronze=0xa65021;

function biscuits(t,chest){
  const tray=t.joint('Tray',chest,0,.163,.347),b=studio(t,tray);
  b.block(walnut,0,-.006,0,.453,.033,.292);
  b.block(gold,0,.004,0,.446,.026,.286);
  b.block(0xffdda2,0,.013,0,.417,.017,.257);
  for(const i of [-1,0,1]){
    const bun=t.joint('Gingerbread'+i,tray,.131*i,.083,-.01);
    const c=studio(t,bun),cookie=i===0?0xbb4c14:0xd06924;
    bun.rotation.set(-.837,0,-i*.22);
    c.egg(cookie,0,.057,0,.052,.049,.019);
    c.bead(cookie,0,-.012,0,.037,.058,.017);
    for(const s of sides){
      c.bead(ink,s*.021,.064,.017,.006,.007,.005);
      c.bead(cookie,s*.036,.006,0,.031,.018,.016,0,0,s*.31);
      c.bead(cookie,s*.024,-.058,0,.021,.034,.015,0,0,s*.43);
      c.bead(cream,s*.044,.009,.011,.006,.016,.005,0,0,s*.31);
      c.bead(cream,s*.027,-.067,.011,.017,.006,.006,0,0,s*.48);
      c.bead(i?red:teal,s*.013,.017,.018,.013,.009,.006);
    }
    c.thread(cream,[[-.016,.047,.019],[0,.04,.02],[.016,.047,.019]],.0036,7);
    for(let j=0;j<2;j++)c.bead(cream,0,-.024*j-.006,.017,.006,.006,.005);
  }
  return {prop:tray,center:[0,.163,.347],grip:[.206,-.018,-.029]};
}

function parcel(t,chest){
  const box=t.joint('Parcel',chest,0,.151,.336),b=studio(t,box);
  b.block(teal,0,0,0,.331,.206,.248);
  b.block(0x16aa87,0,.079,0,.353,.067,.265);
  b.block(0xffbd20,0,.004,0,.045,.227,.276);
  b.block(gold,0,.004,0,.36,.227,.041);
  for(const s of sides){
    t.ring(box,'clay',gold,s*.053,.148,0,.055,.026,.105,.068,s*.35,.438*s);
    b.thread(gold,[[0,.131,.008],[s*.043,.121,.094],[s*.081,.033,.141]],.012);
    b.star(cream,s*.091,-.017,.127,.029,.25*s);
  }
  b.egg(0xe73835,0,.149,0,.03,.031,.034);
  return {prop:box,center:[0,.151,.336],grip:[.18,-.028,-.028]};
}

function pouch(t,chest){
  const b=studio(t,chest);
  for(const s of sides)
    b.thread(walnut,[[-.155,.386,0],[-.156,.334,.113*s],[.014,.221,.204*s],[.192,.113,.125*s]],.021,17);
  b.block(gold,-.034,.252,.211,.057,.045,.017,0,-.142,-.95);
  b.block(walnut,-.034,.252,.219,.028,.025,.012,0,-.142,-.95);
  const bag=t.joint('Satchel',chest,.227,.117,.136);
  const q=studio(t,bag);
  bag.rotation.y=.683;
  q.block(walnut,0,-.066,0,.23,.181,.111);
  q.block(cognac,0,-.041,.044,.224,.101,.064);
  q.block(gold,0,-.091,.078,.039,.048,.014);
  for(const s of sides){
    q.bead(gold,s*.094,-.097,.056,.014,.014,.008);
    q.block(cream,s*.021,.031,.012,.154,.119,.019,.046,0,-s*.165);
    q.thread(0xd38538,[[s*.076,.084,.035],[s*.021,.041,.033],[0,.042,.033]],.004);
  }
  q.bead(red,0,.043,.034,.022,.021,.009);
  return {bag};
}

function whistle(t,hand){
  const pipe=t.joint('Whistle',hand,0,.071,.031),b=studio(t,pipe);
  b.egg(gold,0,.027,.027,.045,.042,.042);
  b.block(0xf79b27,0,.038,-.023,.039,.031,.093);
  b.bead(ink,.04,.031,.023,.009,.018,.017);
  b.bead(cream,-.012,.041,.063,.009,.006,.005);
  t.ring(pipe,'clay',bronze,0,.01,.081,.025,.027,.064,0,PI/2);
  return {pipe};
}
function lantern(t,hand,role){
  const lamp=t.joint('Lamp',hand,0,-.106,.014),b=studio(t,lamp);
  const patrol=role==='lantern',forest=role==='keeper';
  const metal=patrol?0xbf4929:forest?0x5c3924:0x165965;
  t.ring(lamp,'clay',bronze,0,.019,0,.059,.073,.083,0);
  b.egg(gold,0,-.037,0,.032,.028,.032);
  if(forest){
    t.ball(lamp,'spark',0xffb63f,0,-.157,0,.095,.117,.095);
    for(let j=0;j<4;j++){
      const a=j*PI*.5+.592;
      b.thread(metal,[[.064*sin(a),-.068,.064*cos(a)],[.095*sin(a),-.162,.095*cos(a)],
        [.062*sin(a),-.251,.062*cos(a)]],.009);
    }
  }else{
    t.pole(lamp,'spark',0xffc254,0,-.157,0,.082,.166);
    for(const s of sides)for(const k of sides)t.pole(lamp,'clay',metal,s*.061,-.162,k*.061,.009,.172);
    if(!patrol)for(const s of sides)b.thread(metal,[[s*.061,-.234,.063],[0,-.157,.088],[-s*.061,-.079,.063]],.006);
    else b.star(0xe6731f,0,-.162,.083,.049);
  }
  t.add(lamp,loft([[-.092,.091],[-.083,.11],[-.059,.083],[-.028,.039],[-.023,.002]],22,2),'clay',metal);
  for(const s of sides)t.pole(lamp,'clay',gold,0,-.165+s*.084,0,.099,.018);
  b.egg(metal,0,-.264,0,.101,.033,.101);
  b.bead(gold,0,-.296,0,.024,.024,.024);
  const spark=t.joint('Wick',lamp,0,-.167,.084);
  t.dot(spark,'spark',0xfff5c5,.029,0,0,.012,.048,.009);
  return {lamp,spark};
}

export function accessories(t,chest,hand,role){
  if(role==='baker')return biscuits(t,chest);
  if(role==='gift')return parcel(t,chest);
  if(role==='post')return pouch(t,chest);
  if(role==='station')return whistle(t,hand);
  if(role==='keeper'||role==='lantern'||role==='bridge'){
    const props=lantern(t,hand,role);
    if(role==='bridge'){
      const keys=props.keys=t.joint('Keys',chest,-.192,.076,.148);
      t.ring(keys,'clay',bronze,0,0,0,.048,.048,.097,0);
      for(const s of sides){
        const b=studio(t,keys);
        t.ring(keys,'clay',gold,s*.022,-.052,.026,.022,.021,.06,0);
        b.thread(gold,[[s*.022,-.072,.026],[s*.038,-.134,.026],[s*.059,-.13,.026]],.008);
      }
    }
    return props;
  }
  return {};
}
