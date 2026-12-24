# 雪松镇 T22 · 两张车票，一缕炊烟

2026-12-17　[日夜试玩](http://127.0.0.1:4202/) · [从站台开始](http://127.0.0.1:4212/) · [烟囱和发型对照](index.html) · [计时明细](timing.json)

## 看改动

本机在两个窗口打开试玩页，分别点甲座和乙座。先让甲座站在星光广场，再用第二个窗口进镇，就能试到这次优化的场景。点右上时钟切换日夜。用 M 选东商街，V 切近跟，B 切斜俯视。看近处姜饼店和远处小屋的烟，转动镜头检查帽沿下的侧发。

- [重开试玩](../../output/试玩雪松镇日夜-T22.cmd)使用内存房间，停服后清空。旧的 4201 仍对应 T21。
- [重开正式站台](../../output/启动雪松镇-T22.cmd)使用独立的 data/t22.sqlite，保留旧存档。两名玩家从站台进入同一房间，按主线一起检票。不要直接双击游戏 HTML 进行联机。
- [东商街原图 · T21](before/smoke.jpg) / [T22](after/smoke.jpg)为同站位实景。两处烟使用已有的透明薄雾，沿房间时间上升并消散，烟口随房屋位置和方向更新。
- [人物两版近照](hair/poses.json)用游戏模型独立布光渲染。每位八个角度，帽沿到耳边的头发已连起来，耳朵仍露在外面。对照页能切换两侧和斜角，点击图片可看原图。

## 乙座进镇时甲座看到的画面

同机两套 Edge 159 进程，RTX 2080 Ti。甲座已在夜晚广场，连续采集浏览器动画帧回调间隔，从启动乙座浏览器前到两端都进场且居民就绪后约半秒。每档各一组配对，间隔单位为毫秒，越小越平稳。

| 甲座画质 | 最长间隔 T21 → T22 | 超过 100 毫秒的次数 | 第 95 百分位 | 乙座到首帧 |
| --- | ---: | ---: | ---: | ---: |
| [精细旧](before/join-desktop.json) / [新](after/join-desktop.json) | 214.4 → 80.0 | 4 → 0 | 16.4 → 12.6 | 7.379 → 8.729 秒 |
| [精简旧](before/join.json) / [新](after/join.json) | 234.1 → 35.3 | 4 → 0 | 10.1 → 11.0 | 8.373 → 9.279 秒 |

分批准备材质并限制未完成的编译数量，代价是乙座等待首帧多 0.906 至 1.350 秒，精简档常规帧的第 95 百分位略有上升。逐座比对实际采样参数。精细档视口 1440×810，内部 2880×1620，4 倍抗锯齿，间接光 1440×810，阴影 3072。精简档用 1280×720 模拟触控，绘制区 1264×711，间接光 632×356，阴影 1536。两档 HDR、采样、视距、灯光和雪量设置沿用上版。

## 检票与主线

甲座标准、乙座精简，1280×720 触控模拟，房间模拟延迟 18 毫秒。以钟楼结束返回小镇后约 400 毫秒起，到列车启动后约 100 毫秒止，覆盖开检票面板、双座签票和离开面板。下表是该段最长动画帧回调间隔。短测专走检票，另用整段主线复核。

| 记录 | 甲座 T21 → T22 | 乙座 T21 → T22 |
| --- | ---: | ---: |
| [检票专项旧](before/boarding.json) / [新](after/boarding.json) | 148.9 → 31.4 毫秒 | 134.6 → 29.4 毫秒 |
| [完整主线旧](../T21/after/journey.json) / [新](after/journey.json) | 190.6 → 28.6 毫秒 | 103.6 → 28.6 毫秒 |

加载时预绘检票控件的几种状态，交互时只改动发生变化的部分。预绘不会提前占座、签票或发消息。两端仍要等服务器确认双票。主线经过钟楼、夜车、雪林和水晶球，再复测四轮回镇。计时窗口外，甲座开场街区的内部计时仍出现 177.1 毫秒，乙座钟楼的帧回调间隔仍出现 104.1 毫秒。不能由这组数据推断全程没有卡顿。

主线帧记录从进镇后两席都就绪并切好画质开始。全段间隔第 95 百分位甲座 15.9 → 15.1 毫秒，乙座 11.6 → 11.2 毫秒。超过 100 毫秒的帧甲座 1 → 0 次，乙座 2 → 1 次。开场内部计时涵盖更早的步骤，单独列出。

同机采样会受浏览器启动、驱动缓存和系统负载影响。未在实体手机、异地两台设备或公网弱网下验证。

## 街区、菜单与双人复核

- [连切地点](after/switch.json)测两轮直达，峰值为 40.1 和 13.8 毫秒。[双座触控菜单](after/touch.json)逐次打开左上车票、地点列表并跳转，标准档开菜单峰值从 58.4 升至 107.2 毫秒，精简档从 78.7 降至 66 毫秒。此处的车票是左上角导航，夜车检票另测。
- [同一浏览器首次点「另开乙座」](after/preview-initial.json)时，甲座最高 166.7 毫秒，有两次超过 100 毫秒。它使用浏览器回调的时间戳，和独立进程的采样条件不同。
- 同一浏览器另开乙座，甲座页面始终可见。三组各取本轮最慢一帧，峰值的中位数从 1083.2 降至 145.8 毫秒，乙座首帧中位数从 4.349 变为 4.936 秒。未消除约一秒的偶发停顿。上面的新版首次观察没有配对旧版，单列。

| 双标签复测 | 甲座间隔峰值 T21 → T22 | 乙座到首帧 T21 → T22 |
| --- | ---: | ---: |
| [旧一](before/preview.json) / [新一](after/preview.json) | 1083.3 → 1000.1 毫秒 | 4532 → 5209 毫秒 |
| [旧二](before/tabs-1.json) / [新二](after/tabs-1.json) | 1069.4 → 97.2 毫秒 | 4280 → 4936 毫秒 |
| [旧三](before/tabs-2.json) / [新三](after/tabs-2.json) | 1083.2 → 145.8 毫秒 | 4349 → 4894 毫秒 |

后两组交替跑新版、旧版和旧版、新版。记录了加载阶段和甲座主线程长任务。旧版两次约一秒的停顿都出现在乙座准备场景资源时。新版两次未再现，首组未记录长任务，无法确定新版仍有一次长停顿的原因。复测可使用下方两条 clay-entry 命令，分别保留每轮的 preview.json。
- [入口验证](local.json) · [本地回归](tests.txt) · [日夜、三视角和画质](after/sunlight.json) · [同伴动作](after/duo.json) · [居民与游戏](after/play.json) · [表情和恢复](after/cast.json)

两人互动画面从同一房间时刻取样。10 次玩家动作核对动作凭据、发起座位、牵手接触和背人高度等，最大取样时差约 5 毫秒，最大位置差约 0.9 厘米。18 次居民玩法取样含堆雪、雪球、小狗接力、队列聊天与模拟断线恢复，最大取样时差约 10.4 毫秒。这些数值包含测试脚本先后读取两个窗口的时间差，不能用来估算异地网络延迟。

## 如何复核

在项目根目录用 Node 与本机 Edge 执行。带 --record 会重写对应样本，复测可去掉此参数写入临时目录。主线旧版取自已保留的 T21 相同路线。

```powershell
node scripts/build.cjs --t22
node --test tests/*.test.*
node tests/hearth-join.js --t22 --baseline --record
node tests/hearth-join.js --t22 --desk --baseline --record
node tests/device-trip.js --t22 --baseline --boarding --record
node tests/hearth-street.js --t22 --baseline --record
node tests/clay-entry.js --t22 --baseline --record
node tests/device-trip.js --t22 --boarding --record
node tests/hearth-join.js --t22 --record
node tests/hearth-join.js --t22 --desk --record
node tests/device-trip.js --t22 --record
node tests/solstice-touch.js --t22 --record
node tests/solstice-switch.js --t22 --record
node tests/clay-entry.js --t22 --record
node tests/hearth-street.js --t22 --record
node tests/hearth-portraits.js --t22 --record
node tests/noel-light.js --t22 --record
node tests/play-pair.js --t22 --record
node tests/pair-play.js --t22 --record
node tests/clay-pair.js --t22 --record
node evidence/T22/measure.cjs
```
