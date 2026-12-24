import * as T from 'three';
import {textureContext} from '../advent/enabled.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const pi=Math.PI,tau=pi*2;
export const v=(x,y,z)=>new T.Vector3(x,y,z);
export function seeded(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
export function paint(n,draw,srgb=true){
  const canvas=typeof document==='undefined'?new OffscreenCanvas(n,n):document.createElement('canvas');
  canvas.width=canvas.height=n;
  draw(textureContext(canvas),n);
  const tex=new T.CanvasTexture(canvas);
  if(srgb)tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
  return tex;
}
function flecks(ctx,n,base,amount,rng){
  const im=ctx.getImageData(0,0,n,n),a=im.data;
  for(let i=0;i<a.length;i+=4){
    const s=base+amount*(rng()+rng()-1);
    for(let j=0;j<3;j++)a[i+j]+=s;
    a[i+3]=255;
  }
  ctx.putImageData(im,0,0);
}
function grain(vertical){
  const rng=seeded(3);
  return paint(512,(g,n)=>{
    if(vertical){g.translate(n,0);g.rotate(pi/2);}
    g.fillStyle='#f8f2eb';g.fillRect(0,0,n,n);
    for(let j=0;j<410;j++){
      const y=rng()*n,phase=rng()*tau;
      g.beginPath();
      for(let x=0;x<=n;x+=4){
        const a=x*tau/n;
        g.lineTo(x,y+Math.sin(a*2+y*.06)*4+Math.sin(a+y*.014)*7+Math.sin(6*a+phase)*.65);
      }
      g.strokeStyle=rng()<.38?'#fff6dc99':'rgba(106,46,12,'+(.05+rng()*.19)+')';
      g.lineWidth=.25+rng()**4*2;g.stroke();
    }
    for(let i=0;i<2;i++){
      const x=60+rng()*350,y=40+rng()*412;
      for(let r=2;r<15;r+=1.8){
        g.beginPath();g.ellipse(x,y,r*2.5,r*.64,.04,0,tau);
        g.strokeStyle=r<6?'#80431f77':'#89574236';g.stroke();
      }
    }
    flecks(g,n,2,8,rng);
  });
}
function yarn(){
  const rng=seeded(13);
  return paint(512,(g,n)=>{
    g.fillStyle='#b2a49d';g.fillRect(0,0,n,n);
    for(let i=0;i<16;i++)for(let j=-1;j<=16;j++)for(const side of [-1,1]){
      g.save();g.translate(i*32+16+side*7.3,j*32+14);g.rotate(side*.43);
      const grad=g.createLinearGradient(-9,0,9,0);
      for(const [pos,c] of [[0,'#ad9e98'],[.38,'#fffdf9'],[.62,'#f8f4f2'],[1,'#b8b2ae']])grad.addColorStop(pos,c);
      g.fillStyle=grad;g.beginPath();g.ellipse(0,0,8.9,20,.01,0,tau);g.fill();
      for(let k=0;k<3;k++){
        g.fillStyle=rng()<.45?'#ffffff57':'#32241426';g.fillRect(rng()*14-7,-16,.7,rng()*24+7);
      }
      g.restore();
    }
    flecks(g,n,3,10,rng);
  });
}
function hairSilk(){
  // Fibres run along the U direction of each swept lock. A separate yarn
  // palette would flip these lines at the tube seam and across the scalp.
  const rng=seeded(7213);
  const fibres=paint(512,(g,n)=>{
    g.fillStyle='#fff9f3';g.fillRect(0,0,n,n);
    for(let j=0;j<246;j++){
      const y=rng()*n,h=1+4*rng(),phase=6.28*rng();
      g.strokeStyle=j%3?'rgba(102,48,28,.22)':'rgba(255,253,232,.84)';
      g.lineWidth=.76+1.62*rng();
      for(const offset of [-n,0,n]){
        g.beginPath();
        for(let x=0;x<=n;x+=8){
          const t=x/n;
          g.lineTo(x,offset+y+h*Math.sin(t*tau+phase)+2.1*Math.cos(3*t*tau+phase));
        }
        g.stroke();
      }
    }
  });
  const material=new T.MeshStandardMaterial({map:fibres,roughness:.74});
  material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      // Use the derivative of the surface along a fibre for a broad,
      // directional lustre. No normal-map seam as the plait swings.
      vec3 strandX=dFdx(vViewPosition)*dFdy(vMapUv.y)-dFdy(vViewPosition)*dFdx(vMapUv.y);
      strandX*=inversesqrt(max(dot(strandX,strandX),1.e-20));
      vec3 eye=normalize(vViewPosition);
      vec3 light=normalize(mat3(viewMatrix)*vec3(.89,.67,.27));
      vec3 pearl=normalize(eye+light*.92);
      float band=dot(strandX,pearl);
      float sheen=exp(-14.*band*band)*smoothstep(-.32,.88,dot(light,normal));
      float fluff=pow(1.-clamp(dot(eye,normal),0.,1.),3.);
      vec3 tint=sqrt(max(diffuseColor.rgb,0.));
      outgoingLight+=(.185*sheen+.122*fluff)*tint*(.64+.36*min(1.,outgoingLight.r*4.));
      #include <opaque_fragment>`);
  };
  return material;
}
export function textileKit(advent=false){
  const rng=seeded(192);
  const felt=paint(256,(g,n)=>{
    flecks(g,n,245,14,rng);
    for(let i=0;i<1800;i++){
      const x=rng()*n,y=rng()*n,a=rng()*tau,r=2+6*rng();
      g.strokeStyle=i%3?'#ffffff47':'#44303210';g.lineWidth=.72;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));g.stroke();
    }
  });
  const noise=paint(256,(g,n)=>flecks(g,n,246,14,rng));
  const knit=yarn(),wood=grain(false),upright=grain(true);
  knit.repeat.set(2.4,1.2);
  const metalSky=paint(512,(g,n)=>{
    const grad=g.createLinearGradient(0,0,0,n);
    for(const [k,c] of [[0,'#7791d5'],[.139,'#dce4ff'],[.215,'#fff5df'],[.282,'#594445'],[.326,'#2c2628'],[.368,'#604332'],[.406,'#bd7956'],[.461,'#43212b'],[.521,'#141426'],[.568,'#74504b'],[.624,'#dcd4dd'],[.77,'#fff7ed'],[1,'#6c6278']])grad.addColorStop(k,c);
    g.fillStyle=grad;g.fillRect(0,0,n,n);
    // The spun metal faces upwards along the taper. Give it a varied
    // skyline, with an overhanging roof and some long bright openings.
    for(const [x,w] of [[19,21],[88,34],[159,27],[204,17],[293,43],[362,12],[424,27],[479,8]]){
      const band=g.createLinearGradient(x-w,0,x+w*1.4,0);
      for(const [u,c] of [[0,'#fff7eb00'],[.19,'#ffe6cc8c'],[.45,'#ffffff'],[.54,'#fffffb'],[.6,'#5b3020cc'],[.81,'#64372182'],[1,'#9c715000']])band.addColorStop(u,c);
      g.fillStyle=band;g.fillRect(x-w,69+w*.39,w*2.4,248);
      g.fillStyle='#33172f87';g.fillRect(x-w,112+w*.35,w*2.36,4);
      g.fillStyle='#fffdf0e3';g.fillRect(x+w*.58,104,w*.079,106);
    }
    // The warm side windows and snowy verge break up the horizon in very
    // small specular reflections, even on the underside of the bells.
    for(let i=0;i<18;i++){
      const x=13+i*27,y=246+11*Math.sin(1.91*i),r=4+i%3;
      g.fillStyle=i%3?'#ffbe639e':'#fff3deed';g.fillRect(x,y,r,13);
      g.fillStyle='#242538ba';g.fillRect(x+r,y-17,2,32);
      g.fillStyle='#fffaf192';g.beginPath();g.arc(x+1,y-6,1.9,0,tau);g.fill();
    }
  });
  metalSky.mapping=T.EquirectangularReflectionMapping;
  const radial=paint(128,g=>{
    const grad=g.createRadialGradient(64,64,0,64,64,64);
    for(const [t,a] of [[0,1],[.24,.59],[.56,.19],[1,0]])grad.addColorStop(t,'rgba(255,255,255,'+a+')');
    g.fillStyle=grad;g.fillRect(0,0,128,128);
  });
  const panes=paint(128,g=>{
    const grad=g.createLinearGradient(0,0,0,128);
    for(const [t,c] of [[0,'#cd571c'],[.32,'#ff9a3f'],[.71,'#ffdf8e'],[1,'#f69749']])grad.addColorStop(t,c);
    g.fillStyle=grad;g.fillRect(0,0,128,128);
    for(let i=0;i<18;i++){
      g.fillStyle='#fff8d759';g.beginPath();g.arc(rng()*128,rng()*128,rng()**4*8,0,tau);g.fill();
    }
  });
  const rough=(map,bumpScale,roughness=.86)=>new T.MeshStandardMaterial({map,bumpMap:map,bumpScale,roughness});
  const copper=new T.MeshStandardMaterial({metalness:.978,roughness:.143,envMap:metalSky,envMapIntensity:1.64});
  const mats={
    plain:new T.MeshLambertMaterial(),wood:rough(wood,.0006,.63),post:rough(upright,.0006,.63),
    knit:rough(knit,.00095),felt:rough(felt,.00039,.92),lock:hairSilk(),snow:rough(noise,.00019),copper,
    leather:rough(felt,.00031,.52),enamel:new T.MeshStandardMaterial({roughness:.31,metalness:.11,envMap:metalSky,envMapIntensity:.39}),
    glow:new T.MeshBasicMaterial({color:new T.Color(2.65,2.09,1.46)}),glass:new T.MeshBasicMaterial({map:panes}),
    shadow:new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:radial,opacity:.57}),
    spill:new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:radial,opacity:.3,blending:T.AdditiveBlending})
  };
  for(const id of ['felt','knit']){
    mats[id].onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 viewRay=normalize(vViewPosition);
        float nap=pow(1.-clamp(dot(viewRay,normal),0.,1.),2.72);
        vec3 warmRay=normalize(mat3(viewMatrix)*vec3(.90,.39,.32));
        float edgeRay=smoothstep(-.22,.58,dot(warmRay,normal))*(.46+.54*max(0.,-dot(viewRay,warmRay)));
        outgoingLight+=nap*(diffuseColor.rgb*.38+vec3(.042,.038,.043));
        outgoingLight+=nap*edgeRay*(vec3(.147,.096,.063)+.473*sqrt(max(diffuseColor.rgb,0.)));
        #include <opaque_fragment>`);
    };
  }
  const aura=advent?paint(192,(g,n)=>{
    const grad=g.createRadialGradient(96,96,0,96,96,96);
    for(let i=0;i<=48;i++){
      const x=i/48;
      const a=(.58*Math.exp(-48*x*x)+.28*Math.exp(-12*x*x)+.14*Math.exp(-5*x*x))*(1-x**3);
      grad.addColorStop(x,'rgba(255,255,255,'+a+')');
    }
    g.fillStyle=grad;g.fillRect(0,0,n,n);
  }):null;
  return {mats,radial,aura,noise,metalSky,quality(low){
    for(const key of ['wood','post','snow','felt','knit','copper','leather']){
      for(const m of [mats[key],this.coloured[key]])if(m){
        m.userData.bump??=m.bumpScale;m.bumpScale=low?0:m.userData.bump;
      }
    }
    copper.envMapIntensity=this.coloured.copper.envMapIntensity=low?1.19:1.64;
  }};
}

