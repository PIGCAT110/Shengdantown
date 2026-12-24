import {dough,axisMatch} from './rules.js';
const {PI,sin,cos}=Math;
function biscuit(b,x,y,k,eyes=[0,1]){
  const {group,shadow,flat,ball,line,dot,star,oval,shade}=b;
  group(x,y,0,k,()=>{
    shadow('#3a110d9c',10,5);
    for(const [color,w] of [['#833817',41],['#e29648',37],['#cb6d28',30]]){
      for(const s of [-1,1]){
        line([[0,-4],[s*45,-15]],color,w);
        line([[0,12],[s*24,51]],color,w);
      }
      line([[0,-30],[0,12]],color,w*1.47);
      flat();
    }
    ball(0,-48,36,'#ffcb71','#8e3815');ball(0,-50,34,'#ffca74','#c36528');
    const icing='#fff6d8';
    for(const s of [-1,1]){
      const ex=s*13;
      if(eyes[+(s>0)]==null)dot(ex,-51,6,null,'#ffeeaaa0',2);
      else if(eyes[+(s>0)]===1)line([[ex-6,-49],[ex,-57,ex+6,-49]],icing,4);
      else if(eyes[+(s>0)]===2)star(ex,-51,8,icing);
      else dot(ex,-51,5,icing);
      oval(s*22,-42,5,3,'#e9694a');
      line([[s*31,-27],[s*38,-21],[s*33,-14],[s*40,-7],[s*39,-1]],icing,4);
      line([[s*4,46],[s*13,45],[s*15,37],[s*24,39],[s*32,32]],icing,4);
    }
    line([[-10,-38],[0,-27,10,-38]],icing,4);
    for(let j=0;j<2;j++)ball(0,j*15,6,'#ffad65','#9d101b');
    for(const s of [-1,1])line([[0,-17],[s*13,-23],[s*13,-11],[0,-17]],'#a81718',6);
    dot(0,-17,6,shade(-23,12,'#ff6644','#981624'));
  });
}
function mitt(b,x,y,angle,red){
  const {group,shadow,flat,box,shade,oval,line,star}=b;
  group(x,y,angle,1,()=>{
    const c=red?['#f37350','#b72620','#73101c']:['#5c9c78','#175744','#133234'];
    shadow('#39182777',13,6);
    box(-36,10,72,118,25,shade(5,114,'#eed5a2','#8e502f'));
    oval(25,-5,14,25,c[1],c[2],2,.68);box(-29,-43,55,80,24,shade(-47,84,...c),c[2],2);
    flat();
    for(let j=-4;j<=4;j++)line([[j*5,-26],[j*5,26]],'#fff8d637',1.4);
    star(-2,-12,17,'#fbe4b6',null,1,8,.38);star(-2,-12,8,c[1]);
    box(-34,20,68,25,10,shade(20,25,...c),c[2],2);
    for(let j=-5;j<=5;j++)line([[j*5,25],[j*5,40]],'#ffe7b767',2);
  });
}
export function table(b){
  const {g,box,line,ball,star,group,shadow,flat,dot,oval,shade,glow,rnd}=b;
  box(0,0,800,500,0,shade(0,500,'#71371f','#d48747','#843e25'));
  for(let i=0;i<6;i++){
    const y=i*91-20;
    line([[0,y],[800,y]],'#4d1f18',5);line([[0,y+4],[800,y+3]],'#ffc78570',3);
    for(let j=0;j<22;j++){
      const yy=y+rnd()*82,x=rnd()*800;
      line([[x,yy],[x+173,yy+15*rnd()-6,x+290,yy]],j%2?'#fedd9524':'#5c1f1d30',rnd()*3);
    }
  }
  dot(388,179,520,glow(388,179,520,'#ffeeb955','#63220000'));
  group(51,294,.25,1,()=>{
    shadow('#28132194',12,8);
    box(-117,-202,168,445,11,'#92252a');flat();
    for(let j=-9;j<19;j++){
      box(-113,22*j,167,10,0,'#fff1d953');box(j*21,-201,10,444,0,'#fff6d544');
    }
  });
  shadow('#210c0dad',18,10);
  box(124,25,552,451,36,shade(25,450,'#ffdd86','#924526','#ffbb5e','#753422'),'#5a2b1f',4);flat();
  box(136,38,528,425,27,'#9d5025','#ffcf7c',3);
  box(143,45,514,410,22,shade(45,410,'#ebbf81','#fff0c4','#f5d099'),'#74351e',4);
  for(let j=0;j<2000;j++)dot(151+rnd()*498,53+rnd()*395,rnd()*1.4,'#97552920');
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)dot(400+72*i,239+68*j,3.3,'#9c592a57');
  for(const x of [160,640])for(const y of [63,437])ball(x,y,6,'#fff5be','#8a361e');
  for(let i=0;i<450;i++){
    const x=65+rnd()*118,y=rnd()*180+304;
    if(x<128||y>470)dot(x,y,rnd()*3,'#fffbea97');
  }
  for(const [x,y,k] of [[65,431,1.13],[731,57,.89],[728,418,.83],[75,60,.88]]){
    group(x,y,rnd()*6,k,()=>{
      shadow('#33122077',8,3);
      for(let j=0;j<5;j++){
        const a=j*2.5;
        line([[0,0],[58*cos(a),58*sin(a)]],'#143c30',4);
        for(let n=1;n<10;n++)for(const side of [-1,1]){
          const xx=n*6*cos(a),yy=n*6*sin(a),w=a+side*.79;
          line([[xx,yy],[xx+20*cos(w),yy+20*sin(w)]],n%2?'#1d5945':'#42703e',3);
        }
        flat();
      }
      for(let j=-1;j<=1;j++)ball(j*15,9*j*j,9,'#ff9c60','#8c0f22');
    });
  }
  shadow('#210c0d91',14,7);
  ball(752,226,66,'#fff9da','#7a371d');flat();
  ball(752,223,55,'#955334','#ffdb9d');ball(754,228,51,'#fffdeb','#ecd5b9');
  for(let j=0;j<60;j++)dot(725+rnd()*60,202+rnd()*51,rnd()*4,'#fffbedb8');
  for(const y of [139,348]){
    group(61,y,-.28,.68,()=>{
      shadow('#311412ab',7,5);star(0,0,51,'#d18136','#823b13',5);flat();
      star(0,0,40,'#d58131','#fff5cc',5);star(0,0,21,'#ffefd8',null,1,7);
    });
  }
  for(let j=0;j<3;j++){
    const x=400+(j-1)*68;
    oval(x,430,25,16,'#cb84444d','#c78249',1);
  }
  g.setLineDash([5,7]);
  box(153,55,494,390,17,null,'#b7713e99',1.5);g.setLineDash([]);
}
export function baking(b,r,a,t){
  const {g,box,dot,word,shadow,flat,glow,line,ball,star,oval,group,shade}=b;
  if(r.count===3){
    dot(400,249,215,glow(400,249,215,'#fff6ae','#ffdd6600'));
    group(400,253,sin(t*1.7)*.033,1,()=>biscuit(b,0,0,2.08,r.eyes));
    mitt(b,190,313,.61,true);mitt(b,610,313,-.61,false);
    if(r.flour)for(let j=0;j<72;j++){
      const x=155+(j*117%490),y=(j*131+t*(12+j%38))%380+68;
      dot(x,y,j%5+1,'#fffcf0ce');
    }
    return;
  }
  const [tx,ty]=(r.targets||dough)[r.count],cx=400+tx*72,cy=239+ty*68;
  const x=400+72*r.axis[0],y=239+68*r.axis[1],match=axisMatch(r);
  const press=Math.min(1,(a.hold||0)/500);
  const gold=glow(cx,cy,77,'#fff76aab','#ffb70000');
  dot(cx,cy,77,gold);
  g.setLineDash([4,6]);dot(cx,cy,46+2*sin(t*3),null,'#a45b20',2);g.setLineDash([]);
  shadow('#59260075',6,4);
  dot(cx,cy,35,shade(cy-35,70,'#ffec98','#ffbb44','#ad4a14'),'#ab5317',2);flat();
  star(cx,cy,28,'#d27622','#fff8a7',2);
  for(let i=0;i<18;i++)dot(cx+cos(i*2.8)*31,cy+sin(i*2.8)*31,1.45,'#fff2b6');
  for(let i=0;i<r.count;i++)biscuit(b,400+(i-1)*68,429,.36);
  line([[x,61],[x,409]],'#b927257e',3);line([[164,y],[636,y]],'#105c4e8c',3);
  for(let i=-3;i<=3;i++)line([[400+i*72,52],[400+i*72,66]],'#ad3c25',4);
  for(let j=-2;j<=2;j++)line([[641,239+j*68],[626,239+j*68]],'#275947',4);
  box(x-13,33,26,38,7,'#ab2821','#ffcb84',2);word('甲',x,52,16);
  box(623,y-13,38,26,7,'#115344','#ffd99e',2);word('乙',642,y,16);
  mitt(b,x,-12,PI,true);mitt(b,712,y,-PI/2,false);
  const size=42-press*5;
  shadow('#3110098f',9,10-press*8);dot(x,y,size,null,'#662d13',11);flat();
  dot(x,y,size,null,shade(y-45,90,'#ffe59f','#9f421a','#ffc448','#d6792b'),8);
  dot(x,y,size+2,null,'#ffe49d',1.6);
  star(x,y,30-press*2,null,'#733116',4);star(x,y,30-press*2,null,'#fff2af',2);
  for(const s of [-1,1])ball(x+s*size,y,7,'#fff3a4','#853218');
  if(match){
    g.beginPath();g.arc(x,y,53,-PI/2,2*PI*press-PI/2);g.strokeStyle='#1c7950';g.lineWidth=8;g.stroke();
    for(let j=0;j<14;j++)star(x+64*cos(j*2*PI/14),y+64*sin(j*2*PI/14),5,'#fffede');
  }
}
