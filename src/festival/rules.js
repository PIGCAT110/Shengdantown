// Shared board coordinates are independent of the player's camera.
export const projects={
  bake:{title:'姜饼出炉',stamp:'温暖',reward:'姜饼店开张了',icon:'♨'},
  sled:{title:'送鞋下坡',stamp:'欢乐',reward:'冰鞋送到湖岸了',icon:'♫'},
  wire:{title:'绕树牵灯',stamp:'星光',reward:'灯线接好了',icon:'☆'},
  stage:{title:'乐台接拍',stamp:'欢乐',reward:'鼓手登台了',icon:'♫',fair:true},
  cocoa:{title:'可可亭配杯',stamp:'温暖',reward:'热可可开张了',icon:'♨',fair:true}
};
export const completed=(f,k)=>(f.completed??f.stamps).includes(k);
export const stamped=(f,k)=>f.stamps.some(n=>projects[n].stamp===projects[k].stamp);
export const venue=k=>k==='bake'?'shop':projects[k]?.fair?k:null;
export const eyes=['圆眼','眯眼','星眼'];
export const rockets=['猫爪','雪花','爱心'];
export const routes=['松枝小径','绕过雪人'];
export const dough=[[-2,1],[2,-2],[-1,-1]];
export const bends=[-1,1,-1];
export const axisMatch=r=>r.count<3&&(r.targets||dough)[r.count].every((n,i)=>n===r.axis[i]);
export const direction=n=>n<0?'左':n>0?'右':'待选';
// [east, height, south] in metres. The two brass posts flank the actual snowman.
export const hooks={
  root:{name:'树干',xyz:[0,2.36,1.1]},
  pine:{name:'西松枝',xyz:[-4.84,2.48,2.95]},
  cone:{name:'东松枝',xyz:[4.84,2.48,2.95]},
  left:{name:'西铜柱',xyz:[-1.677,1.423,8.383]},
  snow:{name:'红锅雪人',xyz:[0,.91,8.44]},
  right:{name:'东铜柱',xyz:[1.677,1.423,7.617]},
  band:{name:'鼓手灯框',xyz:[6.2,2.55,5.7]},
  join:{name:'树前',xyz:[0,1.86,5.45]}
};
export const pegs=['pine','cone','left','snow','right'];
export const sockets=r=>r.band?pegs.concat('band'):pegs;
export const own=(r,i)=>r.path.filter(a=>a.seat===i).map(a=>a.hook);
export function lineLength(list,anchors=hooks){
  let length=0,from=anchors.root.xyz;
  for(const h of list){
    const to=anchors[h].xyz;
    length+=Math.hypot(...to.map((v,k)=>v-from[k]));from=to;
  }
  return length;
}
export const shortBy=(r,i,h,anchors)=>Math.max(0,Math.ceil(lineLength([...own(r,i),h],anchors)-r.cord[i]));
export function round(kind,id){
  const task=kind==='stage'?{count:0,beats:[],echo:[],wide:false,miss:false}:
    kind==='cocoa'?{count:0,cups:[],order:[0,1,2],cup:null,miss:false}:
    kind==='bake'?{count:0,axis:[0,0],eyes:[null,null],elapsed:0}:
    kind==='sled'?{count:0,switcher:0,turn:0,slow:false,sign:false,crashes:0,crashed:false}:
    {path:[],tips:['root','root'],cord:[6,6],plug:[false,false]};
  return {kind,id,...task};
}
export function progress(r){
  if(r.kind==='stage')return '第 '+(r.count+1)+' / 2 段 · '+r.beats.length+' 鼓 '+r.echo.length+' 铃';
  if(r.kind==='cocoa')return r.count+' / 3 杯';
  if(r.kind==='bake')return r.count===3?'选糖霜眼睛':r.count+' / 3 块';
  if(r.kind==='sled')return r.count+' / '+(r.course||bends).length+' 道岔';
  return r.path.length+' 处挂点 · '+r.plug.filter(Boolean).length+' / 2 接头';
}
