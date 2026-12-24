// Miniature scenery for the three worktables. All geometry is in an 800 × 500 view.
const models={},looks=[0,1];
if(typeof __STORY_MODELS__!=='undefined')for(const [key,url] of Object.entries(__STORY_MODELS__)){
  const image=new Image();image.src=url;models[key]=image;
}
export function boardOutfits(players){
  for(const i of [0,1])looks[i]=players[i]?.look??1-(players[1-i]?.look??1-i);
}
export function brushes(g){
  function model(name,x,y,height,turn=1){
    const im=models[name];if(!im?.naturalWidth)return false;
    const w=im.naturalWidth*height/im.naturalHeight;
    g.save();g.translate(x,y);g.scale(turn,1);
    oval(0,0,w*.45,height*.055,'#2227464a');
    g.drawImage(im,-w/2,-height,w,height);g.restore();return true;
  }
  const {PI,sin,cos}=Math;
  let seed=165;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const gradient=(grad,colors)=>{
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad;
  };
  const shade=(y,h,...colors)=>gradient(g.createLinearGradient(0,y,0,y+h),colors);
  const glow=(x,y,r,...colors)=>gradient(g.createRadialGradient(x,y,0,x,y,r),colors);
  function group(x,y,a,k,draw){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);draw();g.restore();}
  function shadow(color='#200c2480',blur=9,y=7){g.shadowColor=color;g.shadowBlur=blur*g.getTransform().a;g.shadowOffsetY=y*g.getTransform().a;}
  function flat(){g.shadowColor='transparent';g.shadowOffsetY=g.shadowBlur=0;}
  function draw(c,s,w){
    if(c){g.fillStyle=c;g.fill();}
    if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke();}
  }
  function box(x,y,w,h,r,c,s,l=1){g.beginPath();g.roundRect(x,y,w,h,r);draw(c,s,l);}
  function oval(x,y,w,h,c,s,l=1,a=0){
    g.beginPath();g.ellipse(x,y,w,h,a,0,2*PI);draw(c,s,l);
  }
  function dot(x,y,r,c,s,l){oval(x,y,r,r,c,s,l);}
  function ball(x,y,r,c,d){dot(x,y,r,glow(x-r*.3,y-r*.4,r*1.5,c,d));}
  function path(points,c,s,w=1){
    g.beginPath();g.moveTo(...points[0]);
    for(const a of points.slice(1)){
      if(a.length===2)g.lineTo(...a);
      else if(a.length===4)g.quadraticCurveTo(...a);
      else g.bezierCurveTo(...a);
    }
    draw(c,s,w);
  }
  const line=(points,c,w)=>path(points,null,c,w);
  function star(x,y,r,c,s,w=1,n=5,ratio=.51){
    const pts=[];
    for(let i=0;i<=n*2;i++){
      const a=i*PI/n,b=i%2?r*ratio:r;
      pts.push([x+sin(a)*b,y-cos(a)*b]);
    }
    path(pts,c,s,w);
  }
  function word(t,x,y,size,c='#ffefc6'){
    g.fillStyle=c;g.font='bold '+size+'px "Microsoft YaHei",sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y);
  }
  function pin(x,y,r=1,bright=true){
    if(bright)dot(x,y,34*r,glow(x,y,34*r,'#ffbd5cb8','#ffaf2800'));
    dot(x,y,5.7*r,'#8d5729');dot(x,y,4.9*r,bright?'#fff6b7':'#d59653');
    dot(x-1*r,y-1.4*r,2*r,'#fffde4');
  }
  function pine(x,y,k,cool=false){
    if(model('fir',x,y,152*k,cool?-1:1))return;
    group(x,y,0,k,()=>{
      oval(4,0,50,9,'#37265036');
      box(-4,-55,8,58,3,'#633c39');
      for(let i=0;i<5;i++){
        const y=-12-i*22,r=48-i*7;
        path([[-r,y],[0,y-17],[r,y],[0,y-67],[-r,y]],cool?'#28536a':'#173a47');
        for(let j=0;j<7;j++){
          const u=j/3-1,a=u*r*.88,b=y+Math.abs(u)*7,d=r*.24;
          line([[0,y-44],[a,b]],cool?'#29556a':'#114241',d*1.7);
          line([[0,y-42],[a*.75,b-11],[a,b-6]],cool?'#79a6c9':'#4a8193',d*1.5);
          line([[0,y-46],[a*.72,b-14],[a,b-10]],cool?'#d3e4fa':'#eff6ff',d*1.12);
        }
      }
    });
  }
  function house(x,y,k,green=false){
    if(model(green?'shop':'cabin',x,y,123*k))return;
    group(x,y,0,k,()=>{
      oval(0,0,80,13,'#30244955');
      box(-57,-66,114,66,3,shade(-65,68,'#461f29','#a14435','#652d29'));
      for(let i=0;i<8;i++)line([[-57,-i*7-2],[57,-i*7-2]],'#40152660',2);
      box(22,-107,13,41,1,'#833e31');box(19,-112,19,8,2,'#d9e7ff');
      path([[-70,-60],[0,-129],[70,-60]],green?'#14515a':'#903c33');
      line([[-67,-58],[0,-123],[67,-58]],'#532931',12);
      line([[-70,-66],[0,-130],[70,-66]],'#9eb3dd',17);
      line([[-71,-70],[-42,-98],[0,-135],[38,-102],[71,-70]],'#faf4ed',12);
      for(const xx of [-36,36,0]){
        const yy=xx?-31:-83;
        dot(xx,yy,42,glow(xx,yy,42,'#ff9d39ab','#ff883500'));
        box(xx-11,yy-13,22,26,2,shade(yy-13,27,'#ffae3d','#fff8b5'),'#713628',3);
        line([[xx-12,yy],[xx+12,yy]],'#995024',2);
        line([[xx,yy-12],[xx,yy+12]],'#995024',2);
        box(xx-15,yy+12,30,5,2,'#e7edff');
      }
      box(-12,-41,24,43,5,'#163c40','#552221',4);
      ball(6,-18,2.5,'#fff89e','#ff9228');
      for(let i=-5;i<=5;i++)pin(12*i,-55-.95*i*i,.49);
      box(-61,-3,122,7,3,'#f9e9e3');
    });
  }
  function hamlet(night){
    box(0,0,800,500,0,night?shade(0,265,'#1c285a','#586da4','#ffc0a0'):shade(0,200,'#657ec4','#fecfb7','#ffe3be'));
    for(let i=0;i<85;i++)dot(rnd()*800,rnd()*125,rnd()*1.7,'#fffad7a8');
    dot(587,68,92,glow(587,68,92,'#ffffce81','#ffe4c300'));dot(587,68,24,'#fff4d0');
    for(let j=0;j<2;j++)for(let i=-1;i<10;i++){
      const x=142*i+j*67,y=8+80*rnd()+j*28;
      path([[x-166,199],[x-61,y+46],[x,y],[x+24,y+30],[x+39,y+33],[x+144,199]],j?'#6a7ead':'#98aed1');
      path([[x-61,y+46],[x,y],[x+24,y+30],[x+39,y+33],[x+61,y+68],[x+16,y+38],[x+8,y+40],[x-6,y+17],[x-21,y+36]],'#e8e8ff');
    }
    box(0,160,800,340,0,shade(160,350,'#b0bfe2','#e8ebff','#b4cde6'));
    for(let i=0;i<36;i++)pine(25*i,148+rnd()*36,.27+.44*rnd(),true);
    for(let j=0;j<10;j++)house(j*92+12,170+rnd()*29,.45+.21*rnd(),j%2);
    path([[0,196],[152,163,307,198],[590,220,800,174],[800,500],[0,500]],
      night?shade(190,310,'#a9bae6','#7d96c1','#c9d5f1'):shade(190,310,'#f3effc','#c6d9fa','#fff5f0'));
    for(let j=0;j<230;j++)oval(800*rnd(),198+rnd()*303,rnd()*5,.6+rnd(),'#fff8f995');
  }
  function traveller(x,y,seat,k=1,turn=1,pace=0){
    if(model('look'+looks[seat],x,y-Math.abs(pace)*k,131*k,turn<0?-1:1))return;
    group(x,y,0,k,()=>{
      const red=!seat,wool=red?'#b72929':'#13564a',rib=red?'#7b1421':'#123b36',edge=red?'#fc7951':'#68b57c';
      oval(0,0,36,8,'#29345d44');
      for(const s of [-1,1]){
        const yy=-6+s*pace;
        box(s*11-7,yy-19,14,23,6,'#492d2f');
        box(s*11-9,yy-6,19,11,5,'#6b3930','#3f2630',2);
        line([[s*11-6,yy-7],[s*11+6,yy-7]],'#ecd9ab',3);
        line([[s*14,-45],[s*29,-38-s*turn*10]],'#a67147',17);
        ball(s*32,-38-s*turn*10,10,edge,rib);
      }
      box(-21,-57,42,40,12,shade(-57,44,'#9b5833','#f0c48c','#9a5635'),'#73402d',2);
      line([[0,-41],[0,-19]],'#fff3c5',2);
      for(let j=0;j<3;j++)dot(4,-37+7*j,2,'#72331e');
      box(-27,-60,54,17,7,wool,rib,2);
      box(-16,-51,10,24,4,wool,rib,1);
      for(let j=-1;j<=1;j++)line([[-16,-36+j*4],[-7,-36+j*4]],'#ffd691',2);
      ball(0,-70,26,'#ffdfab','#8e422f');
      oval(turn*3,-68,23,18,shade(-87,37,'#de8c5d','#ffdeb5'));
      for(const s of [-1,1]){
        dot(turn*5+s*9,-68,2.7,'#371b25');oval(turn*5+s*14,-62,4,2,'#ed9778');
      }
      line([[turn*5-3,-61],[turn*5,-58,turn*5+3,-61]],'#773021',1.8);
      ball(0,-86,26,edge,rib);
      box(-30,-88,60,13,6,shade(-88,14,edge,wool,rib),rib,1.5);
      for(let j=-6;j<=6;j++)line([[j*4,-86],[j*4,-78]],'#ffdfab55',2);
      for(let j=-2;j<=2;j++)line([[j*9-4,-99],[j*9,-94],[j*9+4,-99]],'#ffe1b5',2.5);
      ball(1,-115,10,'#fffadd','#dba77b');
    });
  }
  function flakes(t){
    for(let i=0;i<95;i++){
      const x=(i*153.271+9*sin(i+t*.56))%816,y=(i*i*19.85+t*(12+i%18))%515;
      dot(x,y,.6+i%6*.36,'#fffbf2ac');
    }
  }
  g.lineCap='round';g.lineJoin='round';
  return {g,model,rnd,group,shade,glow,shadow,flat,box,oval,dot,ball,path,line,star,word,pin,pine,house,hamlet,traveller,flakes};
}
