import * as T from 'three';
import {v} from './craft.js';
import {surface,ramp} from './locomotion.js';

// A local occlusion footprint supplements the much longer sun shadow. The
// points below come directly from the animated boot, paw and tail matrices.
// They dissolve separately as the heel peels away or a paw leaves the snow.
export function grounding(scene,kit,actors,tabby){
  const count=48,mesh=new T.BufferGeometry();
  const attribute=n=>new T.BufferAttribute(new Float32Array(count*4*n),n).setUsage(T.DynamicDrawUsage);
  const points=attribute(3),alpha=attribute(4),tri=[],uv=[];
  const corners=[[-1,-1],[1,-1],[-1,1],[1,1]];
  for(let i=0;i<count;i++){
    const n=i*4;
    tri.push(n,n+2,n+1,n+1,n+2,n+3);uv.push(0,0,1,0,0,1,1,1);
  }
  mesh.setIndex(tri);mesh.setAttribute('position',points);mesh.setAttribute('color',alpha);
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const mat=new T.MeshBasicMaterial({map:kit.radial,vertexColors:true,depthWrite:false,
    transparent:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const sheet=new T.Mesh(mesh,mat);sheet.frustumCulled=false;sheet.renderOrder=2;
  sheet.name='足底遮蔽';scene.add(sheet);
  let n=0;
  const pt=v();
  function stamp(x,z,deck,yaw,rx,rz,dark){
    if(dark<.003)return;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    for(const [i,[a,b]] of corners.entries()){
      const u=x+c*rx*a-s*rz*b,w=z+s*rx*a+c*rz*b;
      points.setXYZ(n*4+i,u,surface(u,w)+deck+.005,w);
      alpha.setXYZW(n*4+i,.042,.03,.073,dark);
    }
    n++;
  }
  function local(matrix,x,y,z,deck,yaw,w,d,opacity){
    pt.set(x,y,z).applyMatrix4(matrix);
    const h=Math.max(0,pt.y-surface(pt.x,pt.z)-deck);
    stamp(pt.x,pt.z,deck,yaw,w+h*.46,d+h*.38,opacity*(1-ramp(0,.152,h)));
  }
  const tail=tabby.nodes.tail;
  return (view,low)=>{
    n=0;
    for(const a of actors){
      if(!a.root.visible)continue;
      const {position:p,rotation:r}=a.root;
      const deck=p.y-surface(p.x,p.z)-(a.gait.air||0),ski=a.gait.ski;
      if(view.camera.position.distanceToSquared(p)>4900)continue;
      stamp(p.x,p.z,deck,-r.y,.59,.516,ski?.27:.41);
      if(low||view.arm>29)continue;
      for(const [i,foot] of a.boots.entries()){
        foot.updateWorldMatrix(true,false);
        const yaw=a.gait.feet[i].yaw,base=foot.matrixWorld;
        if(ski){
          for(const d of [-.56,-.28,0,.28,.52])local(base,0,-.052,d,deck,yaw,.125,.343,.42);
        }else if(a.gait.ice>.58){
          local(base,0,-.053,-.02,deck,yaw,.083,.294,.58);
        }else{
          local(base,0,0,.061,deck,yaw,.154,.133,.59);
          local(base,0,0,-.094,deck,yaw,.181,.19,.58);
        }
      }
    }
    const {root,paws}=tabby.nodes,p=root.position,yaw=-root.rotation.y;
    if(view.camera.position.distanceToSquared(p)<2500){
      stamp(p.x,p.z,0,yaw,.422,.44,.57);
      if(!low&&view.arm<29){
        root.updateWorldMatrix(true,true);
        for(const paw of paws){
          local(paw.matrixWorld,0,-.04,-.013,0,yaw,.106,.138,.681);
          local(paw.matrixWorld,0,-.041,-.049,0,yaw,.087,.092,.69);
        }
        for(let i=0;i<tail.length;i+=2)local(tail[i].matrixWorld,0,-.047,0,0,0,.146,.146,.419);
      }
    }
    mesh.setDrawRange(0,n*6);sheet.visible=n!==0;
    points.needsUpdate=alpha.needsUpdate=true;
  };
}
