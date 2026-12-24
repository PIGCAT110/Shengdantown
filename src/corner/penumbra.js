import * as T from 'three';

// Contact-hardening directional shadows for the three large snow receivers.
// A nine-point blocker survey estimates separation in metres. Integrating
// over fixed texel centres keeps the penumbra noise-free as the camera moves.
// Only the border of the cast shadow needs the large filter.
const filter=`
  float winterMask=-1.;
  #if defined(SHADOWMAP_TYPE_PCF_SOFT)
    vec3 sc=shadowCoord.xyz/shadowCoord.w;
    vec2 px=sc.xy*shadowMapSize;
    vec3 dx=dFdx(vec3(px,sc.z)),dy=dFdy(vec3(px,sc.z));
    if(shadowRadius>.01&&all(greaterThan(sc,vec3(.002)))&&all(lessThan(sc,vec3(.998)))){
      float det=dx.x*dy.y-dx.y*dy.x;
      vec2 grad=abs(det)<.00000001?vec2(0.):vec2(dx.z*dy.y-dx.y*dy.z,dx.x*dy.z-dx.z*dy.x)/det;
      grad=clamp(grad,vec2(-.00037),vec2(.00037));
      vec2 base=floor(px)+.5,offset=base-px;
      float compare=sc.z+shadowBias+dot(grad,offset);
      float blockers=0.,separation=0.;
      for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
        vec2 delta=vec2(x,y)*4.;
        float d=unpackRGBAToDepth(textureLod(shadowMap,(base+delta)/shadowMapSize,0.));
        float gap=compare+dot(grad,delta)-d;
        blockers+=step(.0,gap);
        separation+=clamp(gap*164.5,0.,6.);
      }
      if(blockers==9.)winterMask=0.;
      else if(blockers>0.){
        float spread=min(5.27,.947+shadowRadius*separation/blockers);
        if(spread>1.16){
          float sum=0.,weight=0.;
          for(int j=-5;j<=5;j++)for(int i=-5;i<=5;i++){
            vec2 delta=vec2(i,j);
            vec2 v=(delta+offset)/spread;
            float kernel=max(0.,1.-dot(v,v));
            if(kernel>0.){
              float d=unpackRGBAToDepth(textureLod(shadowMap,(base+delta)/shadowMapSize,0.));
              float seen=step(compare+dot(grad,delta),d);
              sum+=seen*kernel*kernel;weight+=kernel*kernel;
            }
          }
          winterMask=sum/max(.0001,weight);
        }
      }
    }
  #endif
`;
const source=T.ShaderChunk.shadowmap_pars_fragment;
const signature=/float getShadow\([^{}]*?\)\s*\{/;
const result='return mix( 1.0, shadow, shadowIntensity );';
if(!signature.test(source)||!source.includes(result))throw new Error('Directional shadow shader is unavailable.');
const extended=source.replace(signature,m=>m+filter)
  .replace(result,'return mix(1.,winterMask<0.?shadow:winterMask,shadowIntensity);');
export function snowShadow(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',extended);
}
