// Distances follow the horizontal centre line, not the bounding rectangle.
// Local +x points to the skier's right. World forward is -Z at the start.
export const length=420,half=6.7,limit=105;
export const routes={solo:'单人计时',race:'双人竞速',pair:'双人合滑'};
export const sectors=['杉林起点','风铃山谷','云端飞桥','灯火直道'];
export const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const {sin,cos,PI}=Math;
const knots=[[0,0],[12,0],[41,.61],[84,-.7],[127,.58],[174,-.76],
  [221,.8],[257,-.35],[288,-.82],[336,.76],[376,-.49],[403,0],[450,0]];
export function heading(d){
  for(let i=1;i<knots.length;i++){
    const [a,u]=knots[i-1],[b,v]=knots[i];
    if(d<=b)return u+(v-u)*(.5-.5*cos(PI*clamp((d-a)/(b-a),0,1)));
  }
  return 0;
}
export const curvature=d=>(heading(d+.5)-heading(d-.5));
export const grade=d=>.149+.031*cos(d/23)+.026*sin(d/12);
export const height=d=>-.149*d-.713*sin(d/23)+.312*(cos(d/12)-1);
const path=[{x:0,z:0}];
for(let i=1;i<=length+50;i++){
  const a=heading(i-.5),p=path[i-1];
  path.push({x:p.x+sin(a),z:p.z-cos(a)});
}
export function point(d,lane=0,up=0){
  const i=clamp(Math.floor(d),0,path.length-2),p=path[i],q=path[i+1],a=heading(d);
  return {x:p.x+(d-i)*(q.x-p.x)+cos(a)*lane,y:height(d)+up,z:p.z+(d-i)*(q.z-p.z)+sin(a)*lane,a};
}
// Ramps run up to their lip, with either side still open for a bypass.
export const ramps=[
  {d:56,x:0,w:4.7,h:1.02},{d:152,x:-2.25,w:3.55,h:1.32},
  {d:244,x:2.25,w:3.55,h:1.46},{d:362,x:0,w:5,h:1.65}
];
export const obstacles=[
  [32,0,1.62],[60,0,3.52,'log'],[80,-3.88,1.84],[97,2.6,2.31],
  [122,-2.94,2.32],[133,3.93,1.61],[156,-2.25,3.1,'log'],[178,0,2.25],
  [204,3.27,2.52],[220,-3.25,2.4],[248,2.25,3.15,'log'],[273,-1.62,2.52],
  [296,2.94,2.34],[319,-3.61,1.92],[319,3.61,1.92],[341,0,2.05,'log'],
  [367,0,4.25,'log'],[390,0,2.05]
].map(([d,x,w,type='rock'])=>({d,x,w,type}));
export const pads=[19,70,110,165,191,231,262,285,308,332,379,403];
export const padX=3,padWidth=1.78;
export const bends=[26,62,105,150,198,239,310,356,389];
export const rampHeight=(r,d)=>r.h*clamp((d-r.d+6)/6,0,1)**1.6;
export function takeoff(d,x){
  return ramps.find(r=>d>=r.d-6&&d<=r.d&&Math.abs(x-r.x)<=r.w);
}
export function airAt(a,t){
  if(!a.flight)return 0;
  const {at,duration,h}=a.flight,u=clamp((t-at)/duration,0,1);
  return (1-u)*(h+4.905*duration*duration*u);
}
export function rider(i){
  return {d:0,x:i?2.5:-2.5,v:0,side:0,edging:0,slow:0,boost:0,brake:0,
    flight:null,ramp:-1,lane:0,jumps:0,clean:0,hits:0,pads:0,cleared:0,
    done:false,time:null,note:'',serial:0,at:-1};
}
export function clockText(s){
  if(s==null)return '未完赛';
  const n=Math.round(s*100);
  return String(Math.floor(n/6000)).padStart(2,'0')+':'+String(Math.floor(n/100)%60).padStart(2,'0')+'.'+String(n%100).padStart(2,'0');
}
