import * as T from 'three';
import {workshop,group,pi} from './craft.js';
import {View} from '../visit/camera.js';
import {hill,surface} from './locomotion.js';
import {bakeSpot} from './bakery.js';
import {belfry,castBell} from './belfry.js';

// Decorative lighting can only be seen from the explicitly selected test view.
export const ledge=9.25;
export const lookout={name:'钟楼试光',x:-12.76,z:-37.4,yaw:Math.PI-.478,tilt:.008,friend:[-14.39,-36.64]};
export const plaza={name:'广场灯串',x:-2.847,z:9.278,yaw:1.327,tilt:.139,friend:[1.271,10.08]};
export class CornerView extends View{
  // Movement uses the same heading as the framed camera. Commit this
  // initial azimuth to the free orbit on departure, avoiding a snap back.
  get yaw(){
    return super.yaw+(this.mode==='follow'?this.p.composition||0:0);
  }
  rotate(dx,dy){
    super.rotate(dx,dy);
    if(this.p.ski&&this.mode==='follow'&&Math.abs(dx)>.00001){
      // Let an intentional orbit travel with the skier for a short distance
      // before easing behind the skis. A stationary camera stays where placed.
      const angle=this.look.yaw-this.p.face;
      this.p.orbit=Math.atan2(Math.sin(angle),Math.cos(angle));
      this.p.orbitHold=1.94;
    }
  }
  zoom(step){
    if(this.mode==='follow'){
      this.look.arm=T.MathUtils.clamp(this.look.arm+step*.29,1.86,4.86);
      return;
    }
    super.zoom(step);
  }
  target(){
    if(this.pairShot&&!this.high)return {...this.pairShot};
    if(this.sportShot&&this.mode==='follow')return {...this.sportShot};
    const a=super.target();
    if(!a.high){
      a.y+=this.p.lift+hill(this.p.x,this.p.z);
      if(this.p.trick?.ski)a.y+=this.p.trick.air*(a.arm?(this.reduce?.18:.39):.92);
      if(this.p.race&&a.arm){
        const ice=this.p.race==='ice';
        a.arm*=ice?2.3:1.36;
        a.fov+=ice?7:6;
        if(!this.reduce)a.fov+=Math.min(4,Math.hypot(this.p.vx,this.p.vz)*.64);
      }
      if(!a.arm){
        a.y+=this.p.eyeDrop||0;
        const vista=this.p.vista;
        if(vista){
          const framed=(1-T.MathUtils.smoothstep(Math.hypot(a.x-vista.x,a.z-vista.z),.41,3.68))*
            T.MathUtils.smoothstep(Math.cos(a.yaw-vista.yaw),.43,.97);
          const wide=T.MathUtils.smoothstep(this.camera.aspect,1.14,1.69);
          a.fov-=wide*framed*(vista.kind===5?6.2:5.5);
          if(vista.margin)a.fov-=framed*wide*vista.margin;
        }
        const spot=this.p.watchSpot;
        if(spot&&spot.kind<=22){
          const framing=(1-T.MathUtils.smoothstep(Math.hypot(a.x-spot.x,a.z-spot.z),.18,1.94))*
            T.MathUtils.smoothstep(Math.cos(a.yaw-spot.yaw),.35,.89);
          a.y-=framing*(spot.kind===22?.62:.32);
          a.fov-=framing*T.MathUtils.smoothstep(this.camera.aspect,.96,1.64)*(spot.kind===22?15:19);
        }
        if(this.p.receiving){
          // Keep the dog's muzzle and the returned snowball above the controls.
          const q=this.p.receiving,here=spot?.kind===22;
          a.y-=q*(here?.089:.38);
          a.tilt+=q*(here?.148:.266);
        }
        if(this.p.platform)a.fov-=6.3*this.p.stationLens;
        if(this.p.square)a.fov+=6*this.p.holding;
      }
      if(a.arm>0){
        const near=1-T.MathUtils.smoothstep(a.arm,1.86,3.57);
        a.y+=this.p.raise*(1-near)-.204*near;
        // Leave the soles above the bottom action bar at walking distance.
        // Use the zoom setting, not gait height, so the camera stays level.
        if(!this.p.workshop&&!this.p.cat&&!this.p.square&&!this.p.lift&&!this.p.ski&&!this.p.race)
          a.y-=.192*(1-T.MathUtils.smoothstep(a.arm,2.72,3.57));
        // Frame the pastry board over the near shoulder. Centre the boom
        // again away from the worktop, on portrait screens and while orbiting.
        if(this.p.workshop){
          const framing=T.MathUtils.smoothstep(this.camera.aspect,.91,1.6)
            *(1-T.MathUtils.smoothstep(Math.hypot(a.x-bakeSpot.x,a.z-bakeSpot.z),.03,.93))
            *T.MathUtils.smoothstep(Math.sin(this.yaw),.65,.963);
          a.yaw=this.yaw;
          a.z+=.881*framing;
          a.y-=.017*framing;
          a.fov-=13.6*framing;
        }
        if(this.p.platform&&this.camera.aspect>=.9)a.fov=49;
        if(this.p.lift&&this.camera.aspect>=.93){
          const wide=T.MathUtils.smoothstep(this.camera.aspect,1.01,1.69);
          const side=wide*(1-near)*T.MathUtils.smoothstep(Math.cos(this.yaw-lookout.yaw),.61,.95);
          a.yaw=this.yaw;a.fov=49.6-1.6*wide;
          a.x+=.543*side*Math.cos(a.yaw);a.z+=.543*side*Math.sin(a.yaw);
        }
        if(this.p.cat){
          // Compose the pair in profile. The normal orbit and collision
          // probe still work around their midpoint, even above the bench.
          const w=this.p.watch,wide=T.MathUtils.smoothstep(this.camera.aspect,.43,1.12);
          a.x+=.272*w;a.z-=.42*w;
          a.yaw=this.yaw;
          a.y-=w*(.571-.187*near);
          a.fov-=w*wide*11.4;
        }
        if(this.p.square){
          const side=T.MathUtils.smoothstep(this.camera.aspect,.9,1.51)*this.p.holding;
          a.yaw=this.yaw;
          a.x+=.98*side*Math.cos(a.yaw);a.z+=.98*side*Math.sin(a.yaw);
          a.fov-=5.8*side;
        }
      }
    }
    const lens=this.neighbour;
    if(lens?.at&&this.mode==='first'&&!this.p.moving){
      const {r,at}=lens,dx=at.x-a.x,dz=at.z-a.z,d=Math.hypot(dx,dz);
      if(d>.75){
        const aspect=this.camera.aspect,scale=r.size;
        const h=surface(at.x,at.z)+(r.dog?.32:.86)*scale;
        const span=Math.max((r.dog?1.24:2.39)*scale,(r.dog?1.38:1.6)*scale/aspect);
        a.yaw=Math.atan2(dx,-dz);
        a.tilt=Math.atan2(a.y-h,d)+.046;
        a.fov=T.MathUtils.clamp(2*Math.atan2(span*.5,d)*180/Math.PI,14,72);
      }
    }
    if(a.high&&!this.whole)a.y+=hill(a.x,a.z);
    return a;
  }
}
const gold=0xffc55a,wood=0x91411e,oak=0xbd6733,iron=0x452736,snow=0xfffaff;
export function festoon(b,kit,root,a,c,drop,count,halos){
  const path=[];
  for(let j=0;j<=count;j++){
    const t=j/count;
    const pt=new T.Vector3(...a).lerp(new T.Vector3(...c),t);
    pt.y-=drop*4*t*(1-t);
    path.push(pt);
    const {x,y,z}=pt;
    b.put('pole','plain',0x235144,x,y-.033,z,.027,.071,.027);
    b.dot('glow',[0xffc35a,0xff581c,0xffdb83,0x79dca0,0xffac3c][j%5],x,y-.086,z,.039,.057,.039);
    if(j%2===0){
      const lamp=new T.Sprite(halos.mat);root.add(lamp);lamp.position.set(x,y-.083,z+.031);
      lamp.scale.setScalar(.493);halos.list.push(lamp);
    }
  }
  b.put(new T.TubeGeometry(new T.CatmullRomCurve3(path),count*3,.009,6),'plain',0x154637,0,0,0,1,1,1);
}
export function terrace(scene,kit,twin=false){
  const root=group(scene,-13.68,ledge,-38.68),b=workshop(root,kit,true,true);
  const halos={mat:new T.SpriteMaterial({map:kit.radial,color:0xffaa48,opacity:.45,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending}),list:[]};
  for(let i=0;i<26;i++){
    const u=i*.327-4.0875;
    b.box('wood',[0xaa5b2f,0xac5926,0xa6552a][i%3],u,-.058,0,.324,.215,9.12);
    for(const s of [-1,1])b.dot('plain',iron,u,.05,4.341*s,.019,.009,.021);
  }
  belfry(b);
  for(const s of [-1,1]){
    const x=4.14*s;
    b.box('wood',wood,x,-.16,0,.254,.352,9.186);
    b.box('wood',wood,0,-.152,s*4.507,8.77,.366,.249);
    for(const z of [-4.25,3.89]){
      b.box('post',wood,x,1.87,z,.358,4.19,.358);
      b.box('wood',wood,0,3.823,z,8.661,.36,.392);
      b.stick('wood',oak,[x,2.302,z],[s*2.71,3.774,z],.149);
      for(const y of [.269,3.39])b.box('copper',gold,x,y,z,.398,.121,.398);
    }
    b.stick('wood',wood,[x,-.27,3.921],[x,-4.338,-4.42],.21);
    for(let j=0;j<=8;j++)b.box('post',oak,x,.482,4-j,.104,1.007,.097);
    b.box('wood',wood,x,1.043,0,.2,.14,8.575);
    b.box('snow',snow,x,1.133,0,.222,.079,8.583);
    if(!twin)castBell(b,3.226*s,1.43,s>0?0xad261e:0x315d42);
  }
  b.box('wood',wood,0,3.68,1.43,8.461,.394,.401);
  for(const s of [-1,1])festoon(b,kit,root,[0,.81,3.969],[s*3.97,.81,3.969],.284,11,halos);
  b.finish();
  return (view,low)=>{
    root.visible=twin?!!view.cinema?.deck||!!view.companionDeck&&!view.cinema:view.p.lift>0;
    for(const s of halos.list)s.visible=!low&&root.visible;
  };
}
