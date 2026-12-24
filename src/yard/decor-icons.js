const red='#bd3129',gold='#ffc04e',green='#255744',white='#fffaf0',brown='#965431';
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
const bar=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+c+'"/>';
const light=(x,y)=>bar(x-5,y,10,12,gold)+path('M'+(x-7)+' '+y+'l7-7 7 7Z',green);
const span=bar(3,6,4,37,brown)+bar(41,6,4,37,brown)+path('M5 10Q24 31 43 10','none');
const leaf=path('M23 42Q2 41 3 18Q20 19 23 36Q24 13 43 14Q43 40 23 42',green);
const flower=(x,y,c)=>circle(x,y,8,c)+circle(x,y,3,gold);
const snow=circle(24,33,12,white)+circle(24,17,10,white)+circle(20,16,1,'black')+circle(28,16,1,'black')+bar(15,23,18,5,red);
const trunk=bar(21,9,6,35,brown);
export const decorIcons={
  avenue:trunk+bar(8,22,32,4,green)+light(10,11)+light(38,11)+bar(17,37,14,6,green),
  lantern:circle(24,10,7,'none')+bar(12,15,24,23,green)+bar(16,18,16,17,gold)+bar(9,37,30,5,brown)+path('M9 15L24 6L39 15Z',green),
  festoon:span+[11,24,37].map((x,i)=>path('M'+x+' '+(i===1?18:13)+'l2 5 5 1-4 4 1 5-4-3-5 3 1-5-4-4 6-1Z',gold)).join(''),
  rainbow:span+[red,gold,'#3e9d99',red].map((c,i)=>circle(11+i*9,i===1||i===2?25:19,4,c)).join(''),
  starTree:trunk+path('M24 5L6 38H42Z',green)+circle(24,8,6,gold)+circle(19,24,3,red)+circle(29,30,3,gold)+circle(15,34,2,white),
  roses:leaf+flower(11,18,red)+flower(28,12,'#fe7088')+flower(33,26,red),
  snowdrop:leaf+path('M24 40Q15 -9 33 10M24 40Q26 0 11 15','none')+flower(34,12,white)+flower(11,17,white),
  planter:leaf+flower(10,18,gold)+flower(24,15,white)+flower(38,19,red)+bar(4,26,40,16,brown)+bar(2,24,44,6,'#ce8d46'),
  holly:leaf+circle(16,18,9,green)+circle(29,15,11,'#4e8548')+circle(20,26,4,red)+circle(29,24,4,red)+circle(25,32,4,red),
  birch:path('M19 43Q23 36 21 26L9 14Q17 18 22 22L23 5Q26 9 26 16L37 8L26 21L27 28L41 18L27 33L29 43Z',white)+
    path('M21 36h4m0-5h2m-5-5h3m-3-10h3M11 16L5 12M16 18L14 6M31 14L30 5M37 23L42 14M24 8L19 3','none')+
    path('M5 12Q3 6 9 8Q11 6 15 10L20 18Q11 15 5 12ZM26 15Q29 6 33 7Q37 3 40 8L33 11Z M30 26Q36 17 39 18Q45 13 44 19L37 24Z',white)+
    path('M13 44Q15 39 23 41Q30 38 36 44Z',white),
  snowman:snow+bar(16,1,16,8,red)+bar(11,7,26,4,red)+path('M24 18L35 20L24 21Z',gold)+circle(24,34,2,green),
  bunny:circle(24,34,11,white)+bar(14,2,8,24,white)+bar(26,2,8,24,white)+circle(24,24,13,white)+circle(18,22,1,'black')+circle(30,22,1,'black')+circle(24,27,2,red),
  sled:bar(6,11,6,19,red)+bar(7,23,33,6,gold)+bar(14,28,5,8,brown)+bar(30,28,5,8,brown)+path('M3 35H37L44 29L45 36L39 40H3Z',red),
  igloo:path('M2 37Q3 6 24 6Q45 6 46 37Z','#d3eefe')+path('M5 25H42M11 15H37M24 15V25M14 25V37M35 25V37','none')+bar(16,24,16,15,white)+bar(20,27,8,12,green),
  mailbox:trunk+bar(11,5,26,33,red)+bar(8,5,32,6,white)+bar(15,15,18,4,brown)+bar(17,23,14,10,'#fff0c9')+path('M17 23L24 29L31 23','none'),
  fence:bar(2,19,44,5,brown)+bar(2,30,44,5,brown)+[5,20,35].map(x=>bar(x,10,8,31,white)).join(''),
  signpost:trunk+path('M4 9H33L42 15L33 21H4Z',green)+path('M43 23H12L4 29L12 35H43Z',red),
  birdhouse:trunk+bar(10,14,28,20,gold)+path('M4 17L24 2L44 17Z',red)+circle(24,21,5,brown)+bar(5,31,38,4,green)
};
