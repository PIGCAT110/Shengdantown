import {gaps,treats,marks,shapes,hint} from './rules.js';

const colors=['#b83730','#206558','#d69020'],gold='#ffdb87',paper='#fff4d6',ink='#472a2c';
const pad=n=>[168,323,478,633][n];
export function evening(b){
  const {hamlet,pine,line,pin,box,shade,star}=b;
  hamlet(true);
  for(const s of [-1,1])pine(400+326*s,294,1.58);
  line([[0,12],[400,125,800,12]],'#163a39',6);
  for(let i=0;i<17;i++)pin(i*50,13+226*i/16*(1-i/16),1.46);
  star(400,101,22,gold,'#a7632e',3);
  box(37,348,726,115,28,shade(349,117,'#356863','#143737'),'#71432c',7);
  box(48,359,704,93,21,null,gold,2);
}
function drum(b,x,y,bell,lit,label){
  const {group,box,oval,ball,line,word,glow,dot,path,shade}=b;
  group(x,y,0,1,()=>{
    oval(0,47,60,9,'#2c16394d');
    if(lit)dot(0,-10,106,glow(0,-10,106,'#ffe871ed','#ffd06400'));
    if(bell){
      ball(0,37,15,gold,'#923723');
      oval(0,-45,10,17,null,'#ffbd49',8);
      path([[-53,28],[-22,8],[-47,-35,0,-43],[43,-37,29,13,53,28],[-53,28]],
        shade(-42,80,'#fce195','#da7725','#ffc440'),'#793515',4);
      box(-56,19,112,17,9,gold,'#7a3619',3);
      line([[-21,-14],[-18,-25,-8,-28]],paper,6);
    }else{
      box(-53,-29,106,68,14,shade(-28,70,'#742635','#c93c2c','#822236'),ink,3);
      for(let j=-2;j<2;j++)line([[j*24,-19],[j*24+12,28],[j*24+24,-19]],gold,4);
      box(-56,27,112,13,6,gold,ink,2);
      oval(0,-28,56,18,paper,'#883520',5);
      oval(0,-27,47,12,lit?'#ffe894':'#e6b272');
    }
    if(label)word(label,0,78,25,ink);
  });
}
export function rhythm(b,r,a,t,i){
  const {box,word,traveller,flakes,dot}=b,show=r.beats.length===2;
  traveller(97,253,0,1.22,1);traveller(703,253,1,1.22,-1);
  box(189,136,422,48,22,'#173d40df',gold,2);
  word(r.id?(r.count?'乙':'甲')+' 座领鼓　·　'+(r.count?'甲':'乙')+' 座接铃':'四 拍 小 夜 曲',400,161,24);
  for(let n=0;n<4;n++){
    const x=pad(n),on=a.pulse===n,hit=r.echo.includes(n),want=r.beats.includes(n);
    drum(b,x,283-(on?7:0),show,hit||want&&(!show||on));
    const c=hit?'#80e7c2':want?gold:'#faf4dd';
    dot(x,405,32,on?gold:'#123536',c,on?7:2);
    word(hit?'✓':n+1,x,406,29,on?ink:c);
    if(want&&!hit)b.star(x,208,15,gold,'#a34e29',2);
  }
  flakes(t);
}
function sugar(b,x,y,n,r,c){
  if(n===0)b.dot(x,y,r,c);
  else if(n===1)b.star(x,y,r*1.18,c,null,0,5,.58);
  else b.group(x,y,0,r/20,()=>b.path([[0,20],[-44,-9,-10,-29,0,-12],[10,-29,44,-9,0,20]],c));
}
export function cups(b,r,a,t){
  const {box,word,oval,group,shade,line,flakes,traveller}=b;
  for(const s of [-1,1])traveller(400+300*s,284,+(s>0),1.19,-s);
  box(195,133,410,54,22,'#682a30',gold,2);
  word('今 晚 的 三 杯 热 可 可',400,161,24);
  box(115,310,570,32,10,shade(312,32,'#d0914d','#7e3d29'),ink,3);
  for(const [n,k] of r.order.entries()){
    const x=222+178*n,ok=n<r.count,ready=ok||n===r.count&&r.cup!==null;
    group(x,264,0,1,()=>{
      if(n===r.count)b.dot(0,-1,94,b.glow(0,0,94,'#fff0a4','#ffcc4100'));
      oval(0,46,74,10,'#481e2766');
      oval(50,0,24,24,null,ready?colors[k]:'#eee2cc',15);
      box(-55,-37,110,83,24,ready?colors[k]:'#fff8ed',ink,3);
      oval(0,-33,54,15,ready?'#693522':'#d4b994',paper,6);
      sugar(b,0,10,k,19,ready?paper:colors[k]);
      if(ok){
        sugar(b,0,-41,k,19,'#fff9dc');
        for(let j=-1;j<=1;j++)line([[j*19,-57],[j*19+10*Math.sin(3*t+j),-69],[j*20,-81]],'#fffcdeaa',5);
      }
    });
    word((ok?'✓  ':'')+marks[k]+' '+shapes[k],x,408,25,n===r.count?gold:paper);
  }
  flakes(t);
}
const center=n=>[166+156*(n%4),115+133*Math.floor(n/4)];
export function tiles(b,r){
  const {box,word,line,dot,star}=b;
  box(0,0,800,500,25,'#123e39');
  box(18,18,764,464,23,null,gold,2);
  for(const [n,k] of r.tiles.entries()){
    const [x,y]=center(n),pick=n===r.first;
    if(k===null){dot(x,y,8,'#488074');continue;}
    box(x-64,y-49,128,108,15,'#8a4829');
    box(x-64,y-55,128,106,15,pick?gold:paper,pick?'#fffce7':'#dcad70',pick?7:3);
    const c=colors[k%3];
    if(k===1)star(x,y-16,26,c);
    else if(k===5)sugar(b,x,y-17,2,25,c);
    else if(k===0)b.group(x,y-13,0,.44,()=>drum(b,0,0,true,false));
    else if(k===2)for(let j=0;j<6;j++)b.group(x,y-15,Math.PI*j/3,1,()=>line([[0,0],[0,-23]],'#408799',6));
    else if(k===3)b.group(x,y+10,0,.41,()=>b.pine(0,0,1));
    else {b.ball(x-12,y-8,14,'#ff9364','#9f231d');b.ball(x+11,y-15,16,'#ffae68','#ac2626');b.oval(x-9,y-31,16,7,'#33754c');}
    word(treats[k],x,y+28,22,ink);
  }
  if(r.path)line(r.path.map(([x,y])=>[Math.min(773,Math.max(27,166+x*156)),Math.min(470,Math.max(30,115+y*133))]),gold,7);
}
export function roofs(b,r,a,t){
  const {line,word,box,traveller,star,flakes}=b;
  const elapsed=Math.max(0,t-(a.jumpAt??-5)),u=Math.min(1,elapsed/.67);
  const landing=u<1&&!r.fallen&&r.step>0,fall=u<1&&r.fallen;
  const gap=gaps[r.step]??0,last=gaps[r.step-1]??0;
  const scroll=landing?Math.max(0,(u-.63)/.37):0;
  const offset=landing?last*154*(1-scroll):0;
  const x0=146+offset,x1=x0+gap*154;
  for(const x of [...(landing?[146-154*last*scroll]:[]),x0,...(gap?[x1]:[])]){
    b.house(x,435,1.12,true);
    box(x-64,263,128,20,10,'#fcf9ee','#7992b8',3);
  }
  for(let i=1;i<=3;i++){
    const x=x0+i*154;
    if(i===gap)star(x,223,31,gold,'#9a5028',3);
    else b.dot(x,257,7,'#424469');
    box(x-49,379,98,50,15,i===gap?gold:'#153e3a',gold,2);
    word(i+' 格',x,405,24,i===gap?ink:paper);
  }
  const w=Math.min(1,u/.69),flight=4*w*(1-w);
  const x=landing?x0+154*last*(w-1):fall?x0+154*r.attempt*w:x0;
  traveller(x,263-((landing||fall)?flight*100:0)+(fall?Math.max(0,u-.51)*720:0),
    landing?r.last:r.turn,1.07,1,landing||fall?9:0);
  if(!gap)word('安全到家',448,239,38,ink);
  flakes(t);
}
export function stallHit(k,x,y){
  if(k==='match')for(let n=0;n<12;n++){
    const [u,v]=center(n);if(Math.abs(x-u)<65&&Math.abs(y-v)<55)return n;
  }
  if(k==='roof')for(let n=1;n<=3;n++)if(Math.abs(x-(146+n*154))<72)return n;
}
export function fairPanel(btn,row,seat){
  return {
    stage(r,i){
      const lead=i===r.count,ready=r.beats.length===2,go=lead?!ready:ready;
      const needed=r.beats[r.echo.length],digit=(needed??0)+1;
      return [seat(i)+'座 · '+(lead?'打鼓':'接铃'),lead?'在四拍里选两处鼓点。铃声追上两拍就换手。':'跟着金色光圈，按从左到右的顺序敲带星的铃。',
        row(...[0,1,2,3].map(n=>btn('beat',(lead?'鼓 ':'铃 ')+(n+1),n,r.beats.includes(n),!go||(lead?r.beats:r.echo).includes(n))))+
        row(btn('wide',r.wide?'已开宽拍 · 不限时':'宽拍辅助','',false,r.wide)),
        !go?(lead?'等同伴接铃，星星下会打勾。':'等同伴选好两个鼓点。'):lead?'再选 '+(2-r.beats.length)+' 个不同的鼓点。':
        (r.miss?'错过了，接着来。':'')+(r.wide?'直接敲第 '+digit+' 只铃。':'光圈到 '+digit+' 时接铃。')];
    },
    cocoa(r,i){
      const k=r.order[r.count],go=i?r.cup!==null:r.cup===null;
      return [seat(i)+'座 · '+(i?'接棉花糖':'排杯子'),i?'照着杯上的花纹接糖，配错了再挑。':'从左往右，看托盘上的形状选杯子。',
        row(...shapes.map((name,n)=>btn(i?'sweet':'cup',marks[n]+' '+name,n,false,!go)))+
        (!i&&!r.count&&r.cup===null?row(btn('rotate','换一组杯色')):'')+row(btn('help','按图案帮我配',k,false,!go)),
        go?(r.miss?'再试一次。':'')+'第 '+(r.count+1)+' 杯是 '+marks[k]+' '+shapes[k]+'。':i?'等甲座排好杯子。':'等乙座放上棉花糖。'];
    },
    match(r,i){
      const pick=hint(r.tiles);
      return ['集市连连看','两人可以各点一格。相同图案之间最多拐两次，可从外圈绕行。',
        '<div class="tileKeys">'+r.tiles.map((k,n)=>btn('tile',k==null?'·':treats[k],n,n===r.first,k==null)).join('')+'</div>'+
          row(btn('hint','看一对',pick?.join('-')??'')),
        (r.miss?'这两格连不上。':'')+(r.first!=null?seat(r.by)+'座选了「'+treats[r.tiles[r.first]]+'」。':'连成两对送冬青花环。')];
    },
    roof(r,i){
      const go=r.turn===i;
      return ['屋顶跳一跳','从左边屋顶跳到星星下。落稳就换手，掉下只退到刚才的屋顶。',
        row(...[1,2,3].map(n=>btn('jump','跳 '+n+' 格',n,false,!go)))+(go?'':row(btn('baton','替同伴接棒'))),
        (r.fallen?'落空了，再试一次。':'')+(go?'轮到你了，看星星落在哪一格。':'轮到同伴了。')];
    }
  };
}
