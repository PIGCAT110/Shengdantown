import * as T from 'three';
import {textureContext} from '../advent/enabled.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {paint,pi,seeded,tau,turned} from './craft.js';

// A 3D emission field inside the opening. Sample along the local camera
// ray so stepping to the side reveals the embers behind the split logs.
export function logFire(room,ox){
  const t={value:0};
  const material=new T.ShaderMaterial({
    uniforms:{t},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 surface,ray;
      void main(){
        surface=position;
        vec4 p=modelViewMatrix*vec4(position,1.);
        ray=p.xyz*mat3(modelViewMatrix);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 surface,ray;
      uniform float t;
      float grain(vec2 q){
        vec3 a=fract(q.xyx*vec3(.1432,.1361,.1027));
        a+=dot(a,a.yzx+43.951);
        return fract((a.x+a.z)*a.y);
      }
      float noise(vec2 q){
        vec2 s=floor(q),f=fract(q);f=f*f*(3.-2.*f);
        return mix(mix(grain(s),grain(s+vec2(1.,0.)),f.x),
              mix(grain(s+vec2(0.,1.)),grain(s+1.),f.x),f.y);
      }
      void main(){
        vec3 v=normalize(ray);
        vec3 ext=vec3(.543,.411,.119);
        vec3 ends=(ext-sign(v)*surface)/max(abs(v),vec3(.00001));
        float stepSize=min(ends.x,min(ends.y,ends.z))/15.;
        vec3 p=surface+vec3(0.,.411,0.)+v*(.5*stepSize);
        vec3 radiance=vec3(0.);
        float pass=1.;
        for(int i=0;i<15;i++){
          float y=p.y;
          float drift=sin(14.*y-4.27*t+p.x*11.+p.z*9.)+.44*sin(31.*y-8.3*t+32.*p.x);
          float x=p.x+.071*drift*y;
          vec2 flow=vec2(7.41*x+1.85*p.z,4.91*y-2.62*t);
          float shape=noise(flow)+.46*noise(flow*2.12+vec2(7.3+y,1.39*t))
                      +.21*noise(flow*4.09+vec2(13.9,2.3*t));
          // A diffuse bed and curled tongues fed by the gaps in the logs.
          float bed=1.-smoothstep(.29,.504,abs(p.x));
          float ribbons=.5+.5*cos(42.*x+6.*p.z+2.04*shape);
          float heat=.145+shape*.548+.392*ribbons-1.179*y-.38*abs(x);
          float body=1.-smoothstep(.017,.098,abs(p.z+.024*drift));
          float alpha=body*bed*smoothstep(.0,.082,y)*(1.-smoothstep(.624,.8,y));
          float density=alpha*smoothstep(.272,.382,heat)*stepSize*20.;
          vec3 hue=mix(vec3(1.1,.031,.001),vec3(4.09,1.072,.041),smoothstep(.31,.485,heat));
          hue=mix(hue,vec3(5.32,3.91,.851),smoothstep(.458,.703,heat));
          radiance+=density*pass*hue;
          pass*=exp(-1.29*density);
          p+=v*stepSize;
        }
        gl_FragColor=vec4(radiance,1.);
      }`
  });
  const flame=new T.Mesh(new T.BoxGeometry(1.086,.822,.238),material);
  flame.name='柴火';flame.position.set(ox,1.222,-2.893);room.add(flame);
  return (clock,still)=>{if(!still)t.value=clock;};
}

const gold=0xe9a454,cedar=0xbf713e,beam=0x854225,green=0x375d4b;
const rock=new RoundedBoxGeometry(1,1,1,5,.144);
const p=rock.attributes.position;
for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const a=.012*Math.cos(11*z+5*y)+.01*Math.sin(10*x-14*z);
  p.setXYZ(i,x*(1+a),y*(1+.036*Math.cos(8*x-2*z)),z*(1+.012*Math.cos(9*x+14*y)));
}
export const fieldstone=rock;
// Score the top into the crust instead of superimposing lighter solids.
// Keep the shared texture continuous across the split and the browned sides.
function bread(type){
  const g=new T.SphereGeometry(1,104,58),p=g.attributes.position;
  const colors=new Float32Array(p.count*3);
  const {abs,sin,cos,exp,max,min}=Math,soft=T.MathUtils.smoothstep;
  const crust=new T.Color(0xa24716),sugar=new T.Color(0xf79636),cream=new T.Color(0xffdb9b),c=new T.Color();
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
    const s=x-.223*z+.043*sin(z*5.3);
    const m=type===0?min(abs(s),abs(abs(s)-.443)):
      type===1?min(abs(x-z*.796),abs(x+z*.796)):abs(abs(x)-.275+.12*sin(z*3.1));
    const cut=exp(-m*m*132)*soft(y+.394*z,-.132,.533);
    const rise=.01*sin(14*x+11*z)*cos(15*z-3*y)+.027*cos(4*z+5*y);
    const k=1+rise-.083*cut;
    p.setXYZ(j,x*k,max(-.66,y*k),z*k);
    c.copy(crust).lerp(sugar,.093+.83*soft(y,-.64,.48)+.53*rise)
      .lerp(cream,min(.91,cut*1.43)).multiplyScalar(.86+.23*soft(y,.45,1));
    c.toArray(colors,j*3);
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();
  return g;
}
export function freshBread(w,kit){
  const loaves=[0,1,2].map(bread);
  const mat=kit.mats.crust=kit.mats.leather.clone();
  mat.roughness=.846;mat.vertexColors=true;mat.bumpScale=.00049;
  const seed=seeded(21);
  for(let k=0;k<6;k++){
    const x=(k%3-1)*.532-.08,y=1.729+.605*Math.floor(k/3),z=-3.94+seed()*.044;
    const h=[.168,.18,.166,.173,.147,.196][k],r=[.245,.224,.231,.233,.25,.203][k];
    w.put(loaves[[0,1,2,2,0,1][k]],'crust',[0xffefdb,0xffe6c3,0xffffff][k%3],
      x,y+h*.66,z,r,h,.19,0,seed()*.49-.24);
    w.put('disk','shadow',0x4c1f0c,x,y+.003,z,.586,1,.421);
    if(k===1||k===3||k===5){
      for(let i=0;i<41;i++){
        const a=seed()*tau,f=.44+.482*seed(),v=f*Math.sin(a),u=f*Math.cos(a);
        const s=h*Math.sqrt(1-f*f);
        w.ball('plain',i%2?0xe09d4b:0xffdf93,x+r*u,y+h*.66+s,z+.19*v,.005,.003,.011,
          Math.asin(v),a,-Math.asin(u));
      }
    }
  }
}

function limestone(){
  const rng=seeded(912);
  const map=paint(512,(g,n)=>{
    g.fillStyle='#eee4dc';g.fillRect(0,0,n,n);
    // Smooth octaves of mineral colour, continuous at UV boundaries.
    for(const [size,a] of [[6,.118],[14,.107],[39,.083],[114,.069],[268,.058]]){
      const tile=document.createElement('canvas');tile.width=tile.height=size+2;
      const b=textureContext(tile);
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        b.fillStyle=rng()<.51?'#fffaf0':rng()<.34?'#a28578':'#574539';
        b.fillRect(x+1,y+1,1,1);
      }
      b.drawImage(tile,1,0,1,size+2,size+1,0,1,size+2);
      b.drawImage(tile,size,0,1,size+2,0,0,1,size+2);
      b.drawImage(tile,0,1,size+2,1,0,size+1,size+2,1);
      b.drawImage(tile,0,size,size+2,1,0,0,size+2,1);
      g.globalAlpha=a;g.drawImage(tile,1,1,size,size,0,0,n,n);
    }
    g.globalAlpha=.32;
    for(let i=0;i<780;i++){
      g.beginPath();g.fillStyle=i%2?'#624539':'#fff5df';g.arc(rng()*n,rng()*n,.3+rng()*.93,0,tau);g.fill();
    }
  });
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.004,roughness:.837});
}

// Resolve the broad shadow of the worktop in the local frame of the room.
// A pendant and a lower side fire cast different penumbras. The wider
// term is the loss of sky irradiance on the boards beneath the tabletop.
function shelter(shader){
  shader.vertexShader='varying vec3 joinery;\n'+shader.vertexShader.replace(
    '#include <project_vertex>',`
      joinery=(instanceMatrix*vec4(transformed,1.)).xyz;
      #include <project_vertex>`);
  shader.fragmentShader='varying vec3 joinery;\n'+shader.fragmentShader.replace(
    '#include <opaque_fragment>',`
      vec2 localPt=joinery.xz+vec2(0.,.47);
      vec2 quadrant=abs(localPt);
      if(joinery.y<.1) {
        // Rounded working surface, projected from the pendant to the floor.
        float beam=length(vec2(max(0.,quadrant.x-1.293),quadrant.y));
        float shade=1.-smoothstep(.714,1.41,beam);
        float foot=length(quadrant-vec2(1.052,.443));
        float leg=1.-smoothstep(.049,.218,foot);
        float wall=min(3.17-quadrant.x,joinery.z+3.467);
        float plinth=length(max(abs(joinery.xz+vec2(2.068,3.4))-vec2(1.004,.68),0.));
        float contact=1.-smoothstep(.02,.415,min(wall,plinth));
        // Soft light from the opening and bounce from the pine cupboards.
        vec3 tint=mix(vec3(1.),vec3(.755,.834,.928),shade);
        float under=1.-smoothstep(.018,.697,abs(localPt.y));
        float top=1.-smoothstep(.72,1.556,quadrant.x);
        tint*=1.-.16*under*top;
        tint*=1.-.37*contact;
        tint*=1.-.55*leg;
        outgoingLight*=tint;
        outgoingLight+=vec3(.102,.024,.003)*exp(-1.52*plinth)*smoothstep(.025,.137,plinth);
      } else if(joinery.y>.82) {
        float tray=length(max(abs(localPt-vec2(.015,0.))-vec2(.526,.382),0.));
        float bowl=length(joinery.xz-vec2(.938,-.744));
        vec2 pin=joinery.xz-vec2(.871,-.185);
        float pinFoot=length(vec2(max(abs(dot(pin,vec2(.858,-.514)))-.219,0.),
          dot(pin,vec2(.514,.858))));
        float shade=max(1.-smoothstep(.0,.048,tray),1.-smoothstep(.08,.178,bowl));
        shade=max(shade,1.-smoothstep(.019,.093,pinFoot));
        outgoingLight*=1.-shade*.43;
      }
      #include <opaque_fragment>`);
}

export function stove(w,kit,sky){
  const {put,box,cube,ball,dot,stick}=w;
  kit.mats.fieldstone=limestone();
  const polish=kit.mats.plank=kit.mats.wood.clone();
  polish.onBeforeCompile=shelter;
  polish.roughness=.394;polish.bumpScale=.00172;
  polish.roughnessMap=polish.map;
  polish.envMap=kit.metalSky;polish.envMapIntensity=.351;
  // Board seams catch a little occlusion while their bevel catches firelight.
  const plank=new RoundedBoxGeometry(1,1,1,2,.024);
  for(let i=-10;i<=10;i++){
    const z=i*.401;
    put(plank,'plank',[0xad6437,0xba7345,0xb9693d,0xc37b46,0xac633a][(i+10)%5],
      0,.047,z,6.49,.021,.397);
    cube('wood',0x472417,0,.056,z+.199,6.49,.002,.006);
    const seam=i%2===0?1.34:-1.75;
    cube('wood',0x61311e,seam,.0575,z,.005,.0007,.392);
    for(const s of [-1,1])dot('plain',0x783f25,seam+.037*s,.058,z+.141*s,.007,.001,.007);
  }
  kit.mats.coolPane=new T.MeshBasicMaterial({map:sky,color:new T.Color(.846,.94,1.184)});
  for(const s of [-1,1])for(const v of [-2.57,2.57]){
    // Both flanks have real jambs, a projecting sill and a gathered drape.
    const u=s*3.149;
    cube('coolPane',0xffffff,s*3.201,1.63,v,.011,1.589,1.441);
    for(const d of [-1,1]){
      box('post',beam,u,1.63,v+d*.738,.124,1.746,.103);
      box('post',cedar,u-.04*s,1.63,v+d*.802,.066,1.878,.049);
      box('wood',beam,u,1.63+d*.827,v,.146,.109,1.687);
      for(let j=-1;j<=1;j++){
        const a=.615+j*.074;
        ball('felt',j?0xa14832:0xbd5c41,u-.088*s,1.969,v+d*a,.043,.572,.068,-.19*d);
        ball('felt',j?0xaa4834:0xcc6850,u-.086*s,1.126,v+d*(a+.046),.045,.34,.067,.207*d);
      }
      box('copper',gold,u-.09*s,1.432,v+d*.696,.131,.053,.266);
    }
    for(let i=-1;i<=1;i++)box('post',0x60301d,u,1.625,v+i*.361,.084,1.599,.036);
    for(let i=-1;i<=1;i++)box('wood',0x64341e,u,1.63+i*.394,v,.081,.042,1.554);
    box('wood',cedar,u-.01*s,.751,v,.402,.1,1.845);
    box('wood',green,u-.034*s,.682,v,.301,.05,1.799);
    box('wood',beam,u-.017*s,2.567,v,.251,.127,1.919);
    for(let i=-4;i<=4;i++){
      const z=v+i*.356;
      box('post',i%2?0x50705b:0x456657,s*3.186,.334,z,.056,.538,.351);
      box('post',green,s*3.143,.323,z,.073,.437,.263);
    }
    for(const y of [.133,.584,.639])box('wood',y===.639?cedar:green,s*3.115,y,v,.146,.075,3.183);
    if(v<0){
      const u0=s*3.012;
      const crocket=turned([[0,0],[.078,0],[.088,.015],[.108,.181],[.126,.185],[.126,.207],[.118,.216],[0,.211]]);
      put(crocket,'enamel',0xa35730,u0,.798,v+.254,1,1,1);
      for(let j=0;j<9;j++){
        const y=1.036+.139*Math.cos(j*2.25),z=v+.254+.161*Math.sin(j*1.46);
        stick('plain',0x405331,[u0,.943,v+.254],[u0+.043,y,z],.006);
        ball('plain',j%2?0x346439:0x567830,u0+.04,y,z,.044,.109,.023,j*.648);
        for(const d of [-1,1])dot('enamel',0xaa251d,u0+.063,y+.024,z+d*.016,.023,.024,.024);
      }
    }
  }
  // Radiating arch stones and cut quartz on a deep hearth ledge.
  const ox=-2.068;
  const plate=new RoundedBoxGeometry(1,1,1,4,.077);
  for(let j=-2;j<=2;j++){
    put(plate,'fieldstone',j%2?0xe2b493:0xeec8ac,ox+j*.437,.729,-2.912,.43,.132,.793);
  }
  box('wood',0x633322,ox,.654,-2.688,2.084,.061,.29);
  for(let j=-4;j<=4;j++)box('plain',0x5d3022,ox+j*.099,.868,-2.674,.014,.113,.023);
  box('enamel',0x6e4437,ox,.809,-2.693,1.069,.044,.068);
  for(const s of [-1,1]){
    stick('enamel',0x422c26,[ox+s*.487,.786,-2.659],[ox+s*.487,1.03,-2.658],.024);
    dot('copper',0xcd7a3d,ox+s*.487,1.029,-2.658,.038,.043,.038);
  }
}

export function pastry(w,kit){
  const {put,box,dot,ball,stick}=w;
  const stripe=new T.TorusGeometry(1,.031,10,64);
  for(const y of [.855,1.04,1.062]){
    const r=y===.855?.103:y===1.04?.191:.197;
    put(stripe,'enamel',y<1?0xb4e1e6:0x70b8c4,.938,y,-.744,r,r,.132,pi/2);
  }
  for(let i=0;i<26;i++){
    const a=tau*i/26;
    ball('enamel',0xc5e4eb,.938+.164*Math.sin(a),.967,-.744+.164*Math.cos(a),.018,.098,.013,.534,a);
  }
  const rail=new T.TorusGeometry(1,.032,8,64);
  for(const y of [1.072,1.34]){
    put(rail,'copper',0xec9a47,.302,y,-3.86,.225,.225,.119,pi/2);
  }
  for(const s of [-1,1]){
    put('ring','enamel',0x804528,.302+.239*s,1.271,-3.837,.084,.049,.137,pi/2);
    for(const t of [-1,1])dot('copper',gold,.302+.149*s,1.26+.037*t,-3.69,.014,.014,.014);
    for(const r of [.247,.259]){
      const u=.871+s*r*.858,z=-.185-s*r*.514;
      put('ring','wood',0x92582e,u,.925,z,.073,.073,.033,0,pi/2+.54);
    }
    for(const u of [-.658,-.298,.062,.422,.782]){
      box('wood',0x884927,u,.775,-.47+.684*s,.005,.087,.001);
    }
    box('wood',0xb06131,0,.799,-.47+s*.679,1.69,.013,.013);
  }
  for(let i=0;i<6;i++){
    const x=-.64+i*.7;
    for(const s of [-1,1]){
      box('post',green,x+s*.254,.492,-3.43,.039,.623,.042);
      box('wood',green,x,.492+s*.29,-3.426,.487,.03,.052);
    }
  }
  const jug=turned([[0,0],[.08,0],[.084,.031],[.109,.177],[.093,.197],[.087,.158],[0,.145]]);
  put(jug,'enamel',0x427261,-.595,1.042,-3.785,1,1,1);
  for(let i=-2;i<3;i++){
    stick('wood',cedar,[-.598,1.185,-3.786],[-.599+.084*i,1.541-.03*i,-3.769],.013);
    ball('wood',0xdca063,-.599+.084*i,1.541-.03*i,-3.769,.047,.082,.021,0,.23*i,-.231*i);
  }
  const whiskPath=[];
  for(let i=0;i<15;i++)whiskPath.push(new T.Vector3(.179*Math.sin(pi*i/14),.028*Math.sin(tau*i/14),0));
  const whisk=new T.TubeGeometry(new T.CatmullRomCurve3(whiskPath),28,.0026,6);
  for(let k=0;k<4;k++)put(whisk,'copper',gold,-.911,.882,-.157,1,1,1,k*.785,-.8);
  stick('wood',0xbe7640,[-.911,.884,-.157],[-1.149,.884,-.423],.028);
}
