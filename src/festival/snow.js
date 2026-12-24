import {sockets} from './rules.js';
import {bends,own,pegs,shortBy} from './rules.js';
const {cos,sin,PI}=Math;
function drift(b,x,y,k){
  const {group,oval,ball}=b;
  group(x,y,0,k,()=>{
    oval(0,0,76,13,'#32386060');
    for(const [a,d,r] of [[-33,-16,25],[8,-28,36],[43,-14,22],[-4,-6,17],[-49,-4,13]])
      ball(a,d,r,'#fffdfa','#adbee1');
  });
}
function arrow(b,x,y,s,lit,label){
  const {group,box,word,path,ball,shade,shadow,flat}=b;
  group(x,y,0,1,()=>{
    box(-6,-8,12,59,3,'#704024');shadow('#49262b63',5,6);
    box(-52,-23,104,46,12,lit?'#14493c':shade(-24,46,'#b05536','#773223'),'#592829',3);flat();
    box(-47,-18,94,36,9,null,lit?'#ffdf71':'#e3995c',2);
    box(-49,-29,98,9,5,'#fffdf4');
    if(label)word(label,0,1,20);
    else path([[-s*25,-5],[s*10,-5],[s*10,-13],[s*30,0],[s*10,13],[s*10,5],[-s*25,5]],'#ffebad');
    for(const end of [-1,1])ball(42*end,0,3,'#fff7c4','#bc7537');
  });
}
function road(b,s,col){
  const {path,line}=b;
  for(const [w,c] of [[108,'#7f95be'],[102,'#ecf5ff'],[85,col]]){
    line([[400,548],[400,380],[400,329,400+s*182,310,400+s*166,250],[400+s*157,194,400,221,400,159]],c,w);
  }
  for(const d of [-1,1]){
    const x=400+d*22;
    const route=[[x,538],[x,388],[x,330,x+s*182,313,x+s*166,250],[x+s*157,194,x,220,x,158]];
    line(route,'#778cbb90',8);line(route,'#fff7ed',3);
  }
}
export function downhill(b,count,r){
  const {hamlet,pine,house,oval,box,shade,rnd,line}=b;
  hamlet(false);
  oval(402,184,278,44,shade(145,64,'#7086bc','#cfeeff'));
  for(let j=0;j<49;j++)oval(210+391*rnd(),166+38*rnd(),7+16*rnd(),1.6,'#fffaf9a1');
  road(b,-1,'#ccdaf4');road(b,1,'#ccdaf4');
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const x=400+s*(292+44*rnd());
      pine(x,218+j*51,.8+rnd()*.64,j%2);
    }
    house(400+s*305,331,.87,s<0);
    pine(400+s*382,420,1.22);
    pine(400+s*313,502,1.1,true);
    drift(b,400+s*240,471,1.11);
    for(let j=0;j<3;j++){
      const y=331+j*56,x=400+s*(210-j*41);
      box(x-5,y,10,45,5,'#92392d','#6b3a3a',2);
      for(let k=0;k<2;k++)box(x-6,y+k*16,12,8,2,'#fffddd');
      oval(x,y,10,5,'#fffaf2');
      if(j)line([[x,y+6],[x+25*s,y-1],[x+41*s,y-50]],'#763623',4);
    }
  }
  drift(b,400-163*(r.course||bends)[count],281,1.1);
  arrow(b,400,135,0,true,count===(r.course||bends).length-1?'冰 湖':'第 '+(count+1)+' 弯');
}
function skate(b,x,y,k){
  const {group,box,line}=b;
  group(x,y,.14,k,()=>{
    box(-13,-36,24,36,6,'#fffbe5','#782e26',3);
    box(-13,-17,43,18,7,'#fff9e7','#782e26',3);
    box(-17,-39,32,9,4,'#ba3525','#793523',2);
    for(const yy of [-27,-21,-15])line([[3,yy],[14,yy-1]],'#b45e40',2.4);
    for(const xx of [-4,18])line([[xx,0],[xx,8]],'#4d5653',4);
    line([[-15,9],[26,9],[36,10,37,2]],'#375064',4);
    line([[-15,10],[26,10],[36,11,37,3]],'#d3eff7',1.5);
  });
}
export function ride(b,r,a,t){
  const {pin,line,group,traveller,oval,dot,box,word,shade,flakes}=b;
  const safe=(r.course||bends)[r.count],d=a.dist||0,fast=a.speed||0;
  for(const s of [-1,1]){
    arrow(b,400+s*178,192,s,r.turn===s,r.sign&&safe===s?'走这里':null);
    if(r.turn===s||r.sign&&safe===s){
      for(let j=0;j<8;j++){
        const z=(j+(t*1.5)%1)/8;
        pin(400+s*172*sin(z*PI),361-165*z,1.24,r.turn===s||sin(6*t)>0);
      }
    }
  }
  const h=Math.max(0,(d-.35)/.65);
  const x=400+r.turn*164*(.5-.5*cos(h*PI)),y=461-208*d;
  if(!r.crashed){
    group(x,y,-r.turn*.23*sin(2*PI*h),1-d*.15,()=>{
      if(!b.model('sled',0,3,62)){
      oval(0,-1,65,15,'#33407152');
      for(const s of [-1,1]){
        line([[s*44,-47],[s*50,2],[s*57,12,s*65,-2]],'#66333a',9);
        line([[s*44,-47],[s*50,1],[s*57,10,s*65,-4]],'#eda455',3.5);
      }
      box(-51,-40,102,40,8,shade(-42,44,'#fb8456','#922325'),'#601525',3);
      for(const yy of [-30,-15])line([[-46,yy],[46,yy]],'#ffd396',3);
      }
      traveller(10,-43,r.switcher===0?1:0,.76,-1,fast*3*sin(29*t));
      box(-39,-64,78,36,5,shade(-62,38,'#df994d','#91431e'),'#773522',3);
      for(const s of [-1,1])box(29*s-3,-66,6,38,1,'#ffe6a3');
      skate(b,-26,-61,.76);skate(b,-4,-59,.84);
      word('冰 鞋',0,-46,15);
    });
    if(fast>0)for(let j=0;j<30;j++){
      const v=(j*.327+t*2)%1,s=j%2?1:-1;
      dot(x+s*(37+v*47),y+v*71-9,1+(1-v)*4,'#ffffffc0');
    }
  }else{
    traveller(389,410,r.switcher===0?1:0,1);
    drift(b,400,421,1.5);skate(b,456,384,.93);
    for(let i=-1;i<=1;i++)pin(389+i*34,278+Math.abs(i)*13+sin(t*5+i)*5,1.2);
  }
  flakes(t);
}

