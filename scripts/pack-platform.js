// Encode the existing 2560 px game capture as a WebP asset; preserve its native
// dimensions and framing. No browser dependency when building or playing.
import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import {writeFileSync,mkdirSync} from 'node:fs';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
  const page=await browser.newPage();
  await page.goto(pathToFileURL('evidence/T03-rig/photo-platform-dusk.png').href);
  const [width,height,bytes]=await page.evaluate(async()=>{
    const image=document.images[0];await image.decode();
    const canvas=document.createElement('canvas');
    canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
    canvas.getContext('2d').drawImage(image,0,0);
    const url=canvas.toDataURL('image/webp',.87);
    if(!url.startsWith('data:image/webp;'))throw Error('WebP 编码不可用');
    return [canvas.width,canvas.height,url.split(',')[1]];
  });
  mkdirSync('assets',{recursive:true});
  const output=Buffer.from(bytes,'base64');
  writeFileSync('assets/platform.webp',output);
  console.log(width,height,output.length);
}finally{await browser.close();}