export const shape={
  cube:new T.BoxGeometry(),pillow:new RoundedBoxGeometry(1,1,1,1,.15),
  sphere:new T.SphereGeometry(1,20,14),berry:new T.SphereGeometry(1,9,6),
  puff:new T.IcosahedronGeometry(1,1),pole:new T.CylinderGeometry(1,1,1,16),
  cone:new T.ConeGeometry(1,1,12),ring:new T.TorusGeometry(1,.12,7,24),
  disk:new T.PlaneGeometry().rotateX(-pi/2)
};
export function group(parent,x=0,y=0,z=0,yaw=0){
  const node=new T.Group();parent.add(node);node.position.set(x,y,z);node.rotation.y=yaw;return node;
}
// For a rigid group merge the coloured parts by surface. Repeated street objects
// keep one geometry and a matrix per instance. Moving joints are separate groups.
const polished={
  pillow:new RoundedBoxGeometry(1,1,1,3,.129),
  sphere:new T.SphereGeometry(1,34,22),berry:new T.SphereGeometry(1,19,13),
  puff:new T.IcosahedronGeometry(1,3),pole:new T.CylinderGeometry(1,1,1,40),
  cone:new T.ConeGeometry(1,1,40),ring:new T.TorusGeometry(1,.12,14,56)
};
// Keep each part's original vertices (including UV seams and sharp edges).
// Write directly into the final buffers instead of expanding every triangle,
// transforming temporary geometries and then copying them all a second time.
function combine(items){
  let count=0,corners=0,indexed=false;
  for(const [,,g] of items){
    const n=g.attributes.position.count;
    count+=n;corners+=g.index?.count??n;
    if(g.index)indexed=true;
  }
  const result=new T.BufferGeometry();
  function attribute(name,size){
    const array=new Float32Array(count*size);
    result.setAttribute(name,new T.BufferAttribute(array,size));
    return array;
  }
  const pos=attribute('position',3),normal=attribute('normal',3),uv=attribute('uv',2),color=attribute('color',3);
  const index=indexed?(count>65535?new Uint32Array(corners):new Uint16Array(corners)):null;
  const point=new T.Vector3(),nm=new T.Matrix3();
  let base=0,offset=0;
  for(const [matrix,tint,g] of items){
    const a=g.attributes,n=a.position.count;
    nm.getNormalMatrix(matrix);
    for(let i=0;i<n;i++){
      const k=(base+i)*3;
      point.fromBufferAttribute(a.position,i).applyMatrix4(matrix).toArray(pos,k);
      point.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm).toArray(normal,k);
      tint.toArray(color,k);
    }
    if(a.uv)uv.set(a.uv.array,base*2);
    if(index){
      if(g.index){
        const src=g.index.array;
        for(let j=0;j<src.length;j++)index[offset++]=base+src[j];
      }else for(let j=0;j<n;j++)index[offset++]=base+j;
    }
    base+=n;
  }
  if(index)result.setIndex(new T.BufferAttribute(index,1));
  return result;
}
// Partition only fixed opaque street batches. Both the eye and each shadow
// camera can then reject entire out-of-view groups using normal mesh bounds.
// Keep transparent draws in their original order and small batches together.
function* batches(parts,kit,tile){
  for(const row of parts.values()){
    const {mat,geo,items}=row;
    const triangles=(geo.index?.count??geo.attributes.position.count)/3;
    if(!tile||kit.mats[mat].transparent||items.length<32||items.length*triangles<42000){
      yield row;continue;
    }
    const zones=new Map();
    for(const part of items){
      const e=part[0].elements;
      const key=Math.floor((e[14]+24)/64);
      if(!zones.has(key))zones.set(key,{mat,geo,items:[]});
      zones.get(key).items.push(part);
    }
    yield* zones.values();
  }
}
export function workshop(node,kit,instances=false,detail=false){
  const parts=new Map(),pivot=new T.Object3D(),colour=new T.Color();
  function put(geo,mat,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    if(typeof geo==='string')geo=detail&&polished[geo]||shape[geo];
    const key=instances?geo.id+':'+mat:mat;
    if(!parts.has(key))parts.set(key,{mat,geo,items:[]});
    pivot.position.set(x,y,z);pivot.scale.set(w,h,d);
    if(rx?.isQuaternion)pivot.quaternion.copy(rx);else pivot.rotation.set(rx,ry,rz,'YXZ');
    pivot.updateMatrix();parts.get(key).items.push([pivot.matrix.clone(),colour.set(c).clone(),geo]);
  }
  const ball=(...args)=>put('sphere',...args);
  const dot=(...args)=>put('berry',...args);
  const box=(...args)=>put('pillow',...args);
  const cube=(...args)=>put('cube',...args);
  function stick(mat,c,a,b,r){
    const p=v(...a),delta=v(...b).sub(p);
    p.addScaledVector(delta,.5);
    const h=delta.length(),q=new T.Quaternion().setFromUnitVectors(v(0,1,0),delta.normalize());
    put('pole',mat,c,p.x,p.y,p.z,r,h,r,q);
  }
  function finish({tile=false}={}){
    for(const {mat,geo,items} of batches(parts,kit,instances&&tile)){
      const material=kit.mats[mat];let mesh;
      if(instances){
        mesh=new T.InstancedMesh(geo,material,items.length);
        items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
        mesh.computeBoundingSphere();
      }else{
        const combined=combine(items);
        kit.coloured??={};
        if(!kit.coloured[mat]){
          const copy=material.clone();copy.vertexColors=true;copy.onBeforeCompile=material.onBeforeCompile;
          kit.coloured[mat]=copy;
        }
        mesh=new T.Mesh(combined,kit.coloured[mat]);
      }
      mesh.name=mat;
      mesh.castShadow=mesh.receiveShadow=!material.transparent&&!material.isMeshBasicMaterial;
      node.add(mesh);
    }
    parts.clear();
  }
  // Snapshot one assembly while preserving the original instanced batches.
  // Keep references to shared materials, never duplicate their texture maps.
  function mark(x,z){
    const start=new Map([...parts].map(([key,row])=>[key,row.items.length]));
    return ()=>Array.from(parts,([key,row])=>({
      geometry:row.geo,material:kit.mats[row.mat],name:row.mat,
      parts:row.items.slice(start.get(key)??0).map(([matrix,color])=>{
        const local=matrix.clone();local.elements[12]-=x;local.elements[14]-=z;
        return {local,color};
      })
    })).filter(b=>b.parts.length&&b.name!=='shadow'&&b.name!=='spill');
  }
  return {put,ball,dot,box,cube,stick,finish,mark};
}
export function turned(points,steps=32){
  return new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),steps);
}
