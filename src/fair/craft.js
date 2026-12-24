import {workshop,group,pi,tau} from '../corner/craft.js';
import {tints} from './rules.js';
import {clay} from '../advent/enabled.js';
import {bandBear,fan} from '../clay/band.js';

const gold=0xe8a746,cream=0xffe7be,green=0x165148,red=0xb72625,snow=0xfffafa,wood=0x7c3a27;
const sides=[-1,1];
function part(parent,name,kit,x,y,z,build){
  const root=group(parent,x,y,z);root.name=name;
  const b=workshop(root,kit);build(b,root);b.finish();
}
function mug(b,x,y,z,s,tint){
  b.put('ring','enamel',tint,x+.95*s,y+1.03*s,z,s*.57,s*.57,s*1.44);
  b.put('pole','enamel',tint,x,y+.84*s,z,s,1.63*s,s);
  b.put('pole','plain',cream,x,y+1.65*s,z,1.04*s,.13*s,1.04*s);
  b.put('pole','plain',0x622d20,x,y+1.73*s,z,.91*s,.06*s,.91*s);
  if(tint===tints[1]){
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      b.stick('plain',cream,[x,y+.85*s,z+s],[x+Math.sin(a)*.424*s,y+(.85+Math.cos(a)*.424)*s,z+.976*s],.098*s);
    }
  }else if(tint===tints[2]){
    for(const side of sides)b.ball('felt',0xa42922,x+side*.128*s,y+.876*s,z+.992*s,.208*s,.35*s,.069*s,0,0,-side*.59);
  }else b.put('ring','copper',gold,x,y+.849*s,z+.997*s,s*.38,s*.38,s*.94);
  for(const n of [-1,0,1])b.box('felt',cream,x+n*.4*s,y+(1.91-.11*Math.abs(n))*s,z+.19*n*s,.48*s,.49*s,.48*s,.21,n*.82,-.18);
}
function bear(b,node,kit){
  b.ball('knit',red,0,.49,0,.415,.516,.321);
  b.ball('felt',0xb36634,0,1.13,0,.49,.443,.421);
  b.ball('felt',cream,0,1.01,.336,.264,.17,.141);
  b.ball('leather',0x432520,0,1.066,.48,.084,.055,.048);
  b.box('knit',green,0,.8,0,.86,.164,.661);
  for(const s of sides){
    b.ball('felt',0x9f5b33,s*.362,1.426,0,.164,.196,.117);
    b.dot('felt',0xe39b62,s*.368,1.428,.064,.115,.128,.077);
    b.ball('plain',0x301821,s*.172,1.19,.401,.038,.051,.029);
    b.ball('leather',0x512126,s*.18,.107,.084,.142,.135,.18);
    b.ball('knit',0xf1bc64,s*.284,.911,.315,.061,.069,.042);
    part(node,'arm'+s,kit,.378*s,.676,0,m=>{
      m.stick('knit',red,[0,0,0],[s*.084,-.034,.362],.116);
      m.ball('felt',0xb96935,s*.074,-.034,.394,.127,.136,.134);
      m.stick('wood',gold,[s*.124,-.079,.324],[-.211*s,.244,.803],.024);
      m.ball('felt',cream,-.211*s,.244,.803,.075,.075,.075);
    });
  }
  b.put('pole','knit',green,0,1.597,0,.274,.287,.259);
  b.box('leather',green,0,1.482,.135,.614,.08,.464);
  b.dot('copper',gold,0,1.638,.26,.066,.067,.024);
  b.ball('knit',cream,0,1.771,0,.125,.109,.125);
}
function resident(b,s){
  const coat=[0x287568,0xca4432,0xcf842f,0x376a8b][s%4];
  for(const side of sides){
    b.ball('leather',wood,side*.126,.095,.034,.093,.115,.153);
    b.stick('knit',coat,[.15*side,.51,0],[.385*side,.592,0],.077);
    b.dot('felt',cream,.39*side,.59,0,.095,.095,.092);
    b.dot('plain',0x39221c,side*.094,.823,.236,.023,.029,.018);
  }
  b.ball('knit',coat,0,.385,0,.244,.317,.22);
  b.ball('felt',0xf5b779,0,.823,0,.263,.263,.242);
  b.ball('knit',coat,0,1.044,0,.29,.223,.263);
  b.put('pole','knit',cream,0,.971,0,.294,.107,.269);
  b.dot('felt',cream,0,1.286,0,.099,.095,.099);
  b.box('knit',s%2?green:red,0,.614,0,.514,.124,.482);
}
function playhouse(layers,o,kit,sign){
  const [base,b,top,l,board]=layers,stage=o.kind==='stage',w=stage?5.56:4.62;
  const paint=stage?red:green;
  base.box('wood',wood,0,.16,0,w,.32,3.59);
  for(let n=-4;n<=4;n++)base.box('wood',0xa0572d,0,.334,n*.397,w,.12,.386);
  base.box('copper',gold,0,.242,1.809,w,.048,.055);
  for(let n=-8;n<=8;n++)b.box('post',stage?0x153e44:0x883b2a,n*w/18,1.66,-1.53,w/17.9,2.68,.184);
  for(const s of sides){
    const x=s*(w/2-.245);
    for(const z of [-1.49,1.4]){
      b.box('post',paint,x,1.58,z,.29,2.87,.286);
      for(const y of [.54,2.55,2.76])b.box('copper',gold,x,y,z,.34,.101,.342);
    }
    b.stick('wood',wood,[x,2.21,1.4],[x-s*.79,2.98,1.4],.087);
    for(const y of [1.78,2.293])b.box('copper',gold,x, y,1.663,.368,.084,.32);
    l.box('glow',0xffc450,x,2.04,1.668,.25,.44,.247);
    for(const v of [-1,1])b.stick('enamel',wood,[x+v*.128,1.77,1.8],[x+v*.128,2.32,1.8],.019);
    const angle=.257;
    top.box('wood',paint,s*w*.248,3.32,0,w*.57,.23,3.81,0,0,-s*angle);
    top.box('snow',snow,s*w*.248,3.466,0,w*.58,.177,3.854,0,0,-s*angle);
    top.box('copper',gold,s*w*.248,3.29,1.925,w*.57,.069,.056,0,0,-s*angle);
    for(let n=0;n<8;n++){
      const q=n*w*.068;
      top.ball('snow',snow,q*s,3.766+w*.013-q*.26,1.89,.272,.129+n%3*.041,.128);
    }
  }
  top.box('wood',paint,0,2.96,0,w,.362,3.62);
  for(let n=-9;n<=9;n++){
    const x=n*w/19;
    top.box('knit',n%2?paint:cream,x,2.852,1.828,w/18.9,.38,.11);
    top.dot('felt',n%2?paint:cream,x,2.678,1.828,w/37,.094,.059);
  }
  sign(board.root,o.sign,3.21,1.985,2.047);
  l.put('disk','spill',0xffa04a,0,.05,1.51,w*1.54,1,4.61);
  if(stage){
    for(const s of sides)for(let j=0;j<5;j++)
      b.ball('knit',j%2?0x962334:red,s*(w/2-.15-j*.157),1.79,1.01,.154,1.43,.167,0,0,-s*(.01+j*.067));
    b.put('pole','wood',wood,0,.455,0,1.09,.193,1.09);
    for(let j=-4;j<=4;j++)b.dot('copper',gold,j*.452,2.51-.32*Math.cos(j*.71),-1.34,.058,.071,.035);
    if(o.opened){
      if(clay)bandBear(b.root,kit);
      else part(b.root,'drummer',kit,0,.52,-.046,(body,root)=>bear(body,root,kit));
      b.put('pole','enamel',red,0,.765,.845,.483,.632,.483);
      for(const y of [.519,1.079])b.put('pole','copper',gold,0,y,.845,.514,.065,.514);
      b.put('pole','felt',cream,0,1.124,.845,.47,.05,.47);
      for(let j=0;j<12;j++){
        const a=j*pi/6;
        b.stick('plain',cream,[Math.sin(a)*.49,.531,.845+Math.cos(a)*.49],
          [Math.sin(a+.25)*.49,1.06,.845+Math.cos(a+.25)*.49],.018);
      }
      for(let n=0;n<6;n++){
        if(clay)fan(b.root,kit,n);
        else part(b.root,'dancer'+n,kit,0,0,0,m=>resident(m,n));
      }
      part(l.root,'arch',kit,0,0,0,m=>{
        for(let j=-14;j<=14;j++){
          const x=j*.156,y=2.427+.18*(x/2.2)**2;
          m.dot('glow',j%4?0xffbd4f:0xef5236,x,y,1.855,.047,.055,.049);
        }
        for(const s of sides)for(let n=0;n<9;n++)m.dot('glow',0xffbf58,s*2.18,.56+.226*n,1.85,.044,.048,.046);
      });
    }
  }else{
    for(let j=-2;j<=2;j++){
      b.box('post',green,j*.718,1.704,-1.318,.71,1.86,.17);
      l.box('glass',0xffbd71,j*.718,1.711,-1.216,.61,1.61,.08);
    }
    b.box('wood',green,0,.751,1.15,4.1,.924,.888);
    b.box('wood',0xae6533,0,1.23,1.15,4.24,.133,1.074);
    for(let j=-4;j<=4;j++)b.dot('copper',gold,j*.435,.826,1.61,.084,.084,.028);
    mug(top,0,3.687,0,.331,red);
    if(o.cups){
      for(let n=0;n<3;n++){
        const x=.95*(n-1);
        mug(b,x,1.302,1.34,.255,tints[o.cups[n]]);
        for(let j=0;j<2;j++)part(b.root,'steam'+(2*n+j),kit,x,1.84,1.33,m=>m.dot('felt',snow,0,0,0,.038,.073,.037));
      }
    }
  }
}
export function fairModel(layers,o,kit,sign,wreath){
  const [b,m,t,l]=layers;
  if(o.kind==='stage'||o.kind==='cocoa')return playhouse(layers,o,kit,sign);
  if(o.kind==='hearth'){
    b.box('wood',wood,0,.107,0,1.47,.219,1.17);
    m.box('post',0x301b1a,0,.643,-.45,1.045,1.16,.123);
    for(const s of sides)for(let j=0;j<5;j++)
      m.box('post',j%2?0xaa4435:0x863728,s*.556,.34+.213*j,0,.318,.193,1);
    t.box('wood',wood,0,1.343,0,1.43,.24,1.13);
    t.box('snow',snow,0,1.515,0,1.49,.125,1.16);
    for(let i=-1;i<=1;i++)l.ball('glow',i?0xff5121:0xffb127,i*.183,.558,0,.178,i?.28:.456,.131,0,0,i*.15);
    for(const s of sides){
      m.stick('wood',0x522211,[s*.42,.33,-.18],[-s*.42,.37,.38],.093);
      part(m.root,'toast'+s,kit,s*.43,.88,.539,a=>{
        a.stick('wood',0xbb894f,[0,0,0],[-s*.267,-.173,-.419],.022);
        a.box('felt',0xffd89e,-s*.268,-.176,-.418,.171,.152,.173,0,0,s*.43);
      });
    }
    l.put('disk','spill',0xff983f,0,.048,.54,3.5,1,3.1);
  }else if(o.kind==='lounger'){
    for(const s of sides){
      b.stick('wood',wood,[1.07*s,.11,.78],[1.07*s,.9,-.57],.107);
      b.stick('wood',wood,[1.07*s,.072,-.61],[1.07*s,.55,.662],.096);
      m.box('knit',green,.488*s,.543,.244,.93,.182,1.29,.09);
      m.box('knit',green,.488*s,.831,-.506,.93,.211,1.09,1.04);
      m.box('felt',s>0?red:cream,.488*s,1.097,-.536,.708,.196,.375,-.55);
    }
    m.box('knit',red,.5,.646,.553,.652,.075,.54);
    for(const x of [.244,.317,.971])m.box('knit',gold,x,.687,.53,.041,.026,.55);
  }else if(o.kind==='wreath'){
    b.box('wood',wood,0,.11,0,1.358,.213,.65);
    m.stick('wood',wood,[0,0,0],[0,1.66,0],.065);
    wreath(m,0,1.01,.07,.543);
    for(const s of sides)t.ball('knit',red,s*.135,1.596,.19,.185,.117,.091);
  }else if(o.kind==='fox'){
    m.ball('felt',0xd66925,0,.393,0,.471,.344,.478);
    m.ball('felt',cream,0,.517,.268,.395,.354,.303);
    m.ball('felt',0xda722b,0,.741,.221,.489,.312,.351);
    for(const s of sides){
      m.put('cone','felt',0xe07c32,s*.326,1,.176,.169,.384,.106,0,0,-.27*s);
      m.dot('plain',0x26161e,s*.154,.726,.557,.037,.048,.023);
    }
    m.ball('felt',cream,0,.601,.513,.244,.125,.117);
    m.ball('leather',0x281c1a,0,.641,.634,.061,.041,.044);
  }
}
