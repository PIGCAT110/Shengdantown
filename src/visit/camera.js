import * as T from 'three';
import {clamp,ground,scale} from '../world.js';

const rad=Math.PI/180;
const widths=[24,36,48,72,106];
export const townLevel=widths.length;
const mix=(a,b,t)=>a+(b-a)*t;
export const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
export const floorAt=(x,z)=>ground(x,z)+.058;
function blend(a,b,t){
  const v={yaw:turn(a.yaw,b.yaw,t)};
  for(const k of ['x','y','z','tilt','arm','fov','high'])v[k]=mix(a[k],b[k],t);
  if(a.high!==b.high){
    // Lift the view before extending the boom. Travel between districts
    // while high enough to see both, including when leaving the town view.
    const [lo,hi,u]=a.high<b.high?[a,b,t]:[b,a,1-t];
    const pan=T.MathUtils.smoothstep(u,.34,1);
    for(const k of ['x','y','z'])v[k]=mix(lo[k],hi[k],pan);
    v.yaw=turn(lo.yaw,hi.yaw,pan);
    v.tilt=mix(lo.tilt,hi.tilt,1-(1-u)**3);
    v.arm=Math.expm1(mix(Math.log1p(lo.arm),Math.log1p(hi.arm),u));
  }
  return v;
}

