import * as T from 'three';
import {winterPalette,cabins} from '../frost/outdoors.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {length,point,curvature,grade,ramps,obstacles,pads,padX,padWidth,bends,rampHeight} from './track.js';

const {PI,sin,cos,abs}=Math;
const cream=0xffedc6,gold=0xffbe49,red=0xce3041,pine=0x155054,ice=0xe2eeff;
const wood=0x844435,ink=0x253558;
function road(scene,kit){
  const points=[],uv=[],indices=[];
  const xs=[-22,-14,-11,-9,-8,-7.4,-7,-6.4,-4,-2,0,2,4,6.4,7,7.4,8,9,11,14,22];
  for(let j=0;j<=968;j++){
    const d=j*.5-14;
    for(let k=0;k<xs.length;k++){
      const x=xs[k],b=Math.max(abs(x)-6.78,0);
      const p=point(d,x,b?Math.min(b*.52,1.95)*(.84+.2*sin(d*.42+x)+.17*cos(d*.27))+Math.max(b-3,0)*.13:0);
      points.push(p.x,p.y,p.z);uv.push(x,d);
      const i=j*xs.length+k;
      if(j&&k)indices.push(i-xs.length-1,i-xs.length,i,i-xs.length-1,i,i-1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  // Surface normals, frost, bounced light and shadow reception use the
  // town's snow material. Only the cut grooves and boundary need track UVs.
  const m=kit.mats.snow.clone();m.side=T.DoubleSide;
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 lane;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nlane=uv;');
    s.fragmentShader='varying vec2 lane;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float width=abs(lane.x);
      float tracks=smoothstep(.72,1.,cos(4.32*lane.x));
      float marks=1.-smoothstep(.05,.095+fwidth(width),abs(width-6.35));
      diffuseColor.rgb*=1.-.115*tracks-.036*cos(lane.x*61.)*(1.-smoothstep(.012,.064,fwidth(lane.x)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.038,.32,.69),marks);
    `);
  };
  m.customProgramCacheKey=()=>'downhill-snow';
  const road=new T.Mesh(g,m);road.name='snow';road.receiveShadow=true;scene.add(road);
  return m;
}
function ribbon(scene,r){
  const pos=[],idx=[],colors=[];
  const line=[-1,-.957,-.9,.9,.957,1];
  for(let j=0;j<=24;j++){
    const d=r.d-6+j*.25;
    for(const [k,x] of line.entries()){
      const p=point(d,r.x+x*r.w,rampHeight(r,d)+.037);
      pos.push(p.x,p.y,p.z);
      const c=new T.Color(abs(x)>.99?0x113e63:abs(x)>.92?0xffed95:0x0798b8);
      colors.push(c.r,c.g,c.b);
      const n=j*6+k;
      if(k&&j)idx.push(n-7,n-6,n,n-7,n,n-1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(idx);g.computeVertexNormals();
  scene.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
}

export function scenery(scene,kit){
  const slope=road(scene,kit),lamps=[];
  const {fir,branch,wood:solid,snow,windows}=winterPalette(kit);
  const bright=new T.MeshBasicMaterial({toneMapped:false});
  const dull=new T.MeshLambertMaterial({flatShading:true});
  const shade=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v;void main(){
      v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,
    fragmentShader:`varying vec2 v;void main(){
      float a=1.-smoothstep(.16,.5,distance(v,vec2(.5)));
      gl_FragColor=vec4(.085,.158,.381,.37*a);
      #include <colorspace_fragment>
    }`
  });
  const types={
    shade:[new T.PlaneGeometry().rotateX(-PI/2),shade],
    block:[new T.BoxGeometry(),solid],round:[new RoundedBoxGeometry(1,1,1,2,.145),solid],
    light:[new T.BoxGeometry(),bright],fir,branch,
    drift:[new RoundedBoxGeometry(1,1,1,2,.15),snow],pane:[new T.BoxGeometry(),windows],
    mound:[new T.SphereGeometry(1,10,7),snow],rock:[new T.DodecahedronGeometry(1,0),dull],
    lamp:[new T.SphereGeometry(1,8,6),windows],wood:[new T.CylinderGeometry(1,1,1,14).rotateZ(PI/2),solid]
  };
  // Share the terrain, lamps and trees with the delivery sleigh. Keep ski
  // fixtures out of its collision corridor without duplicating the forest.
  const ski=new T.Group();scene.add(ski);
  let equipment=false;
  const batches=new Map(),temp=new T.Object3D();
  let seed=7216;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function place(type,c,d,x,h,w,y=w,z=w,tilt=0,roll=0,yaw=0){
    if(type==='round'&&c===ice)type='drift';
    if(type==='light'&&[0xffc369,0xffcb71].includes(c))type='pane';
    const p=point(d,x,h);
    temp.position.set(p.x,p.y,p.z);
    temp.rotation.set(tilt,-p.a+yaw,roll,'YXZ');temp.scale.set(w,y,z);temp.updateMatrix();
    const key=type+' '+Math.floor(d/44)+(equipment?' ski':'');
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push([temp.matrix.clone(),new T.Color(c)]);
  }
  function segment(c,d,x,h,e,y,k,w,light=true){
    const a=point(d,x,h),b=point(e,y,k);
    const l=new T.Vector3(b.x-a.x,b.y-a.y,b.z-a.z);
    temp.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
    temp.scale.set(w,w,l.length()+.021);temp.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),l.normalize());temp.updateMatrix();
    const key=(light?'light':'block')+' '+Math.floor(d/44)+(equipment?' ski':'');
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push([temp.matrix.clone(),new T.Color(c)]);
  }
  function tree(d,x,h){
    place('block',wood,d,x,1.2,.34,3,.34);
    const s=.91+rand()*.26;
    for(let i=0;i<6;i++){
      const w=h*(.243-.033*i)*s,y=h*(.093+i*.149)+.42,z=h*(i===5?.14:.24);
      place(abs(x)<14?'branch':'fir',0xffffff,d,x,y,w*1.11,z,w*1.11,0,0,i*2.4+d);
    }
    if(Math.floor(d)%5===0)for(let j=0;j<17;j++){
      const k=j/17,r=h*(.21-.106*k)*s;
      place('lamp',j%3?0xffcd66:0xff565c,d+sin(j*2.04)*r,x+cos(j*2.04)*r,h*(.233+.49*k)+.32,.08);
    }
  }
  const lodges=[];
  function lodge(d,x){
    const p=point(d,x,.38);
    lodges.push({...p,yaw:-p.a-.44*Math.sign(x),scale:1.06});
  }
  for(const sign of [-1,1]){
    for(let d=-4;d<450;d+=4.4+rand()*3.54){
      if(abs(d-110)<7||abs(d-275)<7||abs(d-414)<8)continue;
      const x=sign*(10.35+rand()*2.3);
      tree(d,x,5.85+rand()*4.66);
      tree(d+1,sign*(15.31+rand()*3.11),8.9+rand()*7);
    }
    for(const d of [110,275,414])lodge(d,sign*13.95);
    for(let j=0;j<9;j++)tree(430+j*3.81,sign*(3.1+rand()*11),6+rand()*5);
    for(let d=-4;d<445;d+=1.65){
      place('mound',rand()<.5?ice:0xd4ddf9,d,sign*(8.7+rand()*.74),.67,.88+rand(),.53+rand()*.75,1.54);
    }
    for(let d=-4;d<=432;d+=4){
      const x=sign*7.21;
      place('block',wood,d,x,.74,.145,1.69,.17);
      place('mound',ice,d,x,1.59,.173,.123,.171);
      place('block',d%8===0?red:pine,d,x,1.17,.201,.59,.2);
      segment(wood,d,x,.61,d+4,x,.61,.12,false);
      segment(ink,d,x,1.39,d+2,x,1.19,.034,false);
      segment(ink,d+2,x,1.19,d+4,x,1.39,.034,false);
      for(let j=0;j<4;j++)place('lamp',j%2?gold:cream,d+j,x,1.175+.092*abs(j-2),.084);
      if(d%24===0){
        lamps.push({...point(d,x,3.68),k:1,power:15});
        place('block',wood,d,x,1.8,.086,3.45,.086);
        place('round',ink,d,x,3.68,.47,.65,.45);
        place('light',0xffcb71,d,x,3.68,.489,.47,.468);
        place('mound',ice,d,x,4.06,.435,.21,.429);
        place('round',sign<0?red:pine,d,x+sign*.47,2.77,1.04,1.26,.108);
        place('light',cream,d-.079,x+sign*.47,2.77,.59,.59,.064,0,.785);
      }
    }
  }
  for(const d of bends){
    const direction=Math.sign(curvature(d)),x=-direction*6.81;
    for(let j=0;j<3;j++){
      const e=d+j*3;
      // Chevrons face the approach and point into the next turn.
      place('block',wood,e,x,1.04,.17,2,.17);
      place('round',0xbc2a3a,e,x,1.95,1.55,1.45,.21,0,0,direction*.48);
      for(const sign of [-1,1])place('light',cream,e-.158,x+.085*direction,1.95+sign*.225,.764,.213,.062,0,-direction*sign*.71,direction*.48);
    }
  }
  function arrow(d,x,w,c,h=()=>0){
    for(const s of [-1,1])segment(c,d,x,.071+h(d),d-.69*w,x+s*w,.071+h(d-.69*w),.146);
  }
  equipment=true;
  for(const d of pads)for(const x of [-padX,padX]){
    for(let j=0;j<9;j++){
      const e=d+.37-j*.35;
      place('light',j===0||j===8?0xffca54:0xd78018,e,x,.026,padWidth*2,.025,.435,-grade(e));
    }
    for(let j=0;j<3;j++)arrow(d+.21-j*.86,x,1.21,j===1?cream:gold);
  }
  for(const r of ramps){
    ribbon(ski,r);
    const h=d=>rampHeight(r,d);
    for(let k=0;k<3;k++)for(const s of [-1,1])arrow(r.d-.48-k*1.62,r.x+s*r.w*.45,1.09,cream,h);
    for(const sign of [-1,1]){
      const x=r.x+sign*r.w;
      place('block',pine,r.d,x,1.12,.148,2.33,.17);
      place('lamp',gold,r.d,x,2.36,.165);
      for(let i=0;i<12;i++){
        const d=r.d-i*.5;
        place('block',i%2?cream:0x15829e,d,x,h(d)*.5,.14,h(d)+.13,.59);
      }
    }
    place('block',pine,r.d,r.x,r.h*.5,r.w*2,r.h,.15);
  }
  for(const q of obstacles){
    const {d,x,w}=q;
    place('shade',ink,d,x,.023,w*3.4,1,q.type==='log'?1.95:4.32,-grade(d));
    if(q.type==='log'){
      place('wood',0x833c22,d,x,.34,w*2,.332,.33);
      place('wood',0xe7b574,d,x,.34,w*2+.022,.261,.266);
      for(let j=0;j<13;j++)place('wood',j%2?red:cream,d,x+w*(j-6)/6.5,.34,w/6.4,.353,.355);
      for(const sign of [-1,1])place('mound',ice,d,x+w*.94*sign,.15,.35,.29,.48);
    }else{
      for(let j=-1;j<=1;j++){
        const a=x+j*w*.562,b=1.44-abs(j)*.54;
        place('rock',j?0x455277:0x505878,d,a,.49,w*.52,b,1.03,0,j*.21);
        place('mound',ice,d,a,.51+b*.73,w*.464,b*.335,.863);
      }
      place('round',red,d-.99,x,.88,1.48,.53,.115);
      for(const sign of [-1,1])place('light',cream,d-1.083,x,.88,.68,.096,.071,0,sign*.52);
    }
  }
  equipment=false;
  for(const d of [104,211,329,length]){
    const end=d===length;
    for(const sign of [-1,1]){
      place('block',wood,d,sign*7,3.62,.43,7.4,.45);
      place('mound',ice,d,sign*7,7.49,.64,.39,.65);
      for(let j=0;j<14;j++)place('lamp',j%2?gold:cream,d-.32,sign*7,.5*j+.59,.106);
    }
    place('round',end?red:pine,d,0,6.76,14.54,1.33,.32);
    place('round',ice,d,0,7.4,14.49,.32,.55);
    for(let j=-15;j<=15;j++){
      const x=j*.449;
      place('lamp',j%2?cream:gold,d-.21,x,5.22+.014*x*x,.114);
      for(const i of [0,1]){
        const c=(i+j)%2?cream:ink;
        if(end||abs(j)>9)place('light',c,d-.19,x,6.51+i*.45,.45,.46,.11);
        if(end)place('light',c,d+i*.444,x,.014,.46,.008,.46,-grade(d));
      }
      if(!end&&j%3===0&&abs(j)<9)place('light',gold,d-.189,x,6.74,.425,.425,.1,0,.785);
    }
  }
  const districts=lodges.map(p=>{
    const group=new T.Group();scene.add(group);
    cabins(group,kit,[p]);
    return {group,p};
  });
  const tiles=[];
  for(const [key,items] of batches){
    const [name,zone,only]=key.split(' '),[geo,mat]=types[name],mesh=new T.InstancedMesh(geo,mat,items.length);
    for(const [i,[m,c]] of items.entries()){mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);}
    if(name==='branch'||name==='fir')mesh.name='snow-fir';
    if(mat===solid)mesh.name='wood';
    if(mat===snow)mesh.name='snow';
    mesh.receiveShadow=mesh.castShadow=mat===solid||mat===snow||mat===dull||name==='fir'||name==='branch';
    mesh.computeBoundingSphere();(only?ski:scene).add(mesh);tiles.push({mesh,at:(+zone)*44});
  }
  function update(camera,d){
    slope.bumpScale=snow.bumpScale;
    for(const {group,p} of districts)group.visible=Math.abs(camera.position.z-p.z)<84;
    for(const {mesh,at} of tiles)mesh.visible=d>=at-110&&d<at+69;
  }
  update.lamps=lamps;update.ski=ski;return update;
}
