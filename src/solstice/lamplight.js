import * as T from 'three';

// Each voxel stores diffuse light received from the true bulb positions,
// in world metres. Layers 1–3 and 4–6 occupy two halves of the same 3D
// texture. The layers are independent even where two swags overlap.
const across=88,high=88,side=18,step=side/across;
export function firLight(rows){
  const slice=across*across,block=high*slice;
  const bytes=new Uint8Array(block*8);
  function lamp(x,y,z,lane,strength,limit){
    const u=x/step+across*.5-.5,v=z/step+across*.5-.5,w=y/step-.5;
    const offset=lane>=4?block:0;
    const radius=limit/step,lo=q=>Math.max(0,Math.ceil(q-radius)),hi=q=>Math.min(across-1,Math.floor(q+radius));
    const right=hi(u),front=hi(v),top=hi(w),max2=limit*limit;
    for(let h=lo(w);h<=top;h++){
      const dy=(h-w)*step;
      for(let j=lo(v);j<=front;j++){
        const dz=(j-v)*step,yz=dy*dy+dz*dz;
        if(yz>=max2)continue;
        let k=4*(offset+h*slice+j*across+lo(u))+(lane%4);
        for(let i=lo(u);i<=right;i++,k+=4){
          const d=yz+((i-u)*step)**2;
          if(d>=max2)continue;
          const a=1-d/max2;
          bytes[k]=Math.min(255,bytes[k]+Math.round(strength*a*a/(1+7.1*d)));
        }
      }
    }
  }
  for(const [i,bulbs] of rows.entries())for(const p of bulbs)lamp(p.x,p.y,p.z,i,195,1.57);
  // Reflections from the little lights on the gift rail share the first cue.
  for(let j=0;j<36;j++){
    const a=j*Math.PI/18;
    lamp(Math.sin(a)*6.28,.72,Math.cos(a)*6.28,6,j%2?144:212,2.15);
  }
  const tex=new T.Data3DTexture(bytes,across,across,high*2);
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.format=T.RGBAFormat;
  tex.unpackAlignment=1;tex.needsUpdate=true;
  return tex;
}

export const boughReturn=`
  if(abs(snowP.x)<9. && abs(snowP.z)<9. && snowP.y<18.){
    vec3 uv=vec3(snowP.xz/18.+.5,clamp(snowP.y/36.,.003,.497));
    vec4 a=texture(firRadiance,uv);
    vec4 b=texture(firRadiance,uv+vec3(0.,0.,.5));
    vec3 pulse=smoothstep(vec3(0.),vec3(1.),vec3(treePreview.x)-vec3(0.,1.,2.));
    float heat=dot(a.rgb,pulse)+dot(b.rgb,smoothstep(vec3(0.),vec3(1.),vec3(treePreview.x)-vec3(4.,5.,0.)))
        +a.a*smoothstep(3.,4.,treePreview.x);
    irradiance+=vec3(1.,.335,.055)*heat*5.63;
  }
`;

// A thin rim catches the cold sky on snow. The shallow clay creases take
// colour from the local ambient rather than going black under the branches.
export const firSurface=`
  vec3 leafP=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
  vec3 leafN=inverseTransformDirection(normal,viewMatrix);
  vec3 leafEye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
  float leafRim=pow(1.-clamp(dot(leafEye,leafN),0.,1.),3.);
  float whiteTip=smoothstep(.28,.64,diffuseColor.r);
  float outline=clamp(dot(leafN,normalize(vec3(-.53,.56,-.81))),0.,1.);
  float cap=pow(clamp(.5+.5*leafN.y,0.,1.),1.43);
  float wrap=clamp(.4+dot(leafN,vec3(-.47,.55,-.36)),0.,1.);
  float curl=sin(leafP.z*6.+leafP.y*9.2+sin(leafP.x*7.7));
  outgoingLight*=mix(vec3(.95,1.11,.99),mix(vec3(.603,.648,.79),vec3(1.07,1.022,1.),cap+.066*curl),whiteTip);
  float facingSun=clamp(dot(leafN,normalize(vec3(-.46,.65,.45))),0.,1.);
  float occluded=1.-smoothstep(-.76,.37,leafN.y);
  vec3 needle=outgoingLight;
  needle.g*=1.-.237*evening;
  needle=needle*.82+vec3(.031,.036,.047)*(.33+.61*(1.-evening));
  outgoingLight=mix(needle,outgoingLight,whiteTip);
  outgoingLight*=1.-.22*occluded;
  outgoingLight+=whiteTip*vec3(.088,.071,.039)*(1.-evening)*facingSun*facingSun;
  vec3 bounce=mix(vec3(.211,.214,.281),vec3(.123,.152,.35),evening);
  outgoingLight+=bounce*whiteTip*(.081*wrap+leafRim*(.36+.41*outline));
  outgoingLight+=mix(vec3(.16,.31,.148),vec3(.048,.105,.153),evening)*(.031+leafRim*.41)*outline*(1.-whiteTip);
`;
