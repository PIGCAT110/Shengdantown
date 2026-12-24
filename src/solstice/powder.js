import {seeded} from '../corner/craft.js';

// The blue channel shares the height field's repeat boundary and mip chain.
// Single grains sit on a fine, faint bed. A few wider flakes have a soft rim
// so the lit core contracts gently when the footprint grows on a camera move.
export function iceMask(data,n){
  const rng=seeded(1217);
  for(let i=2;i<data.length;i+=4)data[i]=Math.floor(61*rng());
  for(let i=0;i<n*n*.029;i++){
    const x=Math.floor(rng()*n),y=Math.floor(rng()*n);
    const strength=.58+.42*rng(),wide=rng()<.16;
    const grain=(u,v,k)=>{
      const index=4*((x+u+n)%n+((y+v+n)%n)*n)+2;
      data[index]=Math.max(data[index],Math.round(k*strength));
    };
    grain(0,0,255);
    if(wide){
      grain(0,1,141);grain(0,-1,106);grain(1,0,152);grain(-1,0,122);
    }
  }
}

// Use the existing three reads for different spatial scales. Turn each
// octave so the repeating relief cannot line up into a grid in long views.
export const softCrust=`
  vec3 frostedP=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
  vec2 snowUV=frostedP.xz+vec2(.21,.33)*frostedP.y;
  vec3 crustNormal=normal*mat3(viewMatrix);
  float powderTop=smoothstep(-.14,.93,crustNormal.y);
  // At a rolled edge a projected grain can stretch into a long streak.
  // Suppress only the microdetail as the projection becomes tangent.
  float crystalFace=smoothstep(.26,.85,abs(dot(crustNormal,vec3(-.21,1.,-.33))));
  float snowD=length(vViewPosition);
  float snowPixel=max(length(dFdx(snowUV)),length(dFdy(snowUV)));
  float powderK=crystalFace*(1.-smoothstep(7.,21.,snowD))*(1.-smoothstep(.031,.102,snowPixel));
  float sugarK=crystalFace*(1.-smoothstep(.009,.033,snowPixel));
  vec4 powderDrift=texture2D(snowRelief,snowUV*.167);
  mat2 snowTurn=mat2(.8,.6,-.6,.8);
  vec4 powderFine=texture2D(snowRelief,snowTurn*snowUV*.493+powderDrift.rg*.004);
  vec4 sugar=texture2D(snowRelief,vec2(snowUV.y,-snowUV.x)*.311+vec2(.37,.68));
  float bed=.56*powderDrift.a+.29*powderFine.a+.15*sugar.a;
  vec2 undulation=powderDrift.rg-.502+((powderFine.rg-.502)*snowTurn)*.79*powderK;
  // Packed troughs keep the blue of the sky. Higher ridges catch the sun.
  vec2 furrow=-.29*undulation-.187*vec2(.502-sugar.g,sugar.r-.502)*powderK;
  vec3 driftN=mat3(viewMatrix)*vec3(furrow.x,0.,furrow.y);
  normal=normalize(normal+driftN*(.47+.53*powderTop));
  float crushedIce=(powderFine.b-.145)*sugarK+(sugar.b-.145)*powderK;
  diffuseColor.rgb*=mix(vec3(.638,.708,.878),vec3(1.18,1.142,1.09),bed);
  diffuseColor.rgb*=mix(vec3(.683,.754,.923),vec3(.964,.986,1.),powderTop)+.32*crushedIce;
`;

export const iceLight=`
  float viewD=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
  // The mask never moves. Only a fraction of its brightness changes slowly,
  // and snowTime freezes when the reduced-motion setting is on.
  float pulse=.5+.5*sin(.92*snowTime+12.*powderDrift.a+7.*sugar.a);
  float flakes=smoothstep(.293,.817,sugar.b)+.64*smoothstep(.358,.86,powderDrift.b);
  float glint=powderK*(flakes*(.075+.246*pulse)+.125*sugarK*smoothstep(.31,.84,powderFine.b));
  vec3 gleam=mix(vec3(1.,.91,.783),vec3(.612,.782,1.),evening);
  outgoingLight+=gleam*glint*(.42+.58*powderTop);
  outgoingLight+=viewD*mix(vec3(.062,.081,.13),vec3(.028,.046,.09),evening);
`;
