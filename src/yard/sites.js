import {plots,roads,routes,discs,boxDistance,move} from '../world.js';
import {collision,places} from '../corner/score.js';

// Local +Z is the front. A quarter turn around Y takes it towards +X.
export const types={
  shop:{name:'姜饼店',category:'商铺',w:8,d:6,h:6.1,door:true,joint:true},
  stage:{name:'乐台',category:'欢乐',w:6,d:4,h:4.2,door:true,joint:true,fair:true},
  cocoa:{name:'可可亭',category:'温暖',w:5,d:4,h:4.3,door:true,joint:true,fair:true},
  hearth:{name:'壁炉',category:'家具',w:1.5,d:1.5,h:2,fair:true},
  lounger:{name:'双人躺椅',category:'家具',w:2.5,d:2,h:1.3,fair:true},
  wreath:{name:'冬青花环',category:'集市',w:1.5,d:1,h:1.8,fair:true,prize:true},
  fox:{name:'雪狐摆件',category:'集市',w:1.5,d:1.5,h:1.1,fair:true,prize:true},
  cabin:{name:'尖顶小屋',category:'住宅',w:6,d:5,h:5.6,door:true},
  fir:{name:'雪松',category:'树木',w:2.5,d:2.5,h:4.9},
  lamp:{name:'暖灯',category:'路灯',w:1,d:1,h:2.76},
  stand:{name:'热饮摊',category:'摊位',w:3.5,d:2.5,h:3.02,door:true},
  bench:{name:'绿长椅',category:'家具',w:2.5,d:1,h:1.1},
  den:{name:'小猫窝',category:'家具',w:1.5,d:1.5,h:1.1},
  gifts:{name:'礼物堆',category:'节庆',w:1.5,d:1,h:1.06},
  avenue:{name:'双头路灯',category:'灯饰',w:2,d:1,h:3.33,decor:true},
  festoon:{name:'星光灯条',category:'灯饰',w:4.5,d:1,h:3.28,decor:true,span:true},
  rainbow:{name:'彩球灯条',category:'灯饰',w:4.5,d:1,h:3.28,decor:true,span:true},
  lantern:{name:'雪地提灯',category:'灯饰',w:1,d:1,h:1.25,decor:true},
  starTree:{name:'星灯树',category:'灯饰',w:2.5,d:2.5,h:4.14,decor:true},
  roses:{name:'玫瑰花丛',category:'花木',w:2,d:1.5,h:1.02,decor:true},
  snowdrop:{name:'铃兰花丛',category:'花木',w:1.5,d:1,h:.81,decor:true},
  planter:{name:'木箱花坛',category:'花木',w:2.5,d:1,h:1.14,decor:true},
  holly:{name:'冬青灌木',category:'花木',w:2,d:1.5,h:1.26,decor:true},
  birch:{name:'白桦树',category:'花木',w:2.5,d:2,h:4.9,decor:true},
  snowman:{name:'围巾雪人',category:'玩雪',w:2,d:1.5,h:2.34,decor:true},
  bunny:{name:'雪兔',category:'玩雪',w:1.5,d:1,h:1.27,decor:true},
  sled:{name:'红雪橇',category:'玩雪',w:2.5,d:1.5,h:1.04,decor:true},
  igloo:{name:'雪球堡',category:'玩雪',w:3,d:3,h:1.92,decor:true},
  mailbox:{name:'红邮筒',category:'街具',w:1,d:1,h:1.79,decor:true},
  fence:{name:'白栅栏',category:'街具',w:2.5,d:.5,h:1.13,decor:true},
  signpost:{name:'木路牌',category:'街具',w:2,d:1,h:2.4,decor:true},
  birdhouse:{name:'喂鸟屋',category:'街具',w:1.5,d:1,h:2.26,decor:true},
};
export const lands=[
  {name:'西花园',x:-35,z:33},
  {name:'林边巷',x:-26,z:-42},
  {name:'东商街',x:32,z:39}
];
export const sides=['南','东','北','西'];
export const snap=v=>Math.round(v*2)/2;
export const solid=o=>!o.packed;
export const at=o=>({x:o.x,z:o.z,r:o.r});
export const same=(a,b)=>a.x===b.x&&a.z===b.z&&a.r===b.r;
export const valid=o=>o&&[o.x,o.z].every(n=>Number.isFinite(n)&&Math.abs(n)<=150&&n===snap(n))&&[0,1,2,3].includes(o.r);
export function bounds(o){
  const {w,d}=types[o.kind];
  return {kind:'built',x:o.x,z:o.z,w:o.r%2?d:w,d:o.r%2?w:d};
}
export function local(o,u,v){
  const x=[u,v,-u,-v][o.r],z=[v,-u,-v,u][o.r];
  return {x:o.x+x,z:o.z+z};
}
// Reserve the full span for building, leave the middle clear for walkers.
export function footings(o){
  if(!types[o.kind].span)return [bounds(o)];
  return [-2,2].map(u=>({kind:'built',...local(o,u,0),w:.38,d:.38}));
}
export const front=(o,gap=1.5)=>local(o,0,types[o.kind].d/2+gap);
export const anchors=o=>[...o.hooks||[]].map(h=>({...local(o,h.u,h.v),y:h.y}));
const overlap=(a,b,margin=0)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+margin&&Math.abs(a.z-b.z)<(a.d+b.d)/2+margin;
export function plot(box){
  return plots.findIndex(([x,z,w,d])=>Math.abs(box.x-x)<=.5*(w-box.w)&&Math.abs(box.z-z)<=.5*(d-box.d));
}
export function crosses(b,path,r){
  // A segment intersects the expanded footprint if its clipped interval is not empty.
  for(let i=1;i<path.length;i++){
    let a=0,c=1;
    for(const [k,center,half] of [[0,b.x,b.w/2+r],[1,b.z,b.d/2+r]]){
      const v=path[i-1][k]-center,step=path[i][k]-path[i-1][k];
      if(!step){if(Math.abs(v)<half)continue;a=2;break;}
      const x=(-half-v)/step,y=(half-v)/step;
      a=Math.max(a,Math.min(x,y));c=Math.min(c,Math.max(x,y));
    }
    if(a<=c)return true;
  }
  return false;
}
const protects=[
  [{x:0,z:120,w:34,d:16},'这里挡住了去车站的路'],
  [{x:22,z:123,w:16,d:13},'请留出站台和铜铃的位置'],
  [{x:0,z:-127,w:24,d:42},'北桥两头都要留出通道'],
  [{x:81,z:85,w:15,d:17},'请给溪桥的桥头让路'],
  [{x:60,z:-48,w:52,d:40},'留出冰面和上下岸的地方'],
  [{x:-14,z:-37,w:13,d:16},'钟楼的绳下要留空'],
  [{x:-46,z:-33,w:32,d:46},'这里是双板雪坡，请往东挪']
];
function reserved(b){
  for(const [area,why] of protects)if(overlap(b,area))return why;
  if(Math.hypot(Math.abs(b.x)+b.w/2,Math.abs(b.z)+b.d/2)>128)return '请给环镇列车留出铁轨';
  if(boxDistance(0,0,b)<8)return '星光树的树根和灯绳需要留空';
  if(roads.some(([w,line])=>crosses(b,line,w/2))||routes.slice(0,4).some(t=>crosses(b,t.points,1.25)))return '别挡住街道和步行路线';
  if(plot(b)<0)return '请把整个底座移进金线内';
  if(places.some(p=>boxDistance(p.x,p.z,b)<1.7))return '这里要留给旅客落脚';
  if(collision.some(q=>overlap(q,b,q.kind==='fir'?1.35:.48))||discs.some(q=>boxDistance(q.x,q.z,b)<q.r+.6))return '碰到原有的房屋或树了';
  return '';
}
// Conservative 1 m four-neighbour flood. With 0.66 m clearance at the
// endpoints the entire 1 m segment clears a walker of radius 0.32 m.
const W=185,H=220,X=92,Z=90,S=W*H;
const index=(x,z)=>Math.round(x)+X+W*(Math.round(z)+Z);
const queue=new Int32Array(S);
function stamp(grid,b){
  for(let z=Math.max(1,Math.ceil(b.z-b.d/2+Z-.66));z<=Math.min(H-2,b.z+b.d/2+Z+.66);z++){
    const first=Math.max(1,Math.ceil(b.x-b.w/2+X-.66));
    const last=Math.min(W-2,Math.floor(b.x+b.w/2+X+.66));
    if(first<=last)grid.fill(1,z*W+first,z*W+last+1);
  }
}
let land;
export const goals=[
  ['车站',0,116],['温暖',-66,88],['欢乐',60,-30],
  ['星光',0,12],['钟楼',-12,-24],['主街',0,43]
];
// The gap beside the platform fir is narrower than one grid cell.
// Use the actual swept capsule along both approaches up to the station.
export function approaches(objects){
  const walls=collision.concat(objects.filter(solid).flatMap(footings));
  return [[20.35,124.35],[22.72,125.59]].every(([x,z])=>{
    const p={x,z};
    return [[17.5,122],[17.5,118],[18.5,117],[18.5,115],[14,115],[0,116]]
      .every(([a,b])=>!move(p,a-p.x,b-p.z,false,walls));
  });
}
let platformClear;
function base(){
  if(land)return land;
  land=new Uint8Array(S);
  for(let i=0;i<S;i++){
    const x=i%W,z=Math.floor(i/W);
    if(x===0||x===W-1||!z||z===H-1||Math.hypot(x-X,z-Z)>128)land[i]=1;
  }
  for(const o of collision)stamp(land,o);
  for(const {x,z,r} of discs)stamp(land,{x,z,w:r*2,d:r*2});
  return land;
}
const dirs=[1,-1,W,-W];
export function paths(objects,extra=[]){
  const grid=base().slice(),targets=goals.concat(extra);
  for(const o of objects)if(solid(o)){
    for(const b of footings(o))stamp(grid,b);
    if(types[o.kind].door){const f=front(o);targets.push([o.id||'预览入口',f.x,f.z]);}
  }
  const start=index(0,116);
  let read=0,count=0;
  if(!grid[start]){queue[count++]=start;grid[start]=2;}
  while(read<count){
    const current=queue[read++];
    for(let k=0;k<4;k++){
      const at=current+dirs[k];
      if(!grid[at]){queue[count++]=at;grid[at]=2;}
    }
  }
  const missing=targets.filter(([,x,z])=>grid[index(x,z)]!==2).map(t=>t[0]);
  if(!(platformClear??=approaches([]))||objects.some(o=>solid(o)&&o.z>103)&&!approaches(objects))missing.push('站台');
  return {missing,count,targets};
}
export function occupied(b,people){
  return people.some(p=>p&&boxDistance(p.x,p.z,b)<.85);
}
export function assess(objects,o,people=[]){
  if(!o||!Object.hasOwn(types,o.kind)||!valid(o))return '请选择半米格点与正确朝向';
  const rest=objects.filter(q=>q.id!==o.id&&solid(q));
  if(!o.packed){
    const b=bounds(o),why=reserved(b);
    if(why)return why;
    for(const q of rest){
      if(overlap(b,bounds(q),.4))return '与「'+types[q.kind].name+'」重叠，挪开一点';
    }
    if(occupied(b,people))return '旅客站在这里，请稍微让一让';
    rest.push(o);
    for(const house of rest)if(types[house.kind].door){
      const f=front(house,.94),porch={...f,w:house.r%2?1.88:2,d:house.r%2?2:1.88};
      if(rest.some(q=>q!==house&&overlap(porch,bounds(q),.26))||
        collision.some(q=>overlap(porch,q,.3))||discs.some(q=>boxDistance(q.x,q.z,porch)<q.r+.3))
        return '请给「'+types[house.kind].name+'」的门口留条路';
    }
  }
  return paths(rest).missing.length?'这里会切断入口与街道的连接':'';
}
export function tour(objects,id,seat){
  const target=objects.find(o=>o.id===id&&!o.packed);
  if(!target)return null;
  const list=objects.filter(solid).flatMap(footings).concat(collision);
  const main=types[target.kind].door;
  for(const gap of (main?[6,5,4,3,2,1.5]:[3.6,2.5,1.5]))for(const offset of [seat?.82:-.82,0]){
    const p=local(target,offset,types[target.kind].d/2+gap);
    if(list.some(b=>boxDistance(p.x,p.z,b)<.5)||discs.some(d=>Math.hypot(p.x-d.x,p.z-d.z)<d.r+.5))continue;
    if(p.x< -30&&p.z< -10&&p.z> -56)continue;
    if(list.some(b=>Math.abs(b.x-target.x)+Math.abs(b.z-target.z)>.01&&crosses(b,[[target.x,target.z],[p.x,p.z]],.32)))continue;
    return {...p,place:5,face:Math.atan2(target.x-p.x,p.z-target.z)};
  }
  return null;
}
export function nearby(objects,o){
  return objects.filter(q=>q.id!==o.id&&!q.packed&&boxDistance(q.x,q.z,bounds(o))<4).map(q=>types[q.kind].name);
}

