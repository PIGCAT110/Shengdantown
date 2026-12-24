import {Vector3,CatmullRomCurve3,LineCurve3} from 'three';
import {collision} from '../corner/score.js';
import {boxDistance,obstacle} from '../world.js';

const {cos,sin,hypot}=Math;
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export function fetchCurve(knots){
  const points=knots.map(([x,z])=>new Vector3(x,0,z));
  return points.length===2?new LineCurve3(...points):new CatmullRomCurve3(points,false,'catmullrom',.255);
}

// Small visibility graph around the waiting pup, the two seats and the
// station bells. Only the selected knots cross the socket.
export function fetchingPaths({actor,actors,role,seat},from,mate){
  const station=role==='corgi';
  const boxes=collision.filter(b=>boxDistance(actor.x,actor.z,b)<18);
  const avoid=actors.filter(Boolean).map(p=>({...p,r:.61}));
  if(mate)avoid.push({...mate,r:1});
  function clear(x,z){
    if(station?z<121.65:hypot(x,z)<8.76)return false;
    if(avoid.some(p=>hypot(x-p.x,z-p.z)<p.r))return false;
    return !obstacle(x,z,.322,boxes);
  }
  function edge(a,b){
    const n=Math.ceil(distance(a,b)/.114);
    for(let i=1;i<n;i++){
      const u=i/n;
      if(!clear(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u))return false;
    }
    return true;
  }
  const guides=[];
  function add(x,z){if(clear(x,z))guides.push({x,z});}
  if(station){
    add(25.035,126.063);add(24.3,126.19);add(23.245,126.15);add(21.73,126.43);
  }
  for(const p of avoid)for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    add(p.x+cos(a)*(p.r+.26),p.z+sin(a)*(p.r+.26));
  }
  function route(a,b){
    if(edge(a,b))return [[a.x,a.z],[b.x,b.z]];
    const nodes=[a,...guides,b],last=nodes.length-1;
    const dist=nodes.map(()=>Infinity),via=[],used=[];
    dist[0]=0;
    while(true){
      let best=Infinity,i=-1;
      for(let j=0;j<nodes.length;j++)if(!used[j]&&dist[j]<best){i=j;best=dist[j];}
      if(i<0)return;
      if(i===last)break;
      used[i]=true;
      for(let j=1;j<=last;j++){
        if(used[j])continue;
        const d=dist[i]+distance(nodes[i],nodes[j])+.17;
        if(d<dist[j]&&edge(nodes[i],nodes[j])){dist[j]=d;via[j]=i;}
      }
    }
    const knots=[];
    for(let i=last;i!=null;i=via[i])knots.unshift([nodes[i].x,nodes[i].z]);
    // Shorten the control handles near the narrow passage between the
    // station bells and the other seat if the first spline clips a corner.
    for(let pass=0;pass<3;pass++){
      const line=fetchCurve(knots);
      if(line.getSpacedPoints(Math.ceil(line.getLength()/.065)).every(p=>clear(p.x,p.z)))return knots;
      for(let i=knots.length-1;i>0;i--){
        const [x,z]=knots[i],[a,b]=knots[i-1];
        knots.splice(i,0,[(x+a)/2,(z+b)/2]);
      }
    }
  }
  function spot(d,side){
    const a=actor.face+side;
    return {x:actor.x+d*sin(a),z:actor.z-d*cos(a),yaw:-a};
  }
  const bias=seat?-1:1;
  if(!clear(from.x,from.z))return;
  for(const turn of [0,.31,-.31,.65,-.65]){
    const offer=spot(1.65,turn);
    if(!clear(offer.x,offer.z)||distance(from,offer)<.32)continue;
    const home=route(offer,from);
    if(!home)continue;
    for(const d of station?[3.24,2.92,3.84,4.56,2.58]:[5.83,4.69,6.83,5.19,3.73]){
      for(const side of [.216,-.216,0,.45,-.45,.72,-.72]){
        const pick=spot(d,bias*side);
        if(!clear(pick.x,pick.z)||distance(pick,from)<1.28)continue;
        // Don't throw through the chimes, a passenger or the waiting dog.
        if(!edge(spot(1.11,bias*side),pick))continue;
        const chase=route(from,pick),carry=chase&&route(pick,offer);
        if(carry)return {chase,carry,home,pickYaw:pick.yaw,offer:offer.yaw};
      }
    }
  }
}
