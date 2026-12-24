import {$,photoName} from '../memories/book.js';

const ink='#224842',red='#a34032',gold='#b38b50';
function rule(g,x,y,x1,y1,color=gold,width=2){
  g.strokeStyle=color;g.lineWidth=width;
  g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke();
}
function flake(g,x,y,r,color){
  g.save();g.translate(x,y);g.lineCap='round';
  for(let k=0;k<6;k++){
    g.rotate(Math.PI/3);rule(g,0,0,0,r,color,4);
    for(const s of [-1,1])rule(g,0,r*.55,s*r*.21,r*.77,color,4);
  }
  g.restore();
}
function stamp(g){
  g.save();g.translate(1445,1147);g.rotate(-.19);
  g.strokeStyle=red;g.fillStyle=red;
  for(const r of [98,91,66]){
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.lineWidth=r===91?2:4;g.stroke();
  }
  g.textAlign='center';g.font='bold 21px Georgia';g.fillText('12  •  24',0,43);
  flake(g,0,-13,29,red);
  g.font='bold 16px Georgia';
  for(const [k,char] of [...'CEDAR   RAILWAY'].entries()){
    g.save();g.rotate((k-7)*.181);g.fillText(char,0,-73);g.restore();
  }
  for(const x of [-77,77])flake(g,x,10,7,red);
  g.fillText('N O Ë L',0,84);
  g.restore();
}
// Input is a bare render or an album photograph, never the game state.
export function printCard(source,title,bells,names){
  const page=document.createElement('canvas');
  page.width=1650;page.height=1320;
  const g=page.getContext('2d',{alpha:false});
  const ivory=g.createLinearGradient(0,0,1420,1320);
  ivory.addColorStop(0,'#fff7df');ivory.addColorStop(.5,'#f9ecd1');ivory.addColorStop(1,'#f3e0b9');
  g.fillStyle=ivory;g.fillRect(0,0,1650,1320);
  for(let x=-1320;x<1650;x+=6)rule(g,x,1320,x+1320,0,'#936b3511',1);
  for(const n of [27,37]){
    g.strokeStyle=n===27?ink:gold;g.lineWidth=n===27?5:2;
    g.strokeRect(n,n,1650-2*n,1320-2*n);
  }
  const w=source.naturalWidth||source.width,h=source.naturalHeight||source.height;
  const scale=Math.min(1500/w,1000/h),dw=w*scale,dh=h*scale;
  g.fillStyle='#14293b';g.fillRect(75,75,1500,1000);
  g.imageSmoothingQuality='high';g.drawImage(source,825-dw/2,575-dh/2,dw,dh);
  g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(66,66,1518,1018);
  g.fillStyle=ink;g.font='bold 76px "STZhongsong",SimSun,serif';
  g.fillText(title,88,1184,758);
  g.font='34px "Microsoft YaHei",sans-serif';g.fillStyle=red;
  g.fillText(names?names.join('  ×  ')+'　·　平安夜':'两个人的水晶球　·　平安夜',92,1248,776);
  g.textAlign='center';g.fillStyle=ink;g.font='bold 25px Georgia';
  g.fillText('C H R I S T M A S    E V E',1092,1143);
  for(let k=0;k<5;k++)rule(g,897,1175+k*14,1287,1175+k*14,'#b38b50bc',1.6);
  for(const [k,{bell,seat}] of bells.entries()){
    const x=940+k*55+(k>=3?29:0),y=1231-[0,1,2,4][bell]*7;
    const color=seat?ink:red;
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,12,8,-.39,0,Math.PI*2);g.fill();
    rule(g,x+10,y,x+10,y-44,color,3);
  }
  stamp(g);
  return page;
}

export function postcards(parent,box){
  document.body.insertAdjacentHTML('beforeend',
    '<dialog id="cardDesk" class="winterPaper" aria-label="明信片预览">'+
    '<header>明信片预览<button aria-label="合上明信片">×</button></header>'+
    '<div id="paperPreview"><img alt="即将保存的明信片" hidden><p role="status"></p></div>'+
    '<section><select id="coverChoice" aria-label="选择封面"></select>'+
    '<label><input type="checkbox" id="printNames">印上两人昵称</label></section>'+
    '<footer><small>只保存这张图，不含私信和车票。</small><button id="exportCard" disabled>保存 PNG</button></footer></dialog>');
  const dialog=$('cardDesk'),image=dialog.querySelector('img'),status=dialog.querySelector('p');
  const select=$('coverChoice'),check=$('printNames'),save=$('exportCard');
  let serial=0,proof,title,photos,local,bells,names,globe;
  function reset(){
    save.disabled=image.hidden=true;
    image.removeAttribute('src');
    if(proof)URL.revokeObjectURL(proof);
    proof=null;
  }
  async function preview(){
    const turn=++serial,option=select.value,withNames=check.checked;
    reset();status.textContent='正在冲印…';
    let temp=null;
    try{
      let src;
      if(option==='globe')src=await (globe??=box.cover());
      else{
        const url=option.startsWith('train')?
          (temp=URL.createObjectURL(local[+option.slice(5)].blob)):
          await parent.fetchPhoto(photos[+option].id);
        if(!url)throw Error('photo');
        src=new Image();src.src=url;await src.decode();
      }
      if(turn!==serial)return;
      const page=printCard(src,title,bells,withNames?names:null);
      const blob=await new Promise(resolve=>page.toBlob(resolve,'image/png'));
      if(turn!==serial)return;
      if(!blob)throw Error('print');
      proof=URL.createObjectURL(blob);image.src=proof;
      await image.decode();
      if(turn!==serial)return;
      status.textContent='';image.hidden=save.disabled=false;
    }catch{
      if(turn===serial){
        globe=null;reset();status.textContent='这张没有冲好，换张封面或重试。';
        const retry=document.createElement('button');retry.textContent='重新冲印';retry.onclick=preview;status.append(retry);
      }
    }finally{if(temp)URL.revokeObjectURL(temp);}
  }
  save.onclick=()=>{
    if(!proof||save.disabled||image.hidden)return;
    const a=document.createElement('a');a.download='平安夜明信片.png';a.href=proof;a.click();
  };
  check.onchange=select.onchange=preview;
  dialog.querySelector('header button').onclick=()=>dialog.close();
  dialog.onclose=()=>{serial++;reset();globe=local=names=photos=null;check.checked=false;};
  let page=0;
  return async state=>{
    const turn=++page;
    title=state.keepsake.title;photos=state.memories.photos;
    bells=state.notes.map(({bell,seat})=>({bell,seat}));names=state.players.map(p=>p.name);
    select.replaceChildren(new Option('完整水晶球','globe'));
    photos.forEach((o,k)=>select.add(new Option(photoName(o,k),String(k))));
    check.checked=false;dialog.showModal();preview();
    const prints=await parent.landscapes();
    if(turn!==page||!dialog.open)return;
    local=prints;
    local.forEach((o,k)=>select.add(new Option('沿途 · '+o.name,'train'+k)));
  };
}
