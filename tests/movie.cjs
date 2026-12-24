// Small offline ISO BMFF writer for the constant-rate AVC stream produced by
// the browser. No transcode, frame interpolation, corrective filters or cuts.
const {strict:assert}=require('node:assert');
const ascii=s=>Buffer.from(s,'ascii'),zeros=n=>Buffer.alloc(n);
const u16=(...a)=>{const b=zeros(a.length*2);a.forEach((v,i)=>b.writeUInt16BE(v,2*i));return b;};
const u32=(...a)=>{const b=zeros(a.length*4);a.forEach((v,i)=>b.writeUInt32BE(v,4*i));return b;};
function box(type,...parts){
  const size=8+parts.reduce((a,b)=>a+b.length,0);
  return Buffer.concat([u32(size),ascii(type),...parts]);
}
function movie(config,frames,width,height,fps){
  const duration=frames.length,rate=fps*1000;
  const matrix=u32(65536,0,0,0,65536,0,0,0,0x40000000);
  const head=box('ftyp',ascii('isom'),u32(512),ascii('isomiso2avc1mp41'));
  const timing=u32(0,0,rate,duration*1000);
  const mvhd=box('mvhd',u32(0),timing,u32(65536),u16(256,0),zeros(8),matrix,zeros(24),u32(2));
  const tkhd=box('tkhd',u32(7,0,0,1,0,duration*1000),zeros(8),u16(0,0,0,0),matrix,u32(width*65536,height*65536));
  const mdhd=box('mdhd',u32(0),timing,u16(0x55c4,0));
  const hdlr=box('hdlr',zeros(8),ascii('vide'),zeros(12),ascii('WebGL playback\0'));
  const vmhd=box('vmhd',u32(1),zeros(8));
  const dinf=box('dinf',box('dref',u32(0,1),box('url ',u32(1))));
  const avc1=box('avc1',zeros(6),u16(1),zeros(16),u16(width,height),u32(72<<16,72<<16,0),
    u16(1),zeros(32),u16(24,65535),box('avcC',config));
  const stsd=box('stsd',u32(0,1),avc1);
  const stts=box('stts',u32(0,1,duration,1000));
  const stsc=box('stsc',u32(0,1,1,duration,1));
  const sizes=frames.map(f=>f.data.length),keys=frames.flatMap((f,i)=>f.key?[i+1]:[]);
  assert.equal(keys[0],1);
  assert(frames.every((f,i)=>f.data.length>0&&Math.abs(f.time-Math.round(1e6*i/fps))<2),'unexpected presentation order');
  const stsz=box('stsz',u32(0,0,duration,...sizes)),stss=box('stss',u32(0,keys.length,...keys));
  function makeHeader(offset){
    const stbl=box('stbl',stsd,stts,stsc,stsz,stss,box('stco',u32(0,1,offset)));
    const mdia=box('mdia',mdhd,hdlr,box('minf',vmhd,dinf,stbl));
    return box('moov',mvhd,box('trak',tkhd,mdia));
  }
  const moov=makeHeader(head.length+makeHeader(0).length+8);
  return Buffer.concat([head,moov,box('mdat',...frames.map(f=>f.data))]);
}
module.exports=movie;
