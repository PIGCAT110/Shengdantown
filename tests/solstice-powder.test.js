import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';

globalThis.__NOEL__=globalThis.__SOLSTICE__=true;
const {finishing}=await import('../src/advent/surfaces.js');
const {roofDrift,eaveSnow}=await import('../src/solstice/powder-roof.js');
const {snowbank}=await import('../src/advent/street.js');
const {pool}=await import('../src/corner/prints.js');
delete globalThis.__NOEL__;
delete globalThis.__SOLSTICE__;

test('T21 · 近远屋顶雪层封口，法线朝外，面数低于原披雪',()=>{
  const bounds=[];
  for(const far of [false,true]){
    const g=roofDrift(far),edges=new Map();
    const p=g.attributes.position,n=g.attributes.normal,ids=g.index.array;
    assert.ok(ids.length/3<(far?576:3456));
    for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
    assert.ok(n.getY(0)>0&&n.getY(n.count-1)<0);
    for(let k=0;k<ids.length;k+=3)for(let j=0;j<3;j++){
      const a=ids[k+j],b=ids[k+(j+1)%3];
      assert.ok(a!==b&&a<p.count);
      const key=Math.min(a,b)*p.count+Math.max(a,b);
      edges.set(key,(edges.get(key)||0)+(a>b?1:-1));
    }
    assert.ok([...edges.values()].every(value=>value===0));
    g.computeBoundingBox();
    bounds.push(g.boundingBox.getSize(new T.Vector3()));
    g.dispose();
  }
  assert.ok(bounds[0].distanceTo(bounds[1])<.04);
});

test('T21 · 檐冰从软雪底端下垂，街边积雪的根部比顶部偏冷',()=>{
  const clumps=[],tips=[];
  eaveSnow({dot:(...args)=>clumps.push(args)},{put:(...args)=>tips.push(args)},8,98,3.69,8.71,-1);
  assert.ok(tips.length>0&&tips.length<clumps.length);
  for(const [form,mat,,x,y,z,,h,,tilt] of tips){
    assert.equal(form,'cone');assert.equal(mat,'snow');assert.equal(tilt,Math.PI);
    assert.ok(clumps.some(([,,u,v,w,r,s])=>w===z&&Math.hypot((x-u)/r,(y+h/2-v)/s)<1));
    assert.ok(y-h/2>3.28);
  }
  for(const far of [false,true]){
    const g=snowbank(far),p=g.attributes.position,c=g.attributes.color;
    let toe=0;
    for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i))<.13){
      assert.ok(c.getZ(i)>c.getX(i)+.25);toe++;
    }
    assert.ok(toe>0&&c.getX(0)>.94);
    g.dispose();
  }
});

test('T21 · 雪地与积雪共用带 mip 的细粒，远景过滤，减少动态时不改变亮点相位',()=>{
  const set=finishing();
  try{
    let texture;
    for(const name of ['powder','square','snow','shore']){
      const s={uniforms:{},fragmentShader:T.ShaderLib[name==='square'?'lambert':'standard'].fragmentShader};
      set.fit(name,s);
      const relief=s.uniforms.snowRelief.value;
      texture??=relief;
      assert.equal(texture,relief);
      assert.equal(s.fragmentShader.match(/texture2D\(snowRelief,/g)?.length,3);
      assert.match(s.fragmentShader,/crystalFace.+smoothstep\(7\.,21\.,snowD\)/);
      assert.equal(Boolean(s.uniforms.snowLamps),['powder','square'].includes(name));
      set.update(.25,{reduce:false});
      const t=s.uniforms.snowTime.value;
      set.update(.25,{reduce:true});
      assert.equal(s.uniforms.snowTime.value,t);
    }
    assert.ok(texture.generateMipmaps);
    assert.equal(texture.minFilter,T.LinearMipmapLinearFilter);
    assert.equal(texture.wrapS,T.RepeatWrapping);
    assert.equal(texture.wrapT,T.RepeatWrapping);
    const {data,width,height}=texture.image;
    assert.equal(data.length,256*256*4);
    let bright=0;
    for(let i=2;i<data.length;i+=4)if(data[i]>147)bright++;
    assert.ok(bright>width*height*.015&&bright<width*height*.04);
  }finally{set.dispose();}
});

test('T21 · 鞋底有纹路而爪印没有，两者都沿足迹池消退并避开冰湖',()=>{
  for(const paw of [false,true]){
    const marks=pool(new T.Scene(),paw,3),mesh=marks.mesh;
    const {position,tread,strength}=mesh.geometry.attributes;
    assert.equal(position.count,tread.count);
    assert.equal(tread.array.some((v,i)=>i%3===2&&v>0),!paw);
    marks.add(60,-48,0,1);assert.equal(mesh.count,0);
    marks.add(0,14,0,1);marks.update(1);
    assert.equal(mesh.count,1);assert.ok(strength.getX(0)>.8);
    marks.update(20);assert.equal(strength.getX(0),0);
    mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();
  }
});