export const positions={band:[708,296],root:[400,242],pine:[207,215],cone:[593,215],left:[162,390],snow:[400,411],right:[638,390],join:[400,309]};
export function square(b){
  const {hamlet,pine,house,box,line,ball,oval,star,group,shade,dot,pin}=b;
  hamlet(true);
  for(const s of [-1,1]){
    house(400+s*330,289,1.02,s<0);
    pine(400+s*385,324,1.3);
    pine(400+s*371,515,1.14,true);
    for(let j=0;j<7;j++)oval(400+s*(123+j*17),295+26*j+7*sin(j),6,11,'#41527e3d',null,1,.49*s);
  }
  group(400,238,0,1.48,()=>{
    pine(0,0,1.06);
    for(let i=0;i<21;i++){
      const y=-26-(i*1.49%1)*104;
      const x=sin(i*17)*(50+y*.31);
      ball(x,y,3.8,i%3?'#ffc674':'#fff4b6',i%3?'#962731':'#a26b2b');
    }
    star(0,-147,14,'#bf8e4e','#593923',1.3);star(0,-147,10,'#f5c87a');
  });
  for(const s of [-1,1]){
    const x=400+s*238;
    if(b.model('lamp',x,425,142))continue;
    oval(x,425,31,6,'#37467958');
    box(x-7,300,14,124,4,shade(300,120,'#844227','#4e2922'));
    box(x-12,412,24,12,4,'#3f3730');box(x-13,301,26,27,4,'#fed373','#402926',5);
    box(x-17,296,34,10,4,'#433233');oval(x,294,17,5,'#f2f2ff');
    pin(x,314,1.26);
    for(const d of [-1,1])line([[x,325],[x+d*11,305]],'#795032',2);
  }
  if(b.model('snowman',400,454,137))return;
  oval(409,451,71,12,'#3944744c');
  for(const s of [-1,1]){
    line([[400+s*25,405],[400+s*57,390],[400+s*77,368]],'#623632',6);
    line([[400+s*62,384],[400+s*79,382]],'#623632',4);
  }
  ball(400,414,44,'#fffbec','#869fd0');ball(400,365,29,'#fffdec','#92a4c5');
  for(const s of [-1,1])dot(400+s*10,362,3.5,'#422d35');
  line([[401,369],[414,367]],'#e2691a',5);
  for(let i=-2;i<=2;i++)dot(400+i*4,378-i*i*.65,1.5,'#342735');
  group(400,343,-.19,1,()=>{
    box(-33,-5,66,9,3,'#8c1a25');box(-24,-24,48,20,4,shade(-24,21,'#fc5c35','#922131'));
    box(-25,-26,50,5,3,'#fff3e9');box(20,-14,15,5,2,'#781828');
  });
  line([[379,386],[398,393,422,386]],'#b52d2b',10);line([[384,390],[374,413]],'#872229',10);
  for(let i=0;i<3;i++)dot(400,402+i*15,3.6,'#392331');
}
function bulbs(b,from,to,lit){
  const {line,pin}=b,[x,y]=from,[u,v]=to;
  const n=Math.ceil(Math.hypot(u-x,y-v)/22),sag=Math.min(55,n*5);
  line([[x,y],[(x+u)/2,(y+v)/2+sag],[u,v]],lit?'#1d3b32':'#71322e',4);
  for(let j=1;j<n;j++){
    const h=j/n;
    pin(x+(u-x)*h,y+(v-y)*h+2*h*(1-h)*sag+4,.93,lit);
  }
}
export function wiring(b,r,a,t,seat){
  const {dot,box,word,traveller,flakes}=b;
  for(const i of [0,1]){
    let from=positions.root;
    for(const h of own(r,i)){bulbs(b,from,positions[h],true);from=positions[h];}
    const dest=positions[r.tips[i]],side=i?1:-1;
    const x=dest[0]+side*(dest[0]===400?78:54),y=dest[1]+56;
    const p=a.walk[i];
    const dt=Math.max(0,Math.min(.1,t-p.t));p.t=t;
    const d=Math.hypot(x-p.x,y-p.y);
    const k=!t||d<.5?1:Math.min(1,dt*675/d);
    p.x+=(x-p.x)*k;p.y+=(y-p.y)*k;
    traveller(p.x,p.y,i,.81,-side,d>10?sin(t*21)*6:0);
    bulbs(b,from,r.plug[i]?positions.join:[p.x-side*25,p.y-38],!shortBy(r,i,r.tips[i]));
    const c=i?'#155044':'#a92c22';
    dot(p.x,p.y-110,16,c,'#ffdaa1',2);word(i?'乙':'甲',p.x,p.y-109,18);
  }
  for(const h of [...sockets(r),'join']){
    const [x,y]=positions[h],by=r.path.find(p=>p.hook===h);
    const pick=r.tips[seat]===h;
    if(pick)dot(x,y,26+2*sin(t*3),null,'#fff8ab',4);
    const c=by?(by.seat?'#154b40':'#96251e'):'#352b46';
    if(h==='join'){
      box(x-42,y-19,84,38,18,c,'#ffdfa0',3);word('树 前',x,y,19);
    }else{
      dot(x,y,18,c,'#ffe399',3);word(by?'✓':h==='band'?'鼓':String(pegs.indexOf(h)+1),x,y,20);
    }
  }
  flakes(t);
}