export class View {
  constructor(player,barriers){
    this.p=player;
    this.barriers=barriers;
    this.camera=new T.PerspectiveCamera(62,1,.045,2500);
    this.focus=new T.Vector3();
    this.probe=new T.Vector3();
    this.marker=new T.Vector3();
    this.mode='first';
    this.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.look={yaw:0,first:.035,follow:.205,arm:4.74};
    this.map={x:0,z:0,level:2,yaw:0};
    this.frame=null;
    this.jump=true;
    this.shoulder=0;
    this.limit=Infinity;
  }
  get high(){return this.mode==='map';}
  get whole(){return this.high&&this.map.level===townLevel;}
  get changing(){return !!this.transition;}
  get yaw(){return this.high?this.map.yaw:this.look.yaw;}
  get width(){
    const a=this.camera.aspect;
    if(this.whole)return Math.max(396,a*(innerHeight<550?364:337));
    const width=this.map.landmark&&this.map.level===2?64:widths[this.map.level];
    return width*clamp(a/.91,.64,1);
  }
  place(spot){
    this.look.yaw=spot.yaw;
    this.look.first=spot.tilt;
    this.look.follow=.205;
    this.look.arm=4.74;
    this.map={x:spot.x,z:spot.z,level:2,yaw:spot.yaw};
    this.transition=null;this.jump=true;
    this.shoulder=0;this.limit=Infinity;
  }
  ease(ms){
    this.transition=this.reduce||!this.frame ? null : {start:performance.now(),ms,from:this.frame};
    this.jump=!this.transition;
  }
  switchTo(mode){
    if(mode===this.mode)return;
    this.ease(mode==='map'||this.high?680:470);
    if(mode==='map'){
      this.map={x:this.p.x,z:this.p.z,level:2,yaw:this.look.yaw};
      if(Math.abs(this.p.x)<4&&this.p.z>112&&this.p.z<119&&Math.cos(this.look.yaw)>.94){
        this.map.z-=innerHeight<550?4.5:8.5;
      }
      // Give tall landmarks headroom without rescaling the scene.
      if(Math.cos(this.look.yaw)>.90){
        if(Math.hypot(this.p.x,this.p.z-23)<4)
          Object.assign(this.map,{x:0,z:10,yaw:.86,landmark:true});
        if(Math.hypot(this.p.x+13.67,this.p.z+36)<3)
          Object.assign(this.map,{x:-9.6,z:-42,yaw:.72,landmark:true});
      }
      this.saved=this.mode;
    }
    this.mode=mode;
  }
  rotate(deltaX,deltaY){
    if(this.high){
      if(!this.whole)this.map.yaw-=deltaX;
    }else{
      this.look.yaw-=deltaX;
      this.look[this.mode]=this.mode==='first'?clamp(this.look.first+deltaY,-1.29,1.29)
        :clamp(this.look.follow+deltaY,-.18,.98);
    }
  }
  zoom(step){
    if(this.high){
      const level=clamp(this.map.level+step,0,townLevel);
      if(level!==this.map.level){
        this.ease(level===townLevel||this.whole?510:235);
        this.map.level=level;
      }
    }else if(this.mode==='follow'){
      this.look.arm=clamp(this.look.arm+step*.32,3.5,4.8);
    }
  }
  aim(x,z){
    this.map.x=clamp(x,-145,145);this.map.z=clamp(z,-145,145);
  }
  target(){
    const {x,z}=this.p, a=this.camera.aspect;
    if(!this.high){
      const first=this.mode==='first';
      return {x,z,y:floorAt(x,z)+(first?scale.eye:1.22),yaw:this.look.yaw,tilt:this.look[this.mode],
        arm:first?0:this.look.arm,fov:first?(a<.8?72:62):(a<.8?58:54),high:0};
    }
    const m=this.map, full=this.whole;
    const tilt=(full?55:50)*rad;
    const fov=full?22:clamp(38/a,19,41);
    const arm=this.width/(2*a*Math.tan(fov*rad/2));
    return {x:full?0:m.x,z:full?30:m.z,y:full?0:ground(m.x,m.z)+.45,
      yaw:full?0:m.yaw,tilt,arm,fov,high:1};
  }
  update(now,dt,mark){
    const c=this.camera;
    if(this.cinema){
      const {eye,at,fov}=this.cinema;
      c.position.set(...eye);this.focus.set(...at);
      c.lookAt(this.focus);c.near=.045;c.far=550;c.fov=fov;
      c.updateProjectionMatrix();c.updateMatrixWorld(true);
      this.arm=c.position.distanceTo(this.focus);
      this.frame={x:at[0],y:at[1],z:at[2],yaw:-c.rotation.y,tilt:-c.rotation.x,arm:this.arm,fov,high:0};
      this.showGloves=false;this.showBody=true;
      this.transition=null;this.jump=true;
      // An authored shot may aim inside the tree it is showing.
      this.barriers.clearCutaways();this.cutouts=0;
      return;
    }
    let v=this.target();
    const t=this.transition;
    if(t){
      const u=clamp((now-t.start)/t.ms,0,1);
      if(u===1||this.reduce)this.transition=null;
      else v=blend(t.from,v,u*u*(3-2*u));
    }
    if(v.arm>.01&&v.tilt<0){
      const drop=Math.max(0,v.y-ground(v.x,v.z)-.32);
      v.tilt=Math.max(v.tilt,-Math.asin(Math.min(1,drop/v.arm)));
    }
    this.frame=v;
    this.focus.set(v.x,v.y,v.z);
    const endpoint=(yaw,d)=>{
      const h=d*Math.cos(v.tilt);
      return this.probe.set(v.x-Math.sin(yaw)*h,v.y+Math.sin(v.tilt)*d,v.z+Math.cos(yaw)*h);
    };
    let arm=v.arm,yaw=v.yaw;
    this.blocked=false;
    if(v.high<.001&&arm>.001){
      const reach=angle=>this.barriers.limit(this.focus,endpoint(v.yaw+angle,v.arm));
      // Retract before impact. Peek round an edge only if the side clears it.
      const straight=reach(0);
      let desired=0;
      if(straight<2.8){
        const left=reach(-.32),right=reach(.32);
        if(Math.max(left,right)>straight+.75)desired=left>right?-.32:.32;
      }
      this.shoulder=mix(this.shoulder,desired,this.reduce||this.jump?1:1-Math.exp(-9*dt));
      yaw+=this.shoulder;
      const safe=reach(this.shoulder);
      this.limit=this.jump||this.reduce||t?safe:Math.min(safe,mix(this.limit,safe,1-Math.exp(-8*dt)));
      arm=Math.min(safe,this.limit);
      this.blocked=straight<v.arm-.001;
    }else{
      this.limit=arm;this.shoulder=0;
    }
    c.position.copy(endpoint(yaw,arm));
    c.rotation.set(-v.tilt,-yaw,0,'YXZ');
    c.near=Math.max(.045,arm>25?arm*.09:arm*.003);
    c.far=Math.max(500,arm+520);
    c.fov=v.fov;
    c.updateProjectionMatrix();c.updateMatrixWorld(true);
    this.probe.set(this.p.x,floorAt(this.p.x,this.p.z)+.82,this.p.z);
    const flag=mark&&!mark.error?this.marker.set(mark.x,floorAt(mark.x,mark.z)+.25,mark.z):null;
    this.cutouts=this.barriers.update(this.focus,c,v.high>.001,dt,this.reduce||this.jump,this.probe,flag);
    this.jump=false;
    this.arm=arm;
    this.showBody=arm>1.42;
    this.showGloves=arm<.5;
  }
  groundPoint(px,py){
    const ray=new T.Raycaster();
    ray.setFromCamera({x:px/innerWidth*2-1,y:1-py/innerHeight*2},this.camera);
    const out=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),-.06);
    if(!ray.ray.intersectPlane(plane,out))return null;
    plane.constant=-floorAt(out.x,out.z);
    return ray.ray.intersectPlane(plane,out);
  }
  project(x,y,z){
    const point=new T.Vector3(x,y,z).project(this.camera);
    return {x:(point.x+1)*innerWidth/2,y:(1-point.y)*innerHeight/2,inFront:Math.abs(point.z)<1};
  }
}
