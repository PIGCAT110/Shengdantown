import * as T from 'three';
import {paint,seeded,pi,tau} from '../corner/craft.js';

function room(){
  const rand=seeded(10951);
  return paint(1024,(g,n)=>{
    const light=(x,y,r,stops)=>{
      const gradient=g.createRadialGradient(x,y,0,x,y,r);
      for(const [p,c] of stops)gradient.addColorStop(p,c);
      g.fillStyle=gradient;g.fillRect(x-r,y-r,2*r,2*r);
    };
    g.fillStyle='#081024';g.fillRect(0,0,n,n);
    light(495,442,595,[[0,'#274976'],[.63,'#102546'],[1,'#070c1c']]);
    for(let k=0;k<80;k++){
      const x=rand()*n,y=rand()*n,r=28+rand()*135;
      light(x,y,r,[[0,k%2?'#00041355':'#4160912a'],[1,'#142a4100']]);
    }
    g.globalCompositeOperation='lighter';
    for(let k=0;k<110;k++){
      const x=rand()*n,y=rand()*n;
      if(Math.abs(x-512)<220&&y>101)continue;
      const s=6+rand()**2*27;
      g.globalAlpha=.047+rand()**3*.55;
      light(x,y,s*3.54,[[0,'#ffc069'],[.25,'#ea862560'],[1,'#fa8c3400']]);
      light(x,y,s,[[0,'#eba752'],[.57,'#ff9d42'],[.95,'#ffab5b00']]);
    }
    g.globalCompositeOperation='source-over';g.globalAlpha=1;
  });
}
function sprig(scene,x,y,z,flip){
  const rand=seeded(1426+flip),root=new T.Group();
  root.position.set(x,y,z);root.scale.x=flip;scene.add(root);
  const geo=new T.ConeGeometry(.011,.15,5);
  geo.translate(0,.075,0);geo.rotateZ(-pi/2);
  const needles=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.66}),8*104);
  const temp=new T.Object3D(),c=new T.Color();
  for(let j=0;j<8;j++)for(let k=0;k<104;k++){
    const u=k/104,a=(j-4)*.18,b=k*2.36,r=.3+rand()*.26;
    const w=1-u*.48;
    temp.position.set(-.48+u*r*Math.cos(a),u*.138*Math.sin(a*4)+.08+Math.sin(b)*.026,u*r*Math.sin(a));
    temp.rotation.set(b,a+Math.sin(b)*w,(.39+rand()*.48)*Math.cos(b),'YZX');
    temp.scale.setScalar(.48+rand()*.74);temp.updateMatrix();
    needles.setMatrixAt(j*104+k,temp.matrix);needles.setColorAt(j*104+k,c.setHSL(.31+rand()*.09,.32,.072+rand()*.148));
  }
  root.add(needles);
  const red=new T.MeshStandardMaterial({color:0xba1930,roughness:.235});
  for(let k=0;k<7;k++){
    const berry=new T.Mesh(new T.SphereGeometry(.034+rand()*.013,18,12),red);
    berry.position.set(-.13-rand()*.22,.126+rand()*.1,rand()*.14);root.add(berry);
  }
  return root;
}
export function parlour(scene,kit){
  const festive=typeof __PARLOUR__!=='undefined'&&__PARLOUR__;
  const sky=festive?new T.TextureLoader().load(festive):room();
  sky.colorSpace=T.SRGBColorSpace;scene.background=sky;
  const lit=(x,y,z,tint,level)=>{
    const l=new T.DirectionalLight(tint,level);l.position.set(x,y,z);scene.add(l);
  };
  lit(-4,2,2,0xffd29c,2.1);lit(1,1,-1,0xa1c7ff,1.8);lit(2,.5,1,0xffb071,1.07);
  scene.add(new T.HemisphereLight(0xa4c0ec,0xdf987b,1.09));
  const table=new T.Mesh(new T.PlaneGeometry(30,11.5),new T.ShaderMaterial({transparent:true,
    vertexShader:`
      varying vec3 p;
      void main(){p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`
      varying vec3 p;
      float h(vec2 uv){vec3 a=fract(uv.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
      float noise(vec2 uv){vec2 f=fract(uv);uv=floor(uv);f=f*f*(3.-2.*f);
        return mix(mix(h(uv),h(uv+vec2(1,0)),f.x),mix(h(uv+vec2(0,1)),h(uv+1.),f.x),f.y);}
      void main(){
        vec2 w=p.xz;
        float grain=.34+noise(vec2(w.x*4.,w.y*62.+sin(8.*w.x)*.53))*.49+noise(w*vec2(16.,195.))*.34;
        vec3 wood=vec3(.084,.032,.018)*grain*grain;
        vec3 c=wood*(.75+.32*cos(w.y*3.4))+vec3(.009,.013,.033);
        float warm=exp(-pow(abs(w.x+1.17)*2.5,1.4))+.7*exp(-pow(abs(w.x-.94)*3.,1.8));
        c+=vec3(.384,.134,.036)*warm*grain*grain*exp(-abs(w.y+.36)*.95);
        float shadow=smoothstep(.58,1.16,length(w*vec2(1.,1.23)));
        c*=mix(.047,1.,shadow);
        c*=.15+.85*smoothstep(.083,.191,length(vec2(abs(w.x)-.56,w.y-.37)));
        c*=exp(-.78*max(0.,w.y-.77));
        gl_FragColor=vec4(mix(c,vec3(.007,.012,.032),smoothstep(1.23,4.6,-w.y)),1.-smoothstep(2.3,5.67,-w.y));
        #include <colorspace_fragment>
      }`
  }));
  table.rotation.x=-pi/2;table.position.y=-1.223;scene.add(table);
  const pine=sprig(scene,-1.332,-1.206,.663,1),right=sprig(scene,1.57,-1.214,.79,-1);
  for(const p of [pine,right]){
    const contact=new T.Mesh(new T.PlaneGeometry(.93,.51),
      new T.MeshBasicMaterial({map:kit.radial,color:0x0e0408,transparent:true,opacity:.98,depthWrite:false}));
    contact.position.set(-.214,-1.216-p.position.y,.04);contact.rotation.x=-pi/2;contact.renderOrder=1;p.add(contact);
  }
  // Contact occlusion and warm candlelight stay anchored to the actual feet.
  if(festive){
    table.visible=false;
    for(const [x,z,r,w] of [[0,0,2.84,1.77],[0,.06,2.1,1.56],[-.56,.37,.39,.32],[.56,.37,.39,.32]]){
      const shade=new T.Mesh(new T.PlaneGeometry(r,w),new T.MeshBasicMaterial({
        color:0x1b0703,transparent:true,depthWrite:false,map:kit.radial,opacity:.94
      }));
      shade.position.set(x,-1.221,z);shade.rotation.x=-pi/2;scene.add(shade);
    }
  }
  const bulbs=[];
  for(const [x,y,z,s] of [[-1.68,.63,-.74,.18],[-1.23,.47,-.1,.106],[-1.89,-.57,-.58,.143],
    [1.34,-.25,-.329,.153],[1.64,.59,-.7,.195],[1.54,-.88,-.416,.091],[-1.27,-1.014,.714,.09]]){
    const bulb=new T.Sprite(new T.SpriteMaterial({map:kit.radial,color:0xffab47,transparent:true,
      blending:T.AdditiveBlending,depthWrite:false}));
    bulb.scale.setScalar(s*2.92);bulb.position.set(x,y,z);
    scene.add(bulb);bulbs.push(bulb);
  }
  return (a,t)=>{
    const aspect=festive?1.778:1.64;sky.repeat.set(Math.min(1,a/aspect),Math.min(1,aspect/a));
    sky.offset.set(.5-sky.repeat.x*.5,.5-sky.repeat.y*.5);
    pine.visible=right.visible=!festive&&a>.98;
    for(const [k,b] of bulbs.entries())b.material.opacity=(festive?.27:.77)+.157*Math.cos(t*.97+2*k);
  };
}
