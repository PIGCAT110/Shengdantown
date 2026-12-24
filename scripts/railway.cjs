// Package only runtime artifacts. Never recurse over the project for an upload.
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const {buildSync}=require('esbuild');
const {createHash}=require('node:crypto');
process.chdir(path.resolve(__dirname,'..'));
const base='output/railway-app';
const assets=['assets/advent-platform.webp','assets/christmas.mp3'];
const files=['Dockerfile','start.mjs','server/game.mjs','output/雪松镇-T26.html','ws-LICENSE',...assets].sort();
function check(){
  if(fs.lstatSync(base).isSymbolicLink())throw Error('Unexpected package link');
  for(const item of fs.readdirSync(base,{recursive:true,withFileTypes:true})){
    const name=path.relative(base,path.join(item.parentPath,item.name)).replaceAll('\\','/');
    if(item.isDirectory()&&['assets','output','server'].includes(name))continue;
    if(!item.isFile()||!files.includes(name))throw Error('Unexpected package entry: '+name);
  }
}
fs.mkdirSync(base,{recursive:true});
check();
if(!process.argv.includes('--check')){
  execFileSync(process.execPath,['scripts/build.cjs','--t26','--cloud'],{stdio:'inherit'});
  fs.mkdirSync(base+'/assets',{recursive:true});
  for(const name of assets)fs.copyFileSync(name,base+'/'+name);
  fs.copyFileSync('node_modules/ws/LICENSE',base+'/ws-LICENSE');
  buildSync({
    stdin:{contents:"export {serve} from './server/t04.js';export {cloudOptions} from './server/railway.js';",resolveDir:process.cwd()},
    platform:'node',target:'node24',bundle:true,format:'esm',outfile:base+'/server/game.mjs',
    banner:{js:"import {createRequire} from 'node:module';const require=createRequire(import.meta.url);"},
    define:{'process.env.WS_NO_BUFFER_UTIL':'true','process.env.WS_NO_UTF_8_VALIDATE':'true'},
    minify:true,legalComments:'inline'
  });
  fs.copyFileSync('server/railway-start.mjs',base+'/start.mjs');
  fs.writeFileSync(base+'/Dockerfile',[
    'FROM node:24-bookworm-slim','WORKDIR /app','ENV NODE_ENV=production',
    'COPY server/ ./server/','COPY assets/ ./assets/','COPY output/ ./output/',
    'COPY start.mjs ws-LICENSE ./','CMD ["node", "start.mjs"]',''
  ].join('\n'));
}
check();
for(const name of files){
  const bytes=fs.readFileSync(base+'/'+name);
  console.log(name,bytes.length,createHash('sha256').update(bytes).digest('hex'));
}
