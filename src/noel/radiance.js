import {solstice} from '../advent/enabled.js';

// Distances here are metres in the same frame as the three display bays,
// the south gable and the platform waiting room. Project light through the
// mullions on the snow itself: no stacked transparent planes or depth fights.
export const casement=`
float panesOnSnow(float along,float outwards,float halfWidth,float depth,float cols){
  float t=outwards/depth;
  float penumbra=.018+.051*clamp(t,0.,1.);
  float h=along/(1.+.19*t);
  float streetMask=smoothstep(.02,.19,t)*(1.-smoothstep(.81,1.03,t));
  float opening=1.-smoothstep(halfWidth-penumbra,halfWidth+penumbra,abs(h));
  vec2 uv=vec2((h/halfWidth+.999)*.5*cols,2.7*(t-.08));
  vec2 rim=abs(fract(uv+.5)-.5);
  vec2 pane=smoothstep(vec2(.026),vec2(.054+penumbra),rim);
  return opening*streetMask*(1.04-.49*t)*(.19+.81*pane.x*pane.y);
}
float windowFall(vec2 pos){
  float energy=0.;
  vec2 p=pos-vec2(-7.16,98.);
  if(p.x>0.&&p.x<5.65&&abs(p.y)<6.){
    float u=p.y-.29*p.x;
    float bay=clamp(floor(u/1.947+.5),-1.,1.);
    energy+=panesOnSnow(u-bay*1.947,p.x,.84,4.72-bay*.22,3.);
  }
  if(p.x<1.3&&p.x> -8.7&&p.y>3.45&&p.y<8.2){
    float u=p.x+4.34-.22*(p.y-3.45);
    energy+=panesOnSnow(abs(u)-2.13,p.y-3.45,.85,3.81,3.)*.84;
    energy+=panesOnSnow(u,p.y-3.45,.65,2.93,2.)*.53;
  }
  vec2 q=pos-vec2(23.15,120.98);
  if(q.y>0.&&q.y<5.42&&abs(q.x)<5.5)
    energy+=panesOnSnow(abs(q.x-.25*q.y)-1.84,q.y,1.26,4.96,4.);
  return energy;
}
`;

export const lanternSnow=`
  // Preserve cold blue between the individual amber pools. Height and
  // slope are evaluated from the same UVs as the grains for both snow meshes.
  vec2 pointXZ=frostedP.xz;
  float moon=smoothstep(.12,.92,evening);
  float softness=1.+(bed-.5)*.32;
  float paneLight=windowFall(pointXZ+.033*undulation);
  float lampPower=live*floorLight.r;
  float amber=(${solstice?'.055+1.28':'.07+.96'}*moon)*paneLight+(.18+.34*moon)*floorLight.b;
  amber+=lampPower*(.16+.40*moon);
  // The glow appears in the same order as the bulbs, not at world load.
  float radiusToTree=length(pointXZ);
  float distanceToFoot=(radiusToTree-6.24)*.41;
  float scallop=.77+.23*cos(atan(pointXZ.y,pointXZ.x)*16.);
  float balsam=exp(-distanceToFoot*distanceToFoot)*scallop;
  amber+=balsam*${solstice?'1.11':'.52'}*smoothstep(.03,1.04,treePreview.x);
  vec3 bounceTint=${solstice?'vec3(1.,.348,.069)':'vec3(1.,.457,.135)'};
  outgoingLight+=bounceTint*amber*softness;
  outgoingLight+=glint*vec3(1.,.823,.478)*amber*1.65;
  ${solstice?`
  // Broad pink reflected light reaches further than the bright gold pools.
  vec3 lilac=mix(vec3(.962,.973,1.035),vec3(.89,.886,1.014),moon);
  outgoingLight=mix(outgoingLight*lilac,outgoingLight,clamp(amber*1.6,0.,1.));
  float rose=smoothstep(.014,.62,balsam)*smoothstep(.13,1.81,treePreview.x);
  outgoingLight+=vec3(.187,.042,.012)*rose;
  // The podium casts scalloped shadows into the amber spill.
  float around=atan(pointXZ.y,pointXZ.x);
  float gaps=smoothstep(.04,.78,cos(around*18.+.12));
  float shield=smoothstep(6.25,6.66,radiusToTree)*(1.-smoothstep(6.81,8.79,radiusToTree));
  outgoingLight+=vec3(.52,.147,.012)*shield*gaps*rose;
  `:''}
  // Polish the windward crust without whitening the shaded hollows.
  float dust=powderK*(powderFine.a-.5)*.118;
  float crust=clamp((bed-.19)*1.72+.22*undulation.x,0.,1.);
  vec3 blue=vec3(.715,.81,.986);
  outgoingLight*=mix(blue,vec3(1.073,1.056,1.03),crust)+dust;
  ${solstice?'':`
  // A sparse second layer of sparkling ice, filtered away before it aliases.
  float prism=pow(clamp(powderDrift.b*1.43,0.,1.),3.);
  float facet=pow(.5+.5*cos(.927*snowTime+112.*bed+14.*viewD),6.);
  outgoingLight+=prism*powderK*facet*mix(vec3(.57,.72,1.),vec3(1.,.66,.26),min(amber,1.));`}
`;

// Cast bronze, varnished enamel and rounded bevels take a distinct warm
// glint when they face the key. Use object-independent world directions.
export const lustre=`
  vec3 edgeN=inverseTransformDirection(normal,viewMatrix);
  vec3 edgeV=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
  float rimF=pow(1.-clamp(dot(edgeN,edgeV),0.,1.),3.);
  float arcF=dot(reflect(-edgeV,edgeN),normalize(vec3(-.48,.62,-.57)));
  vec3 specF=vec3(1.,.71,.33)*pow(clamp(arcF,0.,1.),32.);
  outgoingLight+=specF*.64+rimF*mix(vec3(.37,.251,.142),vec3(.128,.191,.411),evening);
`;
