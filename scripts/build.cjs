const fs=require('node:fs');
const esbuild=require('esbuild');
const read=file=>fs.readFileSync(file,'utf8');
// Preserve the exact T01 file measured in the five walk recordings.
const survey=process.argv.includes('--t01');
const corner=process.argv.includes('--t03');
const recital=process.argv.includes('--t26'),rink=recital||process.argv.includes('--t25'),ridge=rink||process.argv.includes('--t24'),frost=ridge||process.argv.includes('--t23'),hearth=frost||process.argv.includes('--t22'),solstice=hearth||process.argv.includes('--t21'),noel=solstice||process.argv.includes('--t20'),clay=noel||process.argv.includes('--t19'),together=clay||process.argv.includes('--t18'),play=together||process.argv.includes('--t17');
const life=play||process.argv.includes('--t16');
const advent=life||process.argv.includes('--t15');
const polish=advent||process.argv.includes('--t13');
const fair=polish||process.argv.includes('--t12');
const keepsake=fair||process.argv.includes('--t11');
const reveal=keepsake||process.argv.includes('--t10');
const ride=reveal||process.argv.includes('--t09');
const eve=ride||process.argv.includes('--t08');
const memories=eve||process.argv.includes('--t07');
const festival=memories||process.argv.includes('--t06');
const yard=festival||process.argv.includes('--t05');
const duet=yard||process.argv.includes('--t04');
if(+survey+corner+duet>1)throw Error('一次只构建一个入口');
const src=survey?'src':corner||duet?'src/corner':'src/visit';
const defines={__RECITAL__:String(recital),__RINK__:String(rink),__RIDGE__:String(ridge),__FROST__:String(frost),__HEARTH__:String(hearth),__SOLSTICE__:String(solstice),__NOEL__:String(noel),__CLAY__:String(clay),__TOGETHER__:String(together),__PLAY__:String(play),__LIFE__:String(life),__ADVENT__:String(advent)};
const worker=memories&&esbuild.buildSync({entryPoints:['src/memories/worker.js'],bundle:true,define:defines,
  minify:true,write:false,format:'iife',target:'es2022',legalComments:'none'}).outputFiles[0].text;
const result=esbuild.buildSync({
  define:{...defines,
    __WINTER_CLIPS__:recital?read('assets/winter43.json'):'{}',
    __WINTER_MP3__:JSON.stringify(recital?fs.readFileSync('assets/winter43.mp3').toString('base64'):''),
    __STORY_MODELS__:JSON.stringify(recital?Object.fromEntries(fs.readdirSync('assets/story31').filter(name=>name.endsWith('.webp')).map(name=>[
    name.slice(0,-5),'data:image/webp;base64,'+fs.readFileSync('assets/story31/'+name).toString('base64')])):{}),__PARLOUR__:JSON.stringify(recital?'data:image/png;base64,'+fs.readFileSync('assets/parlour31.png').toString('base64'):''),...(memories?{__PHOTO_WORKER__:JSON.stringify(worker)}:{})},
  entryPoints:[keepsake?'src/keepsake/main.js':reveal?'src/reveal/main.js':ride?'src/ride/main.js':eve?'src/eve/main.js':memories?'src/memories/main.js':festival?'src/festival/main.js':yard?'src/yard/main.js':duet?'src/duet/main.js':src+'/main.js'],bundle:true,minify:true,write:false,
  format:'iife',target:'es2022',legalComments:'none'
});
const code=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const template=read(src+'/page.html');
const page=duet?template.replace(' · 精细版','').replace('<body>','<body class="duet">'+read('src/duet/lobby.html'))
  .replace('只在本机试音，不记入合奏。','同伴到站前只试音。会合后先敲三音，再换人接三音。')
  .replace('点车票换地点','点车票邀请、换装或换地点'):template;
const base=(yard?page.replace('class="duet"',fair?'class="duet district festival memories eve ride reveal keepsake fair"':keepsake?'class="duet district festival memories eve ride reveal keepsake"':reveal?'class="duet district festival memories eve ride reveal"':ride?'class="duet district festival memories eve ride"':eve?'class="duet district festival memories eve"':memories?'class="duet district festival memories"':festival?'class="duet district festival"':'class="duet district"'):page)
  .replace('__STYLE__',()=>read(src+'/style.css')+(duet?read('src/duet/style.css'):'')+(yard?read('src/yard/style.css'):'')+(festival?read('src/festival/style.css'):'')+(memories?read('src/memories/style.css'):'')+(eve?read('src/eve/style.css'):'')+(ride?read('src/ride/style.css'):'')+(reveal?read('src/reveal/style.css'):'')+(keepsake?read('src/keepsake/style.css'):'')+(fair?read('src/fair/style.css'):'')+(polish?read('src/device/style.css'):'')+(advent?read('src/advent/style.css'):'')+(play?read('src/play/style.css'):'')+(together?read('src/pair/style.css'):'')+(frost?read('src/frost/style.css'):'')+(ridge?read('src/ridge/style.css'):'')+(rink?read('src/rink/style.css'):'')+(recital?read('src/yard/planner.css')+read('src/story/style.css').replaceAll('globe-cover.jpg',fs.existsSync('assets/globe-cover.jpg')?'data:image/jpeg;base64,'+fs.readFileSync('assets/globe-cover.jpg').toString('base64'):'/platform.png'):''))
  .replace('__CODE__',()=>code)
  .replace('</head>',()=> '<!-- Three.js\n'+read('node_modules/three/LICENSE')+'-->\n</head>');
const html=polish?base.replace('keepsake fair"',advent?'keepsake fair polish advent"':'keepsake fair polish"'):base;
fs.mkdirSync(survey?'tmp':'output',{recursive:true});
const file=recital?'output/雪松镇-T26.html':rink?'output/雪松镇-T25.html':ridge?'output/雪松镇-T24.html':frost?'output/雪松镇-T23.html':hearth?'output/雪松镇-T22.html':solstice?'output/雪松镇-T21.html':noel?'output/雪松镇-T20.html':clay?'output/雪松镇-T19.html':together?'output/雪松镇-T18.html':play?'output/雪松镇-T17.html':life?'output/雪松镇-T16.html':advent?'output/雪松镇-T15.html':survey?'tmp/雪松镇-T01.html':polish?'output/雪松镇-T13.html':fair?'output/雪松镇-T12.html':keepsake?'output/雪松镇-T11.html':reveal?'output/雪松镇-T10.html':ride?'output/雪松镇-T09.html':eve?'output/雪松镇-T08.html':memories?'output/雪松镇-T07.html':festival?'output/雪松镇-T06.html':yard?'output/雪松镇-T05.html':duet?'output/雪松镇-T04.html':corner?'output/雪松镇-T03-精细版.html':'output/雪松镇-T02.html';
const cloud=process.argv.includes('--cloud');
if(cloud&&!recital)throw Error('线上构建需要 --t26');
const out=cloud?'output/railway-app/'+file:file;
if(cloud)fs.mkdirSync('output/railway-app/output',{recursive:true});
const finalPage=cloud?html.replace('</head>','<meta name="cedar-online"></head>'):html;
fs.writeFileSync(out,finalPage);
console.log(out, Buffer.byteLength(finalPage),'bytes');
