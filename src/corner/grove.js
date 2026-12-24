import * as T from 'three';
import {seeded,tau} from './craft.js';
import {pines} from '../world.js';
import {noel,solstice} from '../advent/enabled.js';
import {spruce} from '../noel/spruce.js';
import {streetLayer} from '../solstice/bough.js';

export function bough(a){
  const phase=a*9+.30*Math.sin(a*4);
  const limb=.5+.5*Math.cos(phase);
  const tip=.5+.5*Math.cos(phase*3);
  const spread=.738+.225*Math.sqrt(limb)+.041*Math.sin(4*a)+.04*Math.cos(a*6);
  const sag=.064-limb*.116+.043*Math.cos(3*a)+.034*Math.sin(5*a);
  return {limb,tip,spread,sag};
}

// A tier has its own sculpted needle skirt and a lighter, rolled-over snow cap.
// The two silhouettes share the same branch directions even as detail changes.
export function whorl(lod,distant=false){
  if(noel)return spruce(lod,distant);
  const verts=[],colors=[],faces=[],rng=seeded(5327);
  const sampleCount=distant?27:[54,81,180][lod],tint=new T.Color();
  function vertex(x,y,z,hex,k=1){
    verts.push(x,y,z);tint.set(hex).multiplyScalar(k);
    colors.push(tint.r,tint.g,tint.b);
  }
  function surface(rows,n,draw){
    const start=verts.length/3;
    for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++){
      draw(rows[j],i*tau/n);
      if(!j)continue;
      const a=start+(j-1)*n+i,b=start+(j-1)*n+((i+1)%n);
      faces.push(a,b,b+n,a,b+n,a+n);
    }
  }
  const needles=[
    [[.05,.087],[.82,.019],[1,.01],[.84,.107],[.1,.614]],
    [[.026,.083],[.77,.025],[1,0],[.81,.129],[.078,.592]],
    [[.016,.11],[.46,.078],[.79,.025],[.985,-.009],[1,.007],[.948,.064],[.759,.167],[.069,.6]]
  ][lod];
  const snow=[
    [[.69,.102],[.86,.088],[.936,.112],[.944,.153],[.883,.201],[.614,.313],[.338,.567],[.175,.81],[.127,.944],[.081,.988],[0,1]],
    [[.46,.081],[.856,.086],[.951,.104],[.97,.136],[.932,.182],[.80,.247],[.38,.56],[.154,.821],[.11,.963],[.064,.995],[0,1]],
    [[.025,.09],[.59,.10],[.795,.083],[.90,.083],[.952,.099],[.978,.138],[.954,.173],[.85,.22],[.68,.316],[.42,.493],[.23,.666],[.14,.838],[.11,.966],[.074,.998],[0,1.01]]
  ][lod];
  for(const iced of [false,true]){
    const bands=distant?(iced?[snow[0],snow[2],snow[3],snow[5],snow[7],snow[9],snow[10]]:[needles[0],needles[2],needles[3],needles[4]]):iced?snow:needles;
    surface(bands,sampleCount,([r,y],a)=>{
      const {limb,tip,spread,sag}=bough(a);
      const edge=r*r;
      // Blend out the third harmonic below its angular sampling threshold.
      // Otherwise a distant branch alternates sharp peaks and valleys.
      const detail=lod?1:0;
      const width=lod?spread:.814+.157*limb+.034*Math.sin(4*a)+.027*Math.cos(6*a);
      const radius=r*(1+(width-1)*r)*(1+edge*(tip-.5)*.059*detail)*(lod?.973-.106*edge:1);
      const h=y+(sag+(.5-tip)*(iced?.037:.052)*detail)*edge*(lod===1?.8:lod?.97:.712);
      const crevice=(1-limb)*edge,under=T.MathUtils.smoothstep(y,.078,.206);
      const occlusion=iced?(.585+.415*under)*(1-.202*crevice):.48+.52*limb;
      vertex(radius*Math.sin(a),h,radius*Math.cos(a),iced?0xf7faff:0x204e49,occlusion);
    });
  }
  if(lod>0){
    // A primary bough carries a lobed pillow of snow. Forked fans hang a
    // little lower, so the dark gaps between them remain legible against
    // the next layer of snow. All tiers still share a single indexed mesh.
    const fine=lod===2,twigs=seeded(7145);
    // Individual, tapered needles fan out from a downward-curving twig.
    // They share the crown's index buffer, shadow pass and distance cutaway.
    // Two wedge faces avoid a flat silhouette when seen from below.
    const spray=(a,r,top,bias,n)=>{
      const sn=Math.sin(a),cs=Math.cos(a);
      const reach=.112+twigs()*.144,droop=.056+twigs()*.087;
      const green=[0x25503d,0x295c49,0x315c48,0x2b604b,0x1d443f][Math.floor(5*twigs())];
      const scale=.74+.41*twigs();
      function leaf(x,y,z,du,dh,dv,w,light){
        const i=verts.length/3;
        function add(x,y,z,q){
          vertex(x*sn+z*cs,y,x*cs-z*sn,green,q*scale);
        }
        add(x,y,z-w,light*.63);add(x,y-w*1.2,z,light*.93);
        add(x,y,z+w,light*.75);add(x+.36*du,y+.39*dh+w*.77,z+.29*dv,light);
        add(x+du,y+dh,z+dv,light*1.31);
        faces.push(i,i+4,i+1,i+1,i+4,i+2,i+2,i+4,i+3,i+3,i+4,i);
      }
      const stem=r-reach;
      leaf(stem,top,-bias,reach,-droop,bias,fine?.015:.034,.71);
      for(let j=0;j<n;j++){
        const t=.074+.86*(j+twigs()*.77)/n,side=(j%2?1:-1);
        const k=.034+.042*twigs()+.043*(1-t),az=2.89*j;
        const x=stem+reach*t,y=top-droop*t,z=bias*(t-1);
        const w=(.0064+.005*twigs())*(fine?1:1.6)*(1.12-t*.34);
        leaf(x,y,z,k*.75,-k*(.121+.481*twigs())+.019*Math.cos(az),
          k*(.41+.38*twigs())*side,w,.741+.347*twigs()+.172*t);
      }
    };
    const branch=(a,r,base,side,scale)=>{
      const [sn,cs]=[Math.sin(a),Math.cos(a)];
      const width=(side?.115:.185)*scale;
      const start=side?.604:.35,dy=side?-.023:0;
      const rows=fine?[[0,.12],[.13,.49],[.28,.79],[.43,.966],[.54,1],[.66,.987],[.769,.897],
        [.832,.798],[.882,.683],[.924,.541],[.956,.404],[.978,.297],[.993,.173],[1,.01]]:
        [[0,.11],[.47,.94],[.78,.89],[.954,.49],[1,.017]];
      for(const iced of [false,true]){
        const l=iced?.973:1.002,radial=iced?width:width*1.03;
        surface(rows,fine?(side?13:19):10,([t,w],u)=>{
          const arc=.061*side*Math.sin(2.94*t);
          const x=(r*start+(1-start)*r*t)*l;
          const z=side*(.042+.162*t)+arc-Math.sin(u)*w*radial;
          const h0=base+dy+(1-t)**1.21*(side?.104:.232);
          const roll=iced?.006*Math.cos(u*3+t*4):.007*Math.sin(u*5+t*2);
          const h=h0+(iced?.071:.018)+w*(Math.cos(u)*(iced?.072:.042)*scale+roll);
          const light=iced?.76+.22*(.5+.5*Math.cos(u))+.043*t:.64+.27*t+.08*Math.cos(u);
          vertex(x*sn+z*cs,h,x*cs-z*sn,iced?0xf9fbff:(side?0x285642:0x224f41),light);
        });
      }
    };
    for(let i=0;i<9;i++){
      const a=tau*i/9+.077*(rng()-.5);
      const {spread,sag}=bough(a),r=spread*(.992+rng()*.103);
      branch(a,r,sag+.016,0,.94+rng()*.19);
      if(fine)for(const s of [-1,1]){
        branch(a+.035*s,r*(.89+.061*rng()),sag+.024+.054*rng(),s,.73+.19*rng());
      }
      const rows=fine?27:6;
      for(let j=0;j<rows;j++){
        const dir=(j+twigs()*.86)/rows-.5;
        const a0=a+dir*.644,base=.784+twigs()*.244-.091*Math.abs(dir);
        const height=sag+.023+.19*(1-base)+.029*Math.sin(j*2.51+a*7)+.034*Math.abs(dir);
        spray(a0,r*base,height,dir*.172+.047*(twigs()-.5),fine?16:4);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(faces);geo.computeVertexNormals();geo.computeBoundingSphere();return geo;
}

export function grove(scene,advent=false){
  const original=scene.children.find(o=>o.isInstancedMesh&&o.geometry.type==='BufferGeometry'&&o.instanceColor
    &&o.count===(pines.length*4+6)*2);
  if(!original)throw Error('未找到远景松树实例');
  const levels=[whorl(0),whorl(1),whorl(2)];
  if(advent)levels.push(whorl(0,true));
  const groups=new Map(),matrix=new T.Matrix4(),color=new T.Color();
  let count=0;
  // Two old instances describe the same tier. Replace them together *before*
  // barriers records localOpacity, so snow and needle cutaways cannot separate.
  for(let i=0;i<original.count;i+=2){
    original.getMatrixAt(i,matrix);const e=matrix.elements;
    const local=advent&&Math.abs(e[12])<38&&e[14]>75;
    const key=e[12]===0&&e[14]===0?'star':local?
      'walk'+Math.floor(e[12]/9)+','+Math.floor(e[14]/9):Math.floor(e[12]/22)*32+Math.floor(e[14]/22);
    if(solstice&&key!=='star'&&i%8)continue;
    if(!groups.has(key))groups.set(key,[]);
    if(solstice&&key!=='star'){
      // One set of four paired instances per trunk, in town.js order.
      for(let j=0;j<6;j++)groups.get(key).push(i);
      count+=6;
    }else{
      groups.get(key).push(i);count++;
    }
  }
  const tiles=[],material=new T.MeshLambertMaterial({vertexColors:true});
  for(const [key,indices] of groups){
    const part=new T.InstancedMesh(levels[0],material,indices.length);
    if(key==='star')part.name='plaza-star-fir';
    else if(solstice)part.name='snow-fir';
    const bounds=new T.Box3();
    indices.forEach((i,n)=>{
      original.getMatrixAt(i,matrix);
      if(solstice&&key!=='star'){
        const e=matrix.elements;
        streetLayer(matrix,pines[i/8],Math.hypot(e[0],e[2]),i/8,n%6);
      }else if(noel&&key==='star'){
        const e=matrix.elements;
        const wide=1.066+.025*n;
        const rise=solstice?[5.14,4.81,4.45,4.08,3.59,3.32][n]/e[5]:n===5?.822:.84;
        if(solstice)matrix.multiply(new T.Matrix4().makeRotationY([0,.276,-.065,.246,-.088,.218][n]));
        matrix.scale(new T.Vector3(wide,rise,wide));
        e[13]+=.64+.021*n;
      }
      const e=matrix.elements;bounds.expandByPoint(new T.Vector3(e[12],e[13],e[14]));
      part.setMatrixAt(n,matrix);
      color.setHex([0xffffff,0xf2faff,0xfaf6f4,0xedf5ff][(i/2)%4]);
      part.setColorAt(n,color);
    });
    part.receiveShadow=true;
    part.computeBoundingSphere();part.boundingSphere.radius+=1.2;
    scene.add(part);tiles.push({part,bounds,star:key==='star',geo:[],lod:-1});
  }
  original.removeFromParent();original.dispose();
  let low=false;
  return {tiles:tiles.length,count,set(value){low=value;},
    update(view){
      for(const tile of tiles){
        const {part,bounds,geo,lod}=tile;
        const distance=bounds.distanceToPoint(view.camera.position);
        // Hysteresis avoids seam flicker at a stationary turning point.
        const distant=advent&&distance>(low?43:76)+(lod===3?-7:0);
        const medium=noel&&tile.star?(low?42:65):(low?18:37);
        const next=distant?3:!low&&distance<(tile.star?48:lod===2?13:10)?2:distance<medium+(lod===1?4:0)?1:0;
        if(next===lod)continue;
        geo[lod<0?0:lod]=part.geometry;
        if(!geo[next]){
          const g=geo[next]=new T.BufferGeometry(),src=levels[next];
          for(const k of ['position','color','normal'])g.setAttribute(k,src.attributes[k]);
          g.setIndex(src.index);g.setAttribute('localOpacity',geo[0].attributes.localOpacity);
        }
        part.geometry=geo[next];part.castShadow=next===1||next===2;
        tile.lod=next;
      }
    },
    dispose(){
      for(const tile of tiles)for(const g of tile.geo)if(g&&g!==tile.part.geometry)g.dispose();
      for(const g of levels)g.dispose();
    }
  };
}
