// Each traveller can pick either opening, or answer a detail the other
// seat has just heard. Only the selected id travels over the connection.
const lines={
  station:['松木站长','欢迎来雪松镇！',
    '哪只铃最响？','最左边，听着像火车。','那最右边呢？','像雪落在车窗上。',
    '你也坐过夜车吗？','坐过，靠窗数星星。','数了多少颗？','数到七颗就睡着啦！'],
  post:['冬青','嗨，路上小心滑！',
    '邮包里装着什么？','一封寄给雪人的信。','地址怎么写的？','红鼻子，蓝围巾收。',
    '谁寄的信最多？','小柚，每天下雪就写。','写给谁呀？','给没见过雪的外婆。'],
  lantern:['阿澈','嗨！来烤烤手吧。',
    '灯里藏了什么？','你猜，是不是星星？','一定是萤火虫！','嘘，它们睡着啦。',
    '巡灯会迷路吗？','我有个带路的朋友。','是那只小狗吗？','是呀，一路摇尾巴！'],
  baker:['榛果师傅','来，闻闻姜饼香！',
    '今天烤了什么？','满满一盘小星星！','我想尝一颗。','小心，糖霜还烫呢。',
    '能教我做姜饼吗？','先偷偷加一点肉桂。','还要加什么？','两个人一起揉的面！'],
  gift:['莓莓','节日快乐呀！',
    '礼盒里是什么？','一条织了半冬的围巾。','送给谁呢？','送给总在外头的邮差。',
    '帮我挑条缎带吧。','松针绿还是莓果红？','就选莓果红！','再缀一颗金铃铛吧。'],
  skate:['露露','来跟我滑一圈吧！',
    '转圈会头晕吗？','有个小窍门。','快教教我！','盯着对岸那盏灯。',
    '冰下有什么？','刚刚闪过一条银线。','小鱼在游吗？','它也在学我转圈呀！'],
  keeper:['老柏','轻点，雪兔在睡觉。',
    '雪兔躲在哪儿？','看雪地上的小脚印。','怎么只有两排？','后脚跳到前头啦！',
    '你最爱哪棵树？','山顶那棵歪脖松。','它怎么歪了？','低着头听孩子唱歌。'],
  bridge:['栗子','过桥当心脚下！',
    '桥下是谁在唱歌？','小溪，冻不住它。','它唱了多久？','从我小时候唱到现在。',
    '看见星星了吗？','有两颗落在水里了。','能捞起来吗？','一碰就变成一百颗！'],
  child:['小柚','一起玩雪吧！',
    '雪人叫什么？','它叫大雪球！','它怕不怕冷？','给它围条围巾吧。',
    '打雪仗吗？','好呀，我和冬豆一队！','我们也两个人！','那就比比谁躲得快！'],
  pippin:['冬豆','快来帮我们呀！',
    '雪人缺点什么？','还缺一顶小帽子。','戴我的怎么样？','哇，它和你一样啦！',
    '你藏好了吗？','躲在雪人后面啦！','我看见你了！','嘘，别告诉小柚！']
};
export const person=role=>Object.hasOwn(lines,role)?lines[role]:null;
const indexes=new Map([['hello',0],['a',2],['a1',4],['b',6],['b1',8]]);
export function sentence(role,id,reply){
  const at=indexes.get(id);
  if(at===undefined)return;
  if(!reply&&!at)return person(role)[0]+'，你好！';
  return person(role)[at+Number(reply)];
}
export function choices(role,play,t,seat){
  if(!person(role))return [];
  const chat=play?.chat?.[role];
  const last=chat&&t<chat.end+18?chat.turns.at(-1).id:null;
  const ids=last==='a'?['a1','b']:last==='b'?['b1','a']:last==='a1'?['b','a']:['a','b'];
  return ids.map(id=>({id,label:sentence(role,id,false)}));
}