// Flood out from a tracked landmark using the same footprints as placement.
// Walkers only read the next few metres, so straying never steers an avatar.
export function trailTo(items,goal){
  const blocked=base().slice(),cost=new Uint16Array(S);
  for(const item of items)if(solid(item))for(const b of footings(item))stamp(blocked,b);
  const station=goal.z>119;
  function near(x,z,grid,free){
    x=Math.round(x);z=Math.round(z);
    let pick=-1,min=100;
    for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){
      const xx=x+a,zz=z+b,d=a*a+b*b;
      if(d>=min||Math.abs(xx)>=X||zz<=-Z||zz>=H-Z-1)continue;
      const p=index(xx,zz);
      if(free(grid[p])){min=d;pick=p;}
    }
    return pick;
  }
  const start=near(station?14:goal.x,station?115:goal.z,blocked,v=>!v);
  if(start<0)return ()=>[];
  queue[0]=start;cost[start]=1;
  let n=1;
  for(let j=0;j<n;j++){
    const at=queue[j];
    for(const d of dirs){
      const p=at+d;
      if(!blocked[p]&&!cost[p]){cost[p]=cost[at]+1;queue[n++]=p;}
    }
  }
  const platform=[[17.5,122],[17.5,118],[18.5,117],[18.5,115],[14,115]];
  return ({x,z})=>{
    let extra=[],path=[];
    if(z>115&&x>15&&x<30){
      if(station)return [[goal.x,goal.z]];
      let a=0;
      while(a<4&&z<platform[a][1]+.25)a++;
      extra=platform.slice(a);x=14;z=115;
    }
    let p=near(x,z,cost,Boolean);
    if(p<0)return [];
    for(let k=0;k<40;k++){
      path.push([p%W-X,Math.floor(p/W)-Z]);
      if(p===start){
        if(station)path.push(...platform.slice().reverse());
        path.push([goal.x,goal.z]);break;
      }
      const d=dirs.find(d=>cost[p+d]===cost[p]-1);
      if(!d)break;p+=d;
    }
    return extra.concat(path);
  };
}
